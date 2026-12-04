#!/usr/bin/env python3
"""Edit a landscape webinar recording so it can run as an automated (evergreen) webinar.

Unlike render.py (vertical reels), this keeps the recording looking LIVE: same size, same
pacing, no silence cutting, no captions, no graphics. The only edit is removing sections
that give away that it is a replay (dates, "see you Friday", live chat shout-outs) and
slip-ups. Every cut lands in the natural pause between sentences with a short audio fade.

    python scripts/transcribe.py inbox/blair_webinar-oct27_raw.mp4 --webinar   # words.json, transcript.txt, webinar.json
    python scripts/webinar.py jobs/blair_webinar-oct27/webinar.json --scan     # list time-sensitive mentions -> scan.txt
    python scripts/webinar.py jobs/blair_webinar-oct27/webinar.json --plan     # show each cut in context, no render
    python scripts/webinar.py jobs/blair_webinar-oct27/webinar.json --preview  # short low-res video of just the joins
    python scripts/webinar.py jobs/blair_webinar-oct27/webinar.json            # full render -> outbox/

webinar.json:
{
  "input": "inbox/blair_webinar-oct27_raw.mp4",
  "output": "outbox/blair_webinar-oct27_v1.mp4",
  "words": "words.json",
  "cuts": [
    {"from_word": "today is october", "to_word": "27th", "why": "date"},
    {"from_word": "I see Sarah", "to_word": "in the chat", "occurrence": 1, "why": "live chat"},
    {"from": "41:12.5", "to": "41:30", "why": "restarted the sentence"}
  ],
  "join": {"snap_to_pause": true, "snap_to_silence": true, "max_pause_kept": 0.5, "audio_fade_ms": 30, "video": "cut", "crossfade_ms": 300},
  "format": {"crf": 18, "preset": "veryfast", "audio_bitrate": "192k"}
}
Cut times: "from_word"/"to_word" (+ "occurrence", "to_occurrence") are best. "from"/"to" take raw
seconds or mm:ss / h:mm:ss in the original recording.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _common import (REPO, deep_merge, die, duration_of, load_json, need_tool, norm_word,  # noqa: E402
                     probe, resolve_path, run, strip_comments)
from render import Finder, apply_fixes, load_words, subtract  # noqa: E402

DEFAULTS: dict = {
    "input": None,
    "output": None,
    "words": "words.json",
    "fixes": {"replace": {}, "drop": [], "by_index": {}},
    "cuts": [],
    # snap_to_silence (standard, keep it on): every cut edge moves to the quietest moment in the
    # real audio near the pause, so a word is never clipped even when whisper's timings are off.
    "join": {"snap_to_pause": True, "snap_to_silence": True, "max_pause_kept": 0.5, "audio_fade_ms": 30,
             "video": "cut", "crossfade_ms": 300, "min_segment": 0.5},
    "format": {"crf": 18, "preset": "veryfast", "audio_bitrate": "192k"},
    "scan": {"extra_terms": [], "context_words": 10},
}

# Things that give away a replay. Each entry: (category, regex on the lowercased transcript).
SCAN_RULES: list[tuple[str, str]] = [
    ("date", r"\b(january|february|march|april|june|july|august|september|october|november|december)\b"),
    ("date", r"\b(jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\.?\s+\d"),
    ("date", r"\bmay\s+\d"),
    ("date", r"\b\d{1,2}(st|nd|rd|th)\b"),
    ("date", r"\b20[2-3]\d\b"),
    ("day", r"\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend)s?\b"),
    ("day", r"\b(today|tonight|tomorrow|yesterday|this morning|this afternoon|this evening)\b"),
    ("day", r"\b(this|next|last) (week|month|year)\b"),
    ("holiday", r"\b(thanksgiving|christmas|black friday|cyber monday|new year'?s?|halloween|easter|holidays?)\b"),
    ("live", r"\b(live|livestream|live stream)\b"),
    ("live", r"\b(chat|comments?|type (it|that|yes|a|one|1)|drop (a|an|it|your)|put it in)\b"),
    ("live", r"\b(can (you|everyone) (hear|see) me|unmute|muted|mute|lagging|frozen|internet|connection)\b"),
    ("live", r"\b(who'?s here|welcome everyone|thanks for (coming|joining|being here)|shout ?out)\b"),
    ("live", r"\b(q ?& ?a|q and a|questions?)\b"),
    ("live", r"\b(replay|recording|recorded)\b"),
    ("deadline", r"\b(midnight|deadline|expires?|ends? (at|on|tonight|tomorrow)|closes?|only \w+ spots?|spots? left|first \d+ people)\b"),
    ("time", r"\b\d{1,2}(:\d\d)?\s?(am|pm|a\.m\.|p\.m\.)\b"),
    ("time", r"\b(eastern|pacific|central|est|pst|cst|et|pt)\b"),
]


# ---------------------------------------------------------------- helpers

def hms(t: float) -> str:
    t = max(0.0, t)
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}" if h else f"{int(m):02d}:{s:05.2f}"


def parse_time(v) -> float:
    if isinstance(v, (int, float)):
        return float(v)
    parts = str(v).strip().split(":")
    try:
        nums = [float(p) for p in parts]
    except ValueError:
        raise ValueError(f"'{v}' is not a time (use seconds, mm:ss or h:mm:ss)")
    t = 0.0
    for n in nums:
        t = t * 60 + n
    return t


def load_config(path: Path) -> dict:
    user = strip_comments(load_json(path))
    return deep_merge(DEFAULTS, user)


def context(words: list[dict], i0: int, i1: int, n: int) -> tuple[str, str, str]:
    """(before, inside, after) text around words[i0..i1]."""
    def txt(ws):
        return " ".join(w["text"] or w["raw"] for w in ws)
    before = txt(words[max(0, i0 - n):i0])
    inside = txt(words[i0:i1 + 1])
    after = txt(words[i1 + 1:i1 + 1 + n])
    return before, inside, after


def word_index_at(words: list[dict], t: float, side: str) -> int:
    """Index of the first word starting at/after t (side='start') or the last word ending at/before t."""
    if side == "start":
        for w in words:
            if w["start"] >= t - 0.02:
                return w["idx"]
        return len(words) - 1
    last = 0
    for w in words:
        if w["end"] <= t + 0.02:
            last = w["idx"]
        else:
            break
    return last


# ---------------------------------------------------------------- cuts

def find_after(finder: Finder, phrase: str, t: float):
    """First occurrence of phrase whose last word ends after t, as (first_word, last_word)."""
    q = [norm_word(p) for p in str(phrase).split() if norm_word(p)]
    n = len(q)
    if not n:
        return None
    for i in range(len(finder.tokens) - n + 1):
        if finder.words[i + n - 1]["end"] <= t:
            continue
        if finder.tokens[i:i + n] == q or finder.raw_tokens[i:i + n] == q:
            return finder.words[i], finder.words[i + n - 1]
    return None


def quiet_point(src: Path, t0: float, t1: float) -> tuple[float, float, float]:
    """The quietest moment in the real audio between t0 and t1 (seconds in the source).

    Whisper's word timings can be off by 0.1-0.3 s, so a cut placed from the transcript
    alone can clip the end or start of a word. This listens to the audio itself.
    Returns (time, quiet_level, typical_level); levels are RMS on a 0..1 scale."""
    import numpy as np

    t0 = max(0.0, t0)
    if t1 - t0 < 0.05:
        return (t0 + t1) / 2, 1.0, 1.0
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-t", f"{t1 - t0:.3f}", "-i", str(src),
                          "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    hop, win = 160, 960  # 10 ms steps, 60 ms window
    if x.size < win + hop:
        return (t0 + t1) / 2, 1.0, 1.0
    sq = np.convolve(x * x, np.ones(win) / win, mode="valid")[::hop]
    rms = np.sqrt(np.maximum(sq, 0))
    k = int(np.argmin(rms))
    return t0 + (k * hop + win / 2) / 16000, float(rms[k]), float(np.median(rms))


def resolve_cuts(cfg: dict, words: list[dict], src_dur: float, errors: list, warnings: list,
                 src: Path | None = None) -> list[dict]:
    finder = Finder(words)
    join = cfg["join"]
    snap = bool(join.get("snap_to_pause", True))
    keep = float(join.get("max_pause_kept", 0.5))
    out = []
    for i, c in enumerate(cfg["cuts"] or []):
        label = f"cuts[{i}]" + (f" ({c['why']})" if c.get("why") else "")
        try:
            if "from_index" in c:
                i0 = int(c["from_index"])
                if not 0 <= i0 < len(words):
                    errors.append(f"{label}: from_index {i0} is out of range (0..{len(words) - 1})")
                    continue
                a, a_is_word = words[i0]["start"], True
            elif "from_word" in c:
                hit = finder.find(c["from_word"], int(c.get("occurrence", 1)))
                if isinstance(hit, str):
                    errors.append(f"{label}: from_word {hit}")
                    continue
                i0, a, a_is_word = hit[0]["idx"], hit[0]["start"], True
            elif "from" in c:
                a, a_is_word = parse_time(c["from"]), False
                i0 = word_index_at(words, a, "start")
            else:
                errors.append(f"{label}: needs 'from_word' or 'from'")
                continue
            if "to_index" in c:
                i1 = int(c["to_index"])
                if not 0 <= i1 < len(words):
                    errors.append(f"{label}: to_index {i1} is out of range (0..{len(words) - 1})")
                    continue
                b, b_is_word = words[i1]["end"], True
            elif "to_word" in c:
                occ = int(c.get("to_occurrence", 0)) or None
                if occ is None:
                    # first match of to_word that ends after the start of the cut
                    hit = find_after(finder, c["to_word"], a)
                    if hit is None:
                        any_hit = finder.find(c["to_word"])
                        why = any_hit if isinstance(any_hit, str) else "it only appears before the cut starts"
                        errors.append(f"{label}: to_word '{c['to_word']}' not found after {hms(a)}: {why}")
                        continue
                else:
                    hit = finder.find(c["to_word"], occ)
                    if isinstance(hit, str):
                        errors.append(f"{label}: to_word {hit}")
                        continue
                i1, b, b_is_word = hit[1]["idx"], hit[1]["end"], True
            elif "to" in c:
                b, b_is_word = parse_time(c["to"]), False
                i1 = word_index_at(words, b, "end")
            else:
                errors.append(f"{label}: needs 'to_word' or 'to'")
                continue
        except ValueError as e:
            errors.append(f"{label}: {e}")
            continue
        if b <= a:
            errors.append(f"{label}: the end ({hms(b)}) is before the start ({hms(a)})")
            continue
        if b > src_dur + 0.5:
            errors.append(f"{label}: the end ({hms(b)}) is after the end of the video ({hms(src_dur)})")
            continue
        # land the cut in the pause around it, keeping a natural breath on each side
        if snap and a_is_word and i0 > 0:
            prev_end = words[i0 - 1]["end"]
            a = max(prev_end, min((prev_end + a) / 2, prev_end + keep))
        if snap and b_is_word and i1 < len(words) - 1:
            nxt = words[i1 + 1]["start"]
            b = min(nxt, max((b + nxt) / 2, nxt - keep))
        # then move each edge to the quietest moment in the real audio nearby, so no word is clipped
        if src is not None and join.get("snap_to_silence", True):
            if a_is_word and i0 > 0:
                pe = words[i0 - 1]["end"]
                lo, hi = pe - 0.25, min(words[i0]["start"] + 0.1, pe + keep + 0.1)
                a, q, typ = quiet_point(src, lo, hi)
                if q > 0.35 * typ and q > 0.01:
                    warnings.append(f"{label}: no clear pause before \"{words[i0]['raw']}\" "
                                    f"({hms(a)}); listen to this join")
            if b_is_word and i1 < len(words) - 1:
                ns = words[i1 + 1]["start"]
                lo, hi = max(words[i1]["end"] - 0.1, ns - keep - 0.1), ns + 0.25
                b, q, typ = quiet_point(src, lo, hi)
                if q > 0.35 * typ and q > 0.01:
                    warnings.append(f"{label}: no clear pause after \"{words[i1]['raw']}\" "
                                    f"({hms(b)}); listen to this join")
        b = min(b, src_dur)
        if i0 > 0 and not re.search(r"[.!?]$", words[i0 - 1]["raw"]):
            warnings.append(f"{label}: starts mid-sentence (after \"{words[i0 - 1]['raw']}\"); "
                            "check the join reads naturally")
        out.append({"label": label, "why": c.get("why", ""), "a": a, "b": b, "i0": i0, "i1": i1})
    out.sort(key=lambda x: x["a"])
    for x, y in zip(out, out[1:]):
        if y["a"] < x["b"]:
            warnings.append(f"{x['label']} and {y['label']} overlap; they are merged")
    return out


def kept_segments(cuts: list[dict], src_dur: float, min_seg: float) -> list[tuple[float, float]]:
    segs = [(0.0, src_dur)]
    for c in cuts:
        segs = subtract(segs, c["a"], c["b"])
    return [(a, b) for a, b in segs if b - a >= min_seg]


def out_time(segs, t: float) -> float:
    acc = 0.0
    for a, b in segs:
        if t <= a:
            return acc
        if t <= b:
            return acc + t - a
        acc += b - a
    return acc


# ---------------------------------------------------------------- scan

def scan(cfg: dict, words: list[dict], job: Path) -> None:
    n = int(cfg["scan"].get("context_words", 10))
    rules = list(SCAN_RULES) + [("extra", r"\b" + re.escape(t.lower()) + r"\b")
                                for t in cfg["scan"].get("extra_terms") or []]
    # lowercase transcript with a char -> word index map
    text, owner = [], []
    for w in words:
        tok = (w["text"] or w["raw"]).lower()
        text.append(tok)
        owner.extend([w["idx"]] * len(tok))
        text.append(" ")
        owner.append(w["idx"])
    full = "".join(text)
    hits: dict[int, set] = {}
    for cat, rx in rules:
        for m in re.finditer(rx, full):
            hits.setdefault(owner[m.start()], set()).add(cat)
    # group hits a few seconds apart into one line (but never one line longer than ~15 s)
    groups: list[list[int]] = []
    for i in sorted(hits):
        if (groups and words[i]["start"] - words[groups[-1][-1]]["end"] < 4
                and words[i]["end"] - words[groups[-1][0]]["start"] < 15):
            groups[-1].append(i)
        else:
            groups.append([i])
    lines = [f"# Time-sensitive mentions in {cfg['input']} ({len(groups)} spots)",
             "# Checklist only: still read transcript.txt in full. Hits in [brackets].", ""]
    for g in groups:
        i0, i1 = g[0], g[-1]
        cats = sorted(set().union(*(hits[i] for i in g)))
        seg = []
        for w in words[max(0, i0 - n):min(len(words), i1 + n + 1)]:
            t = w["text"] or w["raw"]
            seg.append(f"[{t}]" if w["idx"] in hits else t)
        lines.append(f"{hms(words[i0]['start'])}  ({', '.join(cats)})  {' '.join(seg)}")
    (job / "scan.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines[:60]))
    if len(lines) > 60:
        print(f"... {len(lines) - 60} more in {job / 'scan.txt'}")
    print(f"\nWrote {job / 'scan.txt'}")


# ---------------------------------------------------------------- render

def video_info(src: Path) -> dict:
    info = probe(src)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    if not v:
        die(f"{src} has no video stream")
    if not a:
        die(f"{src} has no audio stream")
    num, den = (v.get("r_frame_rate") or "30/1").split("/")
    fps = float(num) / float(den or 1)
    if fps <= 0 or fps > 120:
        fps = 30.0
    return {"width": int(v["width"]), "height": int(v["height"]), "fps": round(fps, 3)}


def encode(src: Path, segs, out: Path, cfg: dict, draft: bool) -> None:
    join, fmt = cfg["join"], cfg["format"]
    vi = video_info(src)
    fade = max(0.0, float(join.get("audio_fade_ms", 30)) / 1000)
    xfade = join.get("video") == "crossfade" and len(segs) > 1
    xd = float(join.get("crossfade_ms", 300)) / 1000
    if xfade and any(b - a <= xd * 2 for a, b in segs):
        die("a kept section is shorter than twice the crossfade; lower join.crossfade_ms or use \"video\": \"cut\"")
    cmd = ["ffmpeg", "-v", "error", "-stats", "-y"]
    for a, b in segs:
        cmd += ["-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", str(src)]
    fc = []
    scale = ",scale=-2:540" if draft else ""
    for i, (a, b) in enumerate(segs):
        d = b - a
        fc.append(f"[{i}:v:0]fps={vi['fps']},setpts=PTS-STARTPTS,format=yuv420p{scale},setsar=1[v{i}]")
        af = f"[{i}:a:0]aresample=48000,asetpts=PTS-STARTPTS"
        if not xfade and fade > 0 and len(segs) > 1:
            if i > 0:
                af += f",afade=t=in:d={fade:.3f}"
            if i < len(segs) - 1:
                af += f",afade=t=out:st={max(0, d - fade):.3f}:d={fade:.3f}"
        fc.append(af + f"[a{i}]")
    if len(segs) == 1:
        vout, aout = "[v0]", "[a0]"
    elif xfade:
        total = segs[0][1] - segs[0][0]
        vprev, aprev = "[v0]", "[a0]"
        for i in range(1, len(segs)):
            off = total - xd
            fc.append(f"{vprev}[v{i}]xfade=transition=fade:duration={xd:.3f}:offset={off:.3f}[vx{i}]")
            fc.append(f"{aprev}[a{i}]acrossfade=d={xd:.3f}[ax{i}]")
            vprev, aprev = f"[vx{i}]", f"[ax{i}]"
            total += (segs[i][1] - segs[i][0]) - xd
        vout, aout = vprev, aprev
    else:
        fc.append("".join(f"[v{i}][a{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=1[vc][ac]")
        vout, aout = "[vc]", "[ac]"
    cmd += ["-filter_complex", ";".join(fc), "-map", vout, "-map", aout,
            "-c:v", "libx264", "-preset", "ultrafast" if draft else str(fmt["preset"]),
            "-crf", "28" if draft else str(fmt["crf"]), "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "128k" if draft else str(fmt["audio_bitrate"]),
            "-movflags", "+faststart", str(out)]
    out.parent.mkdir(parents=True, exist_ok=True)
    print(f"Rendering {out.name} ({len(segs)} sections, {hms(sum(b - a for a, b in segs))}) ...")
    res = subprocess.run(cmd)
    if res.returncode != 0:
        die("ffmpeg failed (see the message above)")


PREVIEW_FONT_CANDIDATES = ["C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf",
                           "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                           "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]


def _ff_path(p: Path | str) -> str:
    """A path quoted for use inside an ffmpeg filter option."""
    return "'" + str(p).replace("\\", "/").replace(":", "\\:").replace("'", "") + "'"


def encode_labelled_preview(src: Path, joins: list[dict], out: Path, card_s: float = 3.0) -> None:
    """Preview made for a person, not a machine: for every join, a black title card
    ("Cut 3 of 19, what was removed"), then the few seconds BEFORE the cut and the few
    seconds AFTER it, each labelled on screen. Low resolution, never a deliverable."""
    import tempfile
    import textwrap

    vi = video_info(src)
    h = 540
    w = int(round(vi["width"] * h / vi["height"] / 2)) * 2
    fps = vi["fps"]
    font = next((f for f in PREVIEW_FONT_CANDIDATES if Path(f).exists()), None)
    fontopt = f"fontfile={_ff_path(font)}:" if font else ""
    td = Path(tempfile.mkdtemp(prefix="webinar_preview_"))

    def text_file(name: str, text: str) -> str:
        p = td / name
        p.write_text(text, encoding="utf-8")
        return _ff_path(p)

    cmd = ["ffmpeg", "-v", "error", "-stats", "-y"]
    fc, labels, n_in = [], [], 0
    total = len(joins)
    for k, j in enumerate(joins, 1):
        # title card: black video + silence
        cmd += ["-f", "lavfi", "-t", f"{card_s}", "-i", f"color=c=black:s={w}x{h}:r={fps}",
                "-f", "lavfi", "-t", f"{card_s}", "-i", "anullsrc=r=48000:cl=stereo"]
        why = "\n".join(textwrap.wrap(j["why"], 48)[:4])
        t1 = text_file(f"c{k}a.txt", f"CUT {k} of {total}")
        t2 = text_file(f"c{k}b.txt", f"Removed: {why}")
        t3 = text_file(f"c{k}c.txt", f"(original recording at {j['at']})")
        fc.append(f"[{n_in}:v]drawtext={fontopt}textfile={t1}:expansion=none:fontsize=44:fontcolor=white:"
                  f"x=(w-tw)/2:y=h*0.22,drawtext={fontopt}textfile={t2}:expansion=none:fontsize=24:fontcolor=white:"
                  f"line_spacing=8:x=(w-tw)/2:y=h*0.42,drawtext={fontopt}textfile={t3}:expansion=none:fontsize=20:"
                  f"fontcolor=0xBBBBBB:x=(w-tw)/2:y=h*0.80,format=yuv420p,setsar=1[cv{k}]")
        fc.append(f"[{n_in + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo[ca{k}]")
        labels.append(f"[cv{k}][ca{k}]")
        n_in += 2
        for side, (a, b) in (("before", j["before"]), ("after", j["after"])):
            cmd += ["-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", str(src)]
            lab = text_file(f"c{k}{side}.txt", f"CUT {k}: {'BEFORE the cut' if side == 'before' else 'AFTER the cut'}")
            d = b - a
            fade = (f",afade=t=out:st={max(0, d - 0.03):.3f}:d=0.03" if side == "before"
                    else ",afade=t=in:d=0.03")
            fc.append(f"[{n_in}:v:0]fps={fps},setpts=PTS-STARTPTS,scale={w}:{h},setsar=1,"
                      f"drawbox=x=0:y=0:w=iw:h=40:color=black@0.6:t=fill,"
                      f"drawtext={fontopt}textfile={lab}:expansion=none:fontsize=22:"
                      f"fontcolor={'0xFFD84D' if side == 'before' else '0x6EE7B7'}:x=12:y=10,"
                      f"format=yuv420p[v{k}{side}]")
            fc.append(f"[{n_in}:a:0]aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,"
                      f"asetpts=PTS-STARTPTS{fade}[a{k}{side}]")
            labels.append(f"[v{k}{side}][a{k}{side}]")
            n_in += 1
    fc.append("".join(labels) + f"concat=n={len(labels)}:v=1:a=1[vc][ac]")
    # the filter graph goes in a file: on Windows it would overflow the command-line limit
    graph = td / "graph.txt"
    graph.write_text(";\n".join(fc), encoding="utf-8")
    cmd += ["-/filter_complex", str(graph), "-map", "[vc]", "-map", "[ac]",
            "-c:v", "libx264", "-preset", "ultrafast", "-crf", "28", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(out)]
    out.parent.mkdir(parents=True, exist_ok=True)
    print(f"Rendering {out.name} ({total} cuts, labelled) ...")
    res = subprocess.run(cmd)
    if res.returncode != 0:
        die("ffmpeg failed (see the message above)")


def join_sheet(video: Path, join_times: list[float], dur: float) -> Path | None:
    if not join_times:
        return None
    times = []
    for t in join_times[:12]:
        times += [max(0.05, t - 0.5), min(dur - 0.05, t + 0.5)]
    sheet = video.with_name(video.stem + "_joins.jpg")
    cmd = [sys.executable, str(REPO / "scripts" / "contact_sheet.py"), str(video),
           *[f"{t:.2f}" for t in times], "--cols", "4", "--width", "400", "--out", str(sheet)]
    if subprocess.run(cmd).returncode != 0:
        print("WARNING: could not build the joins contact sheet")
        return None
    return sheet


# ---------------------------------------------------------------- main

def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("config", help="path to a job's webinar.json")
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--scan", action="store_true", help="list time-sensitive mentions (dates, live, chat...)")
    mode.add_argument("--plan", action="store_true", help="show every cut in context, no render")
    mode.add_argument("--preview", action="store_true",
                      help="low-res video of only the joins (a few seconds either side of each cut)")
    ap.add_argument("--around", type=float, default=6.0, help="seconds either side of each join in --preview")
    args = ap.parse_args()

    cfg_path = Path(args.config).expanduser().resolve()
    cfg = load_config(cfg_path)
    job = cfg_path.parent
    words = load_words(resolve_path(cfg["words"], job))
    apply_fixes(words, cfg["fixes"])

    if args.scan:
        scan(cfg, words, job)
        return

    if not cfg.get("input"):
        die(f"{cfg_path}: 'input' is missing (path to the recording)")
    src = resolve_path(cfg["input"], job)
    if not src.exists():
        die(f"input video not found: {src}")
    need_tool("ffmpeg")
    src_dur = duration_of(src)

    errors: list[str] = []
    warnings: list[str] = []
    cuts = resolve_cuts(cfg, words, src_dur, errors, warnings, src=src)
    if errors:
        die("webinar.json has problems:\n  - " + "\n  - ".join(errors))
    segs = kept_segments(cuts, src_dur, float(cfg["join"].get("min_segment", 0.5)))
    if not segs:
        die("nothing is left after cutting: check cuts")
    new_dur = sum(b - a for a, b in segs)
    joins_out = [out_time(segs, a) for a, _ in segs[1:]]

    n = 12
    print(f"Source {hms(src_dur)} -> edit {hms(new_dur)}  ({len(cuts)} cuts, {src_dur - new_dur:.1f}s removed)\n")
    for k, c in enumerate(cuts, 1):
        before, inside, after = context(words, c["i0"], c["i1"], n)
        if len(inside) > 400:
            inside = inside[:190] + " ... " + inside[-190:]
        print(f"CUT {k}  {hms(c['a'])} -> {hms(c['b'])}  ({c['b'] - c['a']:.1f}s)  "
              f"{c['why'] or ''}  [at {hms(out_time(segs, c['a']))} in the edit]")
        print(f"   ...{before}")
        print(f"   [REMOVED: {inside}]")
        print(f"   {after}...\n")
    for w in warnings:
        print(f"WARNING: {w}")

    out = resolve_path(cfg.get("output") or f"outbox/{job.name}_v1.mp4", REPO)
    plan = {"source_duration": round(src_dur, 3), "duration": round(new_dur, 3),
            "kept": [[round(a, 3), round(b, 3)] for a, b in segs],
            "cuts": [{"why": c["why"], "from": round(c["a"], 3), "to": round(c["b"], 3),
                      "removed_text": context(words, c["i0"], c["i1"], 0)[1]} for c in cuts],
            "joins_in_output": [round(t, 3) for t in joins_out], "warnings": warnings}
    (job / "cuts.json").write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding="utf-8")

    if args.plan:
        print(f"Plan only. Wrote {job / 'cuts.json'}")
        return

    if args.preview:
        if not cuts:
            die("there are no cuts to preview")
        joins = []
        for i in range(1, len(segs)):
            pa, pb = segs[i - 1]
            na, nb = segs[i]
            whys = [c["why"] for c in cuts if c["a"] >= pb - 0.05 and c["b"] <= na + 0.05 and c["why"]]
            joins.append({"before": (max(pa, pb - args.around), pb), "after": (na, min(nb, na + args.around)),
                          "why": "; ".join(whys) or "(no note)", "at": hms(pb)})
        out = out.with_name(out.stem + "_joins_preview_labelled.mp4")
        encode_labelled_preview(src, joins, out)
        print(f"\nDone: {out}  ({len(joins)} cuts, each = title card, BEFORE, AFTER)")
        return

    if out.exists():
        die(f"{out} already exists. Bump the version in 'output' (never overwrite a version someone has seen).")
    encode(src, segs, out, cfg, draft=False)
    m = video_info(out)
    dur = duration_of(out)
    print(f"\nDone: {out}\n  {m['width']}x{m['height']} @ {m['fps']} fps, {hms(dur)} "
          f"(expected {hms(new_dur)})")
    if abs(dur - new_dur) > 1.0:
        print("WARNING: the output length is off by more than 1 s; check the joins")
    sheet = join_sheet(out, joins_out, dur)
    if sheet:
        print(f"Joins contact sheet: {sheet}")
    plan["output"] = str(out)
    (job / "cuts.json").write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()

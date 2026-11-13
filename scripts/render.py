#!/usr/bin/env python3
"""Config-driven reel renderer: silence cuts, punch-in zooms, word-by-word captions,
motion-graphic callouts, progress bar, SFX and optional ducked music.

    python scripts/render.py jobs/acme_promo/edit.json            # full render
    python scripts/render.py jobs/acme_promo/edit.json --plan     # resolve everything, no render
    python scripts/render.py jobs/acme_promo/edit.json --draft    # fast low-res preview
    python scripts/render.py jobs/acme_promo/edit.json --words    # list words with index + time

All on-screen coordinates (callout x/y, caption margin_v) use a 720x1280 design space;
libass scales them to the real output size (1080x1920 by default).
Times: `at`/`until` are seconds on the OUTPUT timeline (after cuts); `at_src`/`until_src`
are seconds in the RAW footage. Word anchors are the most robust: use `at_word`.
See docs/STYLE-PRESETS.md for every option.
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _common import (PRESETS_DIR, REPO, SFX_DIR, deep_merge, die, duration_of, fmt_time,  # noqa: E402
                     load_json, need_tool, norm_word, probe, resolve_path, run, strip_comments)

PLAY_W, PLAY_H = 720, 1280  # ASS design space

DEFAULTS: dict = {
    "input": None,
    "output": None,
    "words": "words.json",
    "format": {"width": 1080, "height": 1920, "fps": 30, "crf": 19, "preset": "medium",
               "audio_bitrate": "192k"},
    "cut": {"enabled": True, "silence_threshold": 0.28, "padding": 0.08, "tail": 0.6,
            "min_segment": 0.12, "cut_fillers": [], "remove": []},
    "zoom": {"enabled": True, "scale": 1.12, "face_y": 0.30, "pattern": "alternate"},
    "captions": {"enabled": True, "font": "Inter Display Black", "size": 50, "color": "#FFFFFF",
                 "highlight": "#FFD700", "outline_color": "#000000", "outline": 5, "shadow": 2,
                 "words_per_chunk": 3, "uppercase": True, "margin_v": 440, "margin_lr": 50,
                 "break_on_punctuation": True},
    "fixes": {"replace": {}, "drop": [], "by_index": {}},
    "theme": {"font": "Inter Display Black", "glyph_font": "DejaVu Sans", "accent": "#FFD700",
              "box_bg": "#FFFFFF", "box_text": "#000000", "num_color": "#FFFFFF",
              "stamp_bg": "#E83C4A", "stamp_text": "#FFFFFF", "check": "#4AB539", "cross": "#FF3C3C",
              "sizes": {"Box": 46, "Big": 62, "Num": 120, "NumY": 140, "Stamp": 110, "Warn": 72}},
    "callouts": [],
    "callout_defaults": {"duration": 2.5, "fade_out_ms": 160, "animation": "pop"},
    "progress_bar": {"enabled": True, "color": "#FFD700", "height": 10},
    "sfx": {"enabled": True, "dir": "assets/sfx", "whoosh_on_cuts": True, "whoosh_lead": 0.22,
            "whoosh_min_gap": 0.0,
            "volumes": {"whoosh": 0.18, "pop": 0.35, "ding": 0.2, "thump": 0.45},
            "style_sounds": {"Box": "pop", "Big": "ding", "Num": "pop", "NumY": "ding",
                             "Stamp": "thump", "Warn": "thump"},
            "extra": []},
    "music": {"enabled": False, "file": None, "volume": 0.08, "duck": True, "threshold": 0.03,
              "ratio": 8, "attack": 20, "release": 350},
    "audio": {"voice_gain_db": 0, "limit": 0.89},
    "safe_zones": {"top": 0.12, "bottom": 0.30, "callout_max_y": 360},
}

STYLE_Y = {"Box": 250, "Big": 230, "Num": 240, "NumY": 240, "Stamp": 250, "Warn": 250}
STYLE_ROT = {"Stamp": -8}
STYLES = list(STYLE_Y)
GLYPHS = {"✓": "check", "✔": "check", "✕": "cross", "✖": "cross", "✗": "cross"}


# ---------------------------------------------------------------- config

def load_config(path: Path) -> dict:
    user = strip_comments(load_json(path))
    cfg = DEFAULTS
    preset = user.get("preset")
    if preset:
        pf = PRESETS_DIR / f"{preset}.json"
        if not pf.exists():
            names = ", ".join(p.stem for p in PRESETS_DIR.glob("*.json"))
            die(f"preset '{preset}' not found. Available: {names}")
        cfg = deep_merge(cfg, strip_comments(load_json(pf)))
    return deep_merge(cfg, user)


def check_hex(hex_rgb: str) -> str:
    h = str(hex_rgb).lstrip("#")
    if str(hex_rgb).startswith("BRAND_"):
        die(f"color '{hex_rgb}' is a placeholder from presets/brand.json: replace it with the "
            "client's hex code, e.g. #FFD700 (see docs/STYLE-PRESETS.md)")
    if not re.fullmatch(r"[0-9a-fA-F]{6}", h):
        die(f"color '{hex_rgb}' must be a hex RGB value like #FFD700")
    return h


def ass_color(hex_rgb: str, alpha: int = 0) -> str:
    h = check_hex(hex_rgb)
    r, g, b = h[0:2], h[2:4], h[4:6]
    return f"&H{alpha:02X}{b}{g}{r}".upper()


def ass_inline(hex_rgb: str) -> str:
    h = check_hex(hex_rgb)
    return f"&H{h[4:6]}{h[2:4]}{h[0:2]}&".upper()


def ts(t: float) -> str:
    t = max(0.0, t)
    cs = int(round(t * 100))
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


# ---------------------------------------------------------------- words

def load_words(path: Path) -> list[dict]:
    data = load_json(path)
    if isinstance(data, dict) and "words" in data:
        data = data["words"]
    out = []
    for i, x in enumerate(data):
        w = x.get("word", x.get("w"))
        s = x.get("start", x.get("s"))
        e = x.get("end", x.get("e"))
        if w is None or s is None or e is None:
            die(f"{path}: entry {i} needs word/start/end")
        out.append({"idx": i, "raw": str(w).strip(), "text": str(w).strip(),
                    "start": float(s), "end": max(float(e), float(s) + 0.01)})
    if not out:
        die(f"{path} has no words")
    return out


def apply_fixes(words: list[dict], fixes: dict) -> None:
    replace = {norm_word(k): v for k, v in (fixes.get("replace") or {}).items()}
    drop = {norm_word(d) for d in (fixes.get("drop") or [])}
    for w in words:
        key = norm_word(w["raw"])
        if key in drop:
            w["text"] = None
            continue
        if key in replace:
            new = replace[key]
            trail = re.search(r"[.,!?;:]+$", w["raw"])
            if new and trail and not re.search(r"[.,!?;:]$", new):
                new += trail.group(0)
            w["text"] = new or None
    for k, v in (fixes.get("by_index") or {}).items():
        try:
            i = int(k)
            words[i]["text"] = v or None
        except (ValueError, IndexError):
            die(f"fixes.by_index: '{k}' is not a valid word index (0..{len(words) - 1}). "
                "Use --words to list indexes.")


# ---------------------------------------------------------------- timeline

class Timeline:
    def __init__(self, segs: list[tuple[float, float]]):
        self.segs = segs
        self.duration = sum(b - a for a, b in segs)

    def new(self, t: float) -> float:
        acc = 0.0
        for a, b in self.segs:
            if t < a:
                return acc
            if t <= b:
                return acc + (t - a)
            acc += b - a
        return acc

    def kept(self, t: float) -> bool:
        return any(a <= t <= b for a, b in self.segs)

    def cut_points(self) -> list[float]:
        pts, acc = [], 0.0
        for a, b in self.segs[:-1]:
            acc += b - a
            pts.append(acc)
        return pts


def subtract(segs, a, b):
    out = []
    for s, e in segs:
        if e <= a or s >= b:
            out.append((s, e))
            continue
        if s < a:
            out.append((s, a))
        if e > b:
            out.append((b, e))
    return out


class Finder:
    """Find words / phrases in the transcript, with helpful errors."""

    def __init__(self, words: list[dict]):
        self.words = words
        self.tokens = [norm_word(w["text"] or w["raw"]) for w in words]
        self.raw_tokens = [norm_word(w["raw"]) for w in words]

    def find(self, phrase: str, occurrence: int = 1) -> tuple[dict, dict] | str:
        q = [norm_word(p) for p in str(phrase).split() if norm_word(p)]
        if not q:
            return f"'{phrase}' is empty after removing punctuation"
        hits = []
        n = len(q)
        for i in range(len(self.tokens) - n + 1):
            if self.tokens[i:i + n] == q or self.raw_tokens[i:i + n] == q:
                hits.append(i)
        if hits:
            try:
                i = hits[occurrence - 1] if occurrence > 0 else hits[occurrence]
                return self.words[i], self.words[i + n - 1]
            except IndexError:
                where = ", ".join(fmt_time(self.words[i]["start"]) for i in hits)
                return (f"'{phrase}' appears {len(hits)} time(s) (raw times {where}) "
                        f"but occurrence {occurrence} was requested")
        vocab = sorted(set(self.tokens + self.raw_tokens))
        close = difflib.get_close_matches(q[0], vocab, n=6, cutoff=0.6)
        hint = ""
        if close:
            parts = []
            for c in close:
                times = [fmt_time(w["start"]) for w, t in zip(self.words, self.tokens) if t == c][:3]
                parts.append(f"'{c}' ({', '.join(times)})" if times else f"'{c}'")
            hint = " Close matches: " + ", ".join(parts) + "."
        return f"'{phrase}' was not found in the transcript.{hint}"


def build_segments(cfg: dict, words: list[dict], finder: Finder, src_dur: float, errors: list) -> list:
    cut = cfg["cut"]
    fillers = {norm_word(f) for f in cut.get("cut_fillers") or []}
    speech = [w for w in words if norm_word(w["raw"]) not in fillers] or words
    pad, thr = float(cut["padding"]), float(cut["silence_threshold"])
    if cut.get("enabled", True):
        segs = []
        st = max(0.0, speech[0]["start"] - pad)
        prev = speech[0]
        for w in speech[1:]:
            if w["start"] - prev["end"] > thr:
                segs.append((st, prev["end"] + pad))
                st = w["start"] - pad
            prev = w
        segs.append((st, min(src_dur, prev["end"] + float(cut.get("tail", 0.6)))))
        # padding can make neighbours overlap: merge them
        merged = []
        for a, b in segs:
            if merged and a <= merged[-1][1]:
                merged[-1] = (merged[-1][0], max(merged[-1][1], b))
            else:
                merged.append((a, b))
        segs = merged
    else:
        segs = [(0.0, src_dur)]
    for i, r in enumerate(cut.get("remove") or []):
        label = f"cut.remove[{i}]"
        if "from_word" in r:
            hit = finder.find(r["from_word"], int(r.get("occurrence", 1)))
            if isinstance(hit, str):
                errors.append(f"{label}: from_word {hit}")
                continue
            a = hit[0]["start"]
        elif "from" in r:
            a = float(r["from"])
        else:
            errors.append(f"{label}: needs 'from' (raw seconds) or 'from_word'")
            continue
        if "to_word" in r:
            hit = finder.find(r["to_word"], int(r.get("to_occurrence", r.get("occurrence", 1))))
            if isinstance(hit, str):
                errors.append(f"{label}: to_word {hit}")
                continue
            b = hit[1]["end"]
        elif "to" in r:
            b = float(r["to"])
        else:
            errors.append(f"{label}: needs 'to' (raw seconds) or 'to_word'")
            continue
        if b <= a:
            errors.append(f"{label}: the end ({b:.2f}s) is before the start ({a:.2f}s)")
            continue
        segs = subtract(segs, a, b)
    segs = [(a, b) for a, b in segs if b - a >= float(cut.get("min_segment", 0.12))]
    if not segs:
        errors.append("nothing is left after cutting: check cut.remove")
    return segs


# ---------------------------------------------------------------- callouts

def resolve_time(spec: dict, prefix: str, tl: Timeline, finder: Finder, label: str,
                 errors: list, warnings: list, default_edge: str = "start") -> float | None:
    """prefix is 'at' or 'until'. Returns output-timeline seconds or None if not given."""
    word_key = "at_word" if prefix == "at" else "until_word"
    occ_key = "occurrence" if prefix == "at" else "until_occurrence"
    idx_key = f"{prefix}_index"
    edge = spec.get(f"{prefix}_edge", default_edge)
    off = float(spec.get("offset" if prefix == "at" else "until_offset", 0))
    if prefix in spec:
        v = spec[prefix]
        if v == "end":
            return tl.duration
        return float(v) + off
    if f"{prefix}_src" in spec:
        return tl.new(float(spec[f"{prefix}_src"])) + off
    if idx_key in spec:
        try:
            w = finder.words[int(spec[idx_key])]
        except (ValueError, IndexError):
            errors.append(f"{label}: {idx_key} {spec[idx_key]} is out of range")
            return None
        return tl.new(w[edge]) + off
    if word_key in spec:
        occ = int(spec.get(occ_key, 1))
        hit = finder.find(spec[word_key], occ)
        if isinstance(hit, str):
            errors.append(f"{label}: {word_key} {hit}")
            return None
        w = hit[0] if edge == "start" else hit[1]
        if not tl.kept(w[edge]):
            warnings.append(f"{label}: '{spec[word_key]}' falls inside a cut; snapped to the cut point")
        return tl.new(w[edge]) + off
    return None


def escape_text(text: str) -> str:
    return str(text).replace("{", "(").replace("}", ")").replace("\r", "").replace("\n", "\\N")


def glyphify(text: str, theme: dict, primary_hex: str, font: str) -> str:
    out = []
    for ch in text:
        kind = GLYPHS.get(ch)
        if kind:
            out.append(f"{{\\fn{theme['glyph_font']}\\c{ass_inline(theme[kind])}}}{ch}"
                       f"{{\\fn{font}\\c{ass_inline(primary_hex)}}}")
        else:
            out.append(ch)
    return "".join(out)


def build_callouts(cfg, tl, finder, errors, warnings):
    theme, cdef = cfg["theme"], cfg["callout_defaults"]
    sounds, vols = cfg["sfx"]["style_sounds"], cfg["sfx"]["volumes"]
    items = []
    for i, c in enumerate(cfg.get("callouts") or []):
        label = f"callout #{i + 1} '{c.get('text', '')}'"
        if not c.get("text"):
            errors.append(f"callout #{i + 1}: missing 'text'")
            continue
        style = c.get("style", "Box")
        if style not in STYLES:
            errors.append(f"{label}: style '{style}' is not one of {', '.join(STYLES)}")
            continue
        start = resolve_time(c, "at", tl, finder, label, errors, warnings)
        if start is None:
            if not any(k in c for k in ("at", "at_src", "at_index", "at_word")):
                errors.append(f"{label}: needs a start: at_word, at, at_src or at_index")
            continue
        items.append({"i": i, "c": c, "label": label, "style": style, "start": max(0.0, start)})
    items.sort(key=lambda x: x["start"])
    for n, it in enumerate(items):
        c = it["c"]
        end = resolve_time(c, "until", tl, finder, it["label"], errors, warnings)
        if end is None:
            if "duration" in c:
                end = it["start"] + float(c["duration"])
            else:
                nxt = items[n + 1]["start"] if n + 1 < len(items) else tl.duration
                end = min(it["start"] + float(cdef["duration"]), nxt) if nxt > it["start"] + 0.4 \
                    else it["start"] + float(cdef["duration"])
        end = min(end, tl.duration)
        if end - it["start"] < 0.3:
            errors.append(f"{it['label']}: ends {end - it['start']:.2f}s after it starts "
                          f"({fmt_time(it['start'])} -> {fmt_time(end)}); check until_word/duration")
        it["end"] = end
        it["x"] = int(c.get("x", PLAY_W // 2))
        it["y"] = int(c.get("y", STYLE_Y[it["style"]]))
        it["rotate"] = float(c.get("rotate", STYLE_ROT.get(it["style"], 0)))
        snd = c.get("sfx", sounds.get(it["style"], "pop"))
        it["sfx"] = None if snd in (None, False, "none", "") else snd
        it["volume"] = float(c.get("volume", vols.get(it["sfx"], 0.3))) if it["sfx"] else 0
        words = len(str(c["text"]).split())
        if words > 6:
            warnings.append(f"{it['label']}: {words} words; callouts read best at 2-5 words")
        size = int(c.get("size", theme["sizes"][it["style"]]))
        it["size"] = size
        top = it["y"] - size * 0.6
        safe_top = cfg["safe_zones"]["top"] * PLAY_H
        if top < safe_top:
            warnings.append(f"{it['label']}: y={it['y']} puts the top edge near y={top:.0f}, inside "
                            f"the top UI zone (<{safe_top:.0f}); move it down")
        if it["y"] > cfg["safe_zones"]["callout_max_y"]:
            warnings.append(f"{it['label']}: y={it['y']} is below the top band (max "
                            f"{cfg['safe_zones']['callout_max_y']}); check it does not cover the face")
    # overlap check: same band at the same time
    for a, b in zip(items, items[1:]):
        if b["start"] < a["end"] - 0.05 and abs(a["y"] - b["y"]) < 70:
            warnings.append(f"{a['label']} and {b['label']} overlap on screen "
                            f"({fmt_time(b['start'])}); stack them (different y) or shorten the first")
    return items


# ---------------------------------------------------------------- ASS

def build_ass(cfg, words, tl, callouts) -> str:
    cap, th = cfg["captions"], cfg["theme"]
    sizes = th["sizes"]
    font = th["font"]
    styles = [
        ("Cap", cap["font"], cap["size"], ass_color(cap["color"]), ass_color(cap["outline_color"]),
         "&H64000000", 0, 1, cap["outline"], cap["shadow"], 2, cap["margin_lr"], cap["margin_v"]),
        ("Box", font, sizes["Box"], ass_color(th["box_text"]), ass_color(th["box_bg"]), "&H50000000",
         0, 3, 14, 0, 5, 40, 0),
        ("Big", font, sizes["Big"], ass_color(th["box_text"]), ass_color(th["accent"]), "&H50000000",
         0, 3, 16, 0, 5, 40, 0),
        ("Num", font, sizes["Num"], ass_color(th["num_color"]), "&H00000000", "&H78000000",
         0, 1, 7, 4, 5, 40, 0),
        ("NumY", font, sizes["NumY"], ass_color(th["accent"]), "&H00000000", "&H78000000",
         0, 1, 8, 4, 5, 40, 0),
        ("Stamp", font, sizes["Stamp"], ass_color(th["stamp_text"]), ass_color(th["stamp_bg"]),
         "&H00000000", 6, 3, 18, 0, 5, 40, 0),
        ("Warn", font, sizes["Warn"], ass_color(th["box_text"]), ass_color(th["accent"]), "&H00000000",
         2, 3, 16, 0, 5, 40, 0),
        ("Bar", font, 10, ass_color(cfg["progress_bar"]["color"]), "&H00000000", "&H00000000",
         0, 1, 0, 0, 7, 0, 0),
    ]
    lines = [
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {PLAY_W}", f"PlayResY: {PLAY_H}",
        "WrapStyle: 0", "ScaledBorderAndShadow: yes", "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, "
        "Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    ]
    for (name, fnt, size, prim, outl, back, spacing, bs, outline, shadow, align, mlr, mv) in styles:
        lines.append(f"Style: {name},{fnt},{size},{prim},{prim},{outl},{back},0,0,0,0,100,100,"
                     f"{spacing},0,{bs},{outline},{shadow},{align},{mlr},{mlr},{mv},1")
    lines += ["", "[Events]",
              "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    ev = []

    # captions: word-by-word highlight inside chunks of N words
    if cap.get("enabled", True):
        visible = [w for w in words if w["text"] and tl.kept((w["start"] + w["end"]) / 2)]
        groups, g = [], []
        per = int(cap["words_per_chunk"])
        for k, w in enumerate(visible):
            g.append(w)
            nxt = visible[k + 1] if k + 1 < len(visible) else None
            gap_break = nxt is not None and tl.new(nxt["start"]) - tl.new(w["end"]) > 0.6
            punct = cap.get("break_on_punctuation", True) and w["text"][-1] in ".,?!;:"
            if len(g) >= per or punct or gap_break:
                groups.append(g)
                g = []
        if g:
            groups.append(g)
        hl, base = ass_inline(cap["highlight"]), ass_inline(cap["color"])
        for gi, g in enumerate(groups):
            last_end = tl.new(g[-1]["end"]) + 0.3
            end_g = min(tl.new(groups[gi + 1][0]["start"]), last_end + 0.3) if gi + 1 < len(groups) \
                else min(last_end, tl.duration)
            for k, w in enumerate(g):
                s = tl.new(w["start"])
                e = tl.new(g[k + 1]["start"]) if k + 1 < len(g) else end_g
                if e <= s:
                    e = s + 0.05
                parts = []
                for j, y in enumerate(g):
                    t = escape_text(y["text"].upper() if cap.get("uppercase", True) else y["text"])
                    parts.append(f"{{\\c{hl}}}{t}{{\\c{base}}}" if j == k else t)
                ev.append(f"Dialogue: 0,{ts(s)},{ts(e)},Cap,,0,0,0,,{' '.join(parts)}")

    # callouts
    cdef = cfg["callout_defaults"]
    for it in callouts:
        c = it["c"]
        anim = c.get("animation", cdef["animation"])
        tags = f"\\an5\\pos({it['x']},{it['y']})"
        if anim == "pop":
            tags += "\\fscx0\\fscy0\\t(0,140,\\fscx112\\fscy112)\\t(140,230,\\fscx100\\fscy100)"
        if anim in ("pop", "fade"):
            tags += f"\\fad({0 if anim == 'pop' else 120},{int(cdef['fade_out_ms'])})"
        r = it["rotate"]
        if r:
            tags += f"\\frz{r:g}"
        if it["style"] == "Warn" and c.get("shake", True):
            tags += f"\\t(250,330,\\frz{r + 3:g})\\t(330,410,\\frz{r - 3:g})\\t(410,490,\\frz{r:g})"
        if "size" in c:
            tags += f"\\fs{int(c['size'])}"
        prim = {"Num": th["num_color"], "NumY": th["accent"], "Stamp": th["stamp_text"]}.get(
            it["style"], th["box_text"])
        text = glyphify(escape_text(c["text"]), th, prim, font)
        ev.append(f"Dialogue: 2,{ts(it['start'])},{ts(it['end'])},{it['style']},,0,0,0,,{{{tags}}}{text}")

    # progress bar
    pb = cfg["progress_bar"]
    if pb.get("enabled", True):
        h = int(pb.get("height", 10))
        ev.append(f"Dialogue: 3,{ts(0)},{ts(tl.duration)},Bar,,0,0,0,,{{\\pos(0,0)\\clip(0,0,0,{h + 2})"
                  f"\\t(0,{int(tl.duration * 1000)},\\clip(0,0,{PLAY_W},{h + 2}))\\p1}}"
                  f"m 0 0 l {PLAY_W} 0 {PLAY_W} {h} 0 {h}{{\\p0}}")
    return "\n".join(lines + ev) + "\n"


# ---------------------------------------------------------------- SFX list

def build_sfx(cfg, tl, finder, callouts, errors, warnings) -> list[tuple[str, float, float]]:
    s = cfg["sfx"]
    if not s.get("enabled", True):
        return []
    vols = s["volumes"]
    ev = []
    if s.get("whoosh_on_cuts", True):
        last = -99.0
        for t in tl.cut_points():
            if t - last >= float(s.get("whoosh_min_gap", 0)):
                ev.append(("whoosh", t - float(s["whoosh_lead"]), float(vols["whoosh"])))
                last = t
    for it in callouts:
        if it["sfx"]:
            ev.append((it["sfx"], it["start"], it["volume"]))
    for i, x in enumerate(s.get("extra") or []):
        label = f"sfx.extra[{i}]"
        t = resolve_time(x, "at", tl, finder, label, errors, warnings)
        if t is None:
            if not any(k in x for k in ("at", "at_src", "at_index", "at_word")):
                errors.append(f"{label}: needs at_word, at, at_src or at_index")
            continue
        snd = x.get("sound", "ding")
        ev.append((snd, t, float(x.get("volume", vols.get(snd, 0.3)))))
    return [(n, max(0.0, t), v) for n, t, v in ev if t < tl.duration]


# ---------------------------------------------------------------- ffmpeg

def ffmpeg_major() -> int:
    out = run(["ffmpeg", "-version"]).stdout
    m = re.search(r"ffmpeg version n?(\d+)", out)
    return int(m.group(1)) if m else 6


def render(cfg, cfg_path: Path, job: Path, tl: Timeline, ass_text: str, sfx_events, draft: bool):
    fmt = cfg["format"]
    W, H = int(fmt["width"]), int(fmt["height"])
    crf, preset = int(fmt["crf"]), fmt["preset"]
    if draft:
        W, H, crf, preset = W // 2 // 2 * 2, H // 2 // 2 * 2, 26, "veryfast"
    fps = int(fmt["fps"])
    src = resolve_path(cfg["input"], cfg_path.parent)
    out = resolve_path(cfg["output"], cfg_path.parent) if cfg.get("output") else REPO / "outbox" / f"{job.name}_v1.mp4"
    if draft:
        out = out.with_name(out.stem + "_draft.mp4")
    out.parent.mkdir(parents=True, exist_ok=True)

    info = probe(src)
    if not any(st.get("codec_type") == "audio" for st in info.get("streams", [])):
        die(f"{src.name} has no audio track")

    (job / "captions.ass").write_text(ass_text, encoding="utf-8")
    inputs = ["-i", str(src)]
    fc = []
    z = cfg["zoom"]
    n = len(tl.segs)
    for i, (a, b) in enumerate(tl.segs):
        zoom = ""
        pattern = z.get("pattern", "alternate")
        on = z.get("enabled", True) and (pattern == "all" or (pattern == "alternate" and i % 2 == 1))
        if on:
            zs, fy = float(z["scale"]), float(z["face_y"])
            zoom = (f",scale=trunc(iw*{zs}/2)*2:-2,crop={W}:{H}:(iw-{W})/2:(ih-{H})*{fy}")
        d = b - a
        fc.append(f"[0:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS,fps={fps},"
                  f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}{zoom},setsar=1[v{i}]")
        fc.append(f"[0:a]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS,"
                  f"afade=t=in:d=0.01,afade=t=out:st={max(0, d - 0.012):.3f}:d=0.012[a{i}]")
    fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][voice0]")

    fonts_dir = REPO / "fonts"
    ass_opt = "ass=filename=captions.ass"
    if fonts_dir.exists() and any(fonts_dir.glob("*.[ot]tf")):
        try:
            rel = Path(__import__("os").path.relpath(fonts_dir, job)).as_posix()
            ass_opt += f":fontsdir={rel}"
        except ValueError:
            pass
    fc.append(f"[vc]{ass_opt}[vo]")

    a = cfg["audio"]
    fc.append(f"[voice0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
              f"volume={float(a.get('voice_gain_db', 0))}dB[voice]")
    mix = ["[voice]"]
    k = 1
    if sfx_events:
        sfx_dir = resolve_path(cfg["sfx"]["dir"], cfg_path.parent)
        names = sorted({e[0] for e in sfx_events})
        missing = [nm for nm in names if not (sfx_dir / f"{nm}.wav").exists()]
        if missing and sfx_dir == SFX_DIR:
            from make_sfx import ensure_all
            ensure_all()
            missing = [nm for nm in names if not (sfx_dir / f"{nm}.wav").exists()]
        if missing:
            die(f"missing SFX files in {sfx_dir}: {', '.join(m + '.wav' for m in missing)}. "
                "Run: python scripts/make_sfx.py")
        labels = []
        for nm in names:
            evs = [e for e in sfx_events if e[0] == nm]
            inputs += ["-i", str(sfx_dir / f"{nm}.wav")]
            outs = [f"[{nm}{j}]" for j in range(len(evs))]
            fc.append(f"[{k}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
                      f"asplit={len(evs)}{''.join(outs)}" if len(evs) > 1 else
                      f"[{k}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo{outs[0]}")
            for j, (_, t, v) in enumerate(evs):
                ms = int(t * 1000)
                fc.append(f"[{nm}{j}]adelay={ms}|{ms},volume={v}[{nm}d{j}]")
                labels.append(f"[{nm}d{j}]")
            k += 1
        if len(labels) == 1:
            fc.append(f"{labels[0]}anull[fx]")
        else:
            fc.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest[fx]")
        mix.append("[fx]")

    m = cfg["music"]
    if m.get("enabled") and m.get("file"):
        mf = resolve_path(m["file"], cfg_path.parent)
        if not mf or not mf.exists():
            die(f"music file not found: {m['file']}")
        inputs += ["-stream_loop", "-1", "-i", str(mf)]
        fc.append(f"[{k}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
                  f"volume={float(m['volume'])}[mus0]")
        if m.get("duck", True):
            fc.append("[voice]asplit=2[voicem][voicesc]")
            mix[0] = "[voicem]"
            fc.append(f"[mus0][voicesc]sidechaincompress=threshold={float(m['threshold'])}:"
                      f"ratio={float(m['ratio'])}:attack={float(m['attack'])}:"
                      f"release={float(m['release'])}[mus]")
        else:
            fc.append("[mus0]anull[mus]")
        mix.append("[mus]")
        k += 1

    if len(mix) > 1:
        fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:duration=first:normalize=0,"
                  f"alimiter=limit={float(a.get('limit', 0.89))}[ao]")
    else:
        fc.append(f"{mix[0]}alimiter=limit={float(a.get('limit', 0.89))}[ao]")

    graph_file = job / "filtergraph.txt"
    graph_file.write_text(";\n".join(fc), encoding="utf-8")
    graph_flag = ["-/filter_complex", graph_file.name] if ffmpeg_major() >= 7 else \
        ["-filter_complex_script", graph_file.name]
    cmd = ["ffmpeg", "-hide_banner", "-v", "error", "-y", *inputs, *graph_flag,
           "-map", "[vo]", "-map", "[ao]", "-c:v", "libx264", "-preset", preset, "-crf", str(crf),
           "-pix_fmt", "yuv420p", "-r", str(fps), "-c:a", "aac", "-b:a", fmt["audio_bitrate"],
           "-ar", "48000", "-movflags", "+faststart", "-t", f"{tl.duration:.3f}", str(out)]
    print(f"Rendering {out.name} ({W}x{H}, {tl.duration:.1f}s, {n} segments, "
          f"{len(sfx_events)} sfx) ...")
    run(cmd, cwd=job)
    return out


def measure(out: Path) -> dict:
    info = probe(out)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), {})
    res = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(out), "-map", "0:a",
               "-af", "ebur128=peak=true", "-f", "null", "-"])
    txt = res.stderr
    summary = txt[txt.rfind("Summary:"):] if "Summary:" in txt else txt
    lufs = re.search(r"I:\s+(-?[\d.]+) LUFS", summary)
    peak = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summary)
    return {"width": v.get("width"), "height": v.get("height"), "fps": v.get("r_frame_rate"),
            "duration": round(float(info["format"]["duration"]), 2),
            "lufs": float(lufs.group(1)) if lufs else None,
            "true_peak_dbfs": peak.group(1) if peak else None}


# ---------------------------------------------------------------- main

def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("config", help="path to a job's edit.json")
    ap.add_argument("--plan", action="store_true", help="resolve cuts/callouts and print the plan, no render")
    ap.add_argument("--draft", action="store_true", help="fast half-resolution render (*_draft.mp4)")
    ap.add_argument("--words", action="store_true", help="list transcript words with index and time")
    args = ap.parse_args()

    cfg_path = Path(args.config).expanduser().resolve()
    cfg = load_config(cfg_path)
    job = cfg_path.parent
    words_path = resolve_path(cfg["words"], job)
    words = load_words(words_path)
    apply_fixes(words, cfg["fixes"])

    if args.words:
        for w in words:
            fixed = "" if w["text"] == w["raw"] else f"  -> {w['text'] or '(dropped)'}"
            print(f"{w['idx']:4d}  {fmt_time(w['start'])}  {w['raw']}{fixed}")
        return

    if not cfg.get("input"):
        die(f"{cfg_path}: 'input' is missing (path to the raw video)")
    src = resolve_path(cfg["input"], job)
    if not src.exists():
        die(f"input video not found: {src}")
    need_tool("ffmpeg")
    src_dur = duration_of(src)

    errors: list[str] = []
    warnings: list[str] = []
    finder = Finder(words)
    tl = Timeline(build_segments(cfg, words, finder, src_dur, errors))
    callouts = build_callouts(cfg, tl, finder, errors, warnings) if tl.segs else []
    sfx_events = build_sfx(cfg, tl, finder, callouts, errors, warnings) if tl.segs else []
    if errors:
        die("the edit config has problems:\n  - " + "\n  - ".join(errors))

    print(f"Source {fmt_time(src_dur)} -> edit {fmt_time(tl.duration)} "
          f"({len(tl.segs)} segments, {src_dur - tl.duration:.1f}s removed)")
    print("Callouts:")
    for it in callouts:
        print(f"  {fmt_time(it['start'])}-{fmt_time(it['end'])}  {it['style']:<5} y={it['y']:<4} "
              f"{it['sfx'] or '-':<6} {it['c']['text']}")
    if not callouts:
        print("  (none)")
    for w in warnings:
        print(f"WARNING: {w}")

    timeline = {
        "duration": round(tl.duration, 3),
        "segments": [[round(a, 3), round(b, 3)] for a, b in tl.segs],
        "cut_points": [round(t, 3) for t in tl.cut_points()],
        "callouts": [{"text": it["c"]["text"], "style": it["style"], "start": round(it["start"], 2),
                      "end": round(it["end"], 2), "y": it["y"]} for it in callouts],
        "sfx": [{"sound": n, "at": round(t, 2), "volume": v} for n, t, v in sfx_events],
        "warnings": warnings,
    }
    ass_text = build_ass(cfg, words, tl, callouts)
    if args.plan:
        (job / "timeline.json").write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
        (job / "captions.ass").write_text(ass_text, encoding="utf-8")
        print(f"\nPlan only. Wrote {job / 'timeline.json'} and captions.ass")
        return

    out = render(cfg, cfg_path, job, tl, ass_text, sfx_events, args.draft)
    m = measure(out)
    timeline["output"] = str(out)
    timeline["measured"] = m
    (job / "timeline.json").write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nDone: {out}")
    print(f"  {m['width']}x{m['height']} @ {m['fps']} fps, {m['duration']}s, "
          f"loudness {m['lufs']} LUFS, true peak {m['true_peak_dbfs']} dBFS")
    print(f"QA: python scripts/contact_sheet.py \"{out}\" --timeline \"{job / 'timeline.json'}\" --guides")


if __name__ == "__main__":
    main()

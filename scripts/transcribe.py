#!/usr/bin/env python3
"""Transcribe a video with word-level timestamps (faster-whisper, runs locally).

    python scripts/transcribe.py inbox/acme_spring-promo_raw.mov
    python scripts/transcribe.py inbox/clip.mov --lang en --model medium --preset punchy-ad

Writes to jobs/<name>/ (or --job DIR):
    words.json       [{"word": "Hello", "start": 0.12, "end": 0.40}, ...]
    transcript.txt   readable transcript, one line per phrase, with timestamps
    edit.json        a starter config for render.py (only if it does not exist yet)
"""
from __future__ import annotations

import argparse
import json
import sys
import tempfile
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _common import PRESETS_DIR, REPO, die, fmt_time, need_tool, run  # noqa: E402


def job_name_for(video: Path) -> str:
    stem = video.stem
    for suffix in ("_raw", "-raw", "_RAW"):
        if stem.endswith(suffix):
            stem = stem[: -len(suffix)]
    return stem


def load_audio_16k(video: Path):
    """Decode to 16 kHz mono with ffmpeg and return a float32 numpy array.

    We pass an array (not a path) to faster-whisper on purpose: some versions of
    the `av` package it uses break when given a file path.
    """
    import numpy as np

    need_tool("ffmpeg")
    with tempfile.TemporaryDirectory() as td:
        wav = Path(td) / "audio16k.wav"
        run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000",
             "-c:a", "pcm_s16le", str(wav)])
        with wave.open(str(wav)) as w:
            raw = w.readframes(w.getnframes())
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", help="path to the raw video")
    ap.add_argument("--job", help="job folder (default: jobs/<video name>)")
    ap.add_argument("--lang", help="language code, e.g. en, es, pt (default: auto-detect)")
    ap.add_argument("--model", default="small",
                    help="whisper model: tiny, base, small (default), medium, large-v3")
    ap.add_argument("--preset", default="punchy-ad", help="preset for the starter edit.json")
    ap.add_argument("--prompt", help="optional initial prompt: brand names / jargon to help spelling")
    args = ap.parse_args()

    video = Path(args.video).expanduser().resolve()
    if not video.exists():
        die(f"video not found: {video}")
    job = Path(args.job).resolve() if args.job else REPO / "jobs" / job_name_for(video)
    job.mkdir(parents=True, exist_ok=True)

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        die("faster-whisper is not installed. Run: python -m pip install -r requirements.txt")

    print(f"Decoding audio from {video.name} ...")
    audio = load_audio_16k(video)
    if audio.size == 0:
        die("the video has no audio track (or it is silent).")
    print(f"Loading whisper model '{args.model}' (first run downloads it) ...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    print("Transcribing ...")
    segments, info = model.transcribe(
        audio, language=args.lang, word_timestamps=True, vad_filter=False,
        initial_prompt=args.prompt,
    )
    words, lines = [], []
    for seg in segments:
        seg_words = [w for w in (seg.words or []) if w.word.strip()]
        for w in seg_words:
            words.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)})
        if seg_words:
            lines.append(f"[{fmt_time(seg.start)}] {seg.text.strip()}")
    if not words:
        die("no speech was found in the audio.")

    (job / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0), encoding="utf-8")
    header = (f"# {video.name} | language: {info.language} ({info.language_probability:.0%}) | "
              f"{len(words)} words | {fmt_time(words[-1]['end'])}\n")
    (job / "transcript.txt").write_text(header + "\n".join(lines) + "\n", encoding="utf-8")

    edit = job / "edit.json"
    if not edit.exists():
        preset_file = PRESETS_DIR / f"{args.preset}.json"
        if not preset_file.exists():
            die(f"preset not found: {preset_file}")
        try:
            rel_in = video.relative_to(REPO).as_posix()
        except ValueError:
            rel_in = str(video)
        starter = {
            "preset": args.preset,
            "input": rel_in,
            "output": f"outbox/{job.name}_v1.mp4",
            "words": "words.json",
            "fixes": {"replace": {}, "drop": [], "by_index": {}},
            "cut": {"remove": []},
            "callouts": [],
        }
        edit.write_text(json.dumps(starter, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"\nLanguage: {info.language} ({info.language_probability:.0%})  Words: {len(words)}")
    print(f"Job folder: {job}")
    print("  words.json, transcript.txt, edit.json")
    print("Next: review transcript.txt, then edit edit.json and run:")
    print(f"  python scripts/render.py {job / 'edit.json'} --plan")


if __name__ == "__main__":
    main()

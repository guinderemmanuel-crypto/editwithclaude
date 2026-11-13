#!/usr/bin/env python3
"""End-to-end self-test on a synthetic clip (no camera footage, no speech needed).

    python scripts/selftest.py          # fast half-resolution render
    python scripts/selftest.py --full   # full 1080x1920 render

It builds a 9:16 test-pattern video whose audio is a tone burst per "word" of the
example script (examples/words.example.json), then renders examples/edit.example.json
against it and writes a contact sheet. If this works, the machine is ready.
Output: jobs/_selftest/
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _common import REPO, die, need_tool, run  # noqa: E402

SR = 48000


def write_tone_track(words: list[dict], dur: float, path: Path) -> None:
    import numpy as np

    n = int(dur * SR)
    audio = np.zeros(n, dtype=np.float32)
    for i, w in enumerate(words):
        a, b = int(w["start"] * SR), int(w["end"] * SR)
        t = np.arange(b - a) / SR
        f = 180 + 40 * (i % 5)
        env = np.minimum(1, np.minimum(t, t[::-1]) / 0.02)
        audio[a:b] += 0.3 * env * (np.sin(2 * math.pi * f * t) + 0.3 * np.sin(4 * math.pi * f * t))
    pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--full", action="store_true", help="full-resolution render instead of draft")
    args = ap.parse_args()
    need_tool("ffmpeg")

    job = REPO / "jobs" / "_selftest"
    job.mkdir(parents=True, exist_ok=True)
    words = json.loads((REPO / "examples" / "words.example.json").read_text(encoding="utf-8"))
    dur = words[-1]["end"] + 1.0
    (job / "words.json").write_text(json.dumps(words, indent=0), encoding="utf-8")

    wav = job / "tones.wav"
    write_tone_track(words, dur, wav)
    clip = job / "selftest_raw.mp4"
    print("Building synthetic 9:16 clip ...")
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
         f"testsrc2=size=1080x1920:rate=30:duration={dur:.2f}", "-i", str(wav),
         "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac",
         "-shortest", str(clip)])

    cfg = json.loads((REPO / "examples" / "edit.example.json").read_text(encoding="utf-8"))
    cfg["input"] = str(clip)
    cfg["output"] = str(job / "selftest_v1.mp4")
    (job / "edit.json").write_text(json.dumps(cfg, indent=2, ensure_ascii=False), encoding="utf-8")

    py = sys.executable
    cmd = [py, str(REPO / "scripts" / "render.py"), str(job / "edit.json")]
    if not args.full:
        cmd.append("--draft")
    if subprocess.run(cmd).returncode != 0:
        die("render failed (see above)")
    out = job / ("selftest_v1_draft.mp4" if not args.full else "selftest_v1.mp4")
    if subprocess.run([py, str(REPO / "scripts" / "contact_sheet.py"), str(out),
                       "--timeline", str(job / "timeline.json"), "--guides"]).returncode != 0:
        die("contact sheet failed (see above)")
    print(f"\nSelf-test passed. Open {out} and {out.with_name(out.stem + '_sheet.jpg')}")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Grab frames from a video and stack them into one labelled JPG for visual QA.

    python scripts/contact_sheet.py outbox/acme_promo_v1.mp4                 # 8 evenly spaced frames
    python scripts/contact_sheet.py outbox/acme_promo_v1.mp4 0.5 3 12.4 0:31 # specific times
    python scripts/contact_sheet.py outbox/acme_promo_v1.mp4 --timeline jobs/acme_promo/timeline.json --guides

--timeline grabs the middle of every callout (plus the first and last frame).
--guides shades the zones the Instagram/TikTok UI covers (top 12%, bottom 30%).
"""
from __future__ import annotations

import argparse
import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _common import die, duration_of, fmt_time, need_tool, run  # noqa: E402


def parse_time(s: str) -> float:
    if ":" in s:
        m, sec = s.split(":", 1)
        return int(m) * 60 + float(sec)
    return float(s)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("times", nargs="*", help="seconds or mm:ss")
    ap.add_argument("--timeline", help="timeline.json written by render.py")
    ap.add_argument("-n", type=int, default=8, help="number of evenly spaced frames (default 8)")
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--width", type=int, default=270, help="width of each thumbnail in px")
    ap.add_argument("--guides", action="store_true", help="shade the UI safe zones")
    ap.add_argument("--top", type=float, default=0.12, help="top UI zone fraction (default 0.12)")
    ap.add_argument("--bottom", type=float, default=0.30, help="bottom UI zone fraction (default 0.30)")
    ap.add_argument("--out", help="output jpg (default: <video>_sheet.jpg)")
    args = ap.parse_args()

    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        die("Pillow is not installed. Run: python -m pip install -r requirements.txt")
    need_tool("ffmpeg")
    video = Path(args.video).expanduser().resolve()
    if not video.exists():
        die(f"video not found: {video}")
    dur = duration_of(video)

    labels: dict[float, str] = {}
    if args.timeline:
        tl = json.loads(Path(args.timeline).read_text(encoding="utf-8"))
        labels[0.3] = "start"
        for c in tl.get("callouts", []):
            mid = min(c["start"] + 0.45, (c["start"] + c["end"]) / 2)
            labels[round(mid, 2)] = c["text"]
        labels[max(0.0, dur - 0.5)] = "end"
    for t in args.times:
        labels[parse_time(t)] = ""
    if not labels:
        step = dur / args.n
        for i in range(args.n):
            labels[round(step * (i + 0.5), 2)] = ""
    times = sorted(t for t in labels if t < dur)

    thumbs = []
    with tempfile.TemporaryDirectory() as td:
        for i, t in enumerate(times):
            f = Path(td) / f"f{i:03d}.png"
            run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1",
                 "-vf", f"scale={args.width}:-2", str(f)])
            if f.exists():
                thumbs.append((t, Image.open(f).convert("RGB")))
    if not thumbs:
        die("no frames could be grabbed")

    tw, th = thumbs[0][1].size
    label_h = 34
    cols = min(args.cols, len(thumbs))
    rows = (len(thumbs) + cols - 1) // cols
    gap = 6
    sheet = Image.new("RGB", (cols * (tw + gap) + gap, rows * (th + label_h + gap) + gap), (24, 24, 24))
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 13)
    except OSError:
        font = ImageFont.load_default()
    for n, (t, im) in enumerate(thumbs):
        if args.guides:
            ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
            d = ImageDraw.Draw(ov)
            d.rectangle([0, 0, tw, int(th * args.top)], fill=(255, 0, 80, 70))
            d.rectangle([0, int(th * (1 - args.bottom)), tw, th], fill=(255, 0, 80, 70))
            im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")
        x = gap + (n % cols) * (tw + gap)
        y = gap + (n // cols) * (th + label_h + gap)
        sheet.paste(im, (x, y))
        d = ImageDraw.Draw(sheet)
        text = f"{fmt_time(t)}  {labels.get(t, '')}"
        while len(text) > 8 and d.textlength(text, font=font) > tw - 8:
            text = text[:-2] + "…"
        d.text((x + 4, y + th + 4), text, fill=(235, 235, 235), font=font)
    out = Path(args.out) if args.out else video.with_name(video.stem + "_sheet.jpg")
    sheet.save(out, quality=88)
    print(f"wrote {out}  ({len(thumbs)} frames: {', '.join(fmt_time(t) for t, _ in thumbs)})")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Generate the sound effects in assets/sfx/ with ffmpeg's built-in synthesizers.

Everything is synthesized, so there are no licensing issues. Run once after setup:
    python scripts/make_sfx.py            # writes whoosh, pop, ding, thump .wav
    python scripts/make_sfx.py --force    # regenerate even if the files exist
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _common import SFX_DIR, need_tool, run  # noqa: E402

SR = 48000

# name -> (lavfi input graph, extra audio filter chain)
RECIPES = {
    # Pink noise swept through a band, exponential fade in 0.28 s / out 0.17 s.
    "whoosh": (
        f"anoisesrc=color=pink:amplitude=0.6:sample_rate={SR}:duration=0.45",
        "highpass=f=500,lowpass=f=5000,"
        "afade=t=in:st=0:d=0.28:curve=exp,afade=t=out:st=0.28:d=0.17:curve=exp",
    ),
    # Fast downward pitch blip.
    "pop": (
        f"aevalsrc='0.8*sin(2*PI*t*(900*exp(-t*40)+250))*exp(-t*35)':s={SR}:d=0.15",
        "anull",
    ),
    # Two bell partials (E6 + B6) with a 0.6 s exponential decay.
    "ding": (
        f"sine=f=1318:sample_rate={SR}:duration=0.6[a];sine=f=1975:sample_rate={SR}:duration=0.6[b];"
        "[a][b]amix=inputs=2:normalize=0,volume=0.45",
        "afade=t=out:st=0:d=0.6:curve=exp",
    ),
    # Low body hit: brown noise + 70 Hz sine, lowpassed.
    "thump": (
        f"anoisesrc=color=brown:amplitude=0.7:sample_rate={SR}:duration=0.25[n];"
        f"sine=f=70:sample_rate={SR}:duration=0.25[s];[n][s]amix=inputs=2:normalize=0",
        "lowpass=f=300,afade=t=out:st=0.05:d=0.2:curve=exp",
    ),
}


def make(name: str, out_dir: Path = SFX_DIR) -> Path:
    src, chain = RECIPES[name]
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"{name}.wav"
    graph = f"{src},{chain},aformat=sample_rates={SR}:channel_layouts=stereo"
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", graph,
         "-c:a", "pcm_s16le", str(out)])
    return out


def ensure_all(force: bool = False) -> list[Path]:
    need_tool("ffmpeg")
    made = []
    for name in RECIPES:
        p = SFX_DIR / f"{name}.wav"
        if force or not p.exists():
            made.append(make(name))
    return made


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--force", action="store_true", help="overwrite existing files")
    args = ap.parse_args()
    made = ensure_all(args.force)
    for p in made:
        print(f"wrote {p}")
    if not made:
        print(f"All SFX already exist in {SFX_DIR} (use --force to regenerate).")


if __name__ == "__main__":
    main()

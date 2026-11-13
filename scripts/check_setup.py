#!/usr/bin/env python3
"""Check that this machine can run the pipeline, and print how to fix what is missing.

    python scripts/check_setup.py
"""
from __future__ import annotations

import glob
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OS = {"Darwin": "mac", "Windows": "windows"}.get(platform.system(), "linux")

FIX = {
    "ffmpeg": {
        "mac": "brew install ffmpeg",
        "windows": "winget install Gyan.FFmpeg   (or: choco install ffmpeg-full), then open a NEW terminal",
        "linux": "sudo apt install ffmpeg",
    },
    "libass": {
        "mac": "brew reinstall ffmpeg   (Homebrew's ffmpeg includes libass)",
        "windows": "winget install Gyan.FFmpeg   (the gyan.dev builds include libass)",
        "linux": "sudo apt install ffmpeg   (Ubuntu/Debian builds include libass)",
    },
    "python": {
        "mac": "brew install python@3.12",
        "windows": "winget install Python.Python.3.12",
        "linux": "sudo apt install python3 python3-pip",
    },
    "inter": {
        "mac": "brew install --cask font-inter   (or download from https://rsms.me/inter/ and "
               "double-click extras/otf/InterDisplay-Black.otf -> Install)",
        "windows": "download https://rsms.me/inter/ , unzip, right-click extras/otf/InterDisplay-Black.otf "
                   "-> Install for all users  (or copy it into this repo's fonts/ folder)",
        "linux": "download https://rsms.me/inter/ and copy the .otf files to ~/.local/share/fonts, "
                 "then run fc-cache -f",
    },
    "dejavu": {
        "mac": "brew install --cask font-dejavu",
        "windows": "download https://dejavu-fonts.github.io/ , right-click DejaVuSans.ttf -> Install "
                   "(or copy it into this repo's fonts/ folder)",
        "linux": "sudo apt install fonts-dejavu-core",
    },
}

ok_all = True


def report(ok: bool, what: str, fix: str | None = None, warn: bool = False) -> None:
    global ok_all
    mark = "OK  " if ok else ("WARN" if warn else "FAIL")
    print(f"[{mark}] {what}")
    if not ok and fix:
        print(f"       fix: {fix}")
    if not ok and not warn:
        ok_all = False


def font_dirs() -> list[Path]:
    home = Path.home()
    dirs = [REPO / "fonts"]
    if OS == "mac":
        dirs += [home / "Library/Fonts", Path("/Library/Fonts"), Path("/System/Library/Fonts")]
    elif OS == "windows":
        dirs += [Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts",
                 Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft/Windows/Fonts"]
    else:
        dirs += [home / ".local/share/fonts", home / ".fonts", Path("/usr/share/fonts"),
                 Path("/usr/local/share/fonts")]
    return dirs


def has_font(patterns: list[str], family: str) -> bool:
    if shutil.which("fc-list"):
        try:
            out = subprocess.run(["fc-list", ":", "family"], capture_output=True, text=True).stdout
            if family.lower() in out.lower():
                return True
        except OSError:
            pass
    for d in font_dirs():
        for p in patterns:
            if glob.glob(str(d / "**" / p), recursive=True):
                return True
    return False


def main() -> None:
    print(f"editwithclaude setup check ({platform.system()} {platform.release()}, Python "
          f"{platform.python_version()})\n")

    report(sys.version_info >= (3, 10), "Python 3.10 or newer", FIX["python"][OS])

    ff = shutil.which("ffmpeg")
    report(bool(ff), "ffmpeg on PATH", FIX["ffmpeg"][OS])
    report(bool(shutil.which("ffprobe")), "ffprobe on PATH", FIX["ffmpeg"][OS])
    if ff:
        filters = subprocess.run([ff, "-hide_banner", "-filters"], capture_output=True, text=True).stdout
        names = {line.split()[1] for line in filters.splitlines() if len(line.split()) > 2}
        report("ass" in names, "ffmpeg has libass (the 'ass' filter, needed for captions)", FIX["libass"][OS])
        for f in ("sidechaincompress", "alimiter", "amix", "adelay"):
            report(f in names, f"ffmpeg filter '{f}'", FIX["ffmpeg"][OS])
        enc = subprocess.run([ff, "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
        report("libx264" in enc, "ffmpeg has libx264 (H.264 encoder)", FIX["libass"][OS])

    pip = f"{Path(sys.executable).name} -m pip install -r requirements.txt"
    for mod, label in (("faster_whisper", "faster-whisper"), ("numpy", "numpy"), ("PIL", "Pillow")):
        try:
            __import__(mod)
            report(True, f"Python package {label}")
        except ImportError:
            report(False, f"Python package {label}", pip)

    report(has_font(["InterDisplay-Black.*", "Inter*Display*Black*"], "Inter Display"),
           "Font: Inter Display Black (captions and callouts)", FIX["inter"][OS])
    report(has_font(["DejaVuSans.ttf"], "DejaVu Sans"),
           "Font: DejaVu Sans (check/cross glyphs)", FIX["dejavu"][OS])

    sfx = REPO / "assets" / "sfx"
    missing = [n for n in ("whoosh", "pop", "ding", "thump") if not (sfx / f"{n}.wav").exists()]
    report(not missing, "Sound effects in assets/sfx/",
           f"{Path(sys.executable).name} scripts/make_sfx.py", warn=True)

    report(bool(shutil.which("claude")), "Claude Code CLI ('claude' on PATH)",
           "see docs/SETUP.md step 1", warn=True)

    print("\nAll good. Drop a video in inbox/ and ask Claude to edit it." if ok_all
          else "\nFix the FAIL lines above, then run this check again.")
    sys.exit(0 if ok_all else 1)


if __name__ == "__main__":
    main()

"""Shared helpers for the editwithclaude scripts (no third-party imports here)."""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PRESETS_DIR = REPO / "presets"
SFX_DIR = REPO / "assets" / "sfx"


def die(msg: str, code: int = 1) -> None:
    print(f"\nERROR: {msg}\n", file=sys.stderr)
    sys.exit(code)


def need_tool(name: str) -> str:
    path = shutil.which(name)
    if not path:
        die(f"'{name}' was not found on your PATH. Run: python scripts/check_setup.py")
    return path


def run(cmd: list[str], cwd: Path | None = None, quiet: bool = False) -> subprocess.CompletedProcess:
    res = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        tail = "\n".join(res.stderr.strip().splitlines()[-25:])
        die(f"command failed ({cmd[0]}):\n{tail}")
    return res


def probe(path: Path) -> dict:
    need_tool("ffprobe")
    res = run(["ffprobe", "-v", "error", "-show_entries",
               "format=duration:stream=codec_type,width,height,r_frame_rate:stream_tags=rotate",
               "-of", "json", str(path)])
    return json.loads(res.stdout)


def duration_of(path: Path) -> float:
    return float(probe(path)["format"]["duration"])


def norm_word(w: str) -> str:
    """Lowercase and strip surrounding punctuation, for matching."""
    return re.sub(r"^[^\w%$#@&+]+|[^\w%$#@&+]+$", "", w.lower())


def resolve_path(p: str | None, base: Path) -> Path | None:
    """Absolute paths stay; relative ones are tried against `base` then the repo root."""
    if not p:
        return None
    q = Path(p).expanduser()
    if q.is_absolute():
        return q
    for root in (base, REPO, Path.cwd()):
        if (root / q).exists():
            return (root / q).resolve()
    return (REPO / q).resolve()


def deep_merge(a: dict, b: dict) -> dict:
    out = dict(a)
    for k, v in b.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = deep_merge(out[k], v)
        else:
            out[k] = v
    return out


def strip_comments(obj):
    """Keys starting with '_' are comments in our JSON files."""
    if isinstance(obj, dict):
        return {k: strip_comments(v) for k, v in obj.items() if not k.startswith("_")}
    if isinstance(obj, list):
        return [strip_comments(x) for x in obj]
    return obj


def load_json(path: Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        die(f"file not found: {path}")
    except json.JSONDecodeError as e:
        die(f"{path} is not valid JSON (line {e.lineno}, column {e.colno}): {e.msg}\n"
            "Common causes: a trailing comma, a missing comma, or // comments (use \"_note\" keys instead).")
    return {}


def fmt_time(t: float) -> str:
    t = max(0.0, t)
    return f"{int(t // 60):02d}:{t % 60:05.2f}"

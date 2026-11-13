# Setup (Mac and Windows)

You need, once per computer:

1. Claude Code
2. ffmpeg (with **libass**, used for captions)
3. Python 3.10+ and the Python packages (faster-whisper, numpy, Pillow)
4. Fonts: **Inter** (Inter Display Black) and **DejaVu Sans**
5. This repo, plus the generated sound effects

At the end, `python scripts/check_setup.py` tells you exactly what's missing and how to fix it.

---

## Mac

Open **Terminal** (Cmd+Space → "Terminal").

```bash
# 0. Homebrew (skip if `brew --version` works)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 1. Claude Code (native installer; see https://docs.claude.com/en/docs/claude-code/setup)
curl -fsSL https://claude.ai/install.sh | bash

# 2. ffmpeg (Homebrew's build includes libass)
brew install ffmpeg

# 3. Python + git
brew install python@3.12 git

# 4. Fonts
brew install --cask font-inter font-dejavu
```

If `brew install --cask font-inter` doesn't give you **Inter Display**, use the manual way. Download the zip from **https://rsms.me/inter/**, open `extras/otf/`, double-click `InterDisplay-Black.otf` and click **Install Font**. Inter is free under the SIL Open Font License (OFL), which allows commercial use. Google Fonts also hosts Inter (https://fonts.google.com/specimen/Inter), but the rsms.me zip is the one with the separate "Inter Display" files that the captions use.

Then continue with **All systems** below.

## Windows

Open **PowerShell** (Start → "PowerShell"). `winget` comes with Windows 10/11.

```powershell
# 1. Claude Code (native installer; see https://docs.claude.com/en/docs/claude-code/setup)
irm https://claude.ai/install.ps1 | iex

# 2. ffmpeg (the gyan.dev build includes libass)
winget install Gyan.FFmpeg

# 3. Python + git
winget install Python.Python.3.12
winget install Git.Git
```

**Close PowerShell and open a new one** so the new programs are on your PATH.

Using Chocolatey instead? `choco install ffmpeg-full python git` (run PowerShell as Administrator).

**Fonts**
- **Inter**: download the zip from **https://rsms.me/inter/**, unzip it, open `extras\otf\`, right-click `InterDisplay-Black.otf` → **Install for all users**. (It's free, under the SIL OFL license. Google Fonts hosts Inter too, but the rsms.me zip includes the "Inter Display" cut.)
- **DejaVu Sans**: download from **https://dejavu-fonts.github.io/** (Download → `dejavu-fonts-ttf-*.zip`), open `ttf\`, right-click `DejaVuSans.ttf` → **Install for all users**.
- No admin rights? Copy both font files into this repo's `fonts\` folder instead. The renderer looks there too.

On Windows, use `py` where these docs say `python` if `python` opens the Microsoft Store.

## All systems

```bash
git clone https://github.com/guinderemmanuel-crypto/editwithclaude.git
cd editwithclaude

# optional but recommended: a virtual environment
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate

python -m pip install -r requirements.txt
python scripts/make_sfx.py
python scripts/check_setup.py
python scripts/selftest.py
```

- The **first transcription** downloads the whisper model (`small`, ~470 MB) once. After that it works offline.
- `selftest.py` renders a synthetic clip to `jobs/_selftest/`. If it says "Self-test passed", you're done.

Start working:

```bash
claude
```

The first time, Claude Code asks you to log in, and asks permission before running commands. Allow the `python scripts/...` and `ffmpeg` commands for this project.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `'ffmpeg' is not recognized` / `command not found` | Open a new terminal after installing. On Windows check `winget list Gyan.FFmpeg`. |
| check_setup: "ffmpeg has libass" FAIL | Your ffmpeg is a minimal build. Mac: `brew reinstall ffmpeg`. Windows: `winget install Gyan.FFmpeg` and remove other ffmpeg copies from PATH (`where ffmpeg`). |
| `No module named faster_whisper` | You installed into a different Python. Use `python -m pip install -r requirements.txt` with the same `python` you run the scripts with (activate `.venv` first if you made one). |
| faster-whisper install fails on Windows | Install the "Microsoft Visual C++ Redistributable" (`winget install Microsoft.VCRedist.2015+.x64`) and retry. |
| Captions show in Arial or another fallback font | Inter Display Black isn't installed: install the font, or put `InterDisplay-Black.otf` in `fonts/`. |
| ✓ / ✕ show as empty boxes | Install DejaVu Sans, or put `DejaVuSans.ttf` in `fonts/`. |
| Transcription is slow | Normal on CPU: a 60 s clip takes ~30–90 s with `small`. `--model base` is faster but less accurate. |
| Mac: "cannot be opened because the developer cannot be verified" | System Settings → Privacy & Security → Open Anyway. |

---
description: Start the reel-editing workflow on a file in inbox/ (transcribe, propose a plan, wait for OK)
argument-hint: "[file in inbox/] [preset] [notes]"
---

Edit a reel using the `reel-edit` skill and the golden rules in CLAUDE.md.

Input: $ARGUMENTS

1. If no file was given, list `inbox/` and pick the newest video (or ask if several are new).
2. Run the intake checks, then `python scripts/transcribe.py` on it (default preset `punchy-ad` unless a preset was named).
3. Read the transcript, then prepare the transcript fixes, extra cuts, 6–10 callouts and the ad-compliance flags in `jobs/<job>/edit.json`, and validate with `render.py --plan`.
4. Show me the plan in the short format from the `reel-edit` skill and **wait for my OK** before rendering v1.

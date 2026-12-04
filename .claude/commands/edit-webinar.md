---
description: Turn a recorded live webinar (landscape) into an automated webinar that still looks live (remove dates, live-chat moments, slip-ups; wait for OK)
argument-hint: "[file in inbox/] [notes]"
---

Edit a webinar recording using the `webinar-edit` skill and the golden rules in CLAUDE.md.

Input: $ARGUMENTS

1. If no file was given, list `inbox/` and pick the newest video (or ask if several are new).
2. Run the intake checks, then `python scripts/transcribe.py <file> --webinar` in the background (it's long; tell me roughly how long).
3. Run `webinar.py --scan`, read the full transcript, and write the cuts in `jobs/<job>/webinar.json`. Validate with `webinar.py --plan`.
4. Show me the cut list in the short format from the `webinar-edit` skill, including anything you could not fix by cutting, and **wait for my OK** before rendering.

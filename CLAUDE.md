# editwithclaude

This is an SOP repo for editing vertical reels and short ads (9:16, 15–90 s, mostly talking-head) with Claude Code. Editors drop raw footage in `inbox/` and ask Claude to edit it. Claude runs a local Python + ffmpeg pipeline (`scripts/`) that is driven by one JSON file per job (`jobs/<job>/edit.json`), then shows a contact sheet for QA and delivers the result to `outbox/`.

The editors are not developers. Talk to them in plain English, tell them what you are about to do, and keep the technical detail in the files.

## Golden rules

1. **Never edit the raw footage.** Files in `inbox/` are read-only. Everything you generate goes in `jobs/<job>/` or `outbox/`.
2. **Propose, then wait for an OK.** After transcribing, show the cut plan and the callout list (time, text, style) and wait for the editor's approval before the first full render. Revisions on an approved plan don't need another approval for each small change.
3. **Never change what the speaker claims.** Caption text must match what was said. Fix transcription errors only (spelling, names, numbers). If a claim looks risky for ads, flag it (`reel-ad-compliance`) and suggest a safer variant. Never rewrite it silently.
4. **Do not make up callout content.** Callouts restate the speaker's words or the visible offer. No invented numbers, results or testimonials.
5. **Always look before you deliver.** Every render gets a contact sheet (`scripts/contact_sheet.py --timeline ... --guides`) that you open and check against the `reel-qa` checklist. Never say "done" on a render you haven't looked at.
6. **Change one thing per revision and bump the version.** `_v1` → `_v2`. Never overwrite a version the editor has already seen.
7. **Edit the config, not the code.** Changes go in `edit.json`. Only touch `scripts/` to fix a real bug, and say so.
8. **Client privacy.** Footage, transcripts and renders never get committed: `inbox/`, `outbox/`, `jobs/` and media files are gitignored. Don't paste client transcripts into other repos or online tools.
9. **Draft first when iterating.** Use `render.py --plan` (instant) and `--draft` (half resolution, fast) while you iterate, and do a full render for delivery.

## Workflow (details in the `reel-edit` skill)

```
inbox/client_project_raw.mov
  → python scripts/transcribe.py inbox/client_project_raw.mov      # jobs/client_project/{words.json, transcript.txt, edit.json}
  → fix transcript errors + pick callouts in edit.json             # reel-captions, reel-motion-graphics, reel-ad-compliance
  → python scripts/render.py jobs/client_project/edit.json --plan  # resolve times, catch errors, no render
  → editor OK
  → python scripts/render.py jobs/client_project/edit.json         # outbox/client_project_v1.mp4
  → python scripts/contact_sheet.py outbox/client_project_v1.mp4 --timeline jobs/client_project/timeline.json --guides
  → reel-qa checklist → revisions → v2, v3...
```

## Webinars (landscape, details in the `webinar-edit` skill)

Recorded live webinars (16:9, long) that will run as automated webinars use a separate script, `scripts/webinar.py`, driven by `jobs/<job>/webinar.json`. It must still **look live**: no silence cutting, captions, zooms, graphics or sound effects, and the source size is kept. It only removes sentences that would be wrong on another day (weekdays, live head counts, "no replay / last time", travel dates) and slip-ups. Hellos, names, small glitches and the Q&A stay, so it still feels human. We can only remove. We never change or fake the speaker's words.

**Standard: a cut never clips a word.** Every cut edge is snapped to the quietest moment in the real audio (`join.snap_to_silence`, on by default). If `--plan` says "no clear pause", move that cut to the previous/next full stop.

```
python scripts/transcribe.py inbox/client_webinar_raw.mp4 --webinar   # words.json, transcript.txt, webinar.json
python scripts/webinar.py jobs/client_webinar/webinar.json --scan     # checklist of time-sensitive mentions
python scripts/webinar.py jobs/client_webinar/webinar.json --plan     # every cut with the text either side
  → editor OK
python scripts/webinar.py jobs/client_webinar/webinar.json --preview  # low-res, only the joins
python scripts/webinar.py jobs/client_webinar/webinar.json            # outbox/client_webinar_v1.mp4 + _joins.jpg
```

On Windows the Python command may be `py` instead of `python`. Run `python scripts/check_setup.py` whenever something fails at the environment level.

## Folder map

| Path | What it is |
|---|---|
| `inbox/` | Raw footage from the editor (gitignored). |
| `jobs/<job>/` | One folder per video: `words.json`, `transcript.txt`, `edit.json`, `timeline.json`, `captions.ass`, `notes.md` (gitignored). |
| `outbox/` | Rendered deliverables `client_project_vN.mp4` and contact sheets (gitignored). |
| `scripts/transcribe.py` | faster-whisper transcription with word timestamps, auto language or `--lang`. |
| `scripts/render.py` | The renderer. Flags: `--plan`, `--draft`, `--words`. |
| `scripts/webinar.py` | Landscape webinar editor (cuts only, looks live). Flags: `--scan`, `--plan`, `--preview`. |
| `scripts/contact_sheet.py` | Frame grabs in one JPG for visual QA. `--guides` shades the UI zones. |
| `scripts/make_sfx.py` | Synthesizes `assets/sfx/*.wav` (whoosh, pop, ding, thump). |
| `scripts/check_setup.py` | Checks ffmpeg/libass, Python packages and fonts, and prints fixes per OS. |
| `scripts/selftest.py` | End-to-end test on a synthetic clip. |
| `presets/` | Style presets: `punchy-ad`, `clean-minimal`, `brand` (template). |
| `examples/` | `edit.example.json` (an annotated, complete config) + matching `words.example.json`. |
| `docs/` | `SETUP.md`, `SOP.md`, `STYLE-PRESETS.md` (every config option). |
| `.claude/skills/` | `reel-edit`, `reel-captions`, `reel-motion-graphics`, `reel-sfx`, `reel-qa`, `reel-ad-compliance`, `webinar-edit`. |
| `.claude/commands/edit-reel.md` | `/edit-reel <file>` starts the workflow. |
| `.claude/commands/edit-webinar.md` | `/edit-webinar <file>` starts the webinar workflow. |

## Key facts about the config

- On-screen coordinates use a **720×1280 design space**, whatever the output size. Captions sit at `margin_v` 440 (from the bottom), and callouts sit in the top band at y≈215–345.
- `at` / `until` = seconds on the **output** timeline. `at_src` / `until_src` = seconds in the raw file. Prefer `at_word` (+ `occurrence`), which survives re-cuts.
- `render.py` stops with a list of every problem, including close matches for words it can't find, and prints warnings for safe-zone and overlap issues. Read them; don't ignore warnings.
- Full reference: `docs/STYLE-PRESETS.md`.

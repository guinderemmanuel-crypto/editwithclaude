---
name: reel-edit
description: End-to-end workflow for editing a vertical reel or short ad from raw footage with this repo's pipeline (transcribe, plan cuts and callouts, wait for OK, render, contact-sheet QA, revisions, deliver to outbox). Use when the editor says "edit this reel", "edit the video in inbox", "cut this ad", "make this a reel", "v2 with these changes", "render it again", or drops a new .mov/.mp4 in inbox/.
---

# Reel edit: end to end

Read `CLAUDE.md` first (golden rules). This skill is the order of operations. The specialist skills cover the details:
`reel-captions`, `reel-motion-graphics`, `reel-sfx`, `reel-qa`, `reel-ad-compliance`.

## 0. Intake (1 minute)

- Find the file: `ls inbox/`. If several files are new, ask which one. If the name doesn't follow `client_project_raw.ext`, suggest a name and use it for the job (don't rename the editor's file without asking).
- `ffprobe` it: resolution, duration, fps, audio present. Flag deviations from the intake checklist in `docs/SOP.md` (not 9:16, under 720 px wide, no audio, longer than 90 s, heavy background noise). Landscape footage still works (it gets center-cropped), but tell the editor. If it's a long recorded **webinar** meant to stay landscape (e.g. for an automated webinar), stop and use the `webinar-edit` skill instead.
- Ask only what you can't infer: the **goal** (paid ad or organic), the **preset** (default `punchy-ad`), and the **CTA / offer wording** if it's not spoken. If the editor already said it, don't ask.
- If `python scripts/check_setup.py` hasn't been run on this machine, or something fails, run it.

## 1. Transcribe

```bash
python scripts/transcribe.py inbox/<file> [--lang en] [--preset punchy-ad] [--prompt "BrandName, ProductName"]
```

This creates `jobs/<job>/words.json`, `transcript.txt` and a starter `edit.json`. Use `--prompt` with brand names and jargon so whisper spells them right. Read `transcript.txt` in full.

## 2. Build the plan (in `jobs/<job>/edit.json`)

1. **Transcript fixes** (`reel-captions`): names, brands, numbers ("6 p.m." → "6PM", "50" "%" → "50%"), fillers to drop. Use `render.py edit.json --words` to get indexes.
2. **Cuts**: silence cutting is automatic. Add `cut.remove` for flubbed takes, repeated sentences and false starts (the speaker restarts a line, so keep the **last**, cleanest take). Add `cut.cut_fillers: ["um","uh"]` if the speaker is filler-heavy.
3. **Callouts** (`reel-motion-graphics`): 6–10 key moments, 2–5 words each, anchored with `at_word`.
4. **Compliance** (`reel-ad-compliance`) if it's an ad: list flags and suggest variants. Don't change the speaker's words.
5. Run `python scripts/render.py jobs/<job>/edit.json --plan` and fix every error and warning.

## 3. Propose and wait for OK

Show the editor a short plan:

```
Job: acme_spring-promo · preset punchy-ad · raw 0:52 → ~0:44 after cuts
Transcript fixes: "acne" → "Acme", "6 p.m." → "6PM"
Extra cuts: the repeated intro line at 0:03–0:06 (kept 2nd take)
Callouts (10):
  0:00  FREE WORKSHOP (Big, ding) + FRIDAY · 6PM
  0:07  5 HRS → 10 HRS → 20 HRS (numbers)
  ...
Compliance flags: "make 10 to 20 thousand a month" = income claim → see note
Reply OK to render v1, or tell me what to change.
```

**Stop and wait.** Don't render the full v1 before the editor says OK. (A `--draft` to answer a visual question is fine.)

## 4. Render v1 and QA

```bash
python scripts/render.py jobs/<job>/edit.json            # → outbox/<job>_v1.mp4
python scripts/contact_sheet.py outbox/<job>_v1.mp4 --timeline jobs/<job>/timeline.json --guides
```

Open the JPG with the Read tool and **look at it**. Run the `reel-qa` checklist. Fix what you can (that's still v1 if the editor hasn't seen it yet), then show the editor the contact sheet path, the output path, duration, loudness and anything you're unsure about.

## 5. Revisions

- Collect all the notes from a round and apply them together. Before rendering, bump `output` to `_v2`, `_v3`... Never overwrite a version the editor has seen.
- Map each note to a config change (see the "revision cookbook" in `docs/SOP.md`): wrong word → `fixes`; graphic too early → `offset` / different `at_word`; remove a sentence → `cut.remove`; quieter whoosh → `sfx.volumes.whoosh`.
- Use `--draft` for "how does this look" questions, and do a full render for each numbered version.
- Keep a short changelog in `jobs/<job>/notes.md` (v1 → v2: what changed and why).
- The revision limit is in `docs/SOP.md` (2 rounds included). Mention it politely when round 3 starts. Don't refuse.

## 6. Deliver

- The final file is `outbox/client_project_vN.mp4` (H.264 CRF 19, AAC 192k, 30 fps, 1080×1920, faststart).
- If the editor asks for a "final" name, copy it to `client_project_final.mp4` and keep the versioned file.
- Report: path, duration, resolution, loudness, number of callouts, compliance notes the client must sign off on.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `at_word ... not found` | Use one of the listed close matches, or check `--words`. Whisper may have split it ("50", "%"). |
| Captions in a fallback font | Inter Display isn't installed: `check_setup.py`, or put the .otf in `fonts/`. |
| ✓/✕ show as boxes | DejaVu Sans is missing (see `docs/SETUP.md`). |
| A cut feels choppy | Raise `cut.padding` (0.08 → 0.12) or `silence_threshold` (0.28 → 0.4). |
| A breath or click at a cut | Lower `padding`, or `cut.remove` the breath. |
| The zoom crops off the head | Lower `zoom.face_y` (0.30 → 0.15) or `zoom.scale` (1.12 → 1.08). |
| The render is slow | Iterate with `--draft`; the whisper model `small` is the speed/quality sweet spot on CPU. |

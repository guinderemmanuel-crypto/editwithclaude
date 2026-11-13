---
name: reel-qa
description: Quality-assurance checklist for a rendered reel before it goes to the editor or the client. Use after every render, and when the editor asks "check it", "QA this", "is it ready", "does it look right", "review the export", or before delivering anything to outbox/.
---

# Reel QA

Run this after every full render, before you tell the editor it's ready. Report what you checked and what you found, including what you couldn't verify (you can't hear the audio, so say so).

## 1. Contact sheet: look at it

```bash
python scripts/contact_sheet.py outbox/<job>_vN.mp4 --timeline jobs/<job>/timeline.json --guides
```

Open the JPG with the Read tool. The `--timeline` frames are: start, the middle of each callout, and the end. The pink shading is the UI zones (top 12% and bottom 30%). For any moment the editor asks about, grab specific times: `contact_sheet.py out.mp4 12.4 0:31.2`. Use `--cols 6` for long videos.

## 2. Checklist

**Format**
- [ ] 1080×1920, 30 fps, H.264 + AAC (printed by render.py / `ffprobe`).
- [ ] Duration matches the plan. Ads are usually 15–60 s; flag anything over 90 s.
- [ ] The first frame already shows the hook (no black frame, no blank second).
- [ ] The ending doesn't cut off mid-word; there's ~0.5 s of tail.

**Captions**
- [ ] Every visible chunk on the sheet is spelled correctly (names, brands, numbers).
- [ ] Spot-check against `transcript.txt` and the `fixes` you applied. The meaning is unchanged.
- [ ] Captions sit above the pink bottom zone and below the face (mouth/chin not covered).
- [ ] No caption wraps to 3 lines, and 2-line wraps are rare.

**Callouts / graphics**
- [ ] Each callout shows the right text at the right moment (its label on the sheet = its frame).
- [ ] Nothing is inside the top pink zone; boxes aren't clipped at the left/right edges.
- [ ] **Nothing covers the face** (eyes, mouth). If it does, move it up (smaller y), shrink it (`size`), or shorten it.
- [ ] One callout at a time, apart from intentional stacks.
- [ ] ✓/✕ render as glyphs, not empty boxes.
- [ ] `render.py` printed no warnings, or you consciously accepted each one.

**Video**
- [ ] Zooms (every other segment) keep the head in frame, with no forehead cut at the top.
- [ ] No jump cut lands mid-word (scrub any cut that looks suspicious: grab `cut_points` from `timeline.json` ±0.1 s).
- [ ] The progress bar is visible at the top and reaches the end.

**Audio**
- [ ] Loudness −16 to −12 LUFS integrated, true peak ≤ −1 dBFS (printed by render.py).
- [ ] SFX are under the voice (`reel-sfx` levels). Music, if any, is ducked and licensed.
- [ ] Ask the editor to listen once on a phone: it's the one check you can't do.

**Compliance (ads)**
- [ ] `reel-ad-compliance` flags were reported to the editor and resolved or accepted by the client.

## 3. Report format

```
v1 ready: outbox/acme_promo_v1.mp4 (0:45, 1080x1920, −14.5 LUFS, peak −1.2 dBFS)
Contact sheet: outbox/acme_promo_v1_sheet.jpg
Checked: captions (fixed the brand name and "6PM"), 14 callouts in the top band, nothing on the face, zooms OK.
Couldn't check: how the audio sounds. Please listen once on your phone.
Open questions: "10 to 20 thousand a month" is an income claim (see compliance note).
```

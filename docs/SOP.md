# Standard operating procedure: reels and short ads

This is the team standard for editing vertical talking-head reels and ads with Claude Code. Claude follows it through `CLAUDE.md` and the `.claude/skills/`, and editors follow it too.

## 1. Roles

| Role | Responsible for |
|---|---|
| **Client / creator** | Records the raw footage to the intake spec, approves claims, signs off the final version. |
| **Editor** | Intake, briefing Claude, approving the plan, watching every version on a phone, gathering client notes, delivery. Owns the result. |
| **Claude (in Claude Code)** | Transcription, the cut/callout plan, transcript fixes, rendering, contact-sheet QA, compliance flags, the versioned changelog. Proposes; never ships without the editor's OK. |
| **Lead / reviewer** | Spot-checks one video per batch against the QA checklist, approves extra revision rounds, maintains presets. |

## 2. Intake checklist (raw footage requirements)

Send this to clients before they record.

- [ ] **Vertical 9:16**, ideally **1080×1920** (720×1280 is the minimum). Landscape gets center-cropped, so the speaker must be centered.
- [ ] **30 fps** (or 24/25/60; the output is always 30). Use the phone's back camera if possible.
- [ ] **Clean audio**: a quiet room, a lav or phone mic close to the mouth, no music playing, no echo (avoid empty rooms and bathrooms).
- [ ] **Framing**: eyes at about 1/3 from the top, head and shoulders in frame, some headroom (the zoom crops 12%). Nothing important in the top 12% or the bottom 30%.
- [ ] **Light**: face lit from the front (a window or ring light), no strong backlight.
- [ ] **One continuous take is fine.** If they flub a line, they pause and repeat the whole sentence, and we keep the last take.
- [ ] **Length**: 20–75 s of talking for an ad. Up to 3 min raw is fine.
- [ ] The **CTA** and any **offer details** (dates, prices, links) are written in the brief, so the graphics can be checked against them.
- [ ] The client confirms they have the **rights** to anything visible (music, logos, people in the background).
- [ ] File name: `client_project_raw.mov`, placed in `inbox/`.

If the footage fails intake (no audio, unusable sound, wrong format), stop and tell the editor before editing.

## 3. Edit standards

### Pacing
- Cut every silence over **0.28 s** with **0.08 s** of padding (`punchy-ad`). Use 0.4 s / 0.12 s for calmer content (`clean-minimal`).
- Remove false starts, repeated sentences and long "ums". Keep the **last clean take**.
- **Punch-in zoom 1.12×** on every other cut, so each jump cut reads as intentional. Keep the head in frame.
- The **first frame is the hook**: speech starts within 0.3 s, and the hook graphic is on screen from frame 1.
- End about 0.5 s after the last word. No dead air and no black frames.

### Captions
- Burned in, 3 words per chunk, uppercase Inter Display Black, white with a black outline, the active word in the accent color.
- Placed above the bottom UI zone (`margin_v` 440) and never over the mouth.
- **100% accurate**: names, brands and numbers are checked. Captions match the audio and are never "improved".

### Graphics (callouts)
- **6–10 per 30–60 s video**, on the key moments: hook, numbers, objections removed, proof, offer, the catch, CTA.
- **2–5 words**, in the top band (y≈215–345 of 1280), one at a time, never on the face.
- They only restate what's said or what's in the brief. Nothing invented.
- A progress bar at the top in the accent color (ads and punchy content).

### SFX
- A whoosh on cuts (0.18), a pop on standard callouts (0.35), a ding on 2–4 key moments (0.2), a thump on stamps/warnings (0.4–0.5).
- Always under the voice. No SFX on emotional or testimonial content.

### Music
- Optional. Licensed tracks only, at volume 0.05–0.10, **ducked** under the voice.
- Never use in-app IG/TikTok music for ads, and never rip tracks from YouTube.

### Audio levels
- **−16 to −12 LUFS** integrated, true peak **≤ −1 dBFS** (render.py measures both).

### Delivery format
- MP4, H.264 (CRF 19), AAC 192 kbps, 48 kHz, **1080×1920, 30 fps, 9:16**, faststart.

## 4. The edit, step by step

1. **Intake**: the editor drops the file in `inbox/` and briefs Claude (goal, preset, CTA).
2. **Transcribe**: `scripts/transcribe.py` → `jobs/<job>/`.
3. **Plan**: Claude proposes transcript fixes, extra cuts, callouts and compliance flags.
4. **Approve**: the editor replies OK or gives changes. **No full render before the OK.**
5. **Render v1** → `outbox/<job>_v1.mp4` plus a contact sheet. Claude runs QA (section 5).
6. **Editor review**: the editor watches v1 **on a phone with sound**, then sends it to the client if it's good.
7. **Revisions**: v2, v3... (section 7).
8. **Deliver** (section 6).

## 5. QA checklist (every version, before anyone sees it)

Claude runs this through the `reel-qa` skill. The editor double-checks the starred items on a phone.

- [ ] Format: 1080×1920, 30 fps, H.264/AAC, and the expected duration.
- [ ] ★ The hook is visible on the first frame, and the ending isn't clipped.
- [ ] ★ The captions are spelled right (names, numbers, brand), in sync, and don't cover the mouth.
- [ ] Callouts: right text, right moment, in the top band, not on the face, not clipped, one at a time.
- [ ] Safe zones: nothing important in the top ~12% or the bottom ~25–35% (IG/TikTok UI).
- [ ] Zooms keep the head in frame, and no cut lands mid-word.
- [ ] ★ Audio: the voice is clear, SFX are subtle, music is ducked. −16 to −12 LUFS, peak ≤ −1 dBFS.
- [ ] Compliance flags are resolved or accepted by the client (ads).
- [ ] The file is named correctly and saved in `outbox/`.

## 6. Delivery

- Deliver `client_project_vN.mp4` (and `client_project_final.mp4` when it's approved) through the team's usual channel (Drive / Frame.io / Slack).
- Include a 3-line note: what's in this version, the open questions, and any compliance notes for the client.
- Keep `jobs/<job>/` until the campaign ends. It's how we make cutdowns and fixes later. Archive it off the laptop afterwards. **Never commit client files to git.**

## 7. Revisions and limits

- **2 revision rounds are included** per video after v1. A round = **one consolidated list** of notes from the editor/client.
- Typo fixes in captions and anything that fails our own QA are **free** and don't count as a round.
- Round 3+ or new scope (re-scripting, a new cutdown, a new style) needs the lead's OK.
- Every round produces a new version number. Never overwrite a version someone has seen.

### Revision cookbook (how notes map to changes)

| Note | Change in `edit.json` |
|---|---|
| "Wrong word / name in captions" | `fixes.replace` or `fixes.by_index` |
| "Graphic comes in too early/late" | a different `at_word` / `occurrence`, or `offset` (seconds, may be negative) |
| "Graphic stays too long" | `until_word` or `duration` |
| "Remove this sentence" | `cut.remove: [{"from_word": "...", "to_word": "..."}]` |
| "Cuts feel too tight" | raise `cut.padding` / `cut.silence_threshold` |
| "Too many graphics" | delete callouts; keep the 6–8 strongest |
| "Box covers the face" | lower `y` (moves it up), `size`, or shorten the text |
| "Captions too big/small/low" | `captions.size`, `captions.margin_v` |
| "Whoosh too loud" | `sfx.volumes.whoosh` (e.g. 0.12) |
| "Add music" | `music.enabled`, `file`, `volume` |
| "Use the brand colors" | a brand preset (see `STYLE-PRESETS.md`) |

## 8. Do / Don't

**Do**
- Do brief Claude with the goal (ad or organic), the CTA and the offer details.
- Do watch every version on a phone, with sound, before sending it on.
- Do send notes as one list per round, with times or quoted words.
- Do keep the raw file untouched in `inbox/` and the versions in `outbox/`.
- Do check names, prices, dates and numbers on screen against the brief.
- Do say no to unlicensed music.
- Do keep callouts short and use fewer of them. Let the speaker carry the video.

**Don't**
- Don't let Claude render the full v1 before you've approved the plan.
- Don't change what the speaker said in the captions to make a claim softer or stronger.
- Don't invent stats, results or testimonials for graphics.
- Don't put text in the top 12% or the bottom 30% of the frame, or on the face.
- Don't stack graphics or SFX on every sentence.
- Don't overwrite versions, and don't rename files outside the naming convention.
- Don't commit or upload client footage, transcripts or renders to git or public tools.
- Don't run ads with flagged income/personal-attribute claims without the client's explicit sign-off.

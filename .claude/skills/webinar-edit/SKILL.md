---
name: webinar-edit
description: Turn a recorded LIVE webinar (landscape, 16:9, 20 min to 2 h) into an evergreen/automated webinar that still looks live, by removing only the sections that give away it's a replay (dates, weekdays, "tonight", live-chat shout-outs, Q&A with names, tech hiccups) and slip-ups. Use when the editor says "edit the webinar", "make the webinar evergreen", "automated webinar", "clean up the webinar recording", "remove the dates from the webinar", or drops a landscape recording in inbox/. Not for reels: no silence cutting, captions, zooms or graphics.
---

# Webinar edit: live recording → automated webinar

Read `CLAUDE.md` first. Golden rules 1 (never touch the raw file), 2 (propose, then wait for OK), 3 (never change what the speaker said) and 6 (bump the version, never overwrite) apply here exactly as for reels.

**The goal is invisible editing.** A viewer of the automated webinar must believe it is live. So:
- Keep everything else as is: the size, the pacing, the pauses, the "ums". No silence cutting, captions, zooms, sound effects or graphics.
- Remove only what would sound wrong on a different day, or what is a mistake.
- Every cut must land between sentences and the join must still make sense when read aloud.
- We can only **remove**. We cannot change words or fake the speaker's voice. If a sentence mixes a date with something important, propose cutting the whole sentence (or the smallest clean span around it), and tell the editor what is lost.
- **It must still feel human** (lesson from the Blair Oct 27 / Nov 15 jobs): keep the hellos, "where's everybody coming from", names, small glitches and jokes, and keep the Q&A as it happened. Cut **single sentences**, not long stretches: every big jump leaves a missing step in the conversation that viewers hear even over a slide. Never trim the Q&A just for length or repetition. Cuts with the speaker full screen show as a jump; prefer cuts over slides and say which ones are on camera.
- If the client can't decide how far to go, show two options side by side: **"feels live"** (nothing cut in the middle) and **"evergreen, still human"** (only the sentences that would be wrong on another day).

## 0. Intake

- `ls inbox/`, then `ffprobe` the file: resolution, duration, audio. Webinars are long. Tell the editor how long transcription will take: roughly 1/3 to 1/2 of the video length on a laptop CPU with the `small` model.
- Ask only what you can't infer:
  - Which **date / day the automated webinar will claim** (usually none: the goal is to remove every date).
  - Anything **already known to cut** (a tech issue, a section they don't want).
  - Whether the **offer / deadline** mentioned on the live (e.g. "doors close Friday at midnight") will be the same in the automated funnel. If the funnel uses a different deadline, those lines must go.

## 1. Transcribe (run in the background: it can take 20–60 min)

```bash
python scripts/transcribe.py inbox/<file> --webinar --lang en --prompt "Blair, She's Monetized, Built By Her"
```

Creates `jobs/<job>/words.json`, `transcript.txt` and a starter `webinar.json`. Use `--prompt` for names and brands.

## 2. Find what gives the replay away

```bash
python scripts/webinar.py jobs/<job>/webinar.json --scan
```

`scan.txt` lists every spot with dates, weekdays, today/tonight/tomorrow, holidays, times and time zones, "live", chat/comments/"type 1 below", "can you hear me", Q&A, "replay/recording", deadlines and "spots left". It is a **checklist, not the answer**: many hits are harmless ("I live in Miami", "a question I get a lot"). Then **read `transcript.txt` in full** for what a regex can't catch:

| Cut | Keep |
|---|---|
| Specific dates, weekdays, "tonight", "this Friday", holidays, the year, "it's 6pm here" | Timeless phrasing: "in this training", "by the end of this session" |
| Live head counts and countdowns ("2,000 people still here", "34 spots left"), "no recording / no replay / last time I'm doing this / pre-recorded" | Chat calls to action and reading names ("hi Sarah!", "where are you from?") if the automated platform has a chat: they make it feel live. Ask the editor if unsure. |
| Long dead air while fixing a tech problem | The normal welcome and small glitches ("my Wi-Fi is spotty"): they make it feel live |
| Live Q&A answering a named person, unless the answer is valuable (then cut only the name/question part) | |
| Deadlines or bonuses that won't match the automated funnel ("only for people on this call tonight") | The offer itself |
| Restarted sentences, wrong slide, long dead air while fixing something (keep the last clean take) | Natural pauses and pacing |

## 3. Write the cuts in `webinar.json`

```json
"cuts": [
  {"from_word": "Happy Thursday", "to_word": "everyone.", "why": "weekday"},
  {"from_word": "I see Sarah", "to_word": "Texas.", "why": "chat shout-out"},
  {"from_word": "doors close", "to_word": "midnight.", "occurrence": 2, "why": "live-only deadline"},
  {"from": "1:02:10", "to": "1:03:45", "why": "screen share froze"}
]
```

- Prefer `from_word` / `to_word`: from the first word(s) of the sentence to the last word(s) of the last sentence you remove (punctuation and case are ignored when matching). `to_word` matches the first occurrence after the cut starts. Add `occurrence` when `from_word` appears more than once.
- Use raw times (`from`/`to`, seconds or h:mm:ss) only for non-speech problems (frozen screen, silence while fixing audio).
- **Standard: no cut may ever clip a word.** Every cut edge is placed in the pause from the transcript (`join.snap_to_pause`), then moved to the quietest moment in the *real audio* nearby (`join.snap_to_silence`, on by default; never turn it off). Whisper's word timings can be 0.1–0.5 s off, so transcript-only cuts clip the end of one sentence and the start of the next. At most ~0.5 s of breath is kept on each side, with a 30 ms audio fade.
- If `--plan` warns **"no clear pause before/after …"**, the speaker runs those sentences together: move that cut's start back (or its end forward) to the previous/next full stop until the warning is gone. Don't accept a cut with that warning.
- Video joins are hard cuts by default, which is what a webinar platform looks like. Use `"join": {"video": "crossfade"}` only if hard cuts look jumpy (e.g., the speaker moves a lot).
- Fix transcription errors with `fixes.replace` only so the plan reads correctly. They don't change the video.

Then run:

```bash
python scripts/webinar.py jobs/<job>/webinar.json --plan
```

Fix every error. Read every `WARNING` (a cut starting mid-sentence is the common one) and re-check that join by reading `before + after` aloud.

## 4. Propose and wait for OK

Show the editor a short list, one line per cut, plus the before/after text for each join:

```
Webinar: blair_webinar-oct27 · 1:12:40 → 1:09:05 (14 cuts, 3:35 removed)
 1. 00:00:12 "Happy Monday everyone, it's October 27th" (date)
    joins as: "...welcome in. | I'm so excited you're here..."
 2. 00:04:31 "Hi Sarah from Texas, hi Jen!" (chat shout-out)
 ...
Kept on purpose: "type YES in the chat" at 00:41:10 (works with the automated chat)
Can't fix by cutting: at 00:52:03 she says "this Friday" in the middle of the offer stack; cutting it would remove the bonus explanation. Options: cut 00:51:58–00:52:40 (lose bonus #2), or keep it.
```

Wait for the OK. Changes after that don't need a new approval each.

## 5. Preview the joins, then render

```bash
python scripts/webinar.py jobs/<job>/webinar.json --preview   # low-res: 6 s either side of every cut, fast
python scripts/webinar.py jobs/<job>/webinar.json             # full quality -> outbox/<job>_v1.mp4 + _joins.jpg
```

- The preview is the fast way for the editor to *listen* to every join without scrubbing an hour of video. Each cut gets a black title card ("CUT 3 of 19 — Removed: …") and on-screen "BEFORE the cut" / "AFTER the cut" labels. Tell the editor that's what they'll see. Offer it before the full render on long webinars.
- A full render re-encodes the whole webinar. On a slow laptop (4 cores) `veryfast` runs slower than real time; set `"format": {"preset": "superfast", "crf": 20}` for overnight jobs (no visible difference for slides + webcam). Run it in the background, one render at a time.
- Open `<output>_joins.jpg` (the frame just before and after each cut) and check: no jump from one slide to a different slide mid-sentence, no frozen frame, no visible jump that gives the edit away. If a slide changes across a cut, mention it to the editor.
- Deliver: the output is H.264/AAC with fast-start, at the source size. It's ready for Vimeo. Revisions go to `_v2`, `_v3` (change `output` in `webinar.json`; the script refuses to overwrite).

## Notes

- Keep a short changelog in `jobs/<job>/notes.md` (cuts added/removed per version).
- Two recordings of the same webinar (e.g. Oct 27 and Nov 15) are separate jobs. If one has a cleaner version of a section, say so, but don't splice recordings together unless asked (lighting, outfit and audio won't match).

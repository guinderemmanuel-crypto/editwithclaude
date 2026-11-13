---
name: reel-captions
description: Caption styling and transcript fixing for reels. Use when the editor mentions captions or subtitles, a wrong or misspelled word, a name or brand spelled wrong, the caption font, size, color or position, "words per line", "highlight color", "captions too low/high", or "fix the transcript".
---

# Captions

The captions are burned in with libass from `jobs/<job>/captions.ass`, which `render.py` generates. **Never edit `captions.ass` by hand.** It is overwritten on every render. Change `edit.json` instead.

## The house style (preset `punchy-ad`)

- Uppercase **Inter Display Black**, size 50 (720×1280 design space), white with a 5 px black outline and a soft shadow.
- **3 words per chunk**, and a chunk also breaks at `. , ? ! ; :` and at pauses over 0.6 s.
- The **active word turns yellow** (`#FFD700`) as it's spoken (karaoke style).
- `margin_v: 440` puts the captions about 34% up from the bottom, above the IG/TikTok caption + buttons zone, and below the face in a normal selfie framing.

Options (`captions` block): `font`, `size`, `color`, `highlight`, `outline_color`, `outline`, `shadow`, `words_per_chunk`, `uppercase`, `margin_v`, `margin_lr`, `break_on_punctuation`, `enabled`. Full list in `docs/STYLE-PRESETS.md`.

Guidelines:
- 2–4 words per chunk. Use 2 for very fast talkers and 4 for calm/minimal styles.
- Size 44–56. Below 44 is hard to read on phones; above 56 wraps to two lines too often.
- Keep `margin_v` between 380 and 480. Lower falls into the UI zone; higher starts covering the mouth/chin.
- Highlight color = the brand accent. It needs strong contrast with white (yellow, lime, cyan, orange). Avoid dark blues and reds.

## Fixing the transcript

Whisper is good, not perfect. Always proofread `transcript.txt` against the audio when you're unsure, and look especially at **names, brands, numbers, prices, dates, times and percentages**.

`fixes` in `edit.json`:

```json
"fixes": {
  "replace": { "acne": "Acme", "ai": "AI" },
  "drop": ["um", "uh"],
  "by_index": { "3": "6PM", "4": "", "5": "", "27": "50%", "28": "" }
}
```

- `replace` applies to **every** occurrence. The key matches case-insensitively and ignores punctuation, and trailing punctuation from the original is kept.
- `by_index` fixes **one** word. Get indexes with `python scripts/render.py jobs/<job>/edit.json --words`. `""` hides that word.
- `drop` hides words from captions only. To remove fillers from the **video**, use `cut.cut_fillers`.
- Merging split tokens: whisper often splits `6 p.m.` → `6` `p` `.m.` and `50%` → `50` `%`. Put the merged text on the first index and `""` on the rest.
- `at_word` anchors match the fixed text **or** the raw text, so fixing a word doesn't break callouts.

Rules:
- Fix **transcription errors** only. Never change what the speaker said in order to improve a claim (see `reel-ad-compliance`).
- Numbers as digits in captions ("3 weeks", "$29"), the way people read them fastest.
- Profanity: ask the editor whether to bleep or mask (e.g. `"f***"`) for ads.
- If a word is truly unintelligible, ask the editor. Don't guess names.

## Verify

After rendering, check the captions on the contact sheet (`reel-qa`): spelling on every visible chunk, no two-line wraps covering the face, and the highlight in sync. For a full check, `--plan` writes `captions.ass`, where every `Dialogue: 0` line is a caption state you can grep.

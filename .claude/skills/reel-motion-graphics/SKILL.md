---
name: reel-motion-graphics
description: Choosing and configuring the motion-graphic callouts (text pop-ups) in a reel. Use when planning callouts, or when the editor says "add a graphic/pop-up/text on screen", "highlight this number", "make the hook pop", "too many graphics", "graphic covers the face", "move the box", "change the callout", or asks which moments deserve emphasis.
---

# Motion-graphic callouts

Callouts are short text graphics in the **top band** (y≈215–345 in the 720×1280 design space) that pop in on a spoken word and fade out. They're the edit's second voice. They make the key points readable with the sound off.

## Pick 6–10 key moments (for a 30–60 s ad)

Read the transcript and mark these, in order of importance:

1. **Hook** (0–3 s): what it is plus the most concrete detail (FREE WORKSHOP + FRIDAY · 6PM). Starts at `"at": 0.05`, so it's visible on the first frame.
2. **Numbers**: every number the speaker stresses. Show sequences as successive `Num` callouts, with the last one as `NumY` (yellow, slight tilt).
3. **Objections removed**: "without X", "no need for Y" → `✕ NO EXPERIENCE`, `✕ NO BIG BUDGET` (one each, back to back).
4. **Proof**: a concrete result → `✓ 3 CLIENTS IN 2 WEEKS`. It must be something the speaker says, and it gets a compliance check.
5. **Offer**: free / price / bonus → `Stamp` ("FREE").
6. **The catch / twist**: → `Warn` ("THE CATCH"), which shakes.
7. **Mechanism / explanation**: a 3–5 word summary of the "how".
8. **Price anchor**: "= A COFFEE".
9. **CTA** (last 2–4 s): `Big` + a `Box` detail, `"until": "end"`.

Fewer is better than more. If two moments are less than 1.5 s apart, drop one. Don't run a callout for every sentence.

## Rules

- **2–5 words**, UPPERCASE, no full sentences. Restate the speaker; never invent claims, numbers or results.
- **One at a time** in the same spot. The only exception is a deliberate stack (a headline at y 215 + a detail at y 305/345). `render.py` warns on overlaps.
- **Stay in the top band**: y between ~200 and 360. Above ~170 the top UI covers it; below ~360 it starts covering the face. If the face sits high in the frame, use smaller styles or move the captions instead.
- **Anchor on words** (`at_word` + `occurrence`), not seconds, so re-cuts don't break the timing. The end goes on the next idea (`until_word`) or uses `duration` (1.2–3 s).
- Readable time: at least ~0.8 s for 1–2 words and ~1.5 s for 4–5 words.

## Styles

| Style | Look | Use for | Default sound |
|---|---|---|---|
| `Box` | black text on a white box | statements, objections (✕), proof (✓), explanations | pop |
| `Big` | black text on an accent (yellow) box, larger | hook headline, CTA | ding |
| `Num` | big white number with an outline | numbers in a sequence | pop |
| `NumY` | bigger, accent-colored number | the peak number | ding |
| `Stamp` | white text on a red box, rotated −8° | FREE, NEW, SOLD OUT | thump |
| `Warn` | black on an accent box, shakes | THE CATCH, WARNING, BUT... | thump |

`✓` and `✕` in the text are drawn automatically in DejaVu Sans, in green and red.

## Config cheat sheet

```json
{ "text": "THE CATCH", "style": "Warn", "at_word": "catch", "until_word": "covers" }
{ "text": "✕ NO PLAN", "at_word": "without", "occurrence": 2, "until_word": "one" }
{ "text": "20 HRS", "style": "NumY", "at_word": "20", "until_word": "without", "rotate": -4 }
{ "text": "A WEEK ON ADMIN", "at_word": "20", "offset": 0.15, "until_word": "without", "y": 345, "sfx": "none" }
{ "text": "SAVE YOUR SEAT", "style": "Big", "at_word": "save", "until": "end", "y": 215 }
```

Keys: `text`, `style`, start (`at_word` [+`occurrence`, `offset`, `at_edge`] | `at` | `at_src` | `at_index`), end (`until_word` [+`until_occurrence`, `until_offset`, `until_edge`] | `until` (seconds or `"end"`) | `until_src` | `until_index` | `duration`), `x`, `y`, `rotate`, `size`, `animation` (`pop`/`fade`/`none`), `sfx` (`pop`/`ding`/`whoosh`/`thump`/`none`), `volume`. Phrases work in `at_word` ("the catch").

Without an end, a callout lasts 2.5 s or until the next callout starts.

## Check

`render.py --plan` prints the resolved timeline. After the render, the contact sheet with `--timeline` grabs each callout at its midpoint: check the spelling, that it doesn't cover the face, that it isn't clipped at the sides, and that the box stays inside the safe zones.

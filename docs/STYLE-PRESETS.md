# Style presets and config reference

Each job has a `jobs/<job>/edit.json`. It names a **preset** and overrides only what's different:

```json
{
  "preset": "punchy-ad",
  "input": "inbox/acme_spring-promo_raw.mov",
  "output": "outbox/acme_spring-promo_v1.mp4",
  "words": "words.json",
  "fixes": { "replace": {}, "drop": [], "by_index": {} },
  "cut": { "remove": [] },
  "callouts": [ ... ]
}
```

The settings are merged in order: **built-in defaults ← `presets/<preset>.json` ← `edit.json`**. Keys starting with `_` are comments and get ignored. A complete annotated example is in `examples/edit.example.json`.

## The presets

### `punchy-ad` (the house style)
`presets/punchy-ad.json`. This is the style of the reference talking-head ad, for paid ads and high-energy organic content.

- Silence cut over 0.28 s, 0.08 s padding, 0.6 s tail.
- Alternating 1.12× punch-in, cropped toward the face (`face_y` 0.30).
- Captions: 3 words, uppercase Inter Display Black 50, white + black outline, active word yellow `#FFD700`, `margin_v` 440.
- Callouts in the top band: Box / Big / Num / NumY / Stamp / Warn, which pop in (scale 0→112→100%) and fade out.
- A yellow progress bar at the top.
- SFX: whoosh 0.18 on cuts, pop 0.35, ding 0.2, thump 0.45, with a limiter. No music by default.

### `clean-minimal` (captions only)
`presets/clean-minimal.json`. For testimonials, founder stories, educational and organic posts.

- Gentler cuts (0.4 s threshold, 0.12 s padding), **no zoom**.
- Sentence-case captions, 4 words per chunk, size 46, white with no color highlight.
- **No callouts, no progress bar, no SFX.**

### `brand` (template)
`presets/brand.json`. Copy it to `presets/<client>.json` and replace the `BRAND_*` placeholders with the client's hex colors:

| Placeholder | Used for |
|---|---|
| `BRAND_ACCENT` | the caption highlight, `Big`/`Warn` boxes, `NumY` numbers, the progress bar |
| `BRAND_LIGHT` | the `Box` background |
| `BRAND_DARK` | text on `Box`/`Big`/`Warn` |
| `BRAND_ALERT` | the `Stamp` background |

`render.py` refuses to render while a `BRAND_*` placeholder is left. Keep the contrast high: dark text on light boxes, and an accent that reads against both white captions and the footage. To use a brand font, install it and set `captions.font` and `theme.font` to its exact family name (as shown in Font Book / Windows Fonts).

Then use `"preset": "<client>"` in the job's `edit.json`.

---

## Config reference

**Coordinates** use a **720×1280 design space** whatever the output resolution (libass scales them). The top UI zone is y < ~154 (12%); the bottom UI zone is y > ~900 (30%).
**Times**: `at`/`until` = seconds on the **output** timeline (after cuts); `at_src`/`until_src` = seconds in the **raw** file; `at_word` = a word or phrase from the transcript (the most robust option).

### Top level
| Key | Default | Meaning |
|---|---|---|
| `preset` | – | name of a file in `presets/` |
| `input` | – | the raw video (relative to the job folder or the repo root) |
| `output` | `outbox/<job>_v1.mp4` | the output file |
| `words` | `words.json` | the transcript from `transcribe.py` |

### `format`
`width` 1080, `height` 1920, `fps` 30, `crf` 19, `preset` "medium" (x264 speed), `audio_bitrate` "192k". `--draft` renders at half size, CRF 26, veryfast.

### `cut`
| Key | Default | Meaning |
|---|---|---|
| `enabled` | true | false = keep the full clip (`remove` still applies) |
| `silence_threshold` | 0.28 | gaps between words longer than this (s) get cut |
| `padding` | 0.08 | seconds kept before/after speech at each cut |
| `tail` | 0.6 | seconds kept after the last word |
| `min_segment` | 0.12 | drop leftover pieces shorter than this |
| `cut_fillers` | [] | words treated as silence, e.g. `["um","uh"]` (cut from the video) |
| `remove` | [] | ranges to cut: `{"from_word":"let","to_word":"why"}` (+`occurrence`, `to_occurrence`) or `{"from": 12.3, "to": 14.0}` in raw seconds |

### `zoom`
`enabled` true, `scale` 1.12, `face_y` 0.30 (0 = crop from the top edge, 0.5 = center, 1 = bottom), `pattern` "alternate" (every other segment) or "all".

### `captions`
`enabled`, `font` "Inter Display Black", `size` 50, `color` "#FFFFFF", `highlight` "#FFD700", `outline_color` "#000000", `outline` 5, `shadow` 2, `words_per_chunk` 3, `uppercase` true, `margin_v` 440, `margin_lr` 50, `break_on_punctuation` true.

### `fixes`
`replace` {"heard": "correct"} applies everywhere · `drop` ["um"] hides words from captions · `by_index` {"42": "8PM", "43": ""} fixes one word (indexes from `render.py edit.json --words`).

### `theme` (callout look)
`font`, `glyph_font` "DejaVu Sans" (for ✓ ✕), `accent` "#FFD700", `box_bg` "#FFFFFF", `box_text` "#000000", `num_color` "#FFFFFF", `stamp_bg` "#E83C4A", `stamp_text` "#FFFFFF", `check` "#4AB539", `cross` "#FF3C3C", `sizes` {Box 46, Big 62, Num 120, NumY 140, Stamp 110, Warn 72}.

### `callouts` (a list)
| Key | Meaning |
|---|---|
| `text` | 2–5 words. `\n` = line break. ✓ / ✕ are drawn as colored glyphs |
| `style` | `Box`, `Big`, `Num`, `NumY`, `Stamp`, `Warn` |
| start | `at_word` (+`occurrence`, `at_edge` "start"/"end") · `at` · `at_src` · `at_index`; plus `offset` seconds |
| end | `until_word` (+`until_occurrence`, `until_edge`) · `until` (seconds or `"end"`) · `until_src` · `until_index` · `duration`; plus `until_offset`. Default: 2.5 s, or until the next callout starts |
| `x`, `y` | center position (default x 360; y by style: Big 230, Num/NumY 240, others 250) |
| `rotate` | degrees (Stamp defaults to −8) |
| `size` | font size override |
| `animation` | `pop` (default), `fade`, `none` |
| `shake` | Warn only, default true |
| `sfx`, `volume` | sound on entry (`pop`/`ding`/`thump`/`whoosh`/`none` or a custom wav name) and its level |

`callout_defaults`: `duration` 2.5, `fade_out_ms` 160, `animation` "pop".

### `progress_bar`
`enabled` true, `color` "#FFD700", `height` 10.

### `sfx`
`enabled`, `dir` "assets/sfx", `whoosh_on_cuts` true, `whoosh_lead` 0.22, `whoosh_min_gap` 0, `volumes` {whoosh 0.18, pop 0.35, ding 0.2, thump 0.45}, `style_sounds` (the default sound per callout style), `extra` [{"sound": "ding", "at_word": "...", "volume": 0.2}].

### `music`
`enabled` false, `file`, `volume` 0.08, `duck` true, `threshold` 0.03, `ratio` 8, `attack` 20 (ms), `release` 350 (ms). The track loops to fill the video.

### `audio`
`voice_gain_db` 0, `limit` 0.89 (limiter ceiling, linear ≈ −1 dBFS).

### `safe_zones` (warnings only)
`top` 0.12, `bottom` 0.30, `callout_max_y` 360.

## Files render.py writes in the job folder
- `captions.ass`: the generated subtitle/graphics file (don't edit it, it's regenerated).
- `filtergraph.txt`: the ffmpeg filter graph (for debugging).
- `timeline.json`: segments, cut points, resolved callout times, SFX events and measured loudness. `contact_sheet.py --timeline` reads it.

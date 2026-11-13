---
name: reel-sfx
description: Sound effects and music levels in a reel. Use when the editor mentions sound effects, SFX, whoosh, pop, ding, thump, "too loud", "can't hear the voice", "add music", "background track", "ducking", or audio levels.
---

# SFX and music

The voice is the product. SFX and music add energy **under** it and should never compete. If a viewer notices a sound effect, it's too loud.

## The four sounds (`assets/sfx/`, synthesized by `scripts/make_sfx.py`, license-free)

| Sound | What it is | When | Default volume |
|---|---|---|---|
| `whoosh` | filtered pink-noise swoosh, 0.45 s | automatically on **every cut**, starting 0.22 s before the cut | 0.18 |
| `pop` | short pitch blip | each `Box`/`Num` callout | 0.35 |
| `ding` | two-tone bell | **key moments only**: hook, peak number, CTA (`Big`, `NumY`) | 0.2 |
| `thump` | low hit | `Stamp` and `Warn` (FREE, THE CATCH) | 0.4–0.5 |

Volumes are linear gain on top of the voice at 1.0. The mix goes through a limiter (ceiling 0.89 ≈ −1 dBFS).

## Rules

- **Ding sparingly**: 2–4 per video. More than that and it stops meaning "this matters".
- **Stacked callouts**: only the first one gets a sound. Set `"sfx": "none"` on the second.
- **Many tiny cuts** (fast talkers) make the whooshes feel busy. Set `sfx.whoosh_min_gap` to 1.5–2 s, or lower the whoosh to 0.12.
- **Clean-minimal / testimonial / emotional content**: SFX off (`"sfx": {"enabled": false}`).
- Extra one-off hits: `sfx.extra: [{"sound": "ding", "at_word": "guarantee", "volume": 0.2}]`.
- Per callout: `"sfx": "thump", "volume": 0.5`.
- Custom sounds: drop `name.wav` into `assets/sfx/` and use `"sfx": "name"`. Only use sounds you have a license for.

## Music

```json
"music": { "enabled": true, "file": "assets/music/track.mp3", "volume": 0.08, "duck": true,
           "threshold": 0.03, "ratio": 8, "attack": 20, "release": 350 }
```

- The track loops to fill the video. `volume` 0.05–0.10 is the range; start at 0.08.
- `duck: true` sidechain-compresses the music under the voice (it drops while the speaker talks and comes back up in pauses). Since silences are cut, the music stays low most of the time. That's intended.
- **Licensing**: use only licensed tracks (the client's library, or a stock license that covers paid ads). IG/TikTok in-app music is not licensed for ads. Ask the editor if you're unsure, and never pull music from YouTube.
- Music is optional. Most talking-head ads in the house style run without it.

## Check levels

`render.py` prints the integrated loudness and true peak after each render (also in `timeline.json` → `measured`).
- Target: **−16 to −12 LUFS** integrated and a true peak **≤ −1 dBFS**.
- Too quiet (below −18 LUFS): set `audio.voice_gain_db` to 3–6.
- Peak above −1: lower the SFX volumes or `audio.limit`.
- If the editor can listen, ask them to check a cut with a whoosh and the CTA ding on phone speakers.

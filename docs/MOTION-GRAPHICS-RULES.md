# Motion graphics rules

Distilled from three third-party skill repos we reviewed read-only (Barty-Bart/motion-graphics, mattypark/Motion-graphics-skill, charlie947/motion-graphics-skills). We use the rules, not their code.

## Restraint
- Rate the video: trust/clarity content (health, education, coaching, landing VSL) = level 1, restrained: fades, slow push-ins, lots of space.
- 2–4 graphics per minute for a light edit, 4–7 for a medium one. One thing on screen at a time (one text line + one element max).
- Leave at least ~2 s of face between graphics. Nothing in the first second of the hook or on emotional lines.
- Sound effects mark changes, not every word.

## Timing and easing
- Entrances 200–500 ms with ease-out (cubic/expo); exits faster with ease-in. Never linear. Stagger list items 40–80 ms.
- Word reveal: blur 12→0 px, opacity 0→1, y +20→0 px over 180–250 ms.
- Content swap: delay 0.07 s, 0.26 s ease-out `1-(1-x)^3`, exit 0.12 s, scale 0.94→1.
- Springs `[ω, ζ]`: morph [15, 0.84], fast [27, 0.86], slow [12.5, 0.9], soft [10, 0.95], camera [7.5, 1]. Nothing bounces.
- Hold a finished state at least 1.2 s; text holds ~2 s after it lands.
- Each change enters on its word (0.06 s before). Whisper word times are ±0.2 s: anchor key changes on the first or last word of a phrase.

## Type, layout, colour
- 9:16 safe zone: keep text out of the top ~270 px, the bottom ~420 px and the right ~140 px (1080×1920). Statics for Meta: keep all text between y 420 and 1500 so 4:5 and 1:1 crops don't cut it.
- 16:9: graphics on the side opposite the face, never over eyes or mouth.
- Keyword 2–4× the size of filler words, one keyword per caption group, in the accent colour. Contrast ≥ 4.5:1. Max 2 typefaces. Minimum ~34 px labels, check legibility at 360 px wide.
- 60-30-10 colour; monochrome + one accent looks premium. No gradients, glows, particles.

## Audio
- Priority voice > SFX > music. Music ~10–15 dB under the voice with ducking (8–12 dB); a "motivational" bed can sit ~10 dB under.
- Loudness −16 LUFS (TP < −1.5 dB) for web/landing, −14 to −16 for social.
- Whoosh starts 2 frames early; pop on the frame; ticks around −18 dB.

## Export
H.264 high, crf 18, yuv420p, bt709 limited range, AAC 192k, `-movflags +faststart`. Phone footage is often HEVC/HLG full range: always re-encode.

## What we did not adopt (security)
- mattypark: asks for keys to 6 services and unpinned MCP servers; we only read it.
- charlie947: `brand-intake` writes into CLAUDE.md; not used.
- Barty-Bart: scripts download assets at runtime; we only copied the CC0 sound files (see `assets/sfx-cc0/LICENSES.md`).

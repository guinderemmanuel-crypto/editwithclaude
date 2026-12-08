# Lessons learned editing with Claude

Practical rules from real projects (Volanta: 4 talking-head ads, 4 animated ads, a landing VSL; Respiro: animations and plasticine).

## Working with the client
- Propose, then wait: plan + 2–3 sample frames before any full render. Cheaper than re-rendering.
- Change one thing per revision and bump the version (v1, v2…). When the client says "that's the only correction", touch nothing else.
- Before spending generation credits (images, video, voice), say what and how much, and wait for a yes.
- If the client wants to save credits, skip multi-agent audits and do one quick look yourself.

## Feedback clients actually gave (now defaults)
- Keep the original colours of the raw footage. iPhone HLG → SDR with a faithful tone map (see `pipelines/talking-head-ads`), no grading.
- Cut finer: no silences, no breaths longer than ~0.15–0.2 s, no failed takes.
- Add quiet royalty-free music. "More motivational and a bit louder" = faster tempo, light drums, ~10 dB under the voice.
- Graphics must be well designed and timed to the word. Effects were too much: reduce them ~80%.
- Stock adds rhythm, but never in the hook, and no pointless clips (feet, too many micro-clips).
- End the video right when the speaker finishes.
- Echoey room: light de-reverb, not more.
- White cards behind text looked cheap: use clean white type with a soft shadow straight on the video, and reframe the camera to leave space for it.
- Landing video: only a play button on the poster (pulsing), no extra labels.

## Content rules
- Captions must match what was said. Fix only transcription errors (names, numbers, voseo accents). Flag risky claims; never rewrite them.
- If one spoken word contradicts the offer (e.g. "three guides" when there are two), cut that word cleanly and tell the client.
- No invented numbers, results or testimonials in graphics or ad copy.

## Process
- Always look before delivering: contact sheets every 0.5–2 s, and open them.
- Long renders: render in resumable parts and save scripts/plans to the repo as you go. A container restart wipes temp folders; footage can be re-downloaded, your code can't.
- Cross-correlate energy envelopes to sync a separate voice memo to the video.
- Re-transcribe the cut video (faster-whisper medium, `vad_filter=True`, `condition_on_previous_text=False`) and align to the expected text so captions land on the word.
- Multi-agent patterns that worked: parallel scene agents sharing one BRIEF; three-lens audits (timing/content, design/legibility, audio/technical); a judge panel of three design directions when the client says "it could look better".

## Meta ads (delivery)
- 9:16 statics uploaded as-is; check the 4:5 feed crop and the stories UI bands.
- Turn off Advantage+ creative enhancements so Meta doesn't crop, retouch or rewrite.
- The link of an ad can't be changed after creation: create ads only once the final domain works.
- Video hosting for a landing VSL: Vimeo (paid plan for no branding), Bunny Stream (cheap, clean) or VTurb (VSL features, paid). Use a light poster and load the player on tap.

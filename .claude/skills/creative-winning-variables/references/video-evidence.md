# Video evidence: how to gather it

Eyes and memory are unreliable at native speed. A fast edit gets badly undercounted if you only watch it once. Gather this evidence before running the breakdown.

## 1. Frames

Extract frames at a steady rate and lay them out as a labelled grid with timestamps.

- Normal-paced ad: 1–2 frames per second.
- Fast cuts, or the opening hook: every 0.2–0.3s.

Example with ffmpeg:

```bash
# one frame per second, 5-wide grid with timestamps
ffmpeg -i ad.mp4 -vf "fps=1,scale=240:-1,drawtext=text='%{pts\:hms}':x=5:y=5:fontcolor=white:box=1:boxcolor=black,tile=5x6" -frames:v 1 sheet.jpg

# dense sample of the first 3 seconds
ffmpeg -i ad.mp4 -t 3 -vf "fps=4,scale=240:-1,tile=4x3" -frames:v 1 hook.jpg
```

## 2. Cuts

Automated shot detection routinely undercounts. It can miss more than half the real cuts in a whip-edit or strobe sequence.

1. Use a detector for a candidate list only:
   ```bash
   ffmpeg -i ad.mp4 -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep -o 'pts_time:[0-9.]*'
   ```
2. Confirm each candidate by eye on a dense frame sample around that timestamp.
3. Build the final cut list by hand: one row per cut with timestamp, what's on screen before and after, and shot length.
4. Compute mean shot length and where cuts cluster. A common pattern to check: tight in the hook, slower in the body, tight again at the CTA.

## 3. Transcript

Transcribe with word-level timestamps. Any speech-to-text tool with word timing works. Local transcription (for example whisper.cpp or faster-whisper) keeps the ad off third-party servers.

Use it to:
- give the beat-by-beat table real timestamps
- measure speaking pace (words per second)
- compare pause length after full stops vs. commas
- count how many words land in the first 3 seconds

## 4. On-screen text and captions

Log captions separately from the spoken words:
- style and font
- size as a share of frame height (measure it, don't say "big")
- position
- whether color or styling codes meaning (one color for claims, another for proof or urgency)
- timing offset between a caption appearing and the matching word being spoken

## 5. Sound

- Is there a music or ambience bed under the voice? How loud relative to the voice?
- Overall loudness if you can measure it (for example `ffmpeg -i ad.mp4 -af loudnorm=print_format=summary -f null -`).
- A barely audible bed reads very differently from a voice track alone.

## 6. Then run the breakdown

With frames, cut list, transcript, caption log and sound notes in hand, run the six core elements, the format and production variables, and the beat-by-beat table against that material. Save the evidence beside the breakdown.

# editwithclaude

Edit vertical reels and short ads by talking to Claude Code.

You drop a raw selfie/talking-head video in a folder and tell Claude "edit this reel". Claude:

- transcribes it locally (nothing is uploaded to a transcription service),
- cuts the silences and the flubbed takes,
- adds punch-in zooms on alternate cuts,
- burns in word-by-word captions with the spoken word highlighted,
- adds motion-graphic callouts on the key moments (hook, numbers, proof, offer, CTA),
- adds a progress bar and subtle sound effects (whoosh, pop, ding, thump), plus optional ducked music,
- exports a 1080×1920 H.264 MP4 that's ready for Instagram Reels, TikTok and Meta ads,
- and shows you a contact sheet so you both see what came out.

It all runs on your machine (Mac or Windows) with Python and ffmpeg. Claude proposes the plan and **waits for your OK** before rendering.

---

## 5-minute quickstart

1. **Install the tools** (first time only): Claude Code, ffmpeg, Python, and the Inter + DejaVu fonts. The step-by-step for Mac and Windows is in [docs/SETUP.md](docs/SETUP.md).
2. **Get this repo**
   ```bash
   git clone https://github.com/guinderemmanuel-crypto/editwithclaude.git
   cd editwithclaude
   python -m pip install -r requirements.txt     # Windows: py -m pip install -r requirements.txt
   python scripts/make_sfx.py                    # creates the 4 sound effects
   python scripts/check_setup.py                 # everything should say OK
   ```
3. **Test it** (renders a synthetic test video, ~1 minute):
   ```bash
   python scripts/selftest.py
   ```
4. **Start Claude** in the repo folder:
   ```bash
   claude
   ```
5. Copy a raw video into `inbox/` and type: **`edit inbox/acme_spring-promo_raw.mov as a punchy ad`**

---

## Daily workflow

| Step | You | Claude |
|---|---|---|
| 1 | Drop the raw file in `inbox/`, named `client_project_raw.mov` | |
| 2 | Ask: "edit this reel" (or `/edit-reel`) | Checks the file (9:16? audio?) and asks only what's missing (ad or organic? CTA?) |
| 3 | | Transcribes, fixes misheard words, proposes **cuts + callouts + compliance flags**, then **waits for your OK** |
| 4 | Reply "OK" or give changes | Renders **v1** to `outbox/` and shows a **contact sheet** (one image with frames from every key moment) |
| 5 | Watch v1 on your phone and send all your notes at once | Applies them and renders **v2** (and v3...) |
| 6 | Approve | The final file is in `outbox/client_project_vN.mp4`, ready to upload |

### Prompts you can copy

```
edit inbox/acme_spring-promo_raw.mov as a punchy ad. CTA is "book your free call", link in bio.
```
```
edit the new video in inbox/ with the clean-minimal preset (captions only, no graphics)
```
```
this is an organic post, not an ad: skip the compliance check and keep only 4 callouts
```
```
show me the transcript and your proposed callouts before doing anything
```
```
v2: the "FREE" stamp comes in too early, the whoosh is too loud, cut the sentence that starts "let me tell you why", and "Jaime" should be "Jamie"
```
```
make a 15-second cutdown of v2 that keeps only the hook, the offer and the CTA
```
```
QA the last render and tell me if anything covers the face
```
```
use our brand colors: accent #00E0B0, boxes white with dark navy #0B1F3A text
```

### How revisions work

- **Send your notes in one message** per round. Mention the moment by time ("at 0:12") or by the words being said ("when they say 'save your seat'"). Either works.
- Claude changes the job's settings file (`jobs/<job>/edit.json`), not the video, and renders a **new version**: v1 → v2 → v3. Old versions are never overwritten, so you can always go back.
- Small "how would it look" questions get a fast low-res preview (`_draft.mp4`), and real versions get a full render.
- Claude keeps a changelog in `jobs/<job>/notes.md`.
- **2 revision rounds are included** per video (see [docs/SOP.md](docs/SOP.md)). Beyond that, check with your lead.

What Claude **won't** do: change what the speaker said in the captions, invent results or testimonials for the graphics, or use music you don't have a license for. It flags risky ad claims and suggests options; the client decides.

### Naming conventions

| What | Pattern | Example |
|---|---|---|
| Raw file | `client_project_raw.ext` | `acme_spring-promo_raw.mov` |
| Job folder | `jobs/client_project/` | `jobs/acme_spring-promo/` |
| Versions | `client_project_vN.mp4` | `acme_spring-promo_v1.mp4`, `_v2.mp4` |
| Fast previews | `client_project_vN_draft.mp4` | `acme_spring-promo_v2_draft.mp4` |
| Cutdowns | `client_project-15s_vN.mp4` | `acme_spring-promo-15s_v1.mp4` |
| Final for upload | `client_project_final.mp4` (copy of the approved version) | `acme_spring-promo_final.mp4` |

Lowercase, `_` between client/project/version, `-` inside names, no spaces.

---

## Webinars (landscape) → automated webinar

For a recorded **live webinar** that will run as an automated webinar, drop the recording in `inbox/` and type:

```
edit inbox/blair_webinar-oct27_raw.mp4 as an automated webinar
```

(or `/edit-webinar`). This is a different mode from reels. The video stays landscape and full size, and it still looks live: no silence cutting, captions or graphics. Claude transcribes it, lists every spot that would give away it's a replay (dates, weekdays, "tonight", chat shout-outs, "can you hear me", live-only deadlines) and the slip-ups, and **waits for your OK**. You can watch a short preview of just the joins, and then it renders `outbox/<job>_v1.mp4`, ready for Vimeo.

It can only **remove** things, not change words. If a date sits in the middle of an important sentence, Claude tells you the options.

Test it: `python scripts/selftest.py --webinar`.

---

## What's in the repo

```
CLAUDE.md                 rules Claude follows in this repo
.claude/skills/           reel-edit, reel-captions, reel-motion-graphics, reel-sfx, reel-qa, reel-ad-compliance
.claude/commands/         /edit-reel
scripts/                  transcribe, render, contact_sheet, make_sfx, check_setup, selftest
presets/                  punchy-ad, clean-minimal, brand (template)
examples/                 a complete annotated edit.json + matching words
docs/                     SETUP, SOP, STYLE-PRESETS
inbox/ jobs/ outbox/      your footage, work files, renders (never committed)
```

Styles and every setting: [docs/STYLE-PRESETS.md](docs/STYLE-PRESETS.md). The full standard operating procedure: [docs/SOP.md](docs/SOP.md).

## Privacy

Client footage, transcripts and renders stay on your machine: `inbox/`, `jobs/`, `outbox/` and all video/audio files are gitignored. Transcription runs locally with faster-whisper. Claude Code itself sends the conversation (including transcript text Claude reads) to Anthropic to run the model, just like any Claude Code session.

---

## More pipelines, skills and lessons

- `pipelines/`: talking-head ads with a separate voice memo, animated ads (2D and plasticine), and 16:9 landing VSLs. See `pipelines/README.md`.
- `docs/LESSONS-LEARNED.md`: what clients asked us to change, turned into rules.
- `docs/MOTION-GRAPHICS-RULES.md`: timing, easing, safe zones, audio levels and export settings.
- `assets/sfx-cc0/`: soft CC0 sound effects (pop, tick, whoosh, click, ding).
- `.claude/skills/`: besides the reel skills, AI generation and creative skills (`creative-architect`, `animar`, `avatar`, `video`, `image`, `ugc`, `producto`, `direccion-de-arte`, `clonar-anuncio`, `proveedores`, `estudio-desarmar-reel`, `creative-winning-variables`, `ad-creative`, `ads-creative`). They read a `marca.json` that each project provides.

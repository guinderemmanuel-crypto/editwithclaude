# Extra pipelines (from real client projects)

The main pipeline of this repo (`scripts/render.py` + `edit.json`) covers most reels. These folders hold the pipelines we built for other kinds of edits on real projects (Volanta and Respiro). They are working code copied as they were used: **paths at the top of each script point to the project where they ran** (for example `/tmp/claude-0/.../scratchpad/vsl` or `/home/user/volanta/...`). Before using one, change those paths to a job folder (`jobs/<job>/`). No client footage, audio or transcripts are included.

| Folder | Use it for | Start with |
|---|---|---|
| `talking-head-ads/` | Vertical ad with a presenter to camera when the **voice was recorded separately** (phone memo) or the colour is iPhone HLG. Syncs memo to video, cuts silences with hysteresis, word-anchored graphics, stock b-roll, generated music, de-echo. | `GUIA_PLAN.md` (how to write `plan.json`), then `sync.py` → `cortar.py` → `editar.py` |
| `animated-ads/` | Animated ads (2D cut-paper style, characters, scenes synced to each word of a voice track) and the plasticine (clay) version. | `plan-animacion.example.md` (planning template), `engine/BRIEF.md`, `engine/armar.sh --render` |
| `landscape-vsl/` | 16:9 video sales letter for a landing page from a talking head: face-centred crop, reframing to free space for text, clean "no cards" graphics, motivational music, render in resumable parts. | `BRIEF.md`, `ESTADO.md` (history and commands), `v3/editar_v3.py` |

Rules that apply to all of them are in `docs/LESSONS-LEARNED.md` and `docs/MOTION-GRAPHICS-RULES.md`. Soft CC0 sound effects for any of them: `assets/sfx-cc0/`.

# Where the talking-head pipeline reads and writes. Everything is overridable with environment variables,
# so the scripts never need editing to run on another machine or for another brand.
#   TH_WORK   work folder (default: <repo>/jobs/talking-head, gitignored). Holds dl/<ad>/..., dl/stock/, pz/, qa/.
#   TH_OUT    where finished renders go (default: <repo>/outbox).
#   TH_FONTS  folder with Nunito.ttf and Fraunces.ttf (variable fonts) (default: <repo>/fonts).
#   TH_LOGO   square brand logo PNG used by the "nombre" and "logo" graphics (default: <TH_WORK>/brand/logo.png).
#   TH_LANG   Whisper language code (default: es).
#   TH_PROMPT Whisper initial prompt: brand names and jargon so they are spelled right (default: empty).
import os

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
WORK = os.environ.get('TH_WORK', os.path.join(REPO, 'jobs', 'talking-head'))
OUT = os.environ.get('TH_OUT', os.path.join(REPO, 'outbox'))
FONTS = os.path.join(os.environ.get('TH_FONTS', os.path.join(REPO, 'fonts')), '')
LOGO = os.environ.get('TH_LOGO', os.path.join(WORK, 'brand', 'logo.png'))
SFX = os.path.join(REPO, 'assets', 'sfx', '')
LANG = os.environ.get('TH_LANG', 'es')
PROMPT = os.environ.get('TH_PROMPT', '')

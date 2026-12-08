# Recortes de la zona de gráficos sacados del render final: python3 cuadros_final.py video.mp4 salida.jpg T1 T2 ...
import sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont
B = os.path.dirname(os.path.abspath(__file__))
src, dst, ts = sys.argv[1], sys.argv[2], sys.argv[3:]
box = tuple(int(v) for v in os.environ.get('CAJA', '40,200,860,860').split(','))
cw, ch = (box[2] - box[0]) // 2, (box[3] - box[1]) // 2
cols = min(4, len(ts)); rows = (len(ts) + cols - 1) // cols
m = Image.new('RGB', (cols * cw, rows * ch), 'black'); d = ImageDraw.Draw(m)
f = ImageFont.truetype(os.path.join(B, 'fonts', 'PlusJakartaSans-700.ttf'), 22)
for k, t in enumerate(ts):
    n = int(round(float(t) * 30))
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, n / 30 - 1):.3f}', '-i', src, '-vf', f'select=eq(n\\,{min(30, n)})',
                        '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    im = Image.frombuffer('RGB', (1920, 1080), r, 'raw', 'RGB', 0, 1).crop(box).resize((cw, ch), Image.LANCZOS)
    x, y = (k % cols) * cw, (k // cols) * ch; m.paste(im, (x, y))
    d.rectangle([x, y, x + 96, y + 30], fill='black'); d.text((x + 5, y + 3), t, font=f, fill='yellow')
m.save(dst, quality=88); print(dst)

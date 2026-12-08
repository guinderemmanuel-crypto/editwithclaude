# Mosaico de recortes (zona de gráficos) de los cuadros de prueba: python3 mosaico.py salida.jpg T1 T2 ...
import sys, os
from PIL import Image, ImageDraw, ImageFont
B = os.path.dirname(os.path.abspath(__file__)); VER = os.environ.get('VER', 'v2')
dst, ts = sys.argv[1], sys.argv[2:]
box = tuple(int(v) for v in os.environ.get('CAJA', '40,200,860,860').split(','))
cw, ch = (box[2] - box[0]) // 2, (box[3] - box[1]) // 2
cols = min(4, len(ts)); rows = (len(ts) + cols - 1) // cols
m = Image.new('RGB', (cols * cw, rows * ch), 'black'); d = ImageDraw.Draw(m)
f = ImageFont.truetype(os.path.join(B, 'fonts', 'PlusJakartaSans-700.ttf'), 22)
for k, t in enumerate(ts):
    im = Image.open(os.path.join(B, 'out', f'prueba_{VER}_{t}.jpg')).crop(box).resize((cw, ch), Image.LANCZOS)
    x, y = (k % cols) * cw, (k // cols) * ch; m.paste(im, (x, y))
    d.rectangle([x, y, x + 90, y + 30], fill='black'); d.text((x + 5, y + 3), t, font=f, fill='yellow')
m.save(dst, quality=88); print(dst)

# Hoja de contacto: un cuadro cada 2 s con el tiempo, en hojas de 5x4 (40 s por hoja).
# Uso: python3 hoja_vsl.py out/vsl_v1.mp4 out/hoja_v1
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
src, pref = sys.argv[1], sys.argv[2]
B = os.path.dirname(os.path.abspath(__file__))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
w, h, cols, rows = 384, 216, 5, 4
f = ImageFont.truetype(os.path.join(B, 'fonts', 'PlusJakartaSans-700.ttf'), 20)
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', 'select=not(mod(n\\,60)),' + f'scale={w}:{h}', '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
n = len(r) // (w * h * 3); fr = [Image.frombuffer('RGB', (w, h), r[i * w * h * 3:(i + 1) * w * h * 3], 'raw', 'RGB', 0, 1) for i in range(n)]
por = cols * rows
for k in range(0, n, por):
    hoja = Image.new('RGB', (cols * w, rows * h), 'black'); d = ImageDraw.Draw(hoja)
    for j, im in enumerate(fr[k:k + por]):
        x, y = (j % cols) * w, (j // cols) * h; hoja.paste(im, (x, y))
        t = (k + j) * 2
        d.rectangle([x, y, x + 74, y + 28], fill='black'); d.text((x + 6, y + 3), f'{t:4.0f} s', font=f, fill='yellow')
    p = f'{pref}_{k // por + 1}.jpg'; hoja.save(p, quality=85); print(p)

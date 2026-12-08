# Tira de cuadros de un video (tiempos absolutos del VSL; 'desde' = segundo en que arranca el archivo)
import sys, subprocess
from PIL import Image, ImageDraw, ImageFont
v, desde, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]; ts = [float(x) for x in sys.argv[4:]]
w, h, cols = 640, 360, 3
F = ImageFont.truetype('/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/vsl/fonts/PlusJakartaSans-700.ttf', 22)
hj = Image.new('RGB', (cols * w, ((len(ts) + cols - 1) // cols) * (h + 28)), (24, 18, 32)); d = ImageDraw.Draw(hj)
for i, t in enumerate(ts):
    n = int(round((t - desde) * 30))
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', f'select=eq(n\\,{n}),scale={w}:{h}:flags=lanczos', '-frames:v', '1',
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    x, y = (i % cols) * w, (i // cols) * (h + 28)
    hj.paste(Image.frombuffer('RGB', (w, h), r.stdout, 'raw', 'RGB', 0, 1), (x, y)); d.text((x + 6, y + h + 2), f'{t:.3f} s', font=F, fill=(235, 230, 245))
hj.save(out, quality=90)

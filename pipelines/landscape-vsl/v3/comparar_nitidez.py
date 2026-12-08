# Compara cuadros de las pruebas de base a 100 % (recorte de la cara) y mide la nitidez (varianza del laplaciano)
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
def cuadro(v, t):
    r = subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.3f}','-i',v,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True)
    return np.frombuffer(r.stdout,np.uint8).reshape(1080,1920,3)
t = float(sys.argv[1]); out = sys.argv[2]; vids = sys.argv[3:]
box = (1268-300, 200, 1268+300, 800)
ims = []
for v in vids:
    f = cuadro(v, t)[box[1]:box[3], box[0]:box[2]]
    g = cv2.cvtColor(f, cv2.COLOR_RGB2GRAY)
    lap = cv2.Laplacian(g, cv2.CV_64F).var()
    im = Image.fromarray(f.copy()); d = ImageDraw.Draw(im)
    d.rectangle((0,0,600,40),fill=(0,0,0)); d.text((8,6), f'{v.split("/")[-1]}  lap={lap:.0f}', fill=(255,255,255), font=ImageFont.truetype('/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/vsl/fonts/PlusJakartaSans-700.ttf', 24))
    ims.append(im); print(v, round(lap))
H = Image.new('RGB', (600*len(ims), 600))
for i, im in enumerate(ims): H.paste(im, (600*i, 0))
H.save(out, quality=95)

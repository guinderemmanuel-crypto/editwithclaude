# Prueba de escalado (PLAN §4): mismo cuadro con distintos zoom / unsharp, recorte de la cara a 100 %.
# Mide nitidez (varianza del laplaciano en la cara) y halo (sobreimpulso en bordes: % de píxeles saturados extra).
import sys, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
import encuadre_v3 as E
t = float(sys.argv[1]); out = sys.argv[2]
j = int(round(t * E.FPS)); cam = E.Camara(); cam.cuadro(j); fr = cam.frame; cam.cerrar()
ts, x0, y0, cw, ch, z, lat = E.encuadre(j)
fx, fy = E.cara(ts)
VAR = [  # (rótulo, zoom, interp, sigma, amt)
    ('z1.41 lanczos s0', z, cv2.INTER_LANCZOS4, 0, 0),
    ('z1.41 s1.2 a.35 (v2)', z, cv2.INTER_LANCZOS4, 1.2, .35),
    ('z1.41 s1.0 a.60', z, cv2.INTER_LANCZOS4, 1.0, .60),
    ('z1.41 s0.8 a.80', z, cv2.INTER_LANCZOS4, 0.8, .80),
    ('z1.39 s1.0 a.60', z * 1.34 / 1.36, cv2.INTER_LANCZOS4, 1.0, .60),
    ('z1.41 s1.6 a.50+0.7 a.35', z, cv2.INTER_LANCZOS4, -1, 0),
]
F = ImageFont.truetype(E.VSL + '/fonts/PlusJakartaSans-700.ttf', 22)
ims = []
for rot, zz, it, s, a in VAR:
    cw2 = E.RW / zz; x2 = min(max(0, fx - E.CARA_X_LAT / E.W * cw2), E.XMAX_RAW - cw2); y2 = min(max(0, fy - E.CARA_Y_LAT * E.RH / zz), E.RH - E.RH / zz)
    sc = E.W / cw2; M = np.array([[sc, 0, -x2 * sc], [0, sc, -y2 * sc]])
    o = cv2.warpAffine(fr, M, (E.W, E.H), flags=it, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    if s > 0: o = o * (1 + a) - cv2.GaussianBlur(o, (0, 0), s) * a
    elif s < 0:
        o = o * 1.5 - cv2.GaussianBlur(o, (0, 0), 1.6) * .5; o = o * 1.35 - cv2.GaussianBlur(o, (0, 0), .7) * .35
    o = np.clip(o, 0, 255).astype(np.uint8)
    cx = int(fx * sc - x2 * sc); cy = int(fy * sc - y2 * sc)
    crop = o[cy - 260: cy + 260, cx - 260: cx + 260]
    g = cv2.cvtColor(crop, cv2.COLOR_RGB2GRAY).astype(np.float64)
    lap = cv2.Laplacian(g, cv2.CV_64F).var()
    base = cv2.GaussianBlur(g, (0, 0), 3); halo = np.mean(np.abs(g - base) > 18) * 100
    im = Image.fromarray(crop); d = ImageDraw.Draw(im); d.rectangle((0, 0, 520, 30), fill=(0, 0, 0))
    d.text((6, 3), f'{rot}  lap {lap:.0f} borde {halo:.1f}%', font=F, fill=(255, 255, 255)); ims.append(im)
    print(rot, round(lap, 1), round(halo, 2))
Hh = Image.new('RGB', (520 * 3, 520 * 2))
for i, im in enumerate(ims): Hh.paste(im, (520 * (i % 3), 520 * (i // 3)))
Hh.save(out, quality=95)

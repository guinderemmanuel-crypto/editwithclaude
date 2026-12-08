# Dirección "camara": el movimiento lo da la cámara (reencuadre lateral en los cortes, push-ins, punch-ins)
# y el texto entra blanco, grande, sin cajas, de desenfoque a foco.
# Primitivas: encuadre desde el crudo + texto con sombra ambiente + trazos. Todo en PIL.
import json, os, subprocess, io, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

VSL = '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/vsl'
RAW = f'{VSL}/raw/vsl.mp4'
FONTS = f'{VSL}/fonts'
W, H = 1920, 1080
RW, RH = 1280, 720
XMAX_RAW = 1185
PUNTO = 0.045

BLANCO = (255, 255, 255)
TINTA = (36, 24, 51)
SOMBRA = (22, 14, 32)          # tinta más oscura, solo para la sombra ambiente
VIOLETA = (98, 41, 179)
VIOLETA_C = (201, 181, 245)    # violeta claro (solo subrayado del subtítulo sobre sombra)
ROSA = (209, 58, 108)

CORTE = json.load(open(f'{VSL}/corte.json'))
TRAMOS = CORTE['tramos']       # src_in, src_out, zoom_ini, zoom_fin, out_in, out_out

# ---------------- curvas ----------------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def bezier(p1x, p1y, p2x, p2y):
    def f(x):
        x = clamp(x)
        lo, hi = 0.0, 1.0
        for _ in range(40):
            t = (lo + hi) / 2
            bx = 3 * (1 - t) ** 2 * t * p1x + 3 * (1 - t) * t * t * p2x + t ** 3
            if bx < x: lo = t
            else: hi = t
        t = (lo + hi) / 2
        return 3 * (1 - t) ** 2 * t * p1y + 3 * (1 - t) * t * t * p2y + t ** 3
    return f
FOCO = bezier(.22, 1, .36, 1)        # entrada de texto (desenfoque -> foco)
SALE = bezier(.55, 0, 1, .45)        # salida (ease-in)
DOLLY = bezier(.45, 0, .55, 1)       # movimientos suaves de cámara (in-out sine)
TRAZO = bezier(.65, 0, .35, 1)       # trazos que se dibujan (in-out cubic)

# ---------------- cara ----------------
_C = json.load(open(f'{VSL}/cara.json'))
_car = np.array([c for c in _C['caras'] if c[2] >= 200 and 90 <= c[3] <= 150], float)
def cara(ts, ventana=2.0):
    m = np.abs(_car[:, 0] - ts) <= ventana / 2
    if not m.any(): return 650.0, 348.0
    return float(np.median(_car[m, 1])), float(np.median(_car[m, 2]))

def src_de(t):
    for a, b, z0, z1, oi, oo in TRAMOS:
        if oi <= t < oo: return a + (t - oi), z0, z1, a, oi
    a, b, z0, z1, oi, oo = TRAMOS[-1]; return a + (t - oi), z0, z1, a, oi

def cuadro_crudo(ts):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{ts:.3f}', '-i', RAW, '-frames:v', '1',
                        '-vf', 'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb24',
                        '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True)
    return Image.open(io.BytesIO(r.stdout)).convert('RGB')

def encuadrar(frame, fx, fy, zoom, cara_x=960, cara_y=0.40):
    """Recorte del crudo: zoom sobre 1280x720; la cara (fx,fy del crudo) cae en cara_x (px de salida) y al cara_y del alto."""
    cw, ch = RW / zoom, RH / zoom
    x0 = clamp(fx - cara_x / W * cw, 0, XMAX_RAW - cw)
    y0 = clamp(fy - cara_y * ch, 0, RH - ch)
    im = frame.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))
    return im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=45, threshold=2)), (x0, y0, cw, ch)

# ---------------- texto ----------------
_F = {}
def fuente(peso, px):
    k = (peso, px)
    if k not in _F: _F[k] = ImageFont.truetype(f'{FONTS}/PlusJakartaSans-{peso}.ttf', px)
    return _F[k]

def ancho(txt, peso, px, track=0.0):
    f = fuente(peso, px)
    if track == 0: return f.getlength(txt)
    return f.getlength(txt) + track * px * max(0, len(txt) - 1) - PUNTO * px * (2 * (txt.count('.') + txt.count(',')) - (txt[-1:] in '.,'))

def capa_texto(txt, peso, px, color=BLANCO, track=0.0):
    """Sprite RGBA del texto con margen (para el desenfoque). Devuelve (img, x_offset, baseline_offset)."""
    f = fuente(peso, px); asc, desc = f.getmetrics(); M = int(px * 0.9)
    w = int(ancho(txt, peso, px, track)) + 2 * M; h = asc + desc + 2 * M
    im = Image.new('RGBA', (w, h), color + (0,)); d = ImageDraw.Draw(im)
    x = M
    if track == 0:
        d.text((x, M), txt, font=f, fill=color + (255,))
    else:
        for i, ch in enumerate(txt):
            d.text((x, M), ch, font=f, fill=color + (255,))
            nxt = txt[i:i + 2]
            x += (f.getlength(nxt) - f.getlength(txt[i + 1]) if len(nxt) == 2 else f.getlength(ch)) + track * px
            if ch in '.,' or nxt[1:] in ('.', ','): x -= PUNTO * px      # el punto de miles de la fuente es muy ancho
    return im, M, M + asc

def sombra_de(alpha, fuerza=1.0):
    """Sombra ambiente neutra (sin caja): ancha + cercana, a partir del alfa del sprite."""
    ancha = alpha.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * 0.42 * fuerza))
    cerca = alpha.filter(ImageFilter.GaussianBlur(3.5)).point(lambda v: int(v * 0.38 * fuerza))
    return ancha, cerca

def pegar(canvas, sprite, x, y, opac=1.0, blur=0.0, escala=1.0, sombra=1.0, origen=(0, 0)):
    """Pega el sprite con desenfoque, escala (desde 'origen' relativo al sprite) y sombra ambiente."""
    if opac <= 0.003: return
    sp = sprite
    if escala != 1.0:
        w, h = sp.size; nw, nh = max(1, int(w * escala)), max(1, int(h * escala))
        sp = sp.resize((nw, nh), Image.LANCZOS)
        x = x + origen[0] * (1 - escala); y = y + origen[1] * (1 - escala)
    if blur > 0.25: sp = sp.filter(ImageFilter.GaussianBlur(blur))
    a = sp.getchannel('A')
    if sombra > 0:
        ancha, cerca = sombra_de(a, sombra)
        for capa, dy in ((ancha, 6), (cerca, 2)):
            s = Image.new('RGBA', sp.size, SOMBRA + (0,)); s.putalpha(capa.point(lambda v: int(v * opac)))
            canvas.alpha_composite(s, (int(round(x)), int(round(y + dy))))
    if opac < 1: sp = sp.copy(); sp.putalpha(a.point(lambda v: int(v * opac)))
    canvas.alpha_composite(sp, (int(round(x)), int(round(y))))

def texto(canvas, txt, peso, px, x, base, color=BLANCO, track=0.0, opac=1.0, blur=0.0, escala=1.0, sombra=1.0):
    """Texto alineado a la izquierda en x con la línea de base en 'base'."""
    sp, mx, mb = capa_texto(txt, peso, px, color, track)
    pegar(canvas, sp, x - mx, base - mb, opac, blur, escala, sombra, origen=(mx, mb))

def entrada(t, dur=0.52, blur0=18.0, esc0=1.035):
    """Estado de una entrada desenfoque->foco a t segundos de su inicio: (opacidad, blur, escala)."""
    if t <= 0: return 0.0, blur0, esc0
    p = FOCO(t / dur); o = clamp(t / (dur * 0.55))
    return o, blur0 * (1 - p), esc0 + (1 - esc0) * p

def trazo(canvas, pts, grosor, color, prog=1.0, opac=1.0, sombra=0.8):
    """Polilínea con puntas redondas dibujada hasta 'prog' (0..1 del largo). Supersampling 3x."""
    if prog <= 0: return
    L = [0.0]
    for i in range(1, len(pts)): L.append(L[-1] + math.dist(pts[i - 1], pts[i]))
    meta = L[-1] * clamp(prog); out = [pts[0]]
    for i in range(1, len(pts)):
        if L[i] <= meta: out.append(pts[i])
        else:
            r = (meta - L[i - 1]) / max(1e-6, L[i] - L[i - 1])
            out.append((pts[i - 1][0] + r * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + r * (pts[i][1] - pts[i - 1][1]))); break
    xs = [p[0] for p in out]; ys = [p[1] for p in out]; m = grosor + 60
    bx, by = int(min(xs) - m), int(min(ys) - m); bw, bh = int(max(xs) + m) - bx, int(max(ys) + m) - by
    S = 3; lay = Image.new('L', (bw * S, bh * S), 0); d = ImageDraw.Draw(lay)
    sp = [((px - bx) * S, (py - by) * S) for px, py in out]; g = grosor * S
    if len(sp) > 1: d.line(sp, fill=255, width=int(g), joint='curve')
    for px, py in (sp[0], sp[-1]): d.ellipse((px - g / 2, py - g / 2, px + g / 2, py + g / 2), fill=255)
    lay = lay.resize((bw, bh), Image.LANCZOS)
    spr = Image.new('RGBA', (bw, bh), color + (0,)); spr.putalpha(lay)
    pegar(canvas, spr, bx, by, opac, 0, 1.0, sombra)

def arco(canvas, cx, cy, r, grosor, color, desde=-90, prog=1.0, opac=1.0, sombra=0.8):
    n = max(2, int(120 * clamp(prog)))
    pts = [(cx + r * math.cos(math.radians(desde + 360 * clamp(prog) * i / (n - 1))),
            cy + r * math.sin(math.radians(desde + 360 * clamp(prog) * i / (n - 1)))) for i in range(n)]
    trazo(canvas, pts, grosor, color, 1.0, opac, sombra)

# ---------------- subtítulos (rediseño) ----------------
def subtitulo(canvas, palabras, activa, x_centro=960, base=990, px=58, aparecer=1.0):
    """Un renglón centrado, 700 / 52 px, blanco con sombra ambiente, sin caja. La palabra activa se marca con un
    subrayado violeta claro de 6 px que se desliza de palabra en palabra (no cambia de color el texto)."""
    TR = -0.004                                   # pasa por el dibujo letra a letra: corrige el punto y la coma anchos
    f = fuente(700, px); esp = f.getlength(' ')
    anchos = [ancho(w, 700, px, TR) for w in palabras]; tot = sum(anchos) + esp * (len(palabras) - 1)
    x = x_centro - tot / 2
    o, b, e = entrada(aparecer * 0.16, dur=0.16, blur0=6, esc0=1.0)
    xx = x
    for w_, a_ in zip(palabras, anchos):
        texto(canvas, w_, 700, px, xx, base, track=TR, opac=o, blur=b, sombra=1.1); xx += a_ + esp
    if activa >= 0:
        xa = x + sum(anchos[:activa]) + esp * activa
        trazo(canvas, [(xa + 3, base + 16), (xa + anchos[activa] - 3, base + 16)], 6, VIOLETA_C, 1.0, o, 0.9)

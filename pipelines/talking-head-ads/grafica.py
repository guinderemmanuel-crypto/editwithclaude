# Sistema de motion graphics de Volanta para los anuncios a cámara (v2).
# Todo se dibuja al doble de tamaño y se reduce (bordes limpios). Entradas suaves: fundido + 18 px + escala 0,97→1
# en 0,22 s, sin rebote. Un gráfico por vez en la zona media; el CTA es la única pila.
import math
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONTS = '/home/user/volanta/anuncios/maria/frames/fonts/'
LOGO_PATH = '/home/user/volanta/anuncios/maria/logo-volanta.png'
VIOLETA, VIOLETA_P, ROSA, TINTA, BLANCO, LAVANDA, GRIS = (98, 41, 179), (74, 31, 136), (209, 58, 108), (36, 24, 51), (255, 255, 255), (226, 213, 246), (150, 140, 160)
K = 2   # supermuestreo

@lru_cache(maxsize=None)
def font(name, size, w=900):
    f = ImageFont.truetype(FONTS + name + '.ttf', int(size))
    if name == 'Nunito': f.set_variation_by_axes([w])
    if name == 'Fraunces': f.set_variation_by_axes([min(144, size), w, 100, 0])
    return f
_M = ImageDraw.Draw(Image.new('L', (1, 1)))
def ancho(t, f): return _M.textlength(t, font=f)

def ease_out(x): x = max(0., min(1., x)); return 1 - (1 - x) ** 3
def ease_io(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)

def reducir(im):
    return im.resize((max(1, im.width // K), max(1, im.height // K)), Image.LANCZOS)

def sombra(im, r=18, op=55, off=(0, 10)):
    al = im.split()[-1].point(lambda v: v * op // 255)
    sh = Image.new('RGBA', (im.width + 4 * r, im.height + 4 * r), (0, 0, 0, 0))
    sh.paste((36, 24, 51, 255), (2 * r + off[0], 2 * r + off[1]), al)
    sh = sh.filter(ImageFilter.GaussianBlur(r)); sh.alpha_composite(im, (2 * r, 2 * r)); return sh

# ---------- íconos (dibujados en un círculo de radio r, centro cx, cy) ----------
def icono(d, nombre, cx, cy, r, col):
    lw = max(4, int(r * .16))
    if nombre == 'check':
        d.line([(cx - r * .42, cy + r * .02), (cx - r * .1, cy + r * .34), (cx + r * .46, cy - r * .3)], fill=col, width=lw, joint='curve')
    elif nombre == 'cruz':
        for s in (1, -1): d.line([(cx - r * .34, cy - s * r * .34), (cx + r * .34, cy + s * r * .34)], fill=col, width=lw)
    elif nombre == 'reloj':
        d.ellipse([cx - r * .5, cy - r * .5, cx + r * .5, cy + r * .5], outline=col, width=lw)
        d.line([(cx, cy), (cx, cy - r * .3)], fill=col, width=lw); d.line([(cx, cy), (cx + r * .24, cy + r * .1)], fill=col, width=lw)
    elif nombre == 'corazon':
        q = r * .3; d.ellipse([cx - 2 * q, cy - 1.6 * q, cx, cy + .4 * q], fill=col); d.ellipse([cx, cy - 1.6 * q, cx + 2 * q, cy + .4 * q], fill=col)
        d.polygon([(cx - 1.9 * q, cy - .2 * q), (cx + 1.9 * q, cy - .2 * q), (cx, cy + 1.9 * q)], fill=col)
    elif nombre == 'regalo':
        d.rectangle([cx - r * .46, cy - r * .12, cx + r * .46, cy + r * .48], fill=col); d.rectangle([cx - r * .54, cy - r * .32, cx + r * .54, cy - r * .1], fill=col)
        d.line([(cx, cy - r * .32), (cx, cy + r * .48)], fill=VIOLETA if col == BLANCO else BLANCO, width=lw)
        d.ellipse([cx - r * .42, cy - r * .62, cx - r * .02, cy - r * .3], outline=col, width=lw); d.ellipse([cx + r * .02, cy - r * .62, cx + r * .42, cy - r * .3], outline=col, width=lw)
    elif nombre == 'mail':
        d.rounded_rectangle([cx - r * .52, cy - r * .36, cx + r * .52, cy + r * .36], int(r * .1), outline=col, width=lw)
        d.line([(cx - r * .5, cy - r * .32), (cx, cy + r * .06), (cx + r * .5, cy - r * .32)], fill=col, width=lw, joint='curve')
    elif nombre == 'audios':   # auriculares
        d.arc([cx - r * .5, cy - r * .52, cx + r * .5, cy + r * .48], 180, 360, fill=col, width=lw)
        for s in (-1, 1): d.rounded_rectangle([cx + s * r * .5 - r * .14, cy - r * .02, cx + s * r * .5 + r * .14, cy + r * .42], int(r * .08), fill=col)
    elif nombre == 'videos':   # play
        d.polygon([(cx - r * .26, cy - r * .4), (cx - r * .26, cy + r * .4), (cx + r * .44, cy)], fill=col)
    elif nombre == 'mecanica':   # llave inglesa
        d.line([(cx - r * .38, cy + r * .38), (cx + r * .14, cy - r * .14)], fill=col, width=int(lw * 1.5))
        d.ellipse([cx + r * .02, cy - r * .52, cx + r * .52, cy - r * .02], outline=col, width=lw)
        d.polygon([(cx + r * .22, cy - r * .56), (cx + r * .56, cy - r * .22), (cx + r * .4, cy - r * .1), (cx + r * .1, cy - r * .4)], fill=VIOLETA if col == BLANCO else BLANCO)
    elif nombre == 'teorico':   # libro abierto
        d.polygon([(cx, cy - r * .26), (cx - r * .52, cy - r * .4), (cx - r * .52, cy + r * .34), (cx, cy + r * .46)], outline=col, width=lw)
        d.polygon([(cx, cy - r * .26), (cx + r * .52, cy - r * .4), (cx + r * .52, cy + r * .34), (cx, cy + r * .46)], outline=col, width=lw)
    elif nombre == 'alerta':
        d.line([(cx, cy - r * .42), (cx, cy + r * .1)], fill=col, width=int(lw * 1.3)); d.ellipse([cx - lw * .7, cy + r * .28, cx + lw * .7, cy + r * .28 + lw * 1.4], fill=col)
    elif nombre == 'auto':
        d.rounded_rectangle([cx - r * .55, cy - r * .08, cx + r * .55, cy + r * .3], int(r * .1), fill=col)
        d.polygon([(cx - r * .34, cy - r * .08), (cx - r * .2, cy - r * .38), (cx + r * .22, cy - r * .38), (cx + r * .36, cy - r * .08)], fill=col)
        for s in (-1, 1): d.ellipse([cx + s * r * .3 - r * .13, cy + r * .2, cx + s * r * .3 + r * .13, cy + r * .46], fill=VIOLETA if col == BLANCO else BLANCO)
    elif nombre == 'celular':
        d.rounded_rectangle([cx - r * .28, cy - r * .5, cx + r * .28, cy + r * .5], int(r * .1), outline=col, width=lw)
        d.line([(cx - r * .08, cy + r * .36), (cx + r * .08, cy + r * .36)], fill=col, width=lw)

COLORES = {'violeta': VIOLETA, 'rosa': ROSA, 'tinta': TINTA}

# ---------- piezas ----------
@lru_cache(maxsize=None)
def chip(texto, ico=None, tono='violeta', size=52, sub=None):
    s = size * K; f = font('Nunito', s, 850); f2 = font('Nunito', s * .64, 700)
    tw = max(ancho(texto, f), ancho(sub, f2) if sub else 0)
    h = int(s * (2.35 if sub else 1.9)); r = int(h * .34) if ico else 0
    pad = int(s * .62); w = int(pad + (2 * r + s * .42 if ico else 0) + tw + pad)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], int(h * .3), fill=(255, 255, 255, 246))
    x = pad
    if ico:
        cx, cy = x + r, h / 2; col = COLORES.get(tono, VIOLETA)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col); icono(d, ico, cx, cy, r, BLANCO); x += 2 * r + s * .42
    if sub:
        d.text((x, h * .40), texto, font=f, fill=TINTA, anchor='lm'); d.text((x, h * .74), sub, font=f2, fill=(115, 105, 125), anchor='lm')
    else: d.text((x, h / 2 + s * .03), texto, font=f, fill=TINTA, anchor='lm')
    return reducir(sombra(im, 18 * K, 50, (0, 8 * K)))

@lru_cache(maxsize=None)
def titulo(texto, size=60):
    # *palabra* = resaltada en violeta
    s = size * K; f = font('Nunito', s, 900); lineas = texto.split('\n'); lh = s * 1.26
    def partes(l):
        out = []; bold = False
        for seg in l.split('*'):
            if seg: out.append((seg, bold))
            bold = not bold
        return out
    wmax = max(sum(ancho(t, f) for t, _ in partes(l)) for l in lineas)
    w = int(wmax + s * 1.2); h = int(lh * len(lineas) + s * .7)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], int(s * .42), fill=(255, 255, 255, 246))
    for k, l in enumerate(lineas):
        ps = partes(l); tot = sum(ancho(t, f) for t, _ in ps); x = (w - tot) / 2; y = s * .35 + lh * (k + .5)
        for t, b in ps:
            tw = ancho(t, f)
            if b:
                d.rounded_rectangle([x - s * .06, y - s * .6, x + tw + s * .06, y + s * .62], int(s * .2), fill=VIOLETA)
                d.text((x, y), t, font=f, fill=BLANCO, anchor='lm')
            else: d.text((x, y), t, font=f, fill=TINTA, anchor='lm')
            x += tw
    return reducir(sombra(im, 18 * K, 50, (0, 8 * K)))

LOGO = Image.open(LOGO_PATH).convert('RGBA')
@lru_cache(maxsize=None)
def nombre(nom, sub):
    L = 96 * K; f = font('Fraunces', 56 * K, 700); f2 = font('Nunito', 32 * K, 750)
    w = int(L + 64 * K + max(ancho(nom, f), ancho(sub, f2)) + 40 * K); h = L + 32 * K
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], int(h * .3), fill=(255, 255, 255, 246))
    lg = LOGO.resize((L, L), Image.LANCZOS); m = Image.new('L', (L, L), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, L - 1, L - 1], int(L * .26), fill=255)
    im.paste(lg, (16 * K, 16 * K), m)
    d.text((L + 40 * K, h * .40), nom, font=f, fill=VIOLETA, anchor='lm'); d.text((L + 42 * K, h * .74), sub, font=f2, fill=TINTA, anchor='lm')
    return reducir(sombra(im, 18 * K, 50, (0, 8 * K)))

@lru_cache(maxsize=None)
def dato(texto, sub, tono='violeta'):
    f = font('Fraunces', 120 * K, 800); f2 = font('Nunito', 38 * K, 800)
    w = int(max(ancho(texto, f), ancho(sub, f2) if sub else 0) + 90 * K); w = max(w, 230 * K); h = (230 if sub else 190) * K
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], 44 * K, fill=COLORES.get(tono, VIOLETA))
    d.text((w / 2, 100 * K), texto, font=f, fill=BLANCO, anchor='mm')
    if sub: d.text((w / 2, 190 * K), sub, font=f2, fill=BLANCO, anchor='mm')
    return reducir(sombra(im, 18 * K, 55, (0, 8 * K)))

@lru_cache(maxsize=None)
def globo(texto, tono='rosa', size=54, cola='izq'):
    s = size * K; f = font('Nunito', s, 900); lineas = texto.split('\n'); lh = s * 1.22
    w = int(max(ancho(l, f) for l in lineas) + s * 1.3); h = int(lh * len(lineas) + s * .9)
    im = Image.new('RGBA', (w, h + 36 * K), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bg = COLORES.get(tono, ROSA) if tono != 'blanco' else BLANCO; fg = BLANCO if tono != 'blanco' else TINTA
    d.rounded_rectangle([0, 0, w - 1, h - 1], int(s * .55), fill=bg)
    cx = w * .24 if cola == 'izq' else w * .76; dx = -34 * K if cola == 'izq' else 34 * K
    d.polygon([(cx - 24 * K, h - 6), (cx + 24 * K, h - 6), (cx + dx, h + 34 * K)], fill=bg)
    for k, l in enumerate(lineas): d.text((w / 2, s * .45 + lh * (k + .5)), l, font=f, fill=fg, anchor='mm')
    return reducir(sombra(im, 18 * K, 50, (0, 8 * K)))

MODULOS = {'audios': 'Audios', 'videos': 'Videos', 'mecanica': 'Mecánica', 'teorico': 'Teórico'}
@lru_cache(maxsize=None)
def tile(clave, etiqueta, activo):
    w, h = 228 * K, 196 * K; r = 50 * K
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], 36 * K, fill=(255, 255, 255, 246 if activo else 200))
    cx, cy = w / 2, 74 * K
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=VIOLETA if activo else LAVANDA)
    icono(d, clave, cx, cy, r, BLANCO)
    d.text((w / 2, 160 * K), etiqueta, font=font('Nunito', 38 * K, 850), fill=TINTA if activo else GRIS, anchor='mm')
    if activo:
        bx, by, br = w - 34 * K, 30 * K, 20 * K
        d.ellipse([bx - br, by - br, bx + br, by + br], fill=ROSA); icono(d, 'check', bx, by, br, BLANCO)
    return reducir(sombra(im, 14 * K, 45, (0, 6 * K)))

@lru_cache(maxsize=None)
def cupon(t1, t2):
    w, h = 470 * K, 190 * K
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], 30 * K, fill=BLANCO)
    for x in (0, w): d.ellipse([x - 22 * K, h / 2 - 22 * K, x + 22 * K, h / 2 + 22 * K], fill=(0, 0, 0, 0))
    # muescas transparentes
    m = Image.new('L', (w, h), 255); dm = ImageDraw.Draw(m)
    for x in (0, w): dm.ellipse([x - 22 * K, h / 2 - 22 * K, x + 22 * K, h / 2 + 22 * K], fill=0)
    im.putalpha(Image.composite(im.split()[-1], Image.new('L', (w, h), 0), m))
    d = ImageDraw.Draw(im)
    for x0 in range(int(40 * K), int(w - 40 * K), int(26 * K)):
        d.line([(x0, 22 * K), (x0 + 13 * K, 22 * K)], fill=VIOLETA, width=4 * K); d.line([(x0, h - 22 * K), (x0 + 13 * K, h - 22 * K)], fill=VIOLETA, width=4 * K)
    d.text((w / 2, 82 * K), t1, font=font('Nunito', 58 * K, 900), fill=VIOLETA_P, anchor='mm')
    d.text((w / 2, 136 * K), t2, font=font('Nunito', 40 * K, 800), fill=VIOLETA_P, anchor='mm')
    return reducir(sombra(im, 18 * K, 55, (0, 8 * K)))

def reloj(q):
    s = 230 * K; im = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([0, 0, s - 1, s - 1], fill=BLANCO)
    b = 30 * K; d.arc([b, b, s - b, s - b], 0, 360, fill=LAVANDA, width=22 * K)
    if q > 0.005: d.arc([b, b, s - b, s - b], -90, -90 + 360 * q, fill=VIOLETA, width=22 * K)
    d.text((s / 2, s / 2 - 10 * K), '40', font=font('Nunito', 80 * K, 900), fill=TINTA, anchor='mm')
    d.text((s / 2, s / 2 + 38 * K), 'min', font=font('Nunito', 30 * K, 800), fill=TINTA, anchor='mm')
    return reducir(sombra(im, 16 * K, 50, (0, 8 * K)))

@lru_cache(maxsize=None)
def flecha(texto):
    f = font('Nunito', 50 * K, 900); r = 58 * K
    tw = ancho(texto, f); w = int(tw + 2 * r + 90 * K); h = int(2 * r + 20 * K)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 10 * K, w - 1, h - 10 * K], int((h - 20 * K) / 2), fill=VIOLETA)
    d.text((40 * K, h / 2), texto, font=f, fill=BLANCO, anchor='lm')
    cx, cy = w - r - 10 * K, h / 2
    d.ellipse([cx - r + 8 * K, cy - r + 8 * K, cx + r - 8 * K, cy + r - 8 * K], fill=BLANCO)
    lw = 10 * K; d.line([(cx, cy - r * .42), (cx, cy + r * .38)], fill=VIOLETA, width=lw)
    d.line([(cx - r * .34, cy + r * .06), (cx, cy + r * .42), (cx + r * .34, cy + r * .06)], fill=VIOLETA, width=lw, joint='curve')
    return reducir(sombra(im, 16 * K, 55, (0, 8 * K)))

# ---------- animación ----------
def pegar(fr, im, cx, cy, p=1.0, alpha=1.0, rot=0.0, esc=1.0):
    """p: progreso de entrada 0→1 (fundido + 18 px + escala 0,97→1)."""
    p = ease_out(p); a = min(1.0, p) * alpha
    if a <= 0.02: return
    sc = (0.97 + 0.03 * p) * esc
    if abs(sc - 1) > 1e-3: im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.BICUBIC)
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
    if a < 0.999: im = im.copy(); im.putalpha(im.split()[-1].point(lambda v: int(v * a)))
    fr.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2 + 18 * (1 - p))))

ENT, SAL = 0.22, 0.16
def vida(t, t0, t1):
    if t < t0 or t >= t1: return None
    return (t - t0) / ENT, (1 - ease_io((t - (t1 - SAL)) / SAL)) if t > t1 - SAL else 1.0

def dibujar(fr, t, G, W=1080):
    for g in G:
        v = vida(t, g['t0'], g['t1'])
        if not v: continue
        p, al = v; tp = g['tipo']; x, y = g.get('x', W / 2), g.get('y', 1040)
        if tp == 'chip': pegar(fr, chip(g['texto'], g.get('icono'), g.get('tono', 'violeta'), g.get('size', 52), g.get('sub')), x, y, p, al)
        elif tp == 'titulo': pegar(fr, titulo(g['texto'], g.get('size', 60)), x, y, p, al)
        elif tp == 'logo': pegar(fr, nombre('Volanta', g.get('sub', 'Manejar es cuestión de práctica')), x, y, p, al)
        elif tp == 'nombre': pegar(fr, nombre(g.get('nombre', 'Miriam'), g.get('sub', 'Escuela de manejo Volanta')), x, y, p, al)
        elif tp == 'globo': pegar(fr, globo(g['texto'], g.get('tono', 'rosa'), g.get('size', 54), g.get('cola', 'izq')), x, y, p, al, g.get('rot', 0))
        elif tp == 'dato':
            txt, ts = g['texto'], g['t0']
            for (tt, tx) in g.get('_pasos', []):
                if t >= tt: txt, ts = tx, tt
            pulso = 1 + 0.04 * max(0, 1 - (t - ts) / 0.18) if ts > g['t0'] else 1.0   # cambio de número: pulso mínimo
            pegar(fr, dato(txt, g.get('sub'), g.get('tono', 'violeta')), x, y, p, al, 0, pulso)
        elif tp == 'secuencia':   # un ítem por vez, cada uno reemplaza al anterior en la misma ranura
            cur = None
            for it in g['items']:
                if t >= it['_t']: cur = it
            if cur:
                pi = (t - cur['_t']) / ENT
                pegar(fr, chip(cur['texto'], cur.get('icono', g.get('icono')), cur.get('tono', g.get('tono', 'violeta')), g.get('size', 52)), x, y, min(p, pi), al)
        elif tp == 'modulos':
            keys = g['items']; n = len(keys); tw = 228 + 16; x0 = W / 2 - tw * (n - 1) / 2
            for k, it in enumerate(keys):
                act = t >= it['_t']
                pi = (t - it['_t']) / 0.25 if act else 1
                esc = 1 + 0.05 * math.sin(math.pi * min(1, pi)) if act and pi < 1 else 1.0
                pegar(fr, tile(it['clave'], it.get('texto', MODULOS.get(it['clave'], it['clave'])), act), x0 + k * tw, y, p, al, 0, esc)
        elif tp == 'cupon': pegar(fr, cupon(g.get('texto1', 'Descuento'), g.get('texto2', 'de bienvenida')), x, y, p, al, g.get('rot', -3))
        elif tp == 'reloj': pegar(fr, reloj(40 / 60 * ease_io((t - g['t0'] - .15) / 1.1)), x, y, p, al)
        elif tp == 'flecha':
            bob = 6 * math.sin((t - g['t0']) * 2 * math.pi / 1.1) if t - g['t0'] > ENT else 0
            pegar(fr, flecha(g.get('texto', 'Tocá el botón de abajo')), x, y + bob, p, al)

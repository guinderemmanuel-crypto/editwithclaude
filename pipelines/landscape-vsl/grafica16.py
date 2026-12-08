# Motor de gráficos y subtítulos del VSL de Volanta (16:9, 1920x1080).
# Estilo limpio y minimalista (ver BRIEF.md): tarjetas blancas, Plus Jakarta Sans 600/700/800,
# tinta #241833, gris #8A8494 (solo precio viejo / tachado), gris de títulos #6E6878 (contraste ~5:1),
# acento violeta #6229B3, rosa #D13A6C solo para tachados.
# Todo se dibuja a 2x (K) y se reduce con LANCZOS para bordes limpios.
#
# Rev. 2 (dirección de arte): legible a 360 px (renglones 58–64 px, etiquetas >= 44 px, subtítulos 70 px),
# ancla común (borde superior y=260, x=96, ancho <= 604 -> borde derecho <= 700), relleno uniforme
# 48/44 px, 20 px título-lista y entre ítems, un solo estilo de tarjeta (sin viñetas ni pastillas),
# tachado al 55 % de la altura de la x (6 px, puntas redondas), tracking -2 % y kerning del punto
# en los precios, sombra de tarjeta 12 % / 40 px / y+8 para despegarla de la cortina clara.
#
# Rev. 3 (auditoría v1, 01/12/2026): piso de 52 px para todo texto secundario (títulos chicos en tinta al 70 %,
# no en gris), la tarjeta toma primero su tamaño nuevo (0,2 s ease-out) y recién ahí entra el renglón, que además
# se recorta al interior de la tarjeta (nunca se dibuja afuera); g5 con alto fijo, ventana de 4 y rótulos de un
# renglón; g6 con el mismo marcador que g5 (círculo violeta 44 px); g7 y g8 por pasos (nada antes de que se diga).
#
# Uso:
#   canvas = Image.new('RGBA', (1920, 1080), (0, 0, 0, 0))
#   dibujar(canvas, n, t, pasos, t_salida)     # n = 1..8
#   t        segundos desde la entrada del gráfico (t=0 arranca la animación de entrada)
#   pasos    lista de segundos relativos (cuándo arranca cada cambio interno; el que llama
#            ya resta 0,06 s a la palabra). pasos[0] suele ser 0.
#   t_salida segundo relativo en que arranca la salida (0,18 s ease-in). None = no sale.
# Subtítulos: bloques = armar_bloques(palabras); subtitulos(canvas, bloques, t_abs)
#   palabras = [{'w': 'texto', 's': inicio, 'e': fin}, ...] en el tiempo de salida.
import math, os
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(AQUI, 'fonts')
W, H = 1920, 1080
K = 2

BLANCO = (255, 255, 255)
TINTA = (36, 24, 51)
GRIS = (138, 132, 148)           # solo precio viejo tachado (deliberadamente apagado)
GRIS_T = (110, 104, 120)         # #6E6878 (ya no se usa para textos: ver TINTA70)
TINTA70 = (102, 93, 112)         # tinta al 70 % sobre blanco: títulos chicos y textos secundarios (~6,5:1)
VIOLETA = (98, 41, 179)
ROSA = (209, 58, 108)
BORDE = (231, 227, 236)
PISTA = (238, 234, 242)          # pista del reloj / círculos sin tildar
TINTE = (239, 233, 248)          # violeta al ~10 % sobre blanco (fondo de íconos)
SUB_ACT = (201, 181, 245)        # #C9B5F5 palabra activa del subtítulo

X0 = 96                 # borde izquierdo común de los gráficos
TOP = 260               # borde superior común de las tarjetas
XMAX = 700
WMAX = XMAX - X0        # 604: el borde derecho nunca pasa de x=700
M = 84                  # margen del sprite para la sombra (1x)
RADIO = 26
PAD_X, PAD_Y = 48, 44
GAP_TIT = 20            # título chico -> primer ítem
GAP_ITEM = 20           # entre ítems
TIT_SIZE = 52           # etiquetas / títulos chicos (piso de legibilidad a 360 px)
DUR_IN, DUR_OUT = 0.32, 0.18
ESCALON = 0.07          # escalonado mínimo entre ítems de lista
CRECE = 0.20            # la tarjeta toma su tamaño nuevo (ease-out) antes de que entre el renglón
RETRASO = 0.16          # el renglón nuevo arranca cuando la tarjeta ya tiene ~97 % de su tamaño final

# ---------------- utilidades ----------------
@lru_cache(maxsize=None)
def F(peso, size):
    return ImageFont.truetype(os.path.join(FONTS, f'PlusJakartaSans-{peso}.ttf'), int(round(size * K)))

def LH(size): return int(round(size * 1.16))      # alto de renglón (1x)

_MD = ImageDraw.Draw(Image.new('L', (1, 1)))
def ancho(txt, f, track=0):
    if not track: return _MD.textlength(txt, font=f)
    return sum(_MD.textlength(c, font=f) for c in txt) + track * K * (len(txt) - 1)

def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ease_out(x): x = clamp(x); return 1 - (1 - x) ** 3
def ease_in(x): x = clamp(x); return x ** 3
def ease_io(x): x = clamp(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2

def base_de(f, cy):
    """Línea de base (2x) de un texto centrado verticalmente en cy con anchor 'lm'."""
    asc, desc = f.getmetrics(); return cy + (asc - desc) / 2

def texto(d, x, cy, txt, f, fill, track=0):
    """Texto alineado a la izquierda, centrado vertical en cy (coordenadas 2x). Devuelve el ancho (2x)."""
    if not track:
        d.text((x, cy), txt, font=f, fill=fill, anchor='lm'); return _MD.textlength(txt, font=f)
    base = base_de(f, cy); x1 = x
    for c in txt:
        d.text((x1, base), c, font=f, fill=fill, anchor='ls'); x1 += _MD.textlength(c, font=f) + track * K
    return x1 - x - track * K

def _avances_num(txt, f, size, track, kern):
    av = []
    for i, c in enumerate(txt):
        a = _MD.textlength(c, font=f) + track * K
        if c == '.' or (i + 1 < len(txt) and txt[i + 1] == '.'): a += kern * K
        av.append(a)
    return av

def ancho_num(txt, peso, size, track=None, kern=None):
    f = F(peso, size); track = -.02 * size if track is None else track; kern = -.08 * size if kern is None else kern
    av = _avances_num(txt, f, size, track, kern)
    return sum(av[:-1]) + _MD.textlength(txt[-1], font=f)

def texto_num(d, x, cy, txt, peso, size, fill, track=None, kern=None):
    """Cifras: tracking -2 % y kerning negativo alrededor del punto de miles. Devuelve el ancho (2x)."""
    f = F(peso, size); track = -.02 * size if track is None else track; kern = -.08 * size if kern is None else kern
    base = base_de(f, cy); x1 = x
    for c, a in zip(txt, _avances_num(txt, f, size, track, kern)):
        d.text((x1, base), c, font=f, fill=fill, anchor='ls'); x1 += a
    return ancho_num(txt, peso, size, track, kern)

def tachar(d, x0, x1, cy, f, prog, w=6):
    """Línea rosa que se dibuja de izquierda a derecha, al 55 % de la altura de la x, puntas redondas."""
    xh = -f.getbbox('x', anchor='ls')[1]
    y = base_de(f, cy) - .55 * xh
    polilinea_parcial(d, [(x0 - 6 * K, y), (x1 + 6 * K, y)], prog, ROSA, w * K)

def con_alpha(im, a):
    if a >= 0.999: return im
    im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * a))); return im

def linea_redonda(d, p0, p1, col, w):
    d.line([p0, p1], fill=col, width=int(w))
    r = w / 2
    for (x, y) in (p0, p1): d.ellipse([x - r, y - r, x + r, y + r], fill=col)

def polilinea_parcial(d, pts, prog, col, w):
    """Dibuja la polilínea hasta la fracción prog de su largo (trazo que se dibuja)."""
    if prog <= 0: return
    segs = [(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    L = [math.dist(a, b) for a, b in segs]; meta = sum(L) * clamp(prog); acc = 0
    for (a, b), l in zip(segs, L):
        if acc >= meta: break
        f = min(1, (meta - acc) / l); fin = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
        linea_redonda(d, a, fin, col, w); acc += l

def partir(txt, peso, size, maxw):
    """Una línea si entra; si no, dos líneas equilibradas (la más ancha lo más corta posible)."""
    f = F(peso, size)
    if ancho(txt, f) / K <= maxw: return [txt]
    ws = txt.split(); best = None
    for i in range(1, len(ws)):
        a, b = ' '.join(ws[:i]), ' '.join(ws[i:])
        m = max(ancho(a, f), ancho(b, f)) / K
        if best is None or m < best[0]: best = (m, [a, b])
    return best[1] if best else [txt]

# ---------------- tarjeta ----------------
@lru_cache(maxsize=512)
def _sombra(w2, h2):
    """Sombra negra 12 %, desenfoque ~40 px, desplazada 8 px hacia abajo. Se calcula a 1/4 y se escala."""
    m2 = M * K; S = 4
    sw, sh_ = (w2 + 2 * m2) // S, (h2 + 2 * m2) // S
    sh = Image.new('L', (sw, sh_), 0)
    ImageDraw.Draw(sh).rounded_rectangle([m2 / S, (m2 + 8 * K) / S, (m2 + w2) / S, (m2 + h2 + 8 * K) / S], RADIO * K / S, fill=int(255 * .12))
    sh = sh.filter(ImageFilter.GaussianBlur(20 * K / S)).resize((w2 + 2 * m2, h2 + 2 * m2), Image.BILINEAR)
    im = Image.new('RGBA', sh.size, (0, 0, 0, 0)); im.putalpha(sh); return im

def lienzo_tarjeta(w, h):
    """Sprite 2x con margen M: sombra + tarjeta blanca 95 % + borde 1 px. Devuelve (im, d, ox, oy)."""
    w2, h2 = int(round(w * K)), int(round(h * K)); m2 = M * K
    im = _sombra(w2, h2).copy(); d = ImageDraw.Draw(im)
    d.rounded_rectangle([m2, m2, m2 + w2 - 1, m2 + h2 - 1], RADIO * K, fill=BLANCO + (242,), outline=BORDE + (255,), width=K)
    return im, d, m2, m2

def colocar(canvas, spr2x, x, y, t, t_salida=None, dy_in=24):
    """Pega un sprite 2x (con margen M) cuya tarjeta va en (x, y) 1x, con la animación de entrada/salida."""
    if t < 0: return
    p = ease_out(t / DUR_IN)
    q = ease_in((t - t_salida) / DUR_OUT) if t_salida is not None else 0.
    a = p * (1 - q)
    if a <= 0.004: return
    dy = dy_in * (1 - p) + 8 * q
    blur = 8 * (1 - p) + 3 * q
    sub = int(round((dy % 1) * K))                       # medio píxel de precisión
    if sub:
        big = Image.new('RGBA', (spr2x.width, spr2x.height + K), (0, 0, 0, 0)); big.paste(spr2x, (0, sub)); spr2x = big
    spr = spr2x.resize((spr2x.width // K, spr2x.height // K), Image.LANCZOS)
    if blur > 0.35: spr = spr.filter(ImageFilter.GaussianBlur(blur))
    spr = con_alpha(spr, a)
    canvas.alpha_composite(spr, (int(round(x - M)), int(math.floor(y - M + dy))))

def recortar(capa, x0, y0, x1, y1):
    """Devuelve la capa con alfa 0 fuera del rectángulo (coordenadas 2x del sprite): nada se dibuja fuera de la tarjeta."""
    mk = Image.new('L', capa.size, 0); ImageDraw.Draw(mk).rectangle([x0, y0, x1, y1], fill=255)
    out = Image.new('RGBA', capa.size, (0, 0, 0, 0)); out.paste(capa, (0, 0), mk); return out

def tam(t, claves):
    """Tamaño animado de una tarjeta. claves: [(t0, w, h), ...] en orden; en cada t0 pasa del tamaño anterior al
    nuevo en CRECE s (ease-out). La primera clave es el tamaño de entrada."""
    w, h = claves[0][1], claves[0][2]
    for t0, w1, h1 in claves[1:]:
        if t < t0: break
        e = ease_out((t - t0) / CRECE); w, h = w + (w1 - w) * e, h + (h1 - h) * e
    return w, h

def aparicion(t, t0, dur=0.28):
    """Progreso (0..1, ease-out) de un ítem interno que arranca en t0."""
    return ease_out((t - t0) / dur)

def escalonar(pasos):
    out = []
    for p in pasos:
        out.append(p if not out else max(p, out[-1] + ESCALON))
    return out

def paso(pasos, i, defecto):
    return pasos[i] if pasos and len(pasos) > i and pasos[i] is not None else defecto

# ---------------- íconos (trazo violeta, 2x) ----------------
def icono(d, nombre, cx, cy, r, col=VIOLETA):
    lw = max(3, int(r * .16))
    if nombre == 'audios':      # auriculares
        d.arc([cx - r * .52, cy - r * .55, cx + r * .52, cy + r * .5], 180, 360, fill=col, width=lw)
        for s in (-1, 1):
            d.rounded_rectangle([cx + s * r * .52 - r * .16, cy - r * .04, cx + s * r * .52 + r * .16, cy + r * .44], int(r * .1), fill=col)
    elif nombre == 'teorico':   # libro abierto
        for s in (-1, 1):
            d.line([(cx, cy - r * .3), (cx + s * r * .55, cy - r * .42), (cx + s * r * .55, cy + r * .34), (cx, cy + r * .46), (cx, cy - r * .3)], fill=col, width=lw, joint='curve')
    elif nombre == 'mecanica':  # llave
        linea_redonda(d, (cx - r * .42, cy + r * .42), (cx + r * .1, cy - r * .1), col, lw * 1.4)
        R = r * .26; hx, hy = cx + r * .24, cy - r * .24
        d.ellipse([hx - R, hy - R, hx + R, hy + R], outline=col, width=lw)
        d.polygon([(hx + R * .1, hy - R * 1.4), (hx + R * 1.4, hy - R * .1), (hx + R * .55, hy + R * .2), (hx - R * .2, hy - R * .55)], fill=TINTE)
    elif nombre == 'mas':
        lw2 = lw * 1.25
        linea_redonda(d, (cx - r * .45, cy), (cx + r * .45, cy), col, lw2)
        linea_redonda(d, (cx, cy - r * .45), (cx, cy + r * .45), col, lw2)

def check(d, cx, cy, r, c):
    """Círculo que se rellena de violeta y tilde blanco que se dibuja (c: 0..1)."""
    if c > 0:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=VIOLETA + (int(255 * min(1, c * 2.5)),))
    if c < 1:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=PISTA + (int(255 * (1 - min(1, c * 2.5))),), width=3 * K)
    polilinea_parcial(d, [(cx - r * .42, cy + r * .02), (cx - r * .12, cy + r * .32), (cx + r * .44, cy - r * .3)], (c - .25) / .75, BLANCO, 4.4 * K)

# ---------------- lista genérica (gráficos 1, 4, 5 y 6) ----------------
# Una sola tarjeta. Cada ítem es un renglón de texto (opcionalmente con un marcador a la izquierda: el mismo
# círculo violeta de 44 px en g5 y g6). Si un ítem no entra en el ancho, se achica hasta 'minimo' px; si tampoco,
# se parte en dos líneas. En cada paso la tarjeta crece primero (CRECE) y el renglón entra RETRASO s después,
# recortado al interior de la tarjeta.
MARCA = 44              # diámetro del marcador (1x)
MARCA_GAP = 18

def marcador_mas(d, cx, cy, r, c):
    """Círculo violeta lleno con un '+' blanco (mismo estilo que el check)."""
    if c <= 0: return
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=VIOLETA + (int(255 * min(1, c * 2.5)),))
    pc = clamp((c - .25) / .75); lw = 4.4 * K
    if pc > 0:
        linea_redonda(d, (cx - r * .42 * pc, cy), (cx + r * .42 * pc, cy), BLANCO, lw)
        linea_redonda(d, (cx, cy - r * .42 * pc), (cx, cy + r * .42 * pc), BLANCO, lw)

def _lista(canvas, t, pasos, t_salida, items, titulo=None, marcador=None, glifos=None, colores=None,
           ventana=None, size=64, minimo=None, peso=700, col_titulo=TINTA70):
    n = len(items); ps = escalonar([paso(pasos, i, i * 0.6) for i in range(n)])
    ft = F(700, TIT_SIZE)
    col = (MARCA + MARCA_GAP) if marcador else 0
    maxw = WMAX - 2 * PAD_X - col
    minimo = minimo or size
    # tamaño común de la tarjeta: el mayor que deja todos los ítems en una línea, si no baja de 'minimo'
    fit = min(size, min(size * maxw / (ancho(it, F(peso, size)) / K) for it in items))
    fit = math.floor(fit * K - 0.5) / K                 # F() redondea a medios píxeles: margen de 1 px
    s_card = fit if fit >= minimo else size
    filas = [partir(it, peso, s_card, maxw) for it in items]
    lh = LH(s_card); fi = F(peso, s_card)
    hs = [len(ls) * lh for ls in filas]; pitch = [h + GAP_ITEM for h in hs]
    wtxt = max(ancho(l, fi) / K for ls in filas for l in ls)
    tit_h = (LH(TIT_SIZE) + GAP_TIT) if titulo else 0
    tr_t = 0                                            # el título entra en el ancho con tracking apretado (hasta -1,6 px)
    if titulo:
        disp = WMAX - 2 * PAD_X
        if ancho(titulo, ft) / K > disp: tr_t = max(-1.6, (disp - 1 - ancho(titulo, ft) / K) / (len(titulo) - 1))
        wtxt = max(wtxt, ancho(titulo, ft, tr_t) / K - col)
    w = min(WMAX, 2 * PAD_X + col + wtxt + 4)
    vis = min(ventana or n, n)
    # alto: crece en cada paso (CRECE) y, si la lista se desliza, queda fijo en la ventana más alta
    crece = [1. if (i == 0 and t >= ps[0]) else ease_out((t - ps[i]) / CRECE) for i in range(n)]
    alto_max = max(sum(pitch[k:k + vis]) - GAP_ITEM for k in range(n - vis + 1))
    contenido = max(hs[0], sum(p * c for p, c in zip(pitch, crece)) - GAP_ITEM)
    alto_vis = min(contenido, alto_max)
    desliza = [ease_io((t - ps[j + vis]) / .36) for j in range(n - vis)] if n > vis else []
    scroll = sum(e * pitch[j] for j, e in enumerate(desliza))
    prog = [1. if (i == 0 and t >= ps[0]) else aparicion(t, ps[i] + RETRASO, .3) for i in range(n)]
    h = 2 * PAD_Y + tit_h + alto_vis
    im, d, ox, oy = lienzo_tarjeta(w, h)
    x = ox + PAD_X * K
    yy = oy + PAD_Y * K
    if titulo:
        texto(d, x, yy + LH(TIT_SIZE) * K / 2, titulo, ft, col_titulo, tr_t); yy += tit_h * K
    top_clip, bot_clip = yy, yy + alto_vis * K
    capa = Image.new('RGBA', im.size, (0, 0, 0, 0))
    y_fila = yy - scroll * K
    for i, ls in enumerate(filas):
        a = prog[i]; y0 = y_fila; y_fila += pitch[i] * K
        if a <= 0: continue
        if y0 + hs[i] * K < top_clip - 4 * K or y0 > bot_clip + 4 * K: continue
        if n > vis:          # el renglón que sale se desvanece antes de llegar al borde de arriba de la ventana
            a *= clamp(1 - (top_clip - y0) / (pitch[i] * K * .3))
            if a <= 0.004: continue
        fila = Image.new('RGBA', im.size, (0, 0, 0, 0)); df = ImageDraw.Draw(fila)
        dy = 12 * K * (1 - prog[i]); cy1 = y0 + lh * K / 2 + dy
        color = (colores[i] if colores else None) or TINTA
        if marcador:
            c = 1. if (i == 0 and t >= ps[0] and t - ps[0] > .6) else ease_io((t - ps[i] - (0 if i == 0 else RETRASO) - 0.08) / 0.32)
            if glifos and glifos[i] == 'mas': marcador_mas(df, x + MARCA * K / 2, cy1, MARCA * K / 2, c)
            else: check(df, x + MARCA * K / 2, cy1, MARCA * K / 2, c)
        for k, l in enumerate(ls):
            texto(df, x + col * K, cy1 + k * lh * K, l, fi, color)
        capa.alpha_composite(con_alpha(fila, a))
    # recorte: al interior de la tarjeta siempre; si la lista se desliza, a la ventana de renglones
    # (borde de arriba duro en la ventana, 20 px debajo del título; abajo, fundido corto dentro del relleno)
    if n > vis:
        colm = Image.new('L', (1, im.height), 0)
        for yv in range(im.height):
            colm.putpixel((0, yv), int(255 * clamp((yv - top_clip) / (8 * K)) * clamp((bot_clip + 12 * K - yv) / (12 * K))))
        mk = colm.resize(im.size)
        capa = Image.composite(capa, Image.new('RGBA', im.size, (0, 0, 0, 0)), mk)
    im.alpha_composite(recortar(capa, ox, oy, ox + w * K, oy + h * K - K))
    colocar(canvas, im, X0, TOP, t, t_salida)

# 1. "El miedo / La comodidad / La duda" (sin título, solo texto)
def g1(canvas, t, pasos=(0, .9, 1.8), t_salida=None):
    _lista(canvas, t, pasos, t_salida, ['El miedo', 'La comodidad', 'La duda'], size=64)

# 4. "Dependen de alguien": Ir al médico / Hacer las compras / Una urgencia
def g4(canvas, t, pasos=(0, .9, 1.8), t_salida=None):
    _lista(canvas, t, pasos, t_salida, ['Ir al médico', 'Hacer las compras', 'Una urgencia'],
           titulo='Dependen de alguien', size=64, minimo=56)

# 5. Recorrido del curso: checks que se tildan, ventana de 4 ítems de un renglón que se desliza (alto fijo).
#    Título 'Videos cortos' (lo dice antes de que entre; "a tu ritmo" recién lo dice en 63,6 s y a 52 px no entra
#    en el ancho junto con 'Videos cortos').
RECORRIDO = ['Auto quieto', 'Cada cosa', 'Arrancar', 'Doblar', 'El tránsito', 'Estacionar', 'Si te bloqueás',
             'Primer viaje sola']
def g5(canvas, t, pasos=None, t_salida=None):
    pasos = pasos or [i * 1.2 for i in range(len(RECORRIDO))]
    _lista(canvas, t, pasos, t_salida, RECORRIDO, titulo='Videos cortos', marcador='check',
           ventana=4, size=60, minimo=54)

# 6. Agregados: una tarjeta, un renglón por agregado (check violeta) en su palabra; "+ Guías de regalo" en violeta
AGREGADOS = [('check', 'Mis audios'), ('check', 'Curso del teórico'), ('check', 'Mecánica básica'), ('mas', 'Guías de regalo')]
def g6(canvas, t, pasos=(0, .8, 1.6, 2.6), t_salida=None):
    _lista(canvas, t, pasos, t_salida, [n for _, n in AGREGADOS], marcador='check',
           glifos=[i for i, _ in AGREGADOS], colores=[None, None, None, VIOLETA], size=60, minimo=52)

# 2. Placa de nombre (todo >= 52 px: "Escuela de manejo / de mujeres" en dos renglones)
def g2(canvas, t, pasos=(0,), t_salida=None):
    fn, f1, f2 = F(800, 72), F(700, 52), F(600, 52)
    l1, l2 = 'Instructora · Volanta', ['Escuela de manejo', 'de mujeres']
    disp = WMAX - 2 * PAD_X
    tr1 = min(0, max(-1.2, (disp - 1 - ancho(l1, f1) / K) / (len(l1) - 1)))
    r0, r1, r2 = LH(72) - 6, LH(52), LH(52) - 4
    w = min(WMAX, PAD_X * 2 + max(ancho('Miriam', fn, -1), ancho(l1, f1, tr1), *(ancho(l, f2) for l in l2)) / K + 4)
    h = PAD_Y * 2 + r0 + r1 + 6 + r2 * len(l2)
    im, d, ox, oy = lienzo_tarjeta(w, h)
    x = ox + PAD_X * K; y = oy + PAD_Y * K
    texto(d, x, y + r0 * K / 2, 'Miriam', fn, TINTA, -1); y += r0 * K
    texto(d, x, y + r1 * K / 2, l1, f1, VIOLETA, tr1); y += (r1 + 6) * K
    for l in l2:
        texto(d, x, y + r2 * K / 2, l, f2, TINTA70); y += r2 * K
    colocar(canvas, im, X0, TOP, t, t_salida)

# 3. "No sé manejar" se tacha (en "es") → "No me animo" (en su palabra; la tarjeta crece primero)
def g3(canvas, t, pasos=(0, .6, 1.0), t_salida=None):
    p0, p1, p2 = paso(pasos, 0, 0), paso(pasos, 1, .6), paso(pasos, 2, 1.0)
    f1, f2 = F(700, 64), F(800, 70)
    a1, a2 = ancho('No sé manejar', f1) / K, ancho('No me animo', f2, -1) / K
    w = PAD_X * 2 + max(a1, a2) + 8
    r1, r2 = LH(64), LH(70)
    cr = ease_out((t - p2) / CRECE)
    a = aparicion(t, p2 + RETRASO, .3)
    h = PAD_Y * 2 + r1 + (GAP_ITEM + r2) * cr
    im, d, ox, oy = lienzo_tarjeta(w, h)
    x = ox + PAD_X * K; y1 = oy + (PAD_Y + r1 / 2) * K
    tach = ease_io((t - p1) / .38)
    col1 = tuple(int(TINTA[i] + (GRIS[i] - TINTA[i]) * tach) for i in range(3))
    texto(d, x, y1, 'No sé manejar', f1, col1)
    if tach > 0: tachar(d, x, x + a1 * K, y1, f1, tach)
    if a > 0:
        fila = Image.new('RGBA', im.size, (0, 0, 0, 0))
        y2 = oy + (PAD_Y + r1 + GAP_ITEM + r2 / 2) * K + 12 * K * (1 - a)
        texto(ImageDraw.Draw(fila), x, y2, 'No me animo', f2, VIOLETA, -1)
        im.alpha_composite(recortar(con_alpha(fila, a), ox, oy, ox + w * K, oy + h * K - K))
    colocar(canvas, im, X0, TOP, t - p0, None if t_salida is None else t_salida - p0)

# 7. Precios, por pasos (nada aparece antes de que se diga)
def g7(canvas, t, pasos=(0, 4.1, 4.1, 6.5, 10.3, 12.7), t_salida=None):
    """pasos: [0 entra '$64.200' (sin tachar), 1 tachado de $64.200, 2 '$28.900' + 'hasta Navidad',
    3 cambio a 'Todo junto' (solo el rótulo), 4 entra '$46.900', 5 entra '$113.900' y se tacha enseguida].
    Estado A (arriba → abajo): precio viejo, precio nuevo grande, 'hasta Navidad'.
    Estado B: 'Todo junto', '$46.900' grande, '$113.900' (gris, tachado): el orden en que lo dice."""
    p0 = paso(pasos, 0, 0); p2 = paso(pasos, 2, 4.1); p1 = paso(pasos, 1, p2)
    p3 = paso(pasos, 3, p2 + 2.4); p4 = paso(pasos, 4, p3 + 3.8); p5 = paso(pasos, 5, p4 + 2.4)
    SV, SG, SS = 60, 120, 56
    fv, fs = F(600, SV), F(700, SS)
    kv = -.06 * SV
    w_num = lambda s: ancho_num(s, 800, SG) / K
    w_old = lambda s: ancho_num(s, 600, SV, kern=kv) / K
    r1, r2, r3 = LH(SV), int(SG * 1.04), LH(SS)
    g12, g23, gB = 10, 2, 4
    # tamaños de cada estado
    wA1 = PAD_X * 2 + w_old('$64.200') + 8;                   hA1 = PAD_Y * 2 + r1
    wA2 = min(WMAX, PAD_X * 2 + max(w_num('$28.900') - 3, w_old('$64.200'), ancho('hasta Navidad', fs) / K) + 8)
    hA2 = PAD_Y * 2 + r1 + g12 + r2 + g23 + r3
    wB1 = PAD_X * 2 + ancho('Todo junto', fs) / K + 8;       hB1 = PAD_Y * 2 + r3
    wB2 = min(WMAX, max(wB1, PAD_X * 2 + w_num('$46.900') - 3 + 8)); hB2 = hB1 + gB + r2
    wB3 = min(WMAX, max(wB2, PAD_X * 2 + w_old('$113.900') + 8));     hB3 = hB2 + gB + r1
    cambio = p3 + .12                     # la tarjeta se achica recién cuando el estado A terminó de salir (no se recorta)
    w, h = tam(t, [(p0, wA1, hA1), (p2, wA2, hA2), (cambio, wB1, hB1), (p4, wB2, hB2), (p5, wB3, hB3)])
    im, d, ox, oy = lienzo_tarjeta(w, h)
    x = ox + PAD_X * K
    capa = Image.new('RGBA', im.size, (0, 0, 0, 0))
    def fila(dibujo, alpha, dy):
        if alpha <= 0.004: return
        f_ = Image.new('RGBA', im.size, (0, 0, 0, 0)); dibujo(ImageDraw.Draw(f_), dy); capa.alpha_composite(con_alpha(f_, alpha))
    # --- estado A: sale en 0,12 s (ease-in) desde p3 y B entra en p3 + 0,12: el cuadro en que A todavía se ve a medias
    # es el anterior a la primera aparición de B (relevo sin cuadro vacío y sin dos textos encimados en el mismo lugar)
    salA = ease_in((t - p3) / .12) if t >= p3 else 0.
    if salA < 1:
        dyA = -12 * K * salA
        y1 = oy + (PAD_Y + r1 / 2) * K
        def viejoA(dd, dy):
            tach = ease_io((t - p1) / .36)
            tv = texto_num(dd, x, y1 + dy, '$64.200', 600, SV, GRIS if tach > 0 else TINTA, kern=kv)
            if tach > 0: tachar(dd, x, x + tv, y1 + dy, fv, tach)
        fila(viejoA, 1 - salA, dyA)
        a2 = aparicion(t, p2 + RETRASO, .32)
        def nuevoA(dd, dy):
            y2 = oy + (PAD_Y + r1 + g12 + r2 / 2) * K + dy
            texto_num(dd, x - 3 * K, y2, '$28.900', 800, SG, TINTA)
            texto(dd, x, y2 + (r2 / 2 + g23 + r3 / 2) * K, 'hasta Navidad', fs, VIOLETA)
        fila(nuevoA, a2 * (1 - salA), dyA + 14 * K * (1 - a2))
    # --- estado B
    if t >= p3:
        aB1 = aparicion(t, p3 + .12, .2)
        yB1 = oy + (PAD_Y + r3 / 2) * K
        fila(lambda dd, dy: texto(dd, x, yB1 + dy, 'Todo junto', fs, VIOLETA), aB1, 12 * K * (1 - aB1))
        aB2 = aparicion(t, p4 + RETRASO, .32)
        yB2 = oy + (PAD_Y + r3 + gB + r2 / 2) * K
        fila(lambda dd, dy: texto_num(dd, x - 3 * K, yB2 + dy, '$46.900', 800, SG, TINTA), aB2, 14 * K * (1 - aB2))
        aB3 = aparicion(t, p5 + .10, .26)
        yB3 = oy + (PAD_Y + r3 + gB + r2 + gB + r1 / 2) * K
        def viejoB(dd, dy):
            tv = texto_num(dd, x, yB3 + dy, '$113.900', 600, SV, GRIS, kern=kv)
            tach = ease_io((t - p5 - .26) / .32)
            if tach > 0: tachar(dd, x, x + tv, yB3 + dy, fv, tach)
        fila(viejoB, aB3, 10 * K * (1 - aB3))
    im.alpha_composite(recortar(capa, ox, oy, ox + w * K, oy + h * K - K))
    colocar(canvas, im, X0, TOP, t - p0, None if t_salida is None else t_salida - p0)

# 8. Reloj "40 min" que se llena → sale entero → flecha (ya dibujada) → "Elegí" → "y empezá hoy"
def g8(canvas, t, pasos=(0, 2.24, 3.12, 4.25), t_salida=None):
    p0, p1 = paso(pasos, 0, 0), paso(pasos, 1, None)
    p2, p3 = paso(pasos, 2, None), paso(pasos, 3, None)
    if p1 is None or t < p1:
        s = 300; im, d, ox, oy = lienzo_tarjeta(s, s)
        R = 106 * K; cx, cy = ox + s * K / 2, oy + s * K / 2; lw = 12 * K
        bb = [cx - R, cy - R, cx + R, cy + R]
        d.ellipse(bb, outline=PISTA, width=lw)
        q = ease_io((t - p0 - .25) / 1.4)
        if q > 0.003:
            d.arc(bb, -90, -90 + 360 * q, fill=VIOLETA, width=lw)
            for ang in (-90, -90 + 360 * q):   # puntas redondas
                a = math.radians(ang); px, py = cx + (R - lw / 2) * math.cos(a), cy + (R - lw / 2) * math.sin(a)
                d.ellipse([px - lw / 2, py - lw / 2, px + lw / 2, py + lw / 2], fill=VIOLETA)
        d.text((cx, cy - 18 * K), '40', font=F(800, 96), fill=TINTA, anchor='mm')
        d.text((cx, cy + 50 * K), 'min', font=F(700, 52), fill=TINTA70, anchor='mm')
        sal = (p1 - DUR_OUT) if p1 is not None else t_salida      # el reloj termina de salir justo cuando entra la flecha
        colocar(canvas, im, X0, TOP, t - p0, None if sal is None else sal - p0)
    if p1 is not None and t >= p1:
        f = F(800, 60); lineas = ['Elegí', 'y empezá hoy']; lh = LH(60) - 4; tr = -.5
        r = 36; gap = 24
        wl = [ancho(l, f, tr) / K for l in lineas]
        lado = PAD_Y * 2 + lh                                     # solo la flecha: tarjeta cuadrada del alto de un renglón
        claves = [(p1, lado, lado)]
        if p2 is not None: claves.append((p2, PAD_X + 2 * r + gap + wl[0] + PAD_X + 4, lado))          # "Elegí": un renglón
        if p3 is not None: claves.append((p3, PAD_X + 2 * r + gap + max(wl) + PAD_X + 4, lado + lh))   # + "y empezá hoy" abajo
        w, h = tam(t, claves)
        im, d, ox, oy = lienzo_tarjeta(w, h)
        cx = ox + (PAD_X if p2 is not None and t >= p2 else (w / 2 - r)) * K + r * K
        if p2 is not None and t >= p2:                            # la flecha se corre del centro a su lugar con la tarjeta
            e = ease_out((t - p2) / CRECE); cx = ox + ((lado / 2 - r) + (PAD_X - (lado / 2 - r)) * e + r) * K
        cy = oy + h * K / 2
        d.ellipse([cx - r * K, cy - r * K, cx + r * K, cy + r * K], fill=VIOLETA)
        lw = 5.5 * K; top, bot = cy - 15 * K, cy + 15 * K
        linea_redonda(d, (cx, top), (cx, bot), BLANCO, lw)
        for sg in (-1, 1): linea_redonda(d, (cx, bot), (cx + sg * 12 * K, bot - 12 * K), BLANCO, lw)
        capa = Image.new('RGBA', im.size, (0, 0, 0, 0))
        for k, (l, pk) in enumerate(zip(lineas, (p2, p3))):
            if pk is None: continue
            a = aparicion(t, pk + RETRASO, .3)
            if a <= 0: continue
            fl = Image.new('RGBA', im.size, (0, 0, 0, 0))
            texto(ImageDraw.Draw(fl), cx + (r + gap) * K, oy + (PAD_Y + lh * (k + .5) + 12 * (1 - a)) * K, l, f, TINTA, tr)
            capa.alpha_composite(con_alpha(fl, a))
        im.alpha_composite(recortar(capa, ox, oy, ox + w * K, oy + h * K - K))
        colocar(canvas, im, X0, TOP, t - p1, None if t_salida is None else t_salida - p1)

GRAFICOS = {1: g1, 2: g2, 3: g3, 4: g4, 5: g5, 6: g6, 7: g7, 8: g8}
def dibujar(canvas, n, t, pasos=None, t_salida=None):
    fn = GRAFICOS[n]
    if pasos is None: fn(canvas, t, t_salida=t_salida)
    else: fn(canvas, t, pasos, t_salida)

# ---------------- subtítulos ----------------
SUB_BASE = 985          # línea de base
SUB_F = (700, 70)       # legible a 360 px (~13 px en el celular)
SUB_MAXW = 1100         # 4–5 palabras por bloque

def limpiar(w):
    w = w.strip()
    return w.rstrip(',.;:') if not w.endswith('...') else w[:-3]

def armar_bloques(palabras, min_p=4, max_p=5, pausa=0.45):
    """Agrupa palabras en bloques de una línea (4–5 palabras). Segmentación óptima (programación dinámica):
    premia cortar en fin de frase o pausa y castiga frases partidas y bloques cortos."""
    f = F(*SUB_F); N = len(palabras)
    def fuerte(k): return palabras[k]['w'].rstrip()[-1:] in '.?!'
    def coma(k): return palabras[k]['w'].rstrip()[-1:] in ',;:'
    def hueco(k): return k + 1 < N and palabras[k + 1]['s'] - palabras[k]['e'] > pausa
    INF = float('inf'); best = [0.] + [INF] * N; prev = [0] * (N + 1)
    for j in range(1, N + 1):
        for n in range(1, max_p + 1):
            i = j - n
            if i < 0: break
            if n > 1 and ancho(' '.join(limpiar(x['w']) for x in palabras[i:j]), f) / K > SUB_MAXW: break
            c = 0. if n >= min_p else (min_p - n) * 2.2
            u = j - 1
            if j < N: c += 0 if (fuerte(u) or hueco(u)) else (.6 if coma(u) else 3.)
            for k in range(i, u):
                if fuerte(k) or hueco(k): c += 5.
                elif coma(k): c += .8
            if best[i] + c < best[j]: best[j], prev[j] = best[i] + c, i
    cortes = []; j = N
    while j > 0: cortes.append((prev[j], j)); j = prev[j]
    bloques = [{'palabras': palabras[i:j]} for i, j in reversed(cortes)]
    for k, b in enumerate(bloques):
        b['t0'] = b['palabras'][0]['s'] - 0.05
        fin = b['palabras'][-1]['e'] + 0.4
        if k + 1 < len(bloques): fin = min(fin, bloques[k + 1]['palabras'][0]['s'] - 0.05)
        b['t1'] = max(fin, b['palabras'][-1]['e'])
    return bloques

@lru_cache(maxsize=512)
def _linea_sub(palabras, activa):
    """Sprite 1x de una línea de subtítulo con la palabra 'activa' (índice o -1) resaltada."""
    f = F(*SUB_F); esp = ancho(' ', f)
    anchos = [ancho(p, f) for p in palabras]; tw = sum(anchos) + esp * (len(palabras) - 1)
    pad = 40 * K; asc, desc = f.getmetrics()
    w2, h2 = int(tw + 2 * pad), int(asc + desc + 2 * pad)
    txt = Image.new('RGBA', (w2, h2), (0, 0, 0, 0)); d = ImageDraw.Draw(txt)
    x, base = pad, pad + asc
    for i, (p, a) in enumerate(zip(palabras, anchos)):
        d.text((x, base), p, font=f, fill=(SUB_ACT if i == activa else BLANCO) + (255,), anchor='ls'); x += a + esp
    al = txt.getchannel('A')
    sombra = Image.new('RGBA', (w2, h2), TINTA + (0,))
    s1 = al.filter(ImageFilter.GaussianBlur(14 * K)).point(lambda v: min(255, int(v * .95)))
    s2 = al.filter(ImageFilter.GaussianBlur(3 * K)).point(lambda v: int(v * .55))
    sh = Image.new('RGBA', (w2, h2), (0, 0, 0, 0))
    l1 = Image.new('RGBA', (w2, h2), (20, 12, 30, 0)); l1.putalpha(s1); sh.alpha_composite(l1)
    l2 = Image.new('RGBA', (w2, h2), (20, 12, 30, 0)); l2.putalpha(s2); sh.alpha_composite(l2, (0, 2 * K))
    sh.alpha_composite(txt)
    sp = sh.resize((w2 // K, h2 // K), Image.LANCZOS)
    return sp, (pad + asc) / K

def subtitulo(canvas, palabras, activa=-1, alpha=1.0):
    """Dibuja una línea (tupla de palabras ya corregidas) centrada abajo."""
    sp, base = _linea_sub(tuple(palabras), activa)
    canvas.alpha_composite(con_alpha(sp, alpha), (int(W / 2 - sp.width / 2), int(SUB_BASE - base)))

def subtitulos(canvas, bloques, t):
    for b in bloques:
        if b['t0'] <= t < b['t1']:
            ws = b['palabras']; act = -1
            for i, p in enumerate(ws):
                if t >= p['s'] - 0.03: act = i
            a = clamp((t - b['t0']) / 0.08)
            subtitulo(canvas, [limpiar(p['w']) for p in ws], act, a)
            return

# ---------------- encuadre (para muestras y para el render) ----------------
def encuadre(frame, cx, cy, zoom=1.25, alto_cara=.40, sw=1280, sh=720, borde_der=1200):
    """Recorta el crudo (PIL) con la cara centrada en X y su centro al 40 % del alto; escala a 1920x1080."""
    cw, ch = sw / zoom, sh / zoom
    x0 = clamp(cx - cw / 2, 0, min(sw, borde_der) - cw); y0 = clamp(cy - alto_cara * ch, 0, sh - ch)
    im = frame.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))
    return im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))

def cara_suave(caras, t, ventana=2.0):
    ok = [c for c in caras if c[2] >= 200 and c[3] <= 150 and abs(c[0] - t) <= ventana / 2]
    if not ok: return 650, 348
    xs = sorted(c[1] for c in ok); ys = sorted(c[2] for c in ok)
    return xs[len(xs) // 2], ys[len(ys) // 2]

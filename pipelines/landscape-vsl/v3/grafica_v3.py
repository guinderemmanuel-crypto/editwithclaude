# VSL de Volanta v3: motor de gráficos y subtítulos (PLAN-FINAL §1–§6).
# Texto blanco sin cajas con sombra ambiente, revelado por máscara palabra por palabra, trazos dibujados.
# Basado en dir/final/estilo.py y dir/camara/camara.py (cuadros de estilo aprobados), con los pulidos pedidos:
#  - óvalo de $46.900 calculado sobre el dibujo real del número: nunca pisa el "$" ni los textos de arriba/abajo,
#    trazo supermuestreado 4x, una sola vuelta que cierra justo, dibujado con in-out cúbico;
#  - "No sé manejar" tachado más legible (96 px en vez de 84, queda al 92 % en vez del 80 %, tachado de 8 px más alto);
#  - subtítulos nuevos con el subrayado violeta claro que se desliza de palabra en palabra.
# Uso: dibujar(canvas_RGBA, t) con t en segundos del video de salida. Los tiempos salen de plan.json (no cambian).
import json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

VSL = '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/vsl'
FONTS = f'{VSL}/fonts'
PLAN = json.load(open(f'{VSL}/plan.json'))
W, H = 1920, 1080
PUNTO = 0.045

BLANCO = (255, 255, 255)
SOMBRA = (22, 14, 32)          # tinta #160E20, solo para la sombra ambiente
VIOLETA = (98, 41, 179)        # #6229B3: trazos
VIOLETA_C = (201, 181, 245)    # #C9B5F5: palabra acento y subrayado del subtítulo
ROSA = (209, 58, 108)          # #D13A6C: solo tachados

XT = 132                       # borde izquierdo de la columna de texto
XMAX = 960                     # nada pasa de acá (el pelo arranca en x≈1110 en el encuadre lateral)
SOMBRA_F = 1.2

# ---------------- curvas ----------------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def bezier(p1x, p1y, p2x, p2y):
    tabla = {}
    def f(x):
        x = clamp(x); k = round(x, 4)
        if k in tabla: return tabla[k]
        lo, hi = 0.0, 1.0
        for _ in range(40):
            t = (lo + hi) / 2
            bx = 3 * (1 - t) ** 2 * t * p1x + 3 * (1 - t) * t * t * p2x + t ** 3
            lo, hi = (t, hi) if bx < x else (lo, t)
        t = (lo + hi) / 2
        v = 3 * (1 - t) ** 2 * t * p1y + 3 * (1 - t) * t * t * p2y + t ** 3
        if len(tabla) < 20000: tabla[k] = v
        return v
    return f
def quart_out(x): x = clamp(x); return 1 - (1 - x) ** 4        # cubic-bezier(.25,1,.5,1) aprox.
def cubic_in(x): x = clamp(x); return x ** 3
def cubic_out(x): x = clamp(x); return 1 - (1 - x) ** 3
INOUT = bezier(.65, 0, .35, 1)       # trazos, reubicar
DESLIZA = bezier(.22, 1, .36, 1)     # subrayado del subtítulo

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

_SP = {}
def capa_texto(txt, peso, px, color=BLANCO, track=0.0):
    """Sprite RGBA del texto con margen M=0,9 px. Devuelve (img, M, M+ascendente). Cacheado."""
    k = (txt, peso, px, color, track)
    if k in _SP: return _SP[k]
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
    if len(_SP) > 400: _SP.clear()
    _SP[k] = (im, M, M + asc)
    return _SP[k]

# ---------------- composición con sombra ambiente ----------------
def _mult_alpha(a, k):
    if k >= 0.999: return a
    return a.point(lambda v: int(v * k + 0.5))

def con_sombra(sp, fuerza):
    """Sprite + sombra ambiente neutra (ancha 26 px 0,42·f y+6, cercana 3,5 px 0,38·f y+2) en una sola capa."""
    a = sp.getchannel('A'); w, h = sp.size
    out = Image.new('RGBA', (w, h + 8), SOMBRA + (0,))
    if fuerza > 0:
        ancha = a.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * 0.42 * fuerza))
        cerca = a.filter(ImageFilter.GaussianBlur(3.5)).point(lambda v: int(v * 0.38 * fuerza))
        for capa, dy in ((ancha, 6), (cerca, 2)):
            s = Image.new('RGBA', (w, h), SOMBRA + (0,)); s.putalpha(capa); out.alpha_composite(s, (0, dy))
    out.alpha_composite(sp, (0, 0))
    return out

def pegar_capa(canvas, capa, x, y, opac=1.0):
    """alpha_composite que tolera coordenadas negativas o fuera del cuadro."""
    if opac <= 0.003: return
    x, y = int(round(x)), int(round(y)); w, h = capa.size
    cx0, cy0 = max(0, -x), max(0, -y); cx1, cy1 = min(w, W - x), min(h, H - y)
    if cx1 <= cx0 or cy1 <= cy0: return
    if (cx0, cy0, cx1, cy1) != (0, 0, w, h): capa = capa.crop((cx0, cy0, cx1, cy1))
    if opac < 0.999:
        capa = capa.copy(); capa.putalpha(_mult_alpha(capa.getchannel('A'), opac))
    canvas.alpha_composite(capa, (x + cx0, y + cy0))

def pegar(canvas, sp, x, y, opac=1.0, sombra=1.0):
    pegar_capa(canvas, con_sombra(sp, sombra) if sombra > 0 else sp, x, y, opac)

_QUIETO = {}
def _quieto(clave, armar):
    if clave not in _QUIETO:
        if len(_QUIETO) > 300: _QUIETO.clear()
        _QUIETO[clave] = armar()
    return _QUIETO[clave]

# ---------------- renglón con revelado por máscara ----------------
def linea(c, txt, peso, px, x, base, t, t0, track=0.0, opac=1.0, acentos=(), dur=0.45, esc=0.07,
          sale=None, push=None):
    """Renglón que entra en t0: cada palabra sube 0,9 renglón desde debajo de una línea invisible (450 ms, ease-out
    quart, 70 ms de escalonado; opacidad plena al 70 % del tramo). sale = t de salida (baja 0,25 renglón detrás de la
    máscara y se apaga, 220 ms ease-in). push = t de cambio de estado (sube 0,5 renglón por la máscara y se apaga,
    200 ms ease-in). Devuelve el ancho del renglón."""
    lt = t - t0
    f = fuente(peso, px); asc, desc = f.getmetrics(); M = int(px * 0.9); alto = asc + desc
    pal = txt.split(' '); esp = f.getlength(' ') + track * px
    anchos = [ancho(w, peso, px, track) for w in pal]
    total = sum(anchos) + esp * (len(pal) - 1)
    if lt <= 0: return total
    ds, fade = 0.0, 1.0
    if sale is not None and t > sale:
        q = clamp((t - sale) / 0.22); ds = 0.25 * alto * cubic_in(q); fade = 1 - cubic_in(q)
    if push is not None and t > push:
        q = clamp((t - push) / 0.20); ds = -0.5 * alto * cubic_in(q); fade = 1 - cubic_in(q)
    if fade <= 0.003: return total
    W_ = int(total) + 2 * M; H_ = alto + 2 * M
    quieto = lt >= (len(pal) - 1) * esc + dur and ds == 0.0
    def armar():
        lay = Image.new('RGBA', (W_, H_), (255, 255, 255, 0)); xo = 0.0
        for i, w in enumerate(pal):
            p = clamp((lt - i * esc) / dur) if not quieto else 1.0
            if p > 0:
                sp, mx, mb = capa_texto(w, peso, px, VIOLETA_C if i in acentos else BLANCO, track)
                dy = int(round((1 - quart_out(p)) * alto * 0.9 + ds))
                if p < 0.7:
                    sp = sp.copy(); sp.putalpha(_mult_alpha(sp.getchannel('A'), p / 0.7))
                if dy >= 0: lay.alpha_composite(sp, (int(round(xo)), dy))
                else: lay.alpha_composite(sp, (int(round(xo)), 0), (0, -dy))
            xo += anchos[i] + esp
        al = lay.getchannel('A'); d = ImageDraw.Draw(al)
        d.rectangle((0, M + alto + int(px * 0.06), W_, H_), fill=0)        # línea invisible de abajo
        d.rectangle((0, 0, W_, max(0, M - int(px * 0.12))), fill=0)       # y de arriba (para el push)
        lay.putalpha(al)
        return con_sombra(lay, SOMBRA_F)
    capa = _quieto(('L', txt, peso, px, track, tuple(acentos)), armar) if quieto else armar()
    pegar_capa(c, capa, x - M, base - (M + asc), opac * fade)
    return total

def rotulo(c, txt, x, base, t, t0, px=40, opac=0.95, sale=None, push=None):
    return linea(c, txt, 800, px, x, base, t, t0, track=0.14, opac=opac, esc=0.0, sale=sale, push=push)

def atenuar(t, t_dim, hasta=0.85, dur=0.30):
    """Lo ya dicho baja al 85 % (300 ms, ease-out) cuando entra lo nuevo."""
    if t_dim is None or t <= t_dim: return 1.0
    return 1 - (1 - hasta) * cubic_out((t - t_dim) / dur)

# ---------------- trazos ----------------
def trazo(canvas, pts, grosor, color, prog=1.0, opac=1.0, sombra=0.8, S=4):
    """Polilínea con puntas redondas dibujada hasta 'prog' (0..1 del largo). Supermuestreo S×."""
    if prog <= 0.002 or opac <= 0.003: return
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
    lay = Image.new('L', (bw * S, bh * S), 0); d = ImageDraw.Draw(lay)
    sp = [((px - bx) * S, (py - by) * S) for px, py in out]; g = grosor * S
    if len(sp) > 1: d.line(sp, fill=255, width=int(g), joint='curve')
    for px, py in sp:                                  # juntas redondas en cada vértice (curvas sin dientes)
        d.ellipse((px - g / 2, py - g / 2, px + g / 2, py + g / 2), fill=255)
    lay = lay.resize((bw, bh), Image.LANCZOS)
    spr = Image.new('RGBA', (bw, bh), color + (0,)); spr.putalpha(lay)
    pegar(canvas, spr, bx, by, opac, sombra)

def deshacer(t, sale, dur=0.18):
    """Factor de des-dibujado de un trazo en la salida (vuelve por el mismo camino)."""
    if sale is None or t <= sale: return 1.0
    return 1 - INOUT((t - sale) / dur)

def tachar(c, x0, x1, ymid, prog, opac=1.0, grosor=9):
    trazo(c, [(x0 - 6, ymid + 3), (x1 + 8, ymid - 3)], grosor, ROSA, INOUT(prog) if prog < 1 else prog, opac, 0.9)

def arco(canvas, cx, cy, r, grosor, color, desde=-90, prog=1.0, opac=1.0, sombra=0.8):
    if prog <= 0.002: return
    n = max(2, int(160 * clamp(prog)))
    pts = [(cx + r * math.cos(math.radians(desde + 360 * clamp(prog) * i / (n - 1))),
            cy + r * math.sin(math.radians(desde + 360 * clamp(prog) * i / (n - 1)))) for i in range(n)]
    trazo(canvas, pts, grosor, color, 1.0, opac, sombra)

# ================= tiempos de plan.json =================
PASOS = {g['n']: [p['t'] for p in g['pasos']] for g in PLAN['graficos']}
SALIDA = {g['n']: g['t_salida'] for g in PLAN['graficos']}
ENTRADA = {g['n']: g['entrada'] for g in PLAN['graficos']}

# ---------------- g1 · El miedo / La comodidad / La duda ----------------
def g1(c, t):
    s1, s2, s3 = PASOS[1]; sa = SALIDA[1]
    linea(c, 'El miedo', 800, 104, XT, 420, t, s1, opac=atenuar(t, s2), sale=sa)
    linea(c, 'La comodidad', 800, 104, XT, 540, t, s2, opac=atenuar(t, s3), sale=sa)
    linea(c, 'La duda', 800, 104, XT, 660, t, s3, acentos=(1,), sale=sa)

# ---------------- g2 · Placa Miriam ----------------
def g2(c, t):
    s, = PASOS[2]; sa = SALIDA[2]
    linea(c, 'Miriam', 800, 132, XT - 4, 640, t, s, track=-0.02, sale=sa)
    trazo(c, [(XT, 676), (XT + 96, 676)], 8, VIOLETA, INOUT((t - s - 0.15) / 0.40) * deshacer(t, sa), 1.0, 1.1)
    linea(c, 'Instructora · Volanta', 700, 56, XT, 750, t, s + 0.15, sale=sa)
    linea(c, 'escuela de manejo de mujeres', 700, 48, XT, 810, t, s + 0.24, opac=0.9, sale=sa)

# ---------------- g3 · No sé manejar -> No me animo ----------------
G3_PX = 96
def g3(c, t):
    s1, s2, s3 = PASOS[3]; sa = SALIDA[3]
    tach = clamp((t - s2) / 0.38)
    linea(c, 'No sé manejar', 700, G3_PX, XT, 400, t, s1, opac=1 - 0.08 * INOUT(tach), sale=sa)
    if tach > 0:
        w = ancho('No sé manejar', 700, G3_PX)
        ds = 0.25 * G3_PX * 1.26 * cubic_in((t - sa) / 0.22) if t > sa else 0
        tachar(c, XT, XT + w, 400 - 0.40 * G3_PX + ds, tach, opac=1 - cubic_in((t - sa) / 0.22) if t > sa else 1.0, grosor=8)
    linea(c, 'No me animo.', 800, 128, XT - 6, 590, t, s3, track=-0.02, acentos=(2,), sale=sa)   # 128: termina antes de x 960

# ---------------- g4 · Dependen de alguien ----------------
def g4(c, t):
    s1, s2, s3 = PASOS[4]; sa = SALIDA[4]
    rotulo(c, 'DEPENDEN DE ALGUIEN', XT, 300, t, s1, sale=sa)
    linea(c, 'Ir al médico', 800, 92, XT, 420, t, s1 + 0.06, opac=atenuar(t, s2), sale=sa)
    linea(c, 'Hacer las compras', 800, 92, XT, 530, t, s2, opac=atenuar(t, s3), sale=sa)
    linea(c, 'Una urgencia', 800, 92, XT, 640, t, s3, sale=sa)

# ---------------- g5 · Recorrido del curso (índice 03/08) ----------------
ITEMS5 = ['Auto quieto', 'Conocer cada cosa', 'Arrancar sin que se apague', 'Doblar con cuidado',
          'Moverte en el tránsito', 'Estacionar', 'Si te bloqueás', 'Tu primer viaje sola']
def partir(txt, peso, px, wmax):
    out, cur = [], ''
    for w in txt.split():
        if cur and ancho(cur + ' ' + w, peso, px) > wmax: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    return out + [cur]
W_CONT = max(ancho(f'{k:02d}', 800, 176, -0.03) for k in range(1, 9))
def g5(c, t):
    P = PASOS[5]; sa = SALIDA[5]
    k = max(i for i, p in enumerate(P) if t >= p) if t >= P[0] else -1
    if k < 0: return
    rotulo(c, 'VIDEOS CORTOS · A TU RITMO', XT, 290, t, P[0], sale=sa)
    linea(c, '/08', 700, 60, XT + W_CONT + 14, 490, t, P[0] + 0.08, opac=0.85, sale=sa)
    for i in range(max(0, k - 1), k + 1):          # el paso anterior sale empujado hacia arriba, el actual entra
        t_in = P[i] + (0.08 if i > 0 else 0.0)
        pu = P[i + 1] if i < k else None
        if pu is not None and t > pu + 0.2: continue
        linea(c, f'{i + 1:02d}', 800, 176, XT - 8, 490, t, t_in, track=-0.03, sale=sa, push=pu)
        for r, ln in enumerate(partir(ITEMS5[i], 800, 92, 788)):
            linea(c, ln, 800, 92, XT - 4, 620 + r * 104, t, t_in + 0.07 * r, track=-0.015, sale=sa, push=pu)
    yb = 850; o = 1 - cubic_in((t - sa) / 0.22) if t > sa else 1.0; dd = deshacer(t, sa)
    for j in range(8):
        x0 = XT + j * 76; seg = [(x0, yb), (x0 + 58, yb)]
        trazo(c, seg, 10, BLANCO, 1.0, 0.40 * o, 0.5)                                  # pista
        if j < k:
            vio = 1 - clamp((t - P[k]) / 0.20) if j == k - 1 else 0.0              # violeta -> blanco
            trazo(c, seg, 10, BLANCO, dd, o, 1.0)
            if vio > 0: trazo(c, seg, 10, VIOLETA, dd, vio * o, 0.0)
        elif j == k:
            trazo(c, seg, 10, VIOLETA, quart_out((t - P[k] - 0.10) / 0.50) * dd, o, 1.1)

# ---------------- g6 · Agregados ----------------
def g6(c, t):
    s1, s2, s3, s4 = PASOS[6]; sa = SALIDA[6]
    rotulo(c, 'PODÉS SUMAR', XT, 300, t, s1, sale=sa)
    linea(c, 'Mis audios', 800, 92, XT, 420, t, s1 + 0.06, opac=atenuar(t, s2), sale=sa)
    linea(c, 'Curso del teórico', 800, 92, XT, 525, t, s2, opac=atenuar(t, s3), sale=sa)
    linea(c, 'Mecánica básica', 800, 92, XT, 630, t, s3, opac=atenuar(t, s4), sale=sa)
    # "+ Guías de regalo": el "+" son dos trazos violeta de 8 px (300 ms)
    if t >= s4:
        cx, cy, r = XT + 22, 740 - 26, 20; p = INOUT((t - s4) / 0.30) * deshacer(t, sa)
        trazo(c, [(cx - r, cy), (cx + r, cy)], 8, VIOLETA, p, 1.0, 1.1)
        trazo(c, [(cx, cy - r), (cx, cy + r)], 8, VIOLETA, INOUT((t - s4 - 0.06) / 0.30) * deshacer(t, sa), 1.0, 1.1)
    linea(c, 'Guías de regalo', 800, 72, XT + 66, 740, t, s4 + 0.08, acentos=(2,), sale=sa)

# ---------------- g7 · Precios ----------------
P46 = dict(px=176, track=-0.035, base=606)   # 176 (no 184): con aire real alrededor del "$" el óvalo de 184 no entra antes de x 960
def _ovalo_46():
    """Calcula el óvalo de $46.900 sobre el dibujo real del número: una curva (superelipse suave, n 2,6, que se lee
    como un óvalo a mano) que deja >= 24 px de aire entre el borde del trazo y cualquier píxel del texto, incluido
    el "$" que sube y baja. ry fijo en 156 (queda a ~30 px de los textos de arriba y de abajo); rx el mínimo que cumple."""
    import cv2
    sp, M, mb = capa_texto('$46.900', 800, P46['px'], BLANCO, P46['track'])
    a = np.array(sp.getchannel('A')) > 40
    pad = 24 + 5                                     # aire + medio grosor del trazo
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * pad + 1, 2 * pad + 1))
    ad = cv2.dilate(a.astype(np.uint8), k) > 0
    ys, xs = np.nonzero(ad); xs = xs - M; ys = ys - mb       # relativo a (x del texto, línea de base)
    gx0, gx1 = np.nonzero(a)[1].min() - M, np.nonzero(a)[1].max() - M
    gy0, gy1 = np.nonzero(a)[0].min() - mb, np.nonzero(a)[0].max() - mb
    cx, cy = (gx0 + gx1) / 2, (gy0 + gy1) / 2
    giro = math.radians(-3); n = 2.6
    xr = (xs - cx) * math.cos(giro) + (ys - cy) * math.sin(giro)
    yr = -(xs - cx) * math.sin(giro) + (ys - cy) * math.cos(giro)
    ry = 156
    v = 1 - np.abs(yr / ry) ** n
    assert (v > 0).all()
    rx = float((np.abs(xr) / v ** (1 / n)).max())
    return dict(cx=cx, cy=cy, rx=rx, ry=ry, giro=-3, n=n, glifo=(gx0, gy0, gx1, gy1))
OV = _ovalo_46()
X46 = int(round(max(XT - 8, 56 + OV['rx'] - OV['cx'])))     # el óvalo arranca en x >= 56
if X46 + OV['cx'] + OV['rx'] > XMAX: X46 = int(XMAX - OV['cx'] - OV['rx'])

def ovalo_pts(cx, cy, rx, ry, giro, n, desde=-115):
    pts = []; g = math.radians(giro); N = 240
    for i in range(N + 1):
        a = math.radians(desde) + 2 * math.pi * i / N
        ca, sa_ = math.cos(a), math.sin(a)
        x = rx * math.copysign(abs(ca) ** (2 / n), ca); y = ry * math.copysign(abs(sa_) ** (2 / n), sa_)
        pts.append((cx + x * math.cos(g) - y * math.sin(g), cy + x * math.sin(g) + y * math.cos(g)))
    return pts
OV_PTS = ovalo_pts(X46 + OV['cx'], P46['base'] + OV['cy'], OV['rx'], OV['ry'], OV['giro'], OV['n'])
BASE_113 = 772

def g7(c, t):
    p64, ptach, p28, ptodo, p46, p113 = PASOS[7]; sa = SALIDA[7]
    # --- $64.200 -> tachado, sube y se achica; $28.900; hasta Navidad (todo sale empujado en "todo")
    if t < ptodo + 0.22:
        s = INOUT((t - ptach - 0.18) / 0.42)
        px = int(round(120 - 36 * s)); base = 520 - 200 * s
        linea(c, '$64.200', 700, px, XT, base, t, p64, track=-0.02, opac=1 - 0.12 * s, push=ptodo)
        tq = clamp((t - ptach) / 0.38)
        if tq > 0:
            w = ancho('$64.200', 700, px, -0.02)
            q = clamp((t - ptodo) / 0.20) if t > ptodo else 0.0
            tachar(c, XT, XT + w, base - px * 0.36 - 0.5 * px * 1.26 * cubic_in(q), tq, opac=1 - cubic_in(q))
        linea(c, '$28.900', 800, 200, XT - 10, 540, t, p28 + 0.20, track=-0.035, push=ptodo)
        linea(c, 'hasta Navidad', 700, 72, XT, 640, t, p28 + 0.42, acentos=(1,), push=ptodo)
    # --- TODO JUNTO
    rotulo(c, 'TODO JUNTO', XT, 270, t, ptodo + 0.08, sale=sa)
    linea(c, 'el curso + los 3 agregados', 700, 56, XT, 342, t, ptodo + 0.16, opac=0.95, sale=sa)
    linea(c, '$46.900', 800, P46['px'], X46, P46['base'], t, p46, track=P46['track'], sale=sa)
    po = INOUT((t - p46 - 0.18) / 0.70) * deshacer(t, sa)
    if po > 0: trazo(c, OV_PTS, 9, VIOLETA, po, 1.0, 1.1, S=4)
    linea(c, 'en lugar de $113.900', 700, 64, XT, BASE_113, t, p113, opac=0.95, sale=sa)
    tq = clamp((t - p113 - 0.25) / 0.38)
    if tq > 0:
        w0 = ancho('en lugar de ', 700, 64); w1 = ancho('$113.900', 700, 64)
        ds = 0.25 * 64 * 1.26 * cubic_in((t - sa) / 0.22) if t > sa else 0
        tachar(c, XT + w0, XT + w0 + w1, BASE_113 - 23 + ds, tq, opac=1 - cubic_in((t - sa) / 0.22) if t > sa else 1.0)

# ---------------- g8 · Reloj -> Elegí ----------------
def g8(c, t):
    p40, pbaja, pelegi, py = PASOS[8]; sa = SALIDA[8]
    # reloj (sale en "Bajá")
    if t < pbaja + 0.25:
        lt = t - p40; cx, cy, r = XT + 150, 520, 150
        dd = deshacer(t, pbaja); o = quart_out(lt / 0.3) * (1 - cubic_in((t - pbaja) / 0.22) if t > pbaja else 1.0)
        arco(c, cx, cy, r, 12, BLANCO, prog=dd, opac=0.30 * o, sombra=0.5)
        dib = INOUT((lt - 0.1) / 0.7); resto = 1 - 0.01 * max(0.0, lt - 0.8)
        if dib < 1: arco(c, cx, cy, r, 12, VIOLETA, prog=dib * dd, sombra=1.1)
        else: arco(c, cx, cy, r, 12, VIOLETA, desde=-90 + 360 * (1 - resto), prog=resto * dd, sombra=1.1)
        w = ancho('40', 800, 128, -0.03); linea(c, '40', 800, 128, cx - w / 2, cy + 38, t, p40, track=-0.03, sale=pbaja)
        wm = ancho('MIN', 800, 36, 0.14); rotulo(c, 'MIN', cx - wm / 2, cy + 92, t, p40 + 0.08, px=36, sale=pbaja)
        rotulo(c, 'EL DESCUENTO', XT + 350, 488, t, p40 + 0.25, sale=pbaja)
        linea(c, 'dura desde', 700, 60, XT + 350, 560, t, p40 + 0.32, sale=pbaja)
        linea(c, 'que entrás', 700, 60, XT + 350, 630, t, p40 + 0.39, sale=pbaja)
    # flecha + Elegí + y empezá hoy.
    lt = t - pbaja
    if lt <= 0: return
    linea(c, 'Elegí', 800, 140, XT - 6, 430, t, pelegi, track=-0.02, sale=sa)
    linea(c, 'y empezá hoy.', 800, 96, XT - 4, 550, t, py, track=-0.02, acentos=(1, 2), sale=sa)
    x = XT + 24; y0, y1 = 660, 850
    dd = deshacer(t, sa); o = 1.0
    T_RE = 0.72 + 1.4                                   # se re-dibuja una sola vez a los 1,4 s de estar quieta
    if lt < T_RE: a0, a1 = 0.0, INOUT(lt / 0.6)
    elif lt < T_RE + 0.35: a0, a1 = INOUT((lt - T_RE) / 0.35), 1.0          # se borra desde arriba
    elif lt < T_RE + 0.70: a0, a1 = 0.0, INOUT((lt - T_RE - 0.35) / 0.35)   # y vuelve
    else: a0, a1 = 0.0, 1.0
    a1 *= dd
    if a1 > a0 + 0.01:
        trazo(c, [(x, y0 + (y1 - y0) * a0), (x, y0 + (y1 - y0) * a1)], 10, BLANCO, 1.0, o, 1.1)
    pv = INOUT((lt - 0.5) / 0.22) * dd
    if pv > 0.04:
        trazo(c, [(x, y1), (x - 34, y1 - 34)], 10, BLANCO, pv, o, 1.1)
        trazo(c, [(x, y1), (x + 34, y1 - 34)], 10, BLANCO, pv, o, 1.1)
    rotulo(c, 'ACÁ ABAJO', x + 64, y1 - 4, t, pbaja + 0.6, px=44, sale=sa)

GRAFICOS = {1: g1, 2: g2, 3: g3, 4: g4, 5: g5, 6: g6, 7: g7, 8: g8}

def dibujar(c, t):
    for n, f in GRAFICOS.items():
        if ENTRADA[n] - 0.01 <= t <= SALIDA[n] + 0.30: f(c, t)

# ---------------- subtítulos (§6) ----------------
SUB_PX, SUB_BASE, SUB_TR = 58, 990, -0.004
def _sub_capa(palabras):
    f = fuente(700, SUB_PX); esp = f.getlength(' ')
    anchos = [ancho(w, 700, SUB_PX, SUB_TR) for w in palabras]; tot = sum(anchos) + esp * (len(palabras) - 1)
    M = int(SUB_PX * 0.9); asc, desc = f.getmetrics()
    lay = Image.new('RGBA', (int(tot) + 2 * M, asc + desc + 2 * M), (255, 255, 255, 0)); xx = 0.0; xs = []
    for w_, a_ in zip(palabras, anchos):
        sp, mx, mb = capa_texto(w_, 700, SUB_PX, BLANCO, SUB_TR)
        lay.alpha_composite(sp, (int(round(xx)), 0)); xs.append(xx); xx += a_ + esp
    return con_sombra(lay, 1.1), M, M + asc, tot, xs, anchos

def subtitulos(c, bloques, t):
    """Un renglón centrado en x 960 (base 990), 700/58 px, sin caja. El bloque entra con opacidad 0->1 en 160 ms y el
    anterior se corta seco. La palabra activa la marca un subrayado violeta claro de 6 px (base +16) que se desliza
    de una palabra a la siguiente (x y ancho interpolados en 180 ms)."""
    for b in bloques:
        if b['t0'] <= t < b['t1']:
            ws = [p['_w'] for p in b['palabras']]
            capa, M, mb, tot, xs, anchos = _quieto(('S', tuple(ws)), lambda: _sub_capa(ws))
            x = 960 - tot / 2; o = cubic_out((t - b['t0']) / 0.16)
            pegar_capa(c, capa, x - M, SUB_BASE - mb, o)
            act = -1
            for i, p in enumerate(b['palabras']):
                if t >= p['s'] - 0.03: act = i
            if act < 0: return
            xa, wa = xs[act], anchos[act]
            if act > 0:
                q = DESLIZA((t - (b['palabras'][act]['s'] - 0.03)) / 0.18)
                xa = xs[act - 1] + (xs[act] - xs[act - 1]) * q; wa = anchos[act - 1] + (anchos[act] - anchos[act - 1]) * q
            y = SUB_BASE + 16
            trazo(c, [(x + xa + 3, y), (x + xa + wa - 3, y)], 6, VIOLETA_C, 1.0, o, 0.9)
            return

# PLAN FINAL de motion de la VSL de Volanta: cuadros de estilo.
# Base: dirección "camara" (reencuadre lateral en los cortes, texto blanco sin caja, punch-ins en el dinero)
# + de "tipografia": revelado por máscara palabra por palabra, palabra acento en violeta claro, g5 como índice 03/08
# + de "lineas": un solo óvalo dibujado (en $46.900) y el anillo violeta que descuenta.
# Uso: python3 estilo.py [nombre ...]   (sin argumentos genera todo + tira + hoja)
import sys, os, math
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', 'camara'))
from camara import *          # encuadrar, cuadro_crudo, cara, src_de, TRAMOS, texto, trazo, arco, ancho, fuente, capa_texto, pegar, subtitulo, colores

OUT = AQUI
XT = 132                       # borde izquierdo de la columna de texto
XMAX = 960                     # nada pasa de acá (el pelo arranca en x≈1110 en el encuadre lateral)
CARA_LAT = 1268
Z_LAT = (1.32, 1.36)           # zoom lateral alternado en cada corte (antes 1,34/1,40: menos ampliación del crudo de 720p)
Z_TECHO = 1.36
SOMBRA_F = 1.2                 # sombra ambiente un 20 % más fuerte que en "camara" (sin velo ni caja)

# ---------- curvas ----------
def quart_out(x): x = clamp(x); return 1 - (1 - x) ** 4
def cubic_in(x): x = clamp(x); return x ** 3
INOUT = bezier(.65, 0, .35, 1)

# ---------- cámara ----------
def fondo(t, punch=1.0, lateral=True):
    ts, z0, z1, a, oi = src_de(t)
    fx, fy = cara(ts)
    if lateral:
        k = [r[4] for r in TRAMOS].index(oi)
        z = min(Z_TECHO, Z_LAT[k % 2] * (1 + 0.008 * (ts - a))) * punch
        im, box = encuadrar(cuadro_crudo(ts), fx, fy, z, CARA_LAT, 0.42)
    else:
        z = z0 * (1 + 0.008 * (ts - a)) * punch
        im, box = encuadrar(cuadro_crudo(ts), fx, fy, z, 960, 0.40)
    print(f't={t} zoom={z:.3f} recorte={tuple(round(v) for v in box)}')
    return im.convert('RGBA')

# ---------- texto con revelado por máscara ----------
def linea(c, txt, peso, px, x, base, t, track=0.0, opac=1.0, acentos=(), dur=0.45, esc=0.07, sale=None):
    """Cada palabra sube desde debajo de una línea invisible (recorte = el renglón). 450 ms, ease-out quart,
    70 ms de escalonado por palabra. 'acentos' = índices de palabras en violeta claro. 'sale' = t de salida
    (baja 0,25 renglón detrás de la máscara y se apaga en 220 ms, ease-in cúbico)."""
    if t <= 0: return
    f = fuente(peso, px); asc, desc = f.getmetrics(); M = int(px * 0.9)
    pal = txt.split(' '); esp = f.getlength(' ') + track * px
    anchos = [ancho(w, peso, px, track) for w in pal]
    W_ = int(sum(anchos) + esp * (len(pal) - 1)) + 2 * M; H_ = asc + desc + 2 * M
    lay = Image.new('RGBA', (W_, H_), (255, 255, 255, 0))
    xo = 0.0; alto = asc + desc
    ds = 0.0; fade = 1.0
    if sale is not None and t > sale:
        q = clamp((t - sale) / 0.22); ds = 0.25 * alto * cubic_in(q); fade = 1 - cubic_in(q)
    for i, w in enumerate(pal):
        p = clamp((t - i * esc) / dur); e = quart_out(p)
        if p > 0:
            sp, mx, mb = capa_texto(w, peso, px, VIOLETA_C if i in acentos else BLANCO, track)
            dy = int(round((1 - e) * alto * 0.9 + ds))
            a = sp.getchannel('A').point(lambda v, k=clamp(p / 0.7): int(v * k)); sp.putalpha(a)
            lay.alpha_composite(sp, (int(round(xo)), dy))
        xo += anchos[i] + esp
    # máscara del renglón: lo que está por debajo de la línea invisible no se ve
    al = lay.getchannel('A'); d = ImageDraw.Draw(al)
    d.rectangle((0, M + asc + desc + int(px * 0.06), W_, H_), fill=0)
    lay.putalpha(al)
    pegar(c, lay, x - M, base - (M + asc), opac * fade, 0, 1.0, SOMBRA_F)
    return sum(anchos) + esp * (len(pal) - 1)

def rotulo(c, txt, x, base, t, px=40, opac=0.95, sale=None):
    return linea(c, txt, 800, px, x, base, t, track=0.14, opac=opac, esc=0.0, sale=sale)

def tachar(c, x0, x1, ymid, prog, opac=1.0):
    trazo(c, [(x0 - 6, ymid + 3), (x1 + 8, ymid - 3)], 9, ROSA, INOUT(prog), opac, 0.9)

def ovalo(c, cx, cy, rx, ry, prog, grosor=9, giro=-3):
    """Óvalo limpio (una sola vuelta, cierra justo, leve inclinación). Se dibuja desde arriba a la izquierda."""
    n = 160; g = math.radians(giro); pts = []
    for i in range(n + 1):
        a = math.radians(-120) + 2 * math.pi * i / n
        x, y = rx * math.cos(a), ry * math.sin(a)
        pts.append((cx + x * math.cos(g) - y * math.sin(g), cy + x * math.sin(g) + y * math.cos(g)))
    trazo(c, pts, grosor, VIOLETA, INOUT(prog), 1.0, 1.1)

def sub(c, txt, act): subtitulo(c, txt.split(), act)

def guardar(c, nombre):
    p = f'{OUT}/{nombre}.png'; c.convert('RGB').save(p); print('->', p)
    Image.open(p).resize((360, 203), Image.LANCZOS).save(f'{OUT}/{nombre}_360.png'); return p

# ================= gráficos (t relativo a la entrada del gráfico) =================
def g3(c, t):
    """22,56: 'No sé manejar' · 24,16 tachado · 24,58 'No me animo.' (acento en 'animo.')"""
    tach = clamp((t - 1.60) / 0.38)
    linea(c, 'No sé manejar', 700, 84, XT, 400, t, opac=1 - 0.2 * tach)
    w = ancho('No sé manejar', 700, 84)
    if tach > 0: tachar(c, XT, XT + w, 400 - 30, tach)
    linea(c, 'No me animo.', 800, 132, XT - 6, 590, t - 2.02, track=-0.02, acentos=(2,))

ITEMS5 = ['Auto quieto', 'Conocer cada cosa', 'Arrancar sin que se apague', 'Doblar con cuidado',
          'Moverte en el tránsito', 'Estacionar', 'Si te bloqueás', 'Tu primer viaje sola']
def partir(txt, peso, px, wmax):
    out, cur = [], ''
    for w in txt.split():
        if cur and ancho(cur + ' ' + w, peso, px) > wmax: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    return out + [cur]
def g5(c, k, tk):
    """Índice editorial: rótulo, contador 03/08, el paso actual grande y la barra de 8 segmentos."""
    rotulo(c, 'VIDEOS CORTOS · A TU RITMO', XT, 290, 5.0)
    linea(c, f'{k + 1:02d}', 800, 176, XT - 8, 490, tk, track=-0.03)
    wn = ancho(f'{k + 1:02d}', 800, 176, -0.03)
    linea(c, '/08', 700, 60, XT + wn + 14, 490, 5.0, opac=0.85)
    for i, ln in enumerate(partir(ITEMS5[k], 800, 92, XMAX - XT - 40)):
        linea(c, ln, 800, 92, XT - 4, 620 + i * 104, tk - 0.08 - 0.07 * i, track=-0.015)
    yb = 850
    for j in range(8):
        x0 = XT + j * 76
        trazo(c, [(x0, yb), (x0 + 58, yb)], 10, BLANCO, 1.0, 0.40, 0.5)            # pista
        if j < k: trazo(c, [(x0, yb), (x0 + 58, yb)], 10, BLANCO, 1.0, 1.0, 1.0)  # hechos
        elif j == k: trazo(c, [(x0, yb), (x0 + 58, yb)], 10, VIOLETA, quart_out((tk - 0.1) / 0.5), 1.0, 1.1)

def g7a(c, t):
    """t desde 94,62 ('$28.900'). Antes: '$64.200' 700/120 en la base 520. En t=0 se tacha (380 ms),
    a +0,18 s sube y se achica a 84 px en la base 320 (420 ms, in-out) y a +0,20 s entra '$28.900' por máscara."""
    s = INOUT(clamp((t - 0.18) / 0.42))
    px = int(round(120 - 36 * s)); base = 520 - 200 * s
    linea(c, '$64.200', 700, px, XT, base, 5.0, track=-0.02, opac=1 - 0.12 * s)
    w = ancho('$64.200', 700, px, -0.02)
    tachar(c, XT, XT + w, base - px * 0.36, clamp(t / 0.38))
    linea(c, '$28.900', 800, 200, XT - 10, 540, t - 0.20, track=-0.035)
    linea(c, 'hasta Navidad', 700, 72, XT, 640, t - 0.42, acentos=(1,))

def g7b(c, t):
    """t desde 97,10 ('todo'). $46.900 en 3,75 (+ óvalo a +0,18 s, 700 ms); $113.900 en 6,14 (+ tachado a +0,25 s)."""
    rotulo(c, 'TODO JUNTO', XT, 270, t)
    linea(c, 'el curso + los 3 agregados', 700, 56, XT, 342, t - 0.08)
    tp = t - 3.75
    w = ancho('$46.900', 800, 184, -0.035)
    linea(c, '$46.900', 800, 184, XT - 8, 600, tp, track=-0.035)
    if tp > 0.18: ovalo(c, XT - 8 + w / 2, 600 - 66, w / 2 + 70, 112, clamp((tp - 0.18) / 0.7))
    linea(c, 'en lugar de $113.900', 700, 64, XT, 750, t - 6.14, opac=0.95)
    w0 = ancho('en lugar de ', 700, 64); w1 = ancho('$113.900', 700, 64)
    tq = clamp((t - 6.39) / 0.38)
    if tq > 0: tachar(c, XT + w0, XT + w0 + w1, 750 - 23, tq)

def g8_reloj(c, t):
    """t desde 109,16 ('40'). Pista blanca 30 %, arco violeta de 12 px que se dibuja en 700 ms y después
    descuenta lineal a 1 %/s (cuenta regresiva del descuento). A la derecha: rótulo + frase."""
    cx, cy, r = XT + 150, 520, 150
    o = quart_out(t / 0.3)
    arco(c, cx, cy, r, 12, BLANCO, prog=1.0, opac=0.30 * o, sombra=0.5)
    dib = INOUT(clamp((t - 0.1) / 0.7)); resto = 1 - 0.01 * max(0.0, t - 0.8)
    if dib < 1: arco(c, cx, cy, r, 12, VIOLETA, prog=dib, sombra=1.1)
    else: arco(c, cx, cy, r, 12, VIOLETA, desde=-90 + 360 * (1 - resto), prog=resto, sombra=1.1)
    w = ancho('40', 800, 128, -0.03); linea(c, '40', 800, 128, cx - w / 2, cy + 38, t, track=-0.03)
    wm = ancho('MIN', 800, 36, 0.14); rotulo(c, 'MIN', cx - wm / 2, cy + 92, t - 0.08, px=36)
    rotulo(c, 'EL DESCUENTO', XT + 350, 488, t - 0.25)
    linea(c, 'dura desde', 700, 60, XT + 350, 560, t - 0.32)
    linea(c, 'que entrás', 700, 60, XT + 350, 630, t - 0.39)

def g8_flecha(c, t):
    """t desde 111,40 ('Bajá'). Flecha 0 (600 ms + punta 220 ms) · 'Elegí' 0,88 · 'y empezá hoy.' 2,01."""
    linea(c, 'Elegí', 800, 140, XT - 6, 430, t - 0.88, track=-0.02)
    linea(c, 'y empezá hoy.', 800, 96, XT - 4, 550, t - 2.01, track=-0.02, acentos=(1, 2))
    x = XT + 24; y0, y1 = 660, 850
    trazo(c, [(x, y0), (x, y0 + (y1 - y0) * INOUT(clamp(t / 0.6)))], 10, BLANCO, 1.0, 1.0, 1.1)
    pv = INOUT(clamp((t - 0.5) / 0.22))
    if pv > 0.04:
        trazo(c, [(x, y1), (x - 34, y1 - 34)], 10, BLANCO, pv, 1.0, 1.1)
        trazo(c, [(x, y1), (x + 34, y1 - 34)], 10, BLANCO, pv, 1.0, 1.1)
    if t > 0.6: rotulo(c, 'ACÁ ABAJO', x + 64, y1 - 4, t - 0.6, px=44)

ESCENAS = {
    # nombre: (t del video, punch, dibujo, subtítulo, palabra activa)
    'g3_final':       (25.20, 1.03, lambda c: g3(c, 25.20 - 22.56), 'es no me animo', 3),
    'g5_final':       (50.00, 1.00, lambda c: g5(c, 2, 1.0), 'arrancando sin que se apague', 0),
    'g7_28900':       (95.50, 1.04, lambda c: g7a(c, 95.50 - 94.62), 'solo por $28.900', 2),
    'g7_todojunto':   (104.0, 1.04, lambda c: g7b(c, 104.0 - 97.10), 'en lugar de $113.900', 3),
    'g8_reloj':       (110.30, 1.03, lambda c: g8_reloj(c, 110.30 - 109.16), 'dura 40 minutos desde que', 2),
    'g8_flecha':      (114.00, 1.00, lambda c: g8_flecha(c, 114.00 - 111.40), 'elegí lo que querés y empezá', 4),
}
TIRA = [  # tachado de $64.200 -> $28.900 (t desde 94,62)
    ('tira_1', 94.82, 1.04, 0.20, 'solo por $28.900', 2),
    ('tira_2', 95.06, 1.04, 0.44, 'solo por $28.900', 2),
    ('tira_3', 95.40, 1.04, 0.78, 'solo por $28.900', 2),
]

def hoja(nombres, archivo, cols=3, ancho_c=640, rotulos=None):
    ims = [Image.open(f'{OUT}/{n}.png').convert('RGB').resize((ancho_c, ancho_c * 9 // 16), Image.LANCZOS) for n in nombres]
    filas = math.ceil(len(ims) / cols); h = ancho_c * 9 // 16
    H_ = filas * (h + 44) + 8
    hj = Image.new('RGB', (cols * (ancho_c + 8) + 8, H_), (24, 18, 32)); d = ImageDraw.Draw(hj)
    for i, im in enumerate(ims):
        x = 8 + (i % cols) * (ancho_c + 8); y = 8 + (i // cols) * (h + 44)
        hj.paste(im, (x, y)); d.text((x, y + h + 6), (rotulos or nombres)[i], font=fuente(700, 26), fill=(235, 230, 245))
    hj.save(f'{OUT}/{archivo}', quality=90); print('->', f'{OUT}/{archivo}')

if __name__ == '__main__':
    pedidos = sys.argv[1:] or list(ESCENAS) + ['tira', 'hoja']
    for n in pedidos:
        if n in ESCENAS:
            t, pu, f, s, a = ESCENAS[n]; c = fondo(t, pu); f(c); sub(c, s, a); guardar(c, n)
        elif n == 'tira':
            for nom, t, pu, rel, s, a in TIRA:
                c = fondo(t, pu); g7a(c, rel); sub(c, s, a); guardar(c, nom)
            hoja([x[0] for x in TIRA], 'tira_tachado.jpg', cols=3,
                 rotulos=['+0,20 s: se tacha', '+0,44 s: sube y entra $28.900', '+0,78 s: asentado'])
        elif n == 'hoja':
            hoja(list(ESCENAS) + [x[0] for x in TIRA], 'hoja.jpg', cols=3)

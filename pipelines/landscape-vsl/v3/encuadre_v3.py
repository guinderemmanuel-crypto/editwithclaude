# VSL de Volanta v3: encuadre variable directo del crudo (PLAN-FINAL §4).
# Mismos tramos y cuadros que corte.json (3611 cuadros a 30 fps, sincronía exacta con mezcla.wav).
#   python3 encuadre_v3.py info            # resumen por tramo (zoom, recorte, borde derecho) y control del brillo
#   python3 encuadre_v3.py base A B out.mp4  # solo la base (sin gráficos) de los segundos A..B, para pruebas
# Lo usa editar_v3.py: Camara.cuadro(j) devuelve el cuadro j de salida (RGB 1920x1080, uint8) ya encuadrado.
import json, os, sys, subprocess, math
import numpy as np
import cv2

VSL = '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/vsl'
RAW = f'{VSL}/raw/vsl.mp4'
CORTE = json.load(open(f'{VSL}/corte.json'))
TRAMOS = CORTE['tramos']                      # src_in, src_out, zoom_ini, zoom_fin, out_in, out_out
FPS = 30
NF = 3611
W, H = 1920, 1080
RW, RH = 1280, 720
XMAX_RAW = 1185                               # más allá está el brillo blanco del borde derecho del crudo

# ---------- parámetros de cámara (PLAN-FINAL §4; valores de la prueba en movimiento: ver PRUEBA abajo) ----------
Z_CENTRO_MAX = 1.42
PUSH = 0.008                                  # +0,8 %/s dentro de cada tramo
PUSH_CIERRE = 0.012                           # cierre 117,26 -> fin
Z_LAT = (1.32, 1.36)                          # lateral, alternado en cada corte
Z_TECHO = 1.36                                # techo del lateral antes del punch-in
CARA_X_CENTRO, CARA_Y_CENTRO = 960, 0.40
CARA_X_LAT, CARA_Y_LAT = 1268, 0.42
LATERAL = [(4.72, 10.84), (17.49, 30.20), (35.59, 65.495), (69.935, 117.263)]   # cortes reales de corte.json
T_CIERRE = 117.263
# escalado: LANCZOS4 + unsharp sigma 1,0 · 0,60 (prueba 101,5 s a ×1,414: laplaciano de la cara 8,8 sin unsharp, 14,0 con el de
# la v2 (1,2 · 0,35), 15,4 con este; bordes >18 niveles 0,78 % -> 1,09 %, sin halo visible. Bajar el lateral a 1,30/1,34
# solo sube la nitidez un 3 %: se queda en 1,32/1,36). Detalle en ESTADO.md (v3)
SHARP_SIGMA = float(os.environ.get('SHARP_SIGMA', 1.0))
SHARP_AMT = float(os.environ.get('SHARP_AMT', 0.60))
INTERP = cv2.INTER_LANCZOS4

def _bezier(p1x, p1y, p2x, p2y):
    def f(x):
        x = min(1.0, max(0.0, x)); lo, hi = 0.0, 1.0
        for _ in range(40):
            t = (lo + hi) / 2; bx = 3 * (1 - t) ** 2 * t * p1x + 3 * (1 - t) * t * t * p2x + t ** 3
            lo, hi = (t, hi) if bx < x else (lo, t)
        t = (lo + hi) / 2; return 3 * (1 - t) ** 2 * t * p1y + 3 * (1 - t) * t * t * p2y + t ** 3
    return f
DOLLY = _bezier(.45, 0, .55, 1)

# punch-ins: (t_inicio, t_fin, factor, dur_rampa). dur 0 = salto seco en el cuadro.
PUNCH = [
    (24.58, 30.20, 1.03, 1.40),   # g3 "no me animo": push-in lento 1400 ms; se queda hasta el corte de 30,20
    (94.82, 95.885, 1.04, 0.0),   # g7 "$28.900": salto en el cuadro en que entra el número, vuelve en el corte
    (100.85, 104.663, 1.04, 0.0), # g7 "$46.900": vuelve en el corte 104,66
    (109.383, 111.303, 1.03, 0.0),# g8 "40": en el corte 109,38, hasta el corte siguiente
]

# ---------- cara suavizada (misma receta que cortar_vsl.py) ----------
_C = json.load(open(f'{VSL}/cara.json'))
_car = np.array([c for c in _C['caras'] if c[2] >= 200 and c[3] <= 150 and 90 <= c[3]], float)
_tg = np.arange(0, 166.0, 0.1)
def _med(a, k):
    p = np.pad(a, k, mode='edge'); return np.array([np.median(p[i:i + 2 * k + 1]) for i in range(len(a))])
def _gauss(a, sig):
    k = int(sig * 3); t = np.arange(-k, k + 1); g = np.exp(-t ** 2 / (2 * sig ** 2)); g /= g.sum()
    return np.convolve(np.pad(a, k, mode='edge'), g, 'valid')
_cx = _gauss(_med(np.interp(_tg, _car[:, 0], _car[:, 1]), 5), 10)
_cy = _gauss(_med(np.interp(_tg, _car[:, 0], _car[:, 2]), 5), 10)
def cara(ts): return float(np.interp(ts, _tg, _cx)), float(np.interp(ts, _tg, _cy))

# ---------- mapa de cuadros ----------
MAPA = []                                     # j -> (k tramo, ts crudo, índice de cuadro del crudo)
for k, (a, b, z0, z1, oi, oo) in enumerate(TRAMOS):
    j0, j1 = int(round(oi * FPS)), int(round(oo * FPS))
    for j in range(j0, min(j1, NF)):
        ts = a + (j - j0) / FPS
        MAPA.append((k, ts, int(round(ts * FPS))))
assert len(MAPA) == NF, len(MAPA)

def es_lateral(t): return any(a - 1e-3 <= t < b - 1e-3 for a, b in LATERAL)

def punch(j):
    """Factor de punch-in del cuadro j (los límites se cuentan en cuadros, igual que los cortes)."""
    t = j / FPS
    for a, b, f, d in PUNCH:
        if int(round(a * FPS)) <= j < int(round(b * FPS)):
            if d <= 0: return f
            return 1 + (f - 1) * DOLLY((t - a) / d)
    return 1.0

def encuadre(j):
    """Cuadro de salida j -> (ts, x0, y0, cw, ch, zoom, lateral). El recorte nunca pasa de XMAX_RAW."""
    k, ts, fi = MAPA[j]; t = j / FPS
    a, b, z0, z1, oi, oo = TRAMOS[k]
    fx, fy = cara(ts); lat = es_lateral(oi + 1e-3)
    if lat:
        z = min(Z_TECHO, Z_LAT[k % 2] * (1 + PUSH * (ts - a))); cxo, cyf = CARA_X_LAT, CARA_Y_LAT
    elif oi >= T_CIERRE - 1e-3:
        z = min(Z_CENTRO_MAX, z0 * (1 + PUSH_CIERRE * (ts - a))); cxo, cyf = CARA_X_CENTRO, CARA_Y_CENTRO
    else:
        z = min(Z_CENTRO_MAX, z0 * (1 + PUSH * (ts - a))); cxo, cyf = CARA_X_CENTRO, CARA_Y_CENTRO
    z *= punch(j)
    cw, ch = RW / z, RH / z
    x0 = min(max(0.0, fx - cxo / W * cw), XMAX_RAW - cw)
    y0 = min(max(0.0, fy - cyf * ch), RH - ch)
    return ts, x0, y0, cw, ch, z, lat

def escalar(frame, x0, y0, cw):
    sc = W / cw
    M = np.array([[sc, 0, -x0 * sc], [0, sc, -y0 * sc]], np.float64)
    o = cv2.warpAffine(frame, M, (W, H), flags=INTERP, borderMode=cv2.BORDER_REPLICATE)
    if SHARP_AMT > 0:
        bl = cv2.GaussianBlur(o, (0, 0), SHARP_SIGMA)
        o = cv2.addWeighted(o, 1 + SHARP_AMT, bl, -SHARP_AMT, 0)
    return o

class Camara:
    """Lee el crudo en orden (decodifica desde el principio: 720p es barato) y entrega cuadros de salida encuadrados."""
    def __init__(self):
        self.dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '1', '-i', RAW, '-an', '-vf',
                                     'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int',
                                     '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE,
                                    bufsize=RW * RH * 3 * 2)
        self.cur = -1; self.frame = None
    def cuadro(self, j):
        k, ts, fi = MAPA[j]
        assert fi >= self.cur, 'los cuadros se piden en orden'
        while self.cur < fi:
            buf = self.dec.stdout.read(RW * RH * 3)
            if len(buf) < RW * RH * 3: break
            self.frame = np.frombuffer(buf, np.uint8).reshape(RH, RW, 3); self.cur += 1
        ts, x0, y0, cw, ch, z, lat = encuadre(j)
        return escalar(self.frame, x0, y0, cw)
    def cerrar(self):
        self.dec.kill(); self.dec.wait()

def info():
    peor = 0.0; zmax = 0.0
    for k, (a, b, z0, z1, oi, oo) in enumerate(TRAMOS):
        j0, j1 = int(round(oi * FPS)), min(int(round(oo * FPS)), NF) - 1
        e0, e1 = encuadre(j0), encuadre(j1)
        der = max(e0[1] + e0[3], e1[1] + e1[3])
        print(f'{oi:8.3f}-{oo:8.3f} {"LAT" if e0[6] else "cen"} z {e0[5]:.3f}->{e1[5]:.3f}  x0 {e0[1]:6.1f}  borde der {der:7.1f}')
    for j in range(NF):
        e = encuadre(j); peor = max(peor, e[1] + e[3]); zmax = max(zmax, e[5])
    print(f'borde derecho máximo del recorte: {peor:.1f} (límite {XMAX_RAW}) · zoom máximo {zmax:.3f}')
    assert peor <= XMAX_RAW + 1e-6

def base(a, b, dst):
    cam = Camara(); j0, j1 = int(round(a * FPS)), int(round(b * FPS))
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
                            '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-threads', '2', dst], stdin=subprocess.PIPE)
    for j in range(j0, j1): enc.stdin.write(cam.cuadro(j).tobytes())
    enc.stdin.close(); enc.wait(); cam.cerrar()

if __name__ == '__main__':
    if sys.argv[1] == 'info': info()
    elif sys.argv[1] == 'base': base(float(sys.argv[2]), float(sys.argv[3]), sys.argv[4])

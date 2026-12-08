# Edición final del VSL de Volanta (16:9).
# Compone cuadro por cuadro limpio.mp4 + gráficos (plan.json, motor grafica16.py) + subtítulos (corte.json)
# y mezcla la voz (limpio.wav) con música generada (musica_vsl.py, ducking) y SFX CC0 (sfx/).
# Uso:
#   python3 editar_vsl.py audio                 # solo la mezcla -> out/mezcla.wav (+ medición)
#   python3 editar_vsl.py video [partes]        # cuadros -> out/vsl_v1_video.mp4 (4 tramos, máx 2 a la vez, retoma)
#   python3 editar_vsl.py mux                   # junta video + audio -> out/vsl_v1.mp4
#   python3 editar_vsl.py cuadro T [T...]       # PNG de prueba en out/prueba_T.jpg
#   python3 editar_vsl.py web                   # versión liviana para la landing -> out/vsl_v2_web.mp4
#   python3 editar_vsl.py todo
# v2 (auditoría): subtítulos sin cruzar comas, ducking -6 dB, setsar=1, versión web, tramos por versión.
import json, os, sys, subprocess, re, wave
import numpy as np
from PIL import Image
B = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, B)
import grafica16 as G

OUT = os.path.join(B, 'out')
VER = os.environ.get('VER', 'v2')
CORTE = json.load(open(os.path.join(B, 'corte.json')))
PLAN = json.load(open(os.path.join(B, 'plan.json')))
FPS = CORTE['fps']
_r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0',
                     os.path.join(OUT, 'limpio.mp4')], capture_output=True, text=True).stdout.strip()
NF = int(_r) if _r.isdigit() else CORTE['frames']      # 3611 cuadros reales (corte.json dice 120,383 s; el video dura 120,367)
DUR = NF / FPS
W, H = 1920, 1080
SR = 48000

# ---------------- subtítulos ----------------
VACIAS = set('de del al a en con por para que y o u e el la los las lo le les un una unos unas te se nos me mi mis tu tus su sus si sin ni como cuando muy más no qué hasta es ya'.split())
UNIDADES = ('minutos', 'pesos')
SUB_MAXW = int(os.environ.get('SUB_MAXW', 1120))   # 1100 del motor + 20: entra "escuchándolos en casa, tranquila,"

def palabras_sub():
    P = [dict(p) for p in CORTE['palabras']]
    for i, p in enumerate(P):
        # "$" solo cuando no dice "pesos": "$64.200 pesos" -> "64.200 pesos"
        if p['w'].startswith('$') and i + 1 < len(P) and P[i + 1]['w'].lower().strip(',.;:').startswith('peso'):
            p['w'] = p['w'][1:]
    # final como en el BRIEF: "El auto ya está. Lo que falta es que te animes. Y en eso te acompaño yo."
    for i, p in enumerate(P):
        if p['w'] == 'está,' and i + 1 < len(P) and P[i + 1]['w'] == 'lo': p['w'] = 'está.'; P[i + 1]['w'] = 'Lo'
    return P

def armar_bloques(P, min_p=4, max_p=6, pausa=0.45):
    """Bloques de una línea de 4–6 palabras (programación dinámica): premia cortar en fin de frase o pausa,
    castiga frases partidas, bloques cortos y terminar en palabra vacía (de, que, y, el, la…)."""
    f = G.F(*G.SUB_F); N = len(P)
    def lim(k): return G.limpiar(P[k]['w'])
    def fuerte(k): return P[k]['w'].rstrip()[-1:] in '.?!'
    def coma(k): return P[k]['w'].rstrip()[-1:] in ',;:'
    def hueco(k): return k + 1 < N and P[k + 1]['s'] - P[k]['e'] > pausa
    def vacia(k): return lim(k).lower() in VACIAS
    INF = float('inf'); best = [0.] + [INF] * N; prev = [0] * (N + 1)
    for j in range(1, N + 1):
        for n in range(1, max_p + 1):
            i = j - n
            if i < 0: break
            if n > 1 and G.ancho(" ".join(lim(k) for k in range(i, j)), f) / G.K > SUB_MAXW: break
            c = 0. if n >= min_p else (min_p - n) * 2.2
            u = j - 1
            if j < N:
                c += 0 if (fuerte(u) or hueco(u) or coma(u)) else 3.      # cortar en coma no cuesta
                if vacia(u) and not (fuerte(u) or coma(u)): c += 5.
                if re.sub(r'[^\d]', '', lim(u)) and lim(j).lower().startswith(UNIDADES): c += 6.   # "40 | minutos"
                if lim(j).lower() == 'de' and not (fuerte(u) or coma(u) or hueco(u)): c += 2.   # "en lugar | de"
            if i > 0 and n == 1: c += 3.
            for k in range(i, u):
                if fuerte(k) or hueco(k): c += 5.
                elif coma(k): c += .8 if (k == i and (i == 0 or fuerte(i - 1))) else 5.
                # cruzar una coma se lee como frase cruzada ("en el tránsito aprendiendo"), salvo tras una sola palabra
                # que abre oración ("Bajá, elegí lo que querés")
            if best[i] + c < best[j]: best[j], prev[j] = best[i] + c, i
    cortes = []; j = N
    while j > 0: cortes.append((prev[j], j)); j = prev[j]
    bloques = [{'palabras': P[i:j]} for i, j in reversed(cortes)]
    for k, b in enumerate(bloques):
        b['t0'] = b['palabras'][0]['s'] - 0.05
        fin = b['palabras'][-1]['e'] + 0.4
        if k + 1 < len(bloques): fin = min(fin, bloques[k + 1]['palabras'][0]['s'] - 0.05)
        b['t1'] = max(fin, b['palabras'][-1]['e'])
    return bloques

BLOQUES = armar_bloques(palabras_sub())

# ---------------- gráficos ----------------
GRAF = []
for g in PLAN['graficos']:
    t0 = g['entrada']
    GRAF.append((g['n'], t0, [round(p['t'] - t0, 3) for p in g['pasos']],
                 None if g['t_salida'] is None else round(g['t_salida'] - t0, 3)))

def componer(im, t):
    """im: RGBA 1920x1080 del cuadro limpio. Dibuja el gráfico activo y el subtítulo."""
    for n, t0, pasos, ts in GRAF:
        if t < t0: continue
        if ts is not None and t > t0 + ts + 0.25: continue
        G.dibujar(im, n, t - t0, pasos, ts)
    G.subtitulos(im, BLOQUES, t)
    return im

# ---------------- video ----------------
DEC = ['-vf', 'scale=in_color_matrix=bt709:in_range=tv:out_range=full:flags=bicubic+accurate_rnd+full_chroma_int,format=rgb24']
ENC = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', '18',
       '-vf', 'scale=in_range=full:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int,format=yuv420p,setsar=1',
       '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']

def render_parte(a, b, destino, hilos=2):
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '1', '-i', os.path.join(OUT, 'limpio.mp4'), '-an',
                            '-vf', f'select=between(n\\,{a}\\,{b - 1}),' + DEC[1], '-vsync', '0',
                            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                            '-r', str(FPS), '-i', '-', '-threads', str(hilos)] + ENC + [destino], stdin=subprocess.PIPE)
    fb = W * H * 3
    for i in range(a, b):
        raw = dec.stdout.read(fb)
        if len(raw) < fb: print('faltan cuadros en', i, file=sys.stderr); break
        im = Image.frombuffer('RGB', (W, H), raw, 'raw', 'RGB', 0, 1).convert('RGBA')
        componer(im, i / FPS)
        enc.stdin.write(im.convert('RGB').tobytes())
        if (i - a) % 300 == 0: print(f'  parte {a}-{b}: cuadro {i}', flush=True)
    enc.stdin.close(); enc.wait(); dec.stdout.close(); dec.wait()

def video(partes=4, simult=2):
    """Render por tramos (máx. 'simult' procesos a la vez). Un tramo terminado queda en out/parte_VER_k.mp4 y no se
    rehace si se corta y se vuelve a correr (borrar out/parte_VER_*.mp4 para forzar)."""
    cortes = np.linspace(0, NF, partes + 1).astype(int)
    lista = os.path.join(OUT, f'partes_{VER}.txt'); pend = []
    with open(lista, 'w') as fl:
        for k in range(partes):
            dst = os.path.join(OUT, f'parte_{VER}_{k}.mp4'); fl.write(f"file '{dst}'\n")
            if not os.path.exists(dst): pend.append((k, dst))
    corriendo = []
    while pend or corriendo:
        while pend and len(corriendo) < simult:
            k, dst = pend.pop(0)
            corriendo.append(subprocess.Popen([sys.executable, __file__, 'parte', str(cortes[k]), str(cortes[k + 1]), dst]))
        p = corriendo.pop(0)
        if p.wait() != 0: sys.exit('falló una parte')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy',
                    os.path.join(OUT, f'vsl_{VER}_video.mp4')], check=True)

# ---------------- audio ----------------
def leer_wav(p):
    w = wave.open(p); n = w.getnframes(); ch = w.getnchannels(); sr = w.getframerate()
    x = np.frombuffer(w.readframes(n), np.int16).astype(np.float64) / 32768; w.close()
    assert sr == SR, (p, sr)
    return x.reshape(-1, ch)

def escribir_wav(p, x):
    x = np.clip(x, -1, 1)
    w = wave.open(p, 'wb'); w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()

def decodificar(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)

def medir(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    s = r[r.rfind('Summary:'):]
    I = float(re.search(r'I:\s+(-?[\d.]+) LUFS', s).group(1)); LRA = float(re.search(r'LRA:\s+(-?[\d.]+) LU', s).group(1))
    TP = float(re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS', s).group(1))
    return I, TP, LRA

def db(x): return 10 ** (x / 20)

def suavizar(env, ataque, suelta):
    """Seguidor de envolvente asimétrico (constantes en segundos) a resolución de 1 ms."""
    paso = SR // 1000; e = env[::paso]; out = np.zeros_like(e); a = np.exp(-1 / (ataque * 1000)); r = np.exp(-1 / (suelta * 1000)); y = 0.
    for i, v in enumerate(e):
        y = a * y + (1 - a) * v if v > y else r * y + (1 - r) * v; out[i] = y
    return np.interp(np.arange(len(env)), np.arange(len(out)) * paso, out)

def audio():
    n = int(round(DUR * SR))
    # voz: paso alto, un toque menos de barro, un toque de presencia y compresión leve (mismo timbre)
    vp = os.path.join(OUT, 'voz_proc.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(OUT, 'limpio.wav'), '-af',
                    'highpass=f=75,equalizer=f=260:t=q:w=1.0:g=-1.5,equalizer=f=3600:t=q:w=0.9:g=1.5,'
                    'acompressor=threshold=-24dB:ratio=2.5:attack=8:release=160:knee=4,'
                    'alimiter=limit=0.5:attack=3:release=60:level=0', '-ar', str(SR), '-ac', '1', vp], check=True)
    Iv, TPv, _ = medir(vp); print(f'voz procesada: {Iv} LUFS, TP {TPv}')
    voz = leer_wav(vp)[:, 0]; voz = np.pad(voz, (0, max(0, n - len(voz))))[:n] * db(-17 - Iv)
    # música: generada, a -9 LU de la voz sin ducking; ducking -6 dB con voz -> ~ -15 dB debajo de la voz
    # (v1 tenía -3,5: en loudness de 3 s la distancia bajaba a ~9 LU en 31 s, 97-99 s y 117-118 s)
    mp = os.path.join(OUT, 'musica.wav')
    subprocess.run([sys.executable, os.path.join(B, 'musica_vsl.py'), mp, f'{DUR:.3f}'], check=True)
    Im, _, _ = medir(mp)
    mus = leer_wav(mp); mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n] * db(-17 - 9 - Im)
    env = suavizar(np.abs(voz), 0.005, 0.12)
    act = (env > db(-38)).astype(float)
    act = suavizar(act, 0.08, 0.55)
    mus *= db(-6 * act)[:, None]
    mezcla = np.stack([voz, voz], 1) * 1.0 + mus
    for s in PLAN['sfx']:
        x = decodificar(os.path.join(B, 'sfx', s['archivo']))
        x = x / (np.abs(x).max() + 1e-9) * db(s['pico_db'])
        i = int(s['t'] * SR); j = min(n, i + len(x))
        mezcla[i:j] += x[:j - i, None]
    crudo = os.path.join(OUT, 'mezcla_cruda.wav'); escribir_wav(crudo, mezcla * .5)
    I, TP, _ = medir(crudo); I += 20 * np.log10(2); TP += 20 * np.log10(2)
    g = -16 - I
    print(f'mezcla cruda: {I:.1f} LUFS TP {TP:.1f} -> ganancia {g:+.2f} dB')
    final = os.path.join(OUT, 'mezcla.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', crudo, '-af',
                    f'volume={g + 20 * np.log10(2):.3f}dB,alimiter=limit={db(-2.4):.4f}:attack=2:release=50:level=0',
                    '-ar', str(SR), '-c:a', 'pcm_s16le', final], check=True)
    print('mezcla final:', medir(final))

def mux():
    dst = os.path.join(OUT, f'vsl_{VER}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(OUT, f'vsl_{VER}_video.mp4'), '-i', os.path.join(OUT, 'mezcla.wav'),
                    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR),
                    '-shortest', '-movflags', '+faststart', dst], check=True)
    print('listo', dst, medir(dst))

def web():
    """Versión liviana para el reproductor de la landing (celular): crf 23 con tope 4 Mbps, mismo audio."""
    src, dst = os.path.join(OUT, f'vsl_{VER}.mp4'), os.path.join(OUT, f'vsl_{VER}_web.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:v', '-map', '0:a', '-c:v', 'libx264', '-profile:v', 'high',
                    '-preset', 'slow', '-crf', '23', '-maxrate', '4M', '-bufsize', '8M', '-threads', '2',
                    '-vf', 'setsar=1', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                    '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'copy', '-movflags', '+faststart', dst], check=True)
    print('web', dst, round(os.path.getsize(dst) / 1e6, 1), 'MB')

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'todo'
    if cmd == 'parte':
        tmp = sys.argv[4].replace('.mp4', '.tmp.mp4')
        render_parte(int(sys.argv[2]), int(sys.argv[3]), tmp, 1); os.replace(tmp, sys.argv[4])
    elif cmd == 'video': video(int(sys.argv[2]) if len(sys.argv) > 2 else 4)
    elif cmd == 'audio': audio()
    elif cmd == 'mux': mux()
    elif cmd == 'web': web()
    elif cmd == 'bloques':
        for b in BLOQUES: print(f"{b['t0']:7.2f}-{b['t1']:7.2f}  " + ' '.join(G.limpiar(p['w']) for p in b['palabras']))
    elif cmd == 'cuadro':
        for T in sys.argv[2:]:
            t = float(T); i = int(round(t * FPS))
            r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(OUT, 'limpio.mp4'), '-vf', f'select=eq(n\\,{i}),' + DEC[1],
                                '-frames:v', '1', '-f', 'rawvideo', '-'], capture_output=True, check=True)
            im = Image.frombuffer('RGB', (W, H), r.stdout, 'raw', 'RGB', 0, 1).convert('RGBA')
            componer(im, i / FPS).convert('RGB').save(os.path.join(OUT, f'prueba_{VER}_{T}.jpg'), quality=90)
    elif cmd == 'todo':
        audio(); video(4); mux()

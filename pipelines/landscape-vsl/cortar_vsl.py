# Corte + encuadre del VSL de Volanta (16:9, 1920x1080, 30 fps).
# Uso: python3 cortar_vsl.py [--plan] [--render] [--retime]
#   --plan    solo calcula tramos y guarda corte.json (sin video)
#   --render  genera out/limpio.mp4 (video recortado/encuadrado + audio del crudo cortado) y out/limpio.wav
#   --audio   solo rehace out/limpio.wav (mismos tramos y tiempos: el video no cambia)
#   --retime  re-transcribe limpio con faster-whisper medium y alinea contra el texto esperado (palabras en tiempo de SALIDA)
# Adaptado de /home/user/volanta/anuncios/a-camara/cortar.py (histéresis de energía, alineación difflib).
import sys, os, json, subprocess, difflib, re, unicodedata, wave
import numpy as np

D = '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/vsl'
RAW = f'{D}/raw/vsl.mp4'
OUT = f'{D}/out'; os.makedirs(OUT, exist_ok=True)
SR = 48000
FPS_OUT = 30
W_OUT, H_OUT = 1920, 1080
RW, RH = 1280, 720
XMAX = 1185          # borde derecho útil del crudo (más allá está el brillo blanco)
FACE_Y = 0.40        # centro de la cara al 40 % de la altura del cuadro
ZOOMS = (1.22, 1.30) # alternado en cada corte
PUSH = 0.008         # acercamiento lento: +0,8 % por segundo dentro de cada tramo
ZMAX = 1.42
FADE = 0.012         # micro fundido en cada corte (12 ms)
# fundido de entrada más corto donde el ataque de la palabra cae muy cerca del corte (v2, auditoría):
#  117.245 ("te llevás | guías"): el sonoro previo de la "g" arranca a ~5 ms y el ataque a ~15 ms del corte; con 12 ms el
#  fundido se comía el arranque. No se puede correr el src_in antes: 117.20–117.245 es la cola de la "s" de "tres" (-39 dB).
#  Nivel en el corte -46 dB: 4 ms no hace clic.
FADE_IN = {117.245: 0.004}

# ---- Cortes editoriales (tiempos del crudo, afinados mirando la energía cada 5 ms) ----
# Piezas a conservar. Los bordes internos caen en mínimos de energía:
#  83.800: fin de "momento" (mínimo -53 dB entre "momento" y "de"); 86.095: silencio justo antes del "de tu primer viaje sola"
#     de la segunda toma. Se usa el "de" de la segunda toma: con el corte del BRIEF (84.10/86.28) el empalme "de|tu"
#     sonaba a "de nuestro" (Whisper lo oía así en 2 pruebas); así queda "momento | de tu primer viaje sola", natural.
#  116.995: fin del micro silencio después de "llevás"; 117.245: mínimo entre "tres" y "guías"
#  125.15: fin de "28.900"; 130.552: arranque de la "s" de "si" (la "Y" queda afuera: 130.515–130.55)
#  158.10: ~1,6 s de aire después de "yo." (156.5) para que respire el cierre; ella sale de cuadro ~161
PIECES = [(9.40, 83.800), (86.095, 116.995), (117.245, 125.15), (130.552, 158.10)]
# bordes que son cortes dentro de una frase (no se recorta aire alrededor ni se agrega)
TIGHT = {83.800, 86.095, 116.995, 117.245, 130.552}
COLA_FIN = 158.10    # la última pieza no se recorta por silencio al final

# Texto esperado (lo que queda dicho después de los cortes), con las correcciones del BRIEF
TEXTO = ("Si tenés ganas de manejar, pero siempre aparece un motivo y lo dejás para después, el miedo, la comodidad, "
         "la duda si vas a poder, o siempre lo postergás por algo más urgente, quizás algo que te pasó en la calle, "
         "algo que te hizo sentir que esto no era para vos, quedate un ratito. Esto sí es para vos. "
         "Soy Miriam de Volanta, una escuela de manejo de mujeres para mujeres. "
         "Y lo que más escucho no es «no sé manejar», es «no me animo». "
         "Muchas tienen el auto en la puerta, algunas hasta el registro y no manejan, porque piensan que esto no es para ellas. "
         "Y mientras tanto, para todo dependen de alguien. Para ir al médico, para hacer las compras, para una urgencia. "
         "Por eso armé este curso, videos cortos de pocos minutos para mirar desde el celu. "
         "Arrancamos con el auto quieto, después conociendo cada cosa, arrancando sin que se apague, "
         "doblando en cada esquina con cuidado, moviéndonos en el tránsito, aprendiendo a estacionar, "
         "viendo qué hacer cuando nos bloqueamos, hasta que llega el momento de tu primer viaje sola. "
         "A tu ritmo, sin que nadie te apure. "
         "Si querés ir más allá, podés sumar tres cosas que te van a ayudar muchísimo. "
         "Mis audios, para transitar el miedo de la ansiedad, escuchándolos en casa, tranquila, "
         "o en el momento que aparece la sensación, el pensamiento rumiante de que no vas a poder. "
         "El curso del teórico, para manejar tranquila y evitar las multas más comunes, "
         "y el de mecánica básica, para que una goma pinchada no te deje a pie. "
         "Además, con el curso te llevás guías de regalo. "
         "El curso sale $64.200 pesos, hasta Navidad lo tenés solo por $28.900. "
         "Si te llevás todo junto, el curso con los tres agregados, pagás $46.900 en lugar de $113.900. "
         "Este precio es solo hasta Navidad y el descuento que ves arriba dura 40 minutos desde que entrás. "
         "Bajá, elegí lo que querés y empezá hoy. "
         "El auto ya está, lo que falta es que te animes. Y en eso te acompaño yo.")
ESPERADAS = TEXTO.replace('«', '').replace('»', '').split()

# ---------------- audio y energía ----------------
cache = f'{D}/a48.npy'
if os.path.exists(cache): x = np.load(cache)
else:
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', RAW, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).copy(); np.save(cache, x)
HOP = SR // 100; n = len(x) // HOP
E = 20 * np.log10(np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(1)) + 1e-6)
E = np.convolve(E, np.ones(3) / 3, 'same')
voz = E[E > -60]
VMED = float(np.median(voz))
THR = -52.0               # umbral bajo: consonantes suaves y finales
HI = VMED - 14            # umbral alto: núcleo de voz (separa respiraciones y pausas)
GAP_KEEP = 0.42           # pausas más cortas quedan enteras (cortar menos de ~0,26 s solo agrega un salto visible)
PRE, POST = 0.07, 0.09    # aire que queda antes/después de cada bloque de voz al cortar una pausa (≈0,16 s)

def regiones(t0, t1):
    k0, k1 = max(0, int(round(t0 * 100))), min(n, int(round(t1 * 100)))
    v = E[k0:k1] > HI
    reg = []; i = 0
    while i < len(v):
        if v[i]:
            j = i
            while j < len(v) and v[j]: j += 1
            reg.append([k0 + i, k0 + j]); i = j
        else: i += 1
    m = []
    for s, e in reg:
        if m and (s - m[-1][1]) / 100 < 0.12: m[-1][1] = e
        else: m.append([s, e])
    out = []
    for s, e in m:   # histéresis: estirar los bordes mientras siga habiendo voz suave (hasta 0,2 s)
        a_, b_ = s, e
        while a_ - 1 > max(k0, s - 20) and E[a_ - 1] > THR: a_ -= 1
        while b_ < min(k1, e + 20) and E[b_] > THR: b_ += 1
        out.append([a_ / 100, b_ / 100])
    m = []
    for s, e in out:
        if m and s - m[-1][1] < 0.05: m[-1][1] = max(m[-1][1], e)
        else: m.append([s, e])
    out = []   # ruidos cortos aislados afuera
    for k, (s, e) in enumerate(m):
        pg = s - m[k - 1][1] if k else 9; ng = m[k + 1][0] - e if k + 1 < len(m) else 9
        if (e - s < 0.10 and pg > 0.35 and ng > 0.35): continue
        out.append([s, e])
    return out

segs = []
for pz, (p0, p1) in enumerate(PIECES):
    rg = regiones(p0, p1)
    blocks = []
    for s, e in rg:
        if blocks and s - blocks[-1][1] < GAP_KEEP: blocks[-1][1] = e
        else: blocks.append([s, e])
    # un bloque de voz muy corto (<0,7 s) no se aísla: se une al vecino con la pausa más corta (evita zoom que parpadea)
    while True:
        ks = [k for k, (s, e) in enumerate(blocks) if e - s < 0.7 and len(blocks) > 1]
        if not ks: break
        k = ks[0]
        gp = blocks[k][0] - blocks[k - 1][1] if k else 9e9
        gn = blocks[k + 1][0] - blocks[k][1] if k + 1 < len(blocks) else 9e9
        if gp <= gn: blocks[k - 1][1] = blocks[k][1]
        else: blocks[k + 1][0] = blocks[k][0]
        blocks.pop(k)
    for bi, (s, e) in enumerate(blocks):
        a_ = p0 if (bi == 0 and p0 in TIGHT) else max(p0, s - PRE)
        b_ = p1 if (bi == len(blocks) - 1 and (p1 in TIGHT or p1 == COLA_FIN)) else min(p1, e + POST)
        segs.append([a_, b_, pz])
# no pisarse
for k in range(1, len(segs)):
    if segs[k][0] < segs[k - 1][1]: m_ = (segs[k][0] + segs[k - 1][1]) / 2; segs[k - 1][1] = m_; segs[k][0] = m_

# ---------------- cara suavizada ----------------
C = json.load(open(f'{D}/cara.json'))
FPS_SRC = float(C.get('fps', 30))
car = np.array([c for c in C['caras'] if c[2] >= 200 and c[3] <= 150 and 90 <= c[3]], float)
tg = np.arange(0, 166.0, 0.1)
cx = np.interp(tg, car[:, 0], car[:, 1]); cy = np.interp(tg, car[:, 0], car[:, 2])
def med(a, k):
    p = np.pad(a, k, mode='edge'); return np.array([np.median(p[i:i + 2 * k + 1]) for i in range(len(a))])
def gauss(a, sig):
    k = int(sig * 3); t = np.arange(-k, k + 1); g = np.exp(-t ** 2 / (2 * sig ** 2)); g /= g.sum()
    return np.convolve(np.pad(a, k, mode='edge'), g, 'valid')
cx = gauss(med(cx, 5), 10)   # mediana 1 s + gaussiana sigma 1 s (ventana efectiva ~3 s)
cy = gauss(med(cy, 5), 10)
def cara(t): return float(np.interp(t, tg, cx)), float(np.interp(t, tg, cy))

def rect(t_src, z):
    w = RW / z; h = RH / z
    fx, fy = cara(t_src)
    x0 = min(max(0.0, fx - w / 2), XMAX - w)
    y0 = min(max(0.0, fy - FACE_Y * h), RH - h)
    return x0, y0, w, h

# ---------------- tiempos de salida ----------------
res = []; t_out = 0.0
for k, (a_, b_, pz) in enumerate(segs):
    d = b_ - a_
    if d < 0.06: continue
    res.append(dict(src_in=round(a_, 4), src_out=round(b_, 4), out_in=round(t_out, 4), out_out=round(t_out + d, 4), pieza=pz))
    t_out += d
for k, s_ in enumerate(res):
    s_['zoom'] = ZOOMS[k % 2]
    s_['zoom_fin'] = round(min(ZMAX, s_['zoom'] * (1 + PUSH * (s_['src_out'] - s_['src_in']))), 4)
DUR = t_out
NF = int(round(DUR * FPS_OUT))

info = dict(dur=round(DUR, 4), frames=NF, fps=FPS_OUT, size=[W_OUT, H_OUT], umbral_bajo=THR, umbral_alto=round(HI, 1),
            piezas=PIECES, tramos=[[s_['src_in'], s_['src_out'], s_['zoom'], s_['zoom_fin'], s_['out_in'], s_['out_out']] for s_ in res],
            tramos_campos=['src_in', 'src_out', 'zoom_ini', 'zoom_fin', 'out_in', 'out_out'],
            encuadre=dict(xmax_crudo=XMAX, cara_y=FACE_Y, push_por_s=PUSH, zooms=ZOOMS), esperadas=ESPERADAS)
try:
    old = json.load(open(f'{D}/corte.json'))
    if old.get('tramos') == info['tramos'] and old.get('esperadas') == ESPERADAS and 'palabras' in old:
        for k_ in ('palabras', 'oido', 'coincidencia'): info[k_] = old.get(k_)
except Exception: pass
json.dump(info, open(f'{D}/corte.json', 'w'), ensure_ascii=False, indent=1)
print('tramos', len(res), 'duración', round(DUR, 2), 's', 'cuadros', NF, 'umbral alto', round(HI, 1))
if '--plan' in sys.argv:
    for s_ in res: print(f"{s_['src_in']:8.3f} {s_['src_out']:8.3f}  -> {s_['out_in']:7.3f}  z{s_['zoom']}")

# ---------------- render ----------------
if '--render' in sys.argv or '--audio' in sys.argv:
    # audio: tramos exactos con micro fundidos coseno
    parts = []
    for s_ in res:
        a0, a1 = int(round(s_['src_in'] * SR)), int(round(s_['src_out'] * SR))
        seg = x[a0:a1].astype(np.float64).copy(); f = int(FADE * SR)
        fi = int(FADE_IN.get(round(s_['src_in'], 3), FADE) * SR)
        if len(seg) > 2 * f:
            r_ = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, f))
            ri = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fi))
            seg[:fi] *= ri; seg[-f:] *= r_[::-1]
        parts.append(seg)
    au = np.concatenate(parts)
    tot = NF / FPS_OUT; L = int(round(tot * SR))
    au = np.pad(au, (0, max(0, L - len(au))))[:L]
    with wave.open(f'{OUT}/limpio.wav', 'wb') as wv:
        wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR)
        wv.writeframes((np.clip(au, -1, 1) * 32767).astype(np.int16).tobytes())
    print('limpio.wav', f'{OUT}/limpio.wav')
if '--render' in sys.argv:
    import cv2
    # video: cada cuadro de salida j toma el cuadro del crudo que le corresponde por tiempo
    plan = []
    for s_ in res:
        j0 = int(round(s_['out_in'] * FPS_OUT)); j1 = int(round(s_['out_out'] * FPS_OUT))
        for j in range(j0, min(j1, NF)):
            ts = s_['src_in'] + (j - j0) / FPS_OUT
            zi = s_['zoom'] * (1 + PUSH * (ts - s_['src_in']))
            plan.append((j, int(round(ts * FPS_SRC)), ts, min(ZMAX, zi)))
    assert len(plan) == NF, (len(plan), NF)
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', RAW, '-an',
                            '-vf', 'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int', '-pix_fmt', 'bgr24',
                            '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, bufsize=RW * RH * 3 * 4)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W_OUT}x{H_OUT}', '-r', str(FPS_OUT), '-i', '-',
                            '-i', f'{OUT}/limpio.wav',
                            '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-x264-params', 'threads=3',
                            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
                            '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', f'{OUT}/limpio.mp4'], stdin=subprocess.PIPE)
    FB = RW * RH * 3; cur = -1; frame = None
    for j, fi, ts, z in plan:
        while cur < fi:
            buf = dec.stdout.read(FB)
            if len(buf) < FB: break
            frame = np.frombuffer(buf, np.uint8).reshape(RH, RW, 3); cur += 1
        x0, y0, w, h = rect(ts, z)
        sc = W_OUT / w
        M = np.array([[sc, 0, -x0 * sc], [0, sc, -y0 * sc]], np.float64)
        o = cv2.warpAffine(frame, M, (W_OUT, H_OUT), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
        bl = cv2.GaussianBlur(o, (0, 0), 1.2)
        o = cv2.addWeighted(o, 1.35, bl, -0.35, 0)   # unsharp suave
        enc.stdin.write(o.tobytes())
        if j % 600 == 0: print('cuadro', j, '/', NF, flush=True)
    enc.stdin.close(); enc.wait(); dec.kill()
    print('limpio', f'{OUT}/limpio.mp4')

# ---------------- re-transcripción y alineación ----------------
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = re.sub(r'[^a-z0-9 ]', '', s)
    return {'40': 'cuarenta', 'tres': '3', 'quizas': 'quiza'}.get(s, s)

if '--retime' in sys.argv:
    from faster_whisper import WhisperModel
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/limpio.wav', '-ac', '1', '-ar', '16000', f'{OUT}/limpio16.wav'], check=True)
    w = wave.open(f'{OUT}/limpio16.wav'); a16 = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    m = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=3)
    sg, _ = m.transcribe(a16, language='es', word_timestamps=True, condition_on_previous_text=False, vad_filter=True,
                         initial_prompt='Soy Miriam, instructora de Volanta. Curso, teórico, mecánica básica, Navidad, 28.900, 46.900, 64.200, 113.900.')
    oy = []
    for s in sg:
        for x_ in s.words:
            t = x_.word.strip()
            if oy and re.fullmatch(r'[.,]\d{3}[.,]?', t):   # "64" ".200" -> "64.200"
                oy[-1]['w'] += t; oy[-1]['e'] = x_.end; continue
            oy.append(dict(w=t, s=x_.start, e=x_.end))
    A = [norm(t) for t in ESPERADAS]; B = [norm(o['w']) for o in oy]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    tim = [None] * len(A)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): tim[i1 + k] = (oy[j1 + k]['s'], oy[j1 + k]['e'])
        elif tag == 'replace' and j2 > j1:
            s0, e0 = oy[j1]['s'], oy[j2 - 1]['e']; nn = i2 - i1
            for k in range(nn): tim[i1 + k] = (s0 + (e0 - s0) * k / nn, s0 + (e0 - s0) * (k + 1) / nn)
    for k in range(len(tim)):
        if tim[k] is None:
            p_ = next((tim[j][1] for j in range(k - 1, -1, -1) if tim[j]), 0.0)
            q_ = next((tim[j][0] for j in range(k + 1, len(tim)) if tim[j]), DUR)
            run = [j for j in range(k, len(tim)) if tim[j] is None]; run = run[:next((i for i, j in enumerate(run) if j != k + i), len(run))]
            for i, j in enumerate(run): tim[j] = (p_ + (q_ - p_) * i / len(run), p_ + (q_ - p_) * (i + 1) / len(run))
    ra = a16[: len(a16) // 160 * 160].reshape(-1, 160); EL = 20 * np.log10(np.sqrt((ra ** 2).mean(1)) + 1e-6)
    def voz_l(t): k = int(t * 100); return 0 <= k < len(EL) and EL[k] > THR
    tim2 = []
    for (s0, e0) in tim:   # el arranque de cada palabra se corre al primer cuadro con voz
        s1 = s0
        while s1 < e0 - 0.06 and not voz_l(s1): s1 += 0.01
        tim2.append((s1, e0))
    info['palabras'] = [dict(w=t, s=round(s, 3), e=round(e, 3)) for t, (s, e) in zip(ESPERADAS, tim2)]
    P_ = info['palabras']   # ninguna palabra más corta que 60 ms (se le presta tiempo a la siguiente)
    for k in range(len(P_) - 1):
        if P_[k]['e'] - P_[k]['s'] < 0.06:
            P_[k]['e'] = round(min(P_[k]['s'] + 0.06, P_[k + 1]['e'] - 0.04), 3); P_[k + 1]['s'] = max(P_[k + 1]['s'], P_[k]['e'])
    info['oido'] = ' '.join(o['w'] for o in oy)
    info['oido_palabras'] = [dict(w=o['w'], s=round(o['s'], 3), e=round(o['e'], 3)) for o in oy]
    eq = sum(i2 - i1 for tag, i1, i2, _, _ in sm.get_opcodes() if tag == 'equal')
    info['coincidencia'] = round(eq / max(1, len(A)), 3)
    info['diferencias'] = [[tag, ' '.join(ESPERADAS[i1:i2]), ' '.join(o['w'] for o in oy[j1:j2])] for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag != 'equal']
    json.dump(info, open(f'{D}/corte.json', 'w'), ensure_ascii=False, indent=1)
    print('retime coincidencia', info['coincidencia'])
    for d_ in info['diferencias']: print('  ', d_)

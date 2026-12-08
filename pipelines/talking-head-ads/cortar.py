# Corte limpio de un anuncio a cámara.
# Uso: python3 cortar.py ad1 [--render] [--retime]
# tomas.json: {pieces:[{i0,i1,(t0),(t1)}], word_fixes:[{i,correct}], (word_split:{i:[palabras]})}
# - Dentro de cada pieza se recortan TODOS los silencios por energía (no por los tiempos de Whisper, que a veces
#   estiran una palabra sobre un silencio). Ruidos cortos aislados se descartan.
# - El video sale del .MOV que cubre cada pieza (ad4 tiene dos), convertido HLG→SDR fiel (sin corrección de color).
# - --retime: transcribe limpio.mov y alinea contra las palabras esperadas para tener tiempos exactos de subtítulo.
import sys, os, json, subprocess, difflib, re, unicodedata
import numpy as np
D = '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/volanta_ads'
a = sys.argv[1]
W = json.load(open(f'{D}/dl/{a}/memo_words.json'))
T = json.load(open(f'{D}/dl/{a}/tomas.json'))
SY = json.load(open(f'{D}/dl/{a}/sync.json'))
FPS = 30000 / 1001
VF = "zscale=w=1080:h=1920:f=spline36,zscale=t=linear:npl=340,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
for v in SY:
    v['path'] = v['video'] if v['video'].startswith('/') else f"{D}/{v['video']}"
    v['dur'] = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v['path']], capture_output=True, text=True).stdout)

r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/dl/{a}/memo.mp4', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True)
x = np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768
HOP = 160; n = len(x) // HOP
E = 20 * np.log10(np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(1)) + 1e-6)
E = np.convolve(E, np.ones(3) / 3, 'same')
floor = np.percentile(E, 10); peak = np.percentile(E, 99)
THR = float(T.get('thr', max(floor + 10, peak - 42)))

VMED = float(np.median(E[E > THR])) if (E > THR).any() else THR + 25
HI = float(T.get('hi', VMED - 22))   # umbral estricto: separa voz de pausas y respiraciones
def regiones(t0, t1):
    k0, k1 = max(0, int(t0 * 100)), min(n, int(t1 * 100))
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
        if m and (s - m[-1][1]) / 100 < T.get('gap', 0.15): m[-1][1] = e
        else: m.append([s, e])
    # bordes: se extienden mientras haya voz suave (consonantes s/f, finales), hasta 0,18 s
    out = []
    for s, e in m:
        a_, b_ = s, e
        while a_ - 1 > max(k0, s - 18) and E[a_ - 1] > THR: a_ -= 1
        while b_ < min(k1, e + 18) and E[b_] > THR: b_ += 1
        out.append([a_ / 100, b_ / 100])
    m = []
    for s, e in out:
        if m and s - m[-1][1] < 0.08: m[-1][1] = max(m[-1][1], e)
        else: m.append([s, e])
    # ruidos cortos aislados afuera
    out = []
    for k, (s, e) in enumerate(m):
        pg = s - m[k - 1][1] if k else 9; ng = m[k + 1][0] - e if k + 1 < len(m) else 9
        if (e - s < 0.14 and pg > 0.35 and ng > 0.35) or (e - s < 0.45 and pg > 0.6 and ng > 0.6): continue
        out.append([s, e])
    return out

fixes = {f['i']: f['correct'] for f in T.get('word_fixes', [])}
split = {int(k): v for k, v in T.get('word_split', {}).items()}
segs = []; esperadas = []
for pz, p in enumerate(T['pieces']):
    ps = p.get('t0', W[p['i0']]['s']); pe = p.get('t1', W[p['i1']]['e'])
    lo = p.get('t0', ps - 0.25); hi = p.get('t1', pe + 0.45)
    if pz + 1 < len(T['pieces']):
        q = T['pieces'][pz + 1]
        if q['i0'] == p['i1'] + 1: hi = min(hi, (pe + q.get('t0', W[q['i0']]['s'])) / 2 + 0.02)
    if pz:
        q = T['pieces'][pz - 1]
        if p['i0'] == q['i1'] + 1: lo = max(lo, (ps + q.get('t1', W[q['i1']]['e'])) / 2 - 0.02)
    for s, e in regiones(lo, hi):
        segs.append([max(lo, s - 0.04), min(hi, e + 0.06), pz])
    for i in range(p['i0'], p['i1'] + 1):
        if i in split: esperadas += split[i]
        else: esperadas.append(fixes.get(i, W[i]['w']))
# ganancia por pieza: iguala el nivel de voz entre tomas
niv = {}
for s_, e_, pz in segs:
    k0, k1 = int(s_ * 100), int(e_ * 100); v = E[k0:k1]; v = v[v > THR]
    if len(v): niv.setdefault(pz, []).extend(v.tolist())
med = {pz: float(np.median(v)) for pz, v in niv.items()}
ref = float(np.median(list(med.values()))) if med else 0
GAIN = {pz: max(-9.0, min(9.0, ref - m)) for pz, m in med.items()}
for pz, p in enumerate(T['pieces']):
    if 'gain' in p: GAIN[pz] = p['gain']
# no pisarse
for k in range(1, len(segs)):
    if segs[k][0] >= segs[k - 1][0] and segs[k][0] < segs[k - 1][1]: m = (segs[k][0] + segs[k - 1][1]) / 2; segs[k - 1][1] = m; segs[k][0] = m

def video_de(ms, me):
    for k, v in enumerate(SY):
        if v['off'] + 0.05 <= ms and me <= v['off'] + v['dur'] - 0.05: return k
    return None
res = []; t_out = 0.0; sin_video = []
for ms, me, pz in segs:
    k = video_de(ms, me)
    if k is None: sin_video.append([round(ms, 2), round(me, 2), pz]); k = -1
    off = SY[k]['off'] if k >= 0 else 0
    vs = round((ms - off) * FPS) / FPS; ve = round((me - off) * FPS) / FPS
    if ve - vs < 2 / FPS: continue
    res.append(dict(memo_s=round(vs + off, 4), memo_e=round(ve + off, 4), vid=k, vid_s=round(vs, 4), vid_e=round(ve, 4), out_s=round(t_out, 4), pz=pz, gain=round(GAIN.get(pz, 0), 2)))
    t_out += ve - vs
# cola: el último segmento sigue 1 s más en imagen (audio con fundido), para que el CTA se lea
if res and res[-1]['vid'] >= 0:
    L_ = res[-1]; extra = min(float(T.get('cola', 1.0)), SY[L_['vid']]['dur'] - L_['vid_e'] - 0.05)
    extra = round(extra * FPS) / FPS
    if extra > 0:
        L_['voz_fin'] = round(L_['vid_e'] - L_['vid_s'], 4); L_['vid_e'] = round(L_['vid_e'] + extra, 4); L_['memo_e'] = round(L_['memo_e'] + extra, 4); t_out += extra
info = dict(dur=round(t_out, 4), thr=THR, hi=HI, segs=res, esperadas=esperadas, sin_video=sin_video)
try:
    _old = json.load(open(f'{D}/dl/{a}/corte.json'))
    if 'palabras' in _old and _old.get('esperadas') == esperadas and abs(_old['dur'] - info['dur']) < 1e-3 and '--retime' not in sys.argv:
        info['palabras'] = _old['palabras']; info['oido'] = _old.get('oido'); info['coincidencia'] = _old.get('coincidencia')
except Exception: pass
json.dump(info, open(f'{D}/dl/{a}/corte.json', 'w'), ensure_ascii=False, indent=1)
print(a, 'segmentos', len(res), 'duración', round(t_out, 2), 's', 'umbral', round(THR, 1), 'sin video:', sin_video)

if '--render' in sys.argv:
    from concurrent.futures import ThreadPoolExecutor
    os.makedirs(f'{D}/pz/{a}', exist_ok=True)
    spans = {}
    for s_ in res:
        if s_['vid'] < 0: continue
        key = (s_['pz'], s_['vid']); b = spans.setdefault(key, [1e9, -1e9]); b[0] = min(b[0], s_['vid_s']); b[1] = max(b[1], s_['vid_e'])
    def conv(item):
        (pz, k), (v0, v1) = item
        v0 = max(0, v0 - 0.4); v1 = v1 + 0.4
        import glob as _g
        for g_ in _g.glob(f'{D}/pz/{a}/p*_v{k}_*.mp4'):   # reusar un clip ya convertido que cubra el tramo
            try: _, _, c0, c1 = g_[:-4].rsplit('/', 1)[1].split('_'); c0, c1 = float(c0), float(c1)
            except ValueError: continue
            if c0 <= v0 + 0.05 and c1 >= v1 - 0.05: return (pz, k), (c0, g_)
        f = f'{D}/pz/{a}/p{pz:02d}_v{k}_{v0:.3f}_{v1:.3f}.mp4'
        if not os.path.exists(f):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{v0:.3f}', '-i', SY[k]['path'], '-t', f'{v1 - v0:.3f}', '-vf', VF, '-an',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-r', '30000/1001', f + '.tmp.mp4'], check=True)
            os.rename(f + '.tmp.mp4', f)
        return (pz, k), (v0, f)
    with ThreadPoolExecutor(int(os.environ.get('JOBS', '2'))) as ex: clips = dict(ex.map(conv, spans.items()))
    keys = sorted(clips); inp = []
    for kk in keys: inp += ['-i', clips[kk][1]]
    NA = len(keys); inp += ['-i', f'{D}/dl/{a}/memo.mp4']
    fc = []; L = []
    for j, s_ in enumerate(res):
        d = s_['vid_e'] - s_['vid_s']
        if s_['vid'] < 0:   # sin imagen: cuadro negro (se tapa con stock en la edición)
            fc.append(f"color=c=black:s=1080x1920:r=30000/1001:d={d:.4f},format=yuv420p[v{j}]")
        else:
            i = keys.index((s_['pz'], s_['vid'])); v0 = clips[(s_['pz'], s_['vid'])][0]
            fc.append(f"[{i}:v]trim=start={s_['vid_s'] - v0:.4f}:end={s_['vid_e'] - v0:.4f},setpts=PTS-STARTPTS,format=yuv420p[v{j}]")
        fc.append(f"[{NA}:a]atrim=start={s_['memo_s']:.4f}:end={s_['memo_e']:.4f},asetpts=PTS-STARTPTS,volume={s_.get('gain', 0)}dB,afade=t=in:d=0.012,afade=t=out:st={(s_['voz_fin'] - 0.01) if 'voz_fin' in s_ else max(0, d - 0.018):.4f}:d={0.06 if 'voz_fin' in s_ else 0.018}[a{j}]")
        L.append(f'[v{j}][a{j}]')
    fc.append(''.join(L) + f'concat=n={len(res)}:v=1:a=1[v][a]')
    open(f'{D}/dl/{a}/corte_fc.txt', 'w').write(';\n'.join(fc))
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inp + ['-filter_complex_script', f'{D}/dl/{a}/corte_fc.txt',
                    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-r', '30000/1001',
                    '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '1', f'{D}/dl/{a}/limpio.mov'], check=True)
    print('limpio', f'{D}/dl/{a}/limpio.mov')

def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = re.sub(r'[^a-z0-9 ]', '', s)
    return {'30': 'treinta', '40': 'cuarenta', '10': 'diez', '20': 'veinte'}.get(s, s)

if '--retime' in sys.argv:
    from faster_whisper import WhisperModel
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/dl/{a}/limpio.mov', '-ac', '1', '-ar', '16000', f'{D}/dl/{a}/limpio16.wav'], check=True)
    import wave
    w = wave.open(f'{D}/dl/{a}/limpio16.wav'); au = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    m = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=4)
    sg, _ = m.transcribe(au, language='es', word_timestamps=True, condition_on_previous_text=False, vad_filter=True)
    oy = [dict(w=x_.word.strip(), s=x_.start, e=x_.end) for s in sg for x_ in s.words]
    A = [norm(t) for t in esperadas]; B = [norm(o['w']) for o in oy]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    tim = [None] * len(A)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): tim[i1 + k] = (oy[j1 + k]['s'], oy[j1 + k]['e'])
        elif tag == 'replace' and j2 > j1:   # repartir el tramo oído entre las palabras esperadas
            s0, e0 = oy[j1]['s'], oy[j2 - 1]['e']; nn = i2 - i1
            for k in range(nn): tim[i1 + k] = (s0 + (e0 - s0) * k / nn, s0 + (e0 - s0) * (k + 1) / nn)
    # huecos: interpolar
    for k in range(len(tim)):
        if tim[k] is None:
            p_ = next((tim[j][1] for j in range(k - 1, -1, -1) if tim[j]), 0.0)
            q_ = next((tim[j][0] for j in range(k + 1, len(tim)) if tim[j]), info['dur'])
            run = [j for j in range(k, len(tim)) if tim[j] is None]; run = run[:next((i for i, j in enumerate(run) if j != k + i), len(run))]
            for i, j in enumerate(run): tim[j] = (p_ + (q_ - p_) * i / len(run), p_ + (q_ - p_) * (i + 1) / len(run))
    ra = au[: len(au) // 160 * 160].reshape(-1, 160); EL = 20 * np.log10(np.sqrt((ra ** 2).mean(1)) + 1e-6)
    thr_l = max(np.percentile(EL, 10) + 10, np.percentile(EL, 99) - 40)
    def voz_l(t): k = int(t * 100); return 0 <= k < len(EL) and EL[k] > thr_l
    tim2 = []
    for (s0, e0) in tim:
        s1 = s0
        while s1 < e0 - 0.06 and not voz_l(s1): s1 += 0.01
        tim2.append((s1, e0))
    tim = tim2
    pal = [dict(w=t, s=round(s, 3), e=round(e, 3)) for t, (s, e) in zip(esperadas, tim)]
    eq = sum(i2 - i1 for tag, i1, i2, _, _ in sm.get_opcodes() if tag == 'equal')
    info['palabras'] = pal; info['oido'] = ' '.join(o['w'] for o in oy); info['coincidencia'] = round(eq / max(1, len(A)), 3)
    json.dump(info, open(f'{D}/dl/{a}/corte.json', 'w'), ensure_ascii=False, indent=1)
    print('retime', a, 'coincidencia', info['coincidencia'])

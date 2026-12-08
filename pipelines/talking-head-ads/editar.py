# Edición de los anuncios a cámara de Volanta: stock intercalado, subtítulos palabra por palabra y motion graphics.
# Uso: python3 editar.py ad1 [--prueba t1 t2 ...] [--draft]
# Entradas: dl/<ad>/limpio.mov, dl/<ad>/corte.json (palabras en tiempo de salida), dl/<ad>/plan.json
# plan.json: {"broll":[{"src":"IMG_4373","src_in":12.0,"at":"palabra o frase"|seg,"until":...}],
#             "graficos":[{"tipo":..., "at":..., "until":..., ...}], "subs_fix":{"idx":"texto"}}
import sys, os, json, math, re, subprocess, unicodedata
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

D = '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/volanta_ads'
REPO = '/home/user/volanta/anuncios/maria'
FONTS = REPO + '/frames/fonts/'
SFX = '/home/user/editwithclaude/assets/sfx/'
W, H = 1080, 1920
FPS = 30000 / 1001
VIOLETA, VIOLETA_P, ROSA, TINTA, CREMA, LAVANDA = (0x62, 0x29, 0xB3), (0x4A, 0x1F, 0x88), (0xD1, 0x3A, 0x6C), (0x24, 0x18, 0x33), (255, 253, 247), (0xE2, 0xD5, 0xF6)
VF_HLG = "zscale=w=1080:h=1920:f=spline36,zscale=t=linear:npl=340,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"

a = sys.argv[1]
C = json.load(open(f'{D}/dl/{a}/corte.json'))
P = json.load(open(f'{D}/dl/{a}/plan.json'))
PAL = C['palabras']; DUR = C['dur']
for k, v in P.get('subs_fix', {}).items(): PAL[int(k)]['w'] = v
for i in range(len(PAL)):   # mayúscula después de punto, signo o al principio
    w = PAL[i]['w']
    if w and w[0].islower() and (i == 0 or PAL[i - 1]['w'][-1:] in '.?!'): PAL[i]['w'] = w[0].upper() + w[1:]

# ---------- tiempos por palabra ----------
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]', '', s)
TOK = [norm(p['w']) for p in PAL]
def norm_t(s): return re.sub(r'[^a-z0-9áéíóúüñ ]', '', s.lower())
TOKT = [norm_t(p['w']) for p in PAL]
def buscar(frase, occ=1, edge='s'):
    # primero con tildes (Tocá ≠ toca); si no aparece, sin tildes
    for toks, f in ((TOKT, norm_t), (TOK, norm)):
        q = f(frase).split(); n = 0
        for i in range(len(toks) - len(q) + 1):
            if toks[i:i + len(q)] == q:
                n += 1
                if n == occ: return PAL[i]['s'] if edge == 's' else PAL[i + len(q) - 1]['e']
    raise SystemExit(f'{a}: no encuentro "{frase}" (ocurrencia {occ})')
def tiempo(v, occ=1, edge='s', off=0.0):
    if v is None: return None
    if isinstance(v, (int, float)): return float(v)
    if v == 'fin': return DUR
    return buscar(v, occ, edge) + off

def ease(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
def back(x):
    x = max(0., min(1., x)); c = 1.7
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

# ---------- tipografías ----------
@lru_cache(maxsize=None)
def font(name, size, w=900):
    f = ImageFont.truetype(FONTS + name + '.ttf', size)
    if name == 'Nunito': f.set_variation_by_axes([w])
    if name == 'Fraunces': f.set_variation_by_axes([min(144, size), w, 100, 0])
    return f
MED = ImageDraw.Draw(Image.new('L', (1, 1)))
def ancho(t, f): return MED.textlength(t, font=f)

# ---------- piezas gráficas ----------
def redondeado(size, r, fill, borde=None, bw=0):
    im = Image.new('RGBA', (int(size[0]), int(size[1])), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=fill, outline=borde, width=bw)
    return im
def sombra(im, r=16, op=70, off=(0, 8)):
    al = im.split()[-1].point(lambda v: v * op // 255)
    sh = Image.new('RGBA', (im.width + 4 * r, im.height + 4 * r), (0, 0, 0, 0))
    sh.paste((36, 24, 51, 255), (2 * r + off[0], 2 * r + off[1]), al)
    sh = sh.filter(ImageFilter.GaussianBlur(r)); sh.alpha_composite(im, (2 * r, 2 * r)); return sh
def corazon(d, x, y, r, col):
    d.ellipse([x - r, y - r, x, y], fill=col); d.ellipse([x, y - r, x + r, y], fill=col)
    d.polygon([(x - r, y - r / 2 + 2), (x + r, y - r / 2 + 2), (x, y + r)], fill=col)
def tilde(d, x, y, s, col, wd=8):
    d.line([(x - s * .45, y), (x - s * .1, y + s * .35), (x + s * .5, y - s * .35)], fill=col, width=wd, joint='curve')
def cruz(d, x, y, s, col, wd=8):
    d.line([(x - s * .35, y - s * .35), (x + s * .35, y + s * .35)], fill=col, width=wd); d.line([(x - s * .35, y + s * .35), (x + s * .35, y - s * .35)], fill=col, width=wd)

LOGO = Image.open(REPO + '/logo-volanta.png').convert('RGBA')
@lru_cache(maxsize=None)
def logo_cuadrado(L, r):
    lg = LOGO.resize((L, L), Image.LANCZOS); m = Image.new('L', (L, L), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, L - 1, L - 1], r, fill=255)
    out = Image.new('RGBA', (L, L), (0, 0, 0, 0)); out.paste(lg, (0, 0), m); return out

@lru_cache(maxsize=None)
def g_chip(texto, icono=None, color='crema', size=50, sub=None):
    f = font('Nunito', size, 900); f2 = font('Nunito', int(size * .62), 700)
    tw = max(ancho(texto, f), ancho(sub, f2) if sub else 0)
    ic = int(size * 1.5) if icono else 0
    h = int(size * (2.3 if sub else 1.85)); w = int(tw + size * 1.2 + ic)
    bg, fg = (CREMA + (250,), TINTA) if color == 'crema' else ((VIOLETA + (255,)), (255, 255, 255)) if color == 'violeta' else ((ROSA + (255,)), (255, 255, 255))
    c = redondeado((w, h), h // 2, bg); d = ImageDraw.Draw(c); x = size * .6
    if icono:
        cx, cy, r = x + ic * .38, h / 2, ic * .38
        col = VIOLETA if color == 'crema' else (255, 255, 255)
        if icono == 'check': d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col); tilde(d, cx, cy, r * 1.1, (255, 255, 255) if color == 'crema' else VIOLETA, max(5, int(size / 8)))
        elif icono == 'cruz': d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=ROSA); cruz(d, cx, cy, r * 1.1, (255, 255, 255), max(5, int(size / 8)))
        elif icono == 'reloj':
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=col, width=max(5, int(size / 9))); d.line([(cx, cy), (cx, cy - r * .6)], fill=col, width=max(5, int(size / 9))); d.line([(cx, cy), (cx + r * .45, cy + r * .2)], fill=col, width=max(5, int(size / 9)))
        elif icono == 'corazon': corazon(d, cx, cy + r * .1, r * .62, ROSA if color == 'crema' else (255, 255, 255))
        elif icono == 'regalo':
            d.rounded_rectangle([cx - r, cy - r * .4, cx + r, cy + r], 6, fill=ROSA); d.rectangle([cx - r * 1.1, cy - r * .75, cx + r * 1.1, cy - r * .3], fill=ROSA)
            d.rectangle([cx - r * .14, cy - r * .75, cx + r * .14, cy + r], fill=(255, 255, 255)); d.ellipse([cx - r * .7, cy - r * 1.15, cx - r * .05, cy - r * .7], outline=ROSA, width=6); d.ellipse([cx + r * .05, cy - r * 1.15, cx + r * .7, cy - r * .7], outline=ROSA, width=6)
        elif icono == 'mail':
            d.rounded_rectangle([cx - r, cy - r * .65, cx + r, cy + r * .65], 6, outline=col, width=6); d.line([(cx - r, cy - r * .6), (cx, cy + r * .1), (cx + r, cy - r * .6)], fill=col, width=6)
        x += ic
    if sub:
        d.text((x, h * .38), texto, font=f, fill=fg, anchor='lm'); d.text((x, h * .74), sub, font=f2, fill=fg if color != 'crema' else (110, 100, 120), anchor='lm')
    else: d.text((x, h / 2 + 2), texto, font=f, fill=fg, anchor='lm')
    return sombra(c)

@lru_cache(maxsize=None)
def g_nombre(nombre, sub):
    L = 120; f = font('Fraunces', 64, 700); f2 = font('Nunito', 34, 800)
    w = int(L + 70 + max(ancho(nombre, f), ancho(sub, f2)) + 50); h = L + 40
    c = redondeado((w, h), 36, CREMA + (250,)); d = ImageDraw.Draw(c)
    c.alpha_composite(redondeado((L + 10, L + 10), 30, VIOLETA + (255,)), (15, 15)); c.alpha_composite(logo_cuadrado(L, 26), (20, 20))
    d.text((L + 55, h * .40), nombre, font=f, fill=VIOLETA, anchor='lm'); d.text((L + 57, h * .74), sub, font=f2, fill=TINTA, anchor='lm')
    return sombra(c)

@lru_cache(maxsize=None)
def g_titulo(texto, size=64):
    # titular del hook: caja crema con texto tinta, líneas balanceadas
    f = font('Nunito', size, 900); lineas = texto.split('\n')
    w = int(max(ancho(l, f) for l in lineas) + size * 1.1); lh = size * 1.22; h = int(lh * len(lineas) + size * .7)
    c = redondeado((w, h), 26, CREMA + (250,)); d = ImageDraw.Draw(c)
    for k, l in enumerate(lineas): d.text((w / 2, size * .35 + lh * (k + .5)), l, font=f, fill=TINTA, anchor='mm')
    return sombra(c)

@lru_cache(maxsize=None)
def g_numero(texto, sub=None, color='violeta'):
    f = font('Fraunces', 130, 800); f2 = font('Nunito', 44, 800)
    w = int(max(ancho(texto, f), ancho(sub, f2) if sub else 0) + 90); h = 200 if not sub else 250
    c = redondeado((w, h), 40, (VIOLETA if color == 'violeta' else ROSA) + (255,)); d = ImageDraw.Draw(c)
    d.text((w / 2, 105), texto, font=f, fill=(255, 255, 255), anchor='mm')
    if sub: d.text((w / 2, 205), sub, font=f2, fill=(255, 255, 255), anchor='mm')
    return sombra(c)

@lru_cache(maxsize=None)
def g_globo(texto, color='rosa', size=56, cola='izq'):
    f = font('Nunito', size, 900); lineas = texto.split('\n')
    w = int(max(ancho(l, f) for l in lineas) + size * 1.2); lh = size * 1.2; h = int(lh * len(lineas) + size * .8)
    c = Image.new('RGBA', (w, h + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    bg = ROSA if color == 'rosa' else CREMA; fg = (255, 255, 255) if color == 'rosa' else TINTA
    d.rounded_rectangle([0, 0, w - 1, h - 1], 34, fill=bg)
    cx = w * .22 if cola == 'izq' else w * .78
    d.polygon([(cx - 26, h - 4), (cx + 26, h - 4), (cx - 40 if cola == 'izq' else cx + 40, h + 38)], fill=bg)
    for k, l in enumerate(lineas): d.text((w / 2, size * .4 + lh * (k + .5)), l, font=f, fill=fg, anchor='mm')
    return sombra(c)

@lru_cache(maxsize=None)
def g_cupon(texto1, texto2):
    w, h = 500, 200
    c = redondeado((w, h), 26, CREMA + (255,)); d = ImageDraw.Draw(c)
    d.rounded_rectangle([18, 18, w - 19, h - 19], 16, outline=VIOLETA, width=5)
    d.text((w / 2, 82), texto1, font=font('Nunito', 62), fill=VIOLETA_P, anchor='mm')
    d.text((w / 2, 140), texto2, font=font('Nunito', 46, 800), fill=VIOLETA_P, anchor='mm')
    for y in (h / 2,):
        d.ellipse([-22, y - 22, 22, y + 22], fill=(0, 0, 0, 0)); d.ellipse([w - 22, y - 22, w + 22, y + 22], fill=(0, 0, 0, 0))
    return sombra(c)

def g_reloj(q):
    s = 270; c = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.ellipse([8, 8, s - 8, s - 8], fill=CREMA + (255,))
    d.arc([40, 40, s - 40, s - 40], 0, 360, fill=LAVANDA, width=26)
    if q > 0.01: d.arc([40, 40, s - 40, s - 40], -90, -90 + 360 * q, fill=VIOLETA, width=26)
    d.text((s / 2, s / 2 - 12), '40', font=font('Nunito', 88), fill=TINTA, anchor='mm')
    d.text((s / 2, s / 2 + 44), 'min', font=font('Nunito', 34, 800), fill=TINTA, anchor='mm')
    return sombra(c)

@lru_cache(maxsize=None)
def g_toca():
    c = Image.new('RGBA', (600, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.text((40, 90), 'tocá abajo', font=font('Caveat', 104), fill=VIOLETA, anchor='lm', stroke_width=9, stroke_fill=CREMA)
    for col, wd in ((CREMA, 24), (VIOLETA, 11)):
        d.line([(440, 80), (510, 120), (522, 235)], fill=col, width=wd, joint='curve')
        d.line([(482, 195), (522, 245), (558, 192)], fill=col, width=wd, joint='curve')
    return c

def pegar(fr, im, cx, cy, sc=1.0, rot=0.0, alpha=1.0):
    if sc <= 0.02 or alpha <= 0.02: return
    if sc != 1: im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.BICUBIC)
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
    if alpha < 1: im = im.copy(); im.putalpha(im.split()[-1].point(lambda v: int(v * alpha)))
    fr.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

# ---------- resolver el plan ----------
def rt(g, key, edge):
    v = g.get(key)
    if v is None: return None
    return tiempo(v, g.get(key + '_occ', 1), g.get(key + '_edge', edge), g.get(key + '_off', 0.0))
import grafica as GF
ANT = 0.06   # el gráfico entra apenas antes de la palabra
GR = []
for g in P.get('graficos', []):
    g = dict(g); g['t0'] = rt(g, 'at', 's') - ANT
    g['t1'] = rt(g, 'until', 'e') if g.get('until') is not None else g['t0'] + g.get('dur', 2.2)
    for it in g.get('items', []):
        it['_t'] = tiempo(it['at'], it.get('occ', 1), 's', it.get('off', 0.0)) - ANT
    if g['tipo'] == 'dato' and 'pasos' in g:
        g['_pasos'] = [(tiempo(f_, o_, 's') - ANT, tx) for f_, tx, *r_ in g['pasos'] for o_ in [r_[0] if r_ else 1]]
    if g['t1'] <= g['t0'] + 0.3: raise SystemExit(f"{a}: el gráfico {g['tipo']} '{g.get('texto', '')}' termina antes de empezar ({g['t0']:.2f} → {g['t1']:.2f}); revisá at/until y _occ")
    GR.append(g)
BR = []
for b in P.get('broll', []):
    BR.append(dict(b, t0=tiempo(b['at'], b.get('at_occ', 1), b.get('at_edge', 's'), b.get('at_off', 0.0)),
                   t1=tiempo(b['until'], b.get('until_occ', 1), b.get('until_edge', 'e'), b.get('until_off', 0.0))))
    if BR[-1]['t1'] <= BR[-1]['t0'] + 0.3: raise SystemExit(f"{a}: stock {b['src']} termina antes de empezar")

def dibujar_graficos(fr, t): GF.dibujar(fr, t, GR, W)

# ---------- subtítulos ----------
STOP = set('de del la el los las a al en que con y o un una se te su sus sin para por mis mi tu lo le les me es'.split())
def bloques():
    out, cur = [], []
    for k, w in enumerate(PAL):
        if not w['w'].strip(): continue
        if cur and (len(cur) >= 4 or len(' '.join(x['w'] for x in cur + [w])) > 22):
            # cerrar antes de pasarse; nunca dejar el bloque terminando en artículo o preposición
            if len(cur) > 1 and norm(cur[-1]['w']) in STOP: out.append(cur[:-1]); cur = [cur[-1]]
            else: out.append(cur); cur = []
        cur.append(w)
        nxt = PAL[k + 1] if k + 1 < len(PAL) else None
        if w['w'][-1] in '.,:?!…;' or (nxt and nxt['s'] - w['e'] > 0.35):
            out.append(cur); cur = []
    if cur: out.append(cur)
    res = []
    for i, b in enumerate(out):
        fin = out[i + 1][0]['s'] if i + 1 < len(out) else DUR
        if fin - b[-1]['e'] > 0.5: fin = b[-1]['e'] + 0.3
        res.append((b[0]['s'] - 0.04, fin - 0.04, b))
    return res
BLOQ = bloques()
FS = font('Nunito', 70)
SUB_Y = P.get('sub_y', 1240)   # borde inferior del bloque de subtítulos
def subtitulos(fr, t):
    for (a0, b0, ws) in BLOQ:
        if a0 <= t < b0: break
    else: return
    d = ImageDraw.Draw(fr); esp = d.textlength(' ', font=FS)
    act = [w for w in ws if w['s'] - 0.04 <= t]; act = act[-1] if act else ws[0]
    lineas, cur, an = [], [], 0
    for w in ws:
        lw = d.textlength(w['w'], font=FS)
        if cur and an + esp + lw > 920: lineas.append(cur); cur, an = [], 0
        an += (esp if cur else 0) + lw; cur.append((w, lw))
    lineas.append(cur)
    lh = 92; y = SUB_Y - lh * len(lineas)
    for ln in lineas:
        tot = sum(lw for _, lw in ln) + esp * (len(ln) - 1); x = (W - tot) / 2
        for (w, lw) in ln:
            if w is act:
                d.rounded_rectangle([x - 12, y + 4, x + lw + 12, y + lh - 6], 16, fill=VIOLETA)
                d.text((x, y + lh / 2), w['w'], font=FS, fill=(255, 255, 255), anchor='lm')
            else:
                d.text((x, y + lh / 2), w['w'], font=FS, fill=(255, 255, 255), anchor='lm', stroke_width=7, stroke_fill=TINTA)
            x += lw + esp
        y += lh

# ---------- base con stock intercalado ----------
def stock_clip(b):
    src = f"{D}/dl/stock/{b['src']}.MOV"; d = b['t1'] - b['t0'] + 0.1
    f = f"{D}/pz/stock_{b['src']}_{b['src_in']:.2f}_{d:.2f}.mp4"
    if not os.path.exists(f):
        os.makedirs(f'{D}/pz', exist_ok=True)
        vf = VF_HLG if 'zoom' not in b else VF_HLG + f",scale={int(W * b['zoom'])}:{int(H * b['zoom'])},crop={W}:{H}"
        tmp = f'{f}.{os.getpid()}.tmp.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{b['src_in']:.3f}", '-i', src, '-t', f'{d:.3f}', '-vf', vf, '-an', '-r', '30000/1001',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', tmp], check=True)
        os.replace(tmp, f)
    return f

def base():
    out = f'{D}/dl/{a}/base.mov'
    if not BR: return f'{D}/dl/{a}/limpio.mov'
    sig = json.dumps([[b['src'], b['src_in'], round(b['t0'], 3), round(b['t1'], 3)] for b in BR]) + str(os.path.getmtime(f'{D}/dl/{a}/limpio.mov'))
    if os.path.exists(out) and os.path.exists(out + '.sig') and open(out + '.sig').read() == sig: return out
    inp = ['-i', f'{D}/dl/{a}/limpio.mov']; fc = []; last = '0:v'
    for k, b in enumerate(BR):
        inp += ['-i', stock_clip(b)]
        fc.append(f"[{k + 1}:v]setpts=PTS-STARTPTS+{b['t0']:.4f}/TB[s{k}]")
        fc.append(f"[{last}][s{k}]overlay=eof_action=pass:enable='between(t,{b['t0']:.4f},{b['t1']:.4f})'[o{k}]"); last = f'o{k}'
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inp + ['-filter_complex', ';'.join(fc), '-map', f'[{last}]', '-an',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-r', '30000/1001', out + f'.{os.getpid()}.tmp.mov'], check=True)
    os.replace(out + f'.{os.getpid()}.tmp.mov', out); open(out + '.sig', 'w').write(sig)
    return out

def en_broll(t): return any(b['t0'] <= t < b['t1'] for b in BR)

# ---------- audio ----------
def audio(out):
    ev = []
    for g in GR:   # efectos de sonido muy suaves (al 20 % de antes)
        if g.get('sfx', 'pop') == 'none': continue
        if g.get('items'):
            for it in g['items']: ev.append((max(0, it['_t']), 'pop', 0.045))
        else: ev.append((max(0, g['t0']), g.get('sfx', 'pop'), g.get('vol', 0.045)))
    voz = f'{D}/dl/{a}/limpio.mov'
    if P.get('dereverb'):   # reducción suave de eco (sala con reverberación)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voz, '-vn', '-ac', '1', '-ar', '48000', f'{D}/dl/{a}/voz_in.wav'], check=True)
        subprocess.run(['python3', f'{D}/dereverb.py', f'{D}/dl/{a}/voz_in.wav', f'{D}/dl/{a}/voz_dr.wav', str(P['dereverb'].get('fuerza', 0.75)), str(P['dereverb'].get('t60', 0.5))], check=True)
        voz = f'{D}/dl/{a}/voz_dr.wav'
    eq = 'highpass=f=80,equalizer=f=320:t=q:w=1.2:g=-2.5,' if P.get('dereverb') else 'highpass=f=70,'
    inp = ['-i', voz]; fc = ['[0:a]' + eq + 'acompressor=threshold=0.1:ratio=2.5:attack=8:release=200,loudnorm=I=-15:TP=-1.2:LRA=9,aresample=48000,aformat=channel_layouts=stereo[v]']; L = ['[v]']
    for k, (t, s, vol) in enumerate(ev):
        inp += ['-i', SFX + s + '.wav']
        fc.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={int(t * 1000)}|{int(t * 1000)}[x{k}]'); L.append(f'[x{k}]')
    mus = P.get('musica', {'vol': 0.16})
    if mus:
        mf = f'{D}/dl/{a}/musica.wav'
        if not os.path.exists(mf) or os.path.getsize(mf) < (DUR + 1) * 48000 * 4:
            subprocess.run(['python3', f'{D}/musica.py', mf, f'{DUR + 1:.2f}', str(mus.get('semilla', 1))], check=True)
        k = len(L); inp += ['-i', mf]
        fc[0] = fc[0].replace('[v]', '[v0];[v0]asplit[v][vsc]')
        fc.append(f"[{k}:a]aformat=channel_layouts=stereo,volume={mus['vol']},afade=t=out:st={max(0, DUR - 1.6):.2f}:d=1.6[m0];[m0][vsc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350[mus]")
        L.append('[mus]')
    fc.append(''.join(L) + f'amix=inputs={len(L)}:duration=first:normalize=0,alimiter=limit=0.93[a]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-t', f'{DUR:.3f}', '-ar', '48000', out], check=True)

SEG_INI = [sg['out_s'] for sg in C['segs']]
ZOOM = P.get('zoom', 1.014); ZCY = P.get('zoom_cy', 0.34)
TOG = []; _u = 0.0
for x in SEG_INI[1:]:
    if x - _u >= 1.8: TOG.append(x); _u = x
def zoom_de(t):
    # punch-in alternado en los cortes (cada bloque dura al menos 1,8 s); nunca sobre stock
    if ZOOM <= 1 or en_broll(t): return 1.0
    k = sum(1 for x in TOG if x <= t + 1e-4)
    return ZOOM if k % 2 == 1 else 1.0
def cuadro(fr_rgb, t):
    z = zoom_de(t)
    if z > 1:
        bw, bh = W / z, H / z; x0 = (W - bw) / 2; y0 = min(max(ZCY * H - bh * ZCY, 0), H - bh)
        fr_rgb = fr_rgb.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh))
    fr = fr_rgb.convert('RGBA')
    dibujar_graficos(fr, t)
    subtitulos(fr, t)
    return fr.convert('RGB')

if __name__ == '__main__':
    if '--prueba' in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index('--prueba') + 1:]]
        src = base(); os.makedirs(f'{D}/qa/{a}', exist_ok=True)
        for t in ts:
            r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True)
            im = Image.frombytes('RGB', (W, H), r.stdout); cuadro(im, t).save(f'{D}/qa/{a}/p_{t:06.2f}.jpg', quality=88)
        print('ok'); sys.exit()
    draft = '--draft' in sys.argv
    src = base(); aud = f'{D}/dl/{a}/audio_final.wav'; audio(aud)
    out = f'{D}/out/{a}_{P.get("version", "v1")}.mp4'; os.makedirs(f'{D}/out', exist_ok=True)
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30000/1001', '-i', '-', '-i', aud,
                            '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast' if draft else 'medium', '-crf', '26' if draft else '18',
                            '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
                            '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    n = 0; FB = W * H * 3
    while True:
        buf = dec.stdout.read(FB)
        if len(buf) < FB: break
        t = n / FPS
        enc.stdin.write(cuadro(Image.frombytes('RGB', (W, H), buf), t).tobytes()); n += 1
    enc.stdin.close(); enc.wait(); dec.wait()
    print('listo', out, n, 'cuadros')

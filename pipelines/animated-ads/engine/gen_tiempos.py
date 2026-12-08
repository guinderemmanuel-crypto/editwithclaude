# Genera escenas.json y subtitulos.json del anuncio "Verano" desde la transcripción (words.json de la pista de solo voces).
import json, re, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__))
WORDS = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/verano/words.json'
COLA = 1.4
w = json.load(open(WORDS))
# correcciones de transcripción (no cambian lo dicho): "Si es que verano" -> "Si este verano"
out = []
k = 0
while k < len(w):
    x = dict(w[k])
    if x['w'].lower() == 'es' and k + 2 < len(w) and w[k + 1]['w'].lower() == 'que' and w[k + 2]['w'].lower().startswith('verano'):
        out.append(dict(w='este', s=x['s'], e=w[k + 1]['e'])); k += 2; continue
    out.append(x); k += 1
w = out
FIX = {'volanta,': 'Volanta,', 'arrancas': 'Arrancás', 'toca': 'tocá'}
norm = lambda s: re.sub(r'[^\wáéíóúñü]', '', s.lower())
SOFI = [(2.9, 12.3), (13.8, 19.9), (21.4, 26.5), (38.3, 40.3)]
pal = []
for i, x in enumerate(w):
    t = FIX.get(x['w'].lower(), x['w'])
    quien = 'sofi' if any(a <= x['s'] < b for a, b in SOFI) else 'vale'
    pal.append({'i': i, 'w': t, 's': round(x['s'], 3), 'e': round(x['e'], 3), 'quien': quien})
dur = round(w[-1]['e'] + COLA, 3)
def I(palabra, occ=1):
    n = 0
    for p in pal:
        if norm(p['w']) == norm(palabra):
            n += 1
            if n == occ: return p['i']
    raise SystemExit(f'no encuentro {palabra} ({occ})')
E = [
 ('gancho',   0,              dict(verano=I('verano')), 'A', None),
 ('planes',   I('uf'),        dict(mil=I('mil'), planes=I('planes')), 'A', dict(tipo='corte')),
 ('playa',    I('quiero'),    dict(semana=I('semana'), playa=I('playa')), 'A', dict(tipo='corte')),   # corte (no iris): el iris dibujaba planes + playa juntas (≈ 430 elementos)
 ('rio',      I('llevar'),    dict(chicos=I('chicos'), rio=I('río')), 'A', dict(tipo='corte')),
 ('campo',    I('ir', 1),     dict(abuela=I('abuela'), campo=I('campo'), dos=I('dos'), veo=I('veo')), 'A', dict(tipo='corte')),
 ('frena',    I('frena') - 3, dict(frena=I('frena')), 'A', dict(tipo='corte')),
 ('pinchan',  I('manejo') - 2, dict(no=I('manejo') - 1, manejo=I('manejo')), 'B', dict(tipo='corte')),
 ('depende',  I('todo'),      dict(depende=I('depende'), alguien=I('alguien'), lleve=I('lleve')), 'B', dict(tipo='pan', d=0.4)),
 ('casa',     I('cuando') - 1, dict(nadie=I('nadie'), quedo=I('quedo'), casa=I('casa')), 'B', dict(tipo='corte')),
 ('auto',     I('auto') - 2,  dict(auto=I('auto')), 'A', dict(tipo='corte')),
 ('ahiesta',  I('ahí'),       dict(esta=I('está')), 'A', dict(tipo='pan', d=0.4)),
 ('miedo',    I('muero') - 1, dict(ganas=I('ganas'), pero=I('pero'), miedo=I('miedo'), explicar=I('explicar')), 'B', dict(tipo='zoom', d=0.45)),
 ('igual',    I('yo'),        dict(igual=I('igual')), 'C', dict(tipo='corte')),
 ('volanta',  I('hice'),      dict(curso=I('curso'), volanta=I('Volanta,'), online=I('online')), 'C', dict(tipo='corte')),
 ('curso',    I('arrancás'),  dict(cero=I('cero'), ritmo=I('ritmo'), miriam=I('miriam'), acompana=I('acompaña'), audios=I('audios'), nervios=I('nervios')), 'C', dict(tipo='zoom', d=0.45)),
 ('costa',    I('en', 1) if False else I('marzo') - 1, dict(marzo=I('marzo'), sola=I('sola'), costa=I('costa')), 'D', dict(tipo='iris', d=0.6)),
 ('vos',      I('sola', 2),   dict(sola=I('sola', 2), vos=I('vos')), 'A', dict(tipo='corte')),
 ('ventanilla', I('sola', 3), dict(sola=I('sola', 3), musica=I('música'), fuerte=I('fuerte'), ventanilla=I('ventanilla'), baja=I('baja')), 'D', dict(tipo='corte')),
 ('cta',      I('si', 1),     dict(verano=I('verano', 2), ganas=I('ganas', 2), toca=I('tocá'), boton=I('botón'), abajo=I('abajo'), accede=I('accedé'), descuento=I('descuento'), navidad=I('navidad')), 'E', dict(tipo='iris', d=0.6)),
]
def t0_de(j, w0):
    if j == 0: return 0.0
    prev_e = w[w0 - 1]['e']; s = w[w0]['s']
    return round(max(prev_e, s - min(0.2, (s - prev_e) / 2 + 0.05)), 3)
esc = [dict(n=j + 1, id=i_, w0=w0, t0=t0_de(j, w0), k=k, luz=l, rotulo=None, trans=tr or dict(tipo='corte')) for j, (i_, w0, k, l, tr) in enumerate(E)]
for j, e in enumerate(esc):
    e['t1'] = esc[j + 1]['t0'] if j + 1 < len(esc) else dur
    e['dur'] = round(e['t1'] - e['t0'], 3)
    e['k_local'] = {n: round(pal[i]['s'] - e['t0'], 3) for n, i in e['k'].items()}
    hasta = esc[j + 1]['w0'] if j + 1 < len(esc) else len(pal)
    e['frase'] = ' '.join(p['w'] for p in pal[e['w0']:hasta]); e['quien'] = sorted(set(p['quien'] for p in pal[e['w0']:hasta]))
json.dump(dict(dur=dur, fps=30, violeta_desde=pal[I('Volanta,')]['s'], escenas=esc), open(os.path.join(AQUI, 'escenas.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(dict(dur=dur, fuente='words.json (whisper medium, pista de solo voces) con correcciones', palabras=pal), open(os.path.join(AQUI, 'subtitulos.json'), 'w'), ensure_ascii=False, indent=1)
for e in esc: print(e['n'], e['id'], e['t0'], e['t1'], e['quien'], e['frase'])

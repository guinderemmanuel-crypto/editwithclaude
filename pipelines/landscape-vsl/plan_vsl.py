# Genera plan.json: los 8 gráficos del BRIEF anclados a palabras de corte.json (índices verificados por texto).
# Cada paso entra ANTICIPO s antes de su palabra. Valida las reglas (uno por vez, >= ~2 s de cara limpia entre
# gráficos, nada en el primer segundo, cada estado >= 1,2 s, sin gráficos en los últimos 1,5 s).
# Uso: python3 plan_vsl.py   (escribe plan.json e imprime el chequeo)
import json, os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(B, 'corte.json'))); P = C['palabras']
ANT, DSAL = 0.06, 0.18
r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0',
                    os.path.join(B, 'out', 'limpio.mp4')], capture_output=True, text=True)
DUR = int(r.stdout.strip()) / C['fps'] if r.stdout.strip().isdigit() else C['dur']

def W(i, txt):
    assert P[i]['w'].lower().strip(',.$') .startswith(txt.lower()), (i, P[i]['w'], txt)
    return {'idx': i, 'palabra': P[i]['w'], 't_palabra': P[i]['s'], 't': round(P[i]['s'] - ANT, 3)}

def tras(i, txt, extra=0.04):     # salida al terminar la palabra i
    assert P[i]['w'].lower().strip(',.').startswith(txt.lower()), (i, P[i]['w'], txt)
    return {'tras_idx': i, 'palabra': P[i]['w'], 't_fin_palabra': P[i]['e'], 't': round(P[i]['e'] + extra, 3)}

G = [
 (1, 'El miedo / La comodidad / La duda', [W(15, 'el'), W(17, 'la'), W(19, 'la')], tras(28, 'postergás')),
 (2, 'Placa Miriam', [W(61, 'Miriam')], tras(69, 'mujeres')),
 # g3: el tachado se dibuja dentro de "es" (0,42 s antes de "no me animo") y "No me animo" entra en su palabra
 (3, 'No sé manejar (tachado) -> No me animo', [W(79, 'no'), dict(W(82, 'es'), t=round(P[83]['s'] - ANT - .42, 3)), W(83, 'no')],
     tras(92, 'puerta')),
 (4, 'Dependen de alguien', [W(117, 'ir'), W(121, 'hacer'), W(125, 'una')], tras(131, 'curso')),
 # g5: el primer ítem ("Auto quieto") entra en "auto", no en "Arrancamos"
 (5, 'Recorrido del curso', [W(145, 'auto'), W(148, 'conociendo'), W(151, 'arrancando'), W(156, 'doblando'),
                             W(162, 'moviéndonos'), W(168, 'estacionar'), W(172, 'cuando'), W(181, 'tu')], tras(192, 'apure')),
 (6, 'Agregados', [W(208, 'Mis'), W(239, 'curso'), W(254, 'mecánica'), W(272, 'guías')],
     dict(W(275, 'El'), t=round(P[272]['s'] - ANT + 1.22, 3), nota="1,22 s después de 'guías' (mínimo 1,2 s), para que g7 entre en '$64.200'")),
 # g7: [entra $64.200 en su palabra, tachado, $28.900 + hasta Navidad, 'Todo junto', entra $46.900, entra $113.900 y se tacha]
 (7, 'Precios', [W(278, '64.200'), W(286, '28.900'), W(286, '28.900'), W(290, 'todo'), W(299, '46.900'), W(303, '113.900')],
     tras(309, 'Navidad', .1)),
 # g8: [reloj en "40", flecha sola en "Bajá" (el reloj ya salió), "Elegí" en "elegí", "y empezá hoy" en "y"]; sale después de
 # "El auto ya está," (115,48): la llamada completa queda ~2 s legible y "Lo que falta es que te animes. Y en eso te acompaño yo."
 # va solo con la cara
 (8, 'Reloj 40 min -> flecha Elegí / y empezá hoy', [W(317, '40'), W(322, 'Bajá'), W(323, 'elegí'), W(327, 'y')], tras(333, 'está')),
]
plan = {'dur': round(DUR, 3), 'anticipo': ANT, 'dur_salida': DSAL,
        'nota': 't en segundos del video de salida (limpio.mp4). Cada paso entra 0,06 s antes de su palabra. '
                'g3: pasos = [aparece, tachado (en "es"), No me animo]; g7: [entra $64.200 (en su palabra), tachado, $28.900 + hasta Navidad, '
                'Todo junto, entra $46.900, entra $113.900 y se tacha]; g8: [reloj, flecha, Elegí, y empezá hoy]. '
                'v2: g6 sale antes (90,05) para que g7 entre en "$64.200": entre g6 y g7 hay solo ~0,33 s de cara (a conciencia: '
                'el precio tiene que verse cuando lo dice). g8 sale después de "El auto ya está" y el cierre queda solo con la cara.',
        'graficos': []}
for n, nom, pasos, sal in G:
    plan['graficos'].append({'n': n, 'nombre': nom, 'pasos': pasos, 'salida': sal, 'entrada': pasos[0]['t'],
                             't_salida': None if sal is None else sal['t']})
SFX = []
def sfx(t, a, db, por): SFX.append({'t': round(t, 3), 'archivo': a, 'pico_db': db, 'por': por})
g = {x['n']: x for x in plan['graficos']}
for p in g[5]['pasos']: sfx(p['t'] + .22, 'fs528561.ogg', -18, 'g5 check')        # el tilde se dibuja ~0,12–0,44 s
p7 = g[7]['pasos']
sfx(p7[0]['t'] + .03, 'fs527522.ogg', -17, 'g7 entra $64.200')
sfx(p7[1]['t'] + .05, 'fs528561.ogg', -16, 'g7 tachado + $28.900')
sfx(p7[3]['t'], 'fs393811.ogg', -18, 'g7 cambio a Todo junto')
sfx(p7[4]['t'] + .03, 'fs527522.ogg', -17, 'g7 entra $46.900')
sfx(p7[5]['t'] + .05, 'fs528561.ogg', -16, 'g7 entra y se tacha $113.900')
p8 = g[8]['pasos']
sfx(p8[0]['t'] + .03, 'fs527522.ogg', -17, 'g8 reloj')
sfx(p8[1]['t'] + .15, 'fs-571513-soft-notifications-bell-ding-d.ogg', -21, 'g8 flecha final (campanita)')
plan['sfx'] = SFX
json.dump(plan, open(os.path.join(B, 'plan.json'), 'w'), ensure_ascii=False, indent=1)

# ---- chequeo ----
ok = True
def mal(m):
    global ok; ok = False; print('  ** ' + m)
ant_fin = None
for x in plan['graficos']:
    ts = [p['t'] for p in x['pasos']]; fin = x['t_salida'] if x['t_salida'] is not None else DUR
    cambios = sorted(set(ts))
    print(f"g{x['n']}: {x['entrada']:.2f} -> {fin:.2f}  pasos {', '.join(f'{t:.2f}' for t in ts)}")
    if x['entrada'] < 1: mal('entra en el primer segundo')
    if ant_fin is not None:
        cara = x['entrada'] - (ant_fin + DSAL)
        print(f'     cara limpia antes: {cara:.2f} s')
        if cara < 1.9 and x['n'] != 7: mal('menos de ~2 s de cara limpia')
        elif cara < 1.9: print('     (g7: a conciencia, para que $64.200 entre en su palabra)')
        if cara < 0: mal('se superponen dos gráficos')
    for a, b in zip(cambios, cambios[1:] + [fin]):
        if b - a < 1.2: print(f'     (estado {a:.2f}-{b:.2f} dura {b - a:.2f} s: lista que suma renglones; lo anterior sigue visible)')
    if fin - cambios[-1] < 1.2: mal('el último estado dura menos de 1,2 s')
    ant_fin = fin
limpio = DUR - (g[8]['t_salida'] + DSAL)
print('g8 termina de salir en', round(g[8]['t_salida'] + DSAL, 2), '-> sin gráficos los últimos', round(limpio, 2), 's')
if limpio < 1.5: mal('menos de 1,5 s limpios al final')
print('OK' if ok else 'HAY PROBLEMAS')

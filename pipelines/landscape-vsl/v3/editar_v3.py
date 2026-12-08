# VSL de Volanta v3: render final (encuadre variable desde el crudo + gráficos v3 + subtítulos nuevos) y mezcla.
#   python3 editar_v3.py cuadro T [T...]        # cuadros de prueba -> out/prueba_v3/c_T.png
#   python3 editar_v3.py tramo A B              # prueba en movimiento (crf 18) -> out/prueba_v3/tramo_A_B.mp4
#   python3 editar_v3.py audio_check            # rehace la mezcla v2 con la receta de editar_vsl y la compara con mezcla.wav
#   python3 editar_v3.py audio                  # mezcla v3 (misma voz y música que la v2, SFX del plan nuevo) -> out/mezcla_v3.wav
#   python3 editar_v3.py video [N]              # N partes (def. 8), máx. 2 procesos a la vez; retoma las hechas
#   python3 editar_v3.py mux                    # -> out/vsl_v3.mp4 (H.264 high crf 18, AAC 192k, faststart)
#   python3 editar_v3.py web                    # -> out/vsl_v3_web.mp4 (crf 23, tope 4 Mbps)
#   python3 editar_v3.py hoja                   # hojas de contacto cada 2 s -> out/hoja_v3_*.jpg
import os, sys, subprocess, json
import numpy as np
from PIL import Image, ImageDraw
AQUI = os.path.dirname(os.path.abspath(__file__))
VSL = '/tmp/claude-0/-home-user/d35067ab-c80e-576d-9000-2f73f84c7903/scratchpad/vsl'
sys.path.insert(0, AQUI); sys.path.insert(1, VSL)
import encuadre_v3 as E
import grafica_v3 as G
import editar_vsl as E2          # bloques de subtítulos y herramientas de audio de la v2 (misma receta)

OUT = f'{VSL}/out'; PRU = f'{OUT}/prueba_v3'; os.makedirs(PRU, exist_ok=True)
VER = os.environ.get('VER', 'v3')
FPS, NF, W, H, SR = E.FPS, E.NF, E.W, E.H, 48000

BLOQUES = E2.BLOQUES                 # mismos bloques de 4–6 palabras que la v2
for b in BLOQUES:
    for p in b['palabras']: p['_w'] = E2.G.limpiar(p['w'])

ENC = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', '18',
       '-vf', 'scale=in_range=full:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,setsar=1',
       '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']

def componer(base_rgb, t):
    im = Image.fromarray(base_rgb).convert('RGBA')
    G.dibujar(im, t)
    G.subtitulos(im, BLOQUES, t)
    return im.convert('RGB')

def render(a, b, destino, hilos=1):
    cam = E.Camara()
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-threads', str(hilos)] + ENC + [destino], stdin=subprocess.PIPE)
    for j in range(a, b):
        enc.stdin.write(componer(cam.cuadro(j), j / FPS).tobytes())
        if (j - a) % 150 == 0: print(f'  {os.path.basename(destino)}: cuadro {j}', flush=True)
    enc.stdin.close(); enc.wait(); cam.cerrar()
    if enc.returncode != 0: sys.exit('falló el codificador')

def video(partes=8, simult=2):
    """Render por tramos (máx. 'simult' a la vez). Cada tramo terminado queda en out/parte_v3_k.mp4 y no se rehace."""
    cortes = np.linspace(0, NF, partes + 1).astype(int)
    lista = f'{OUT}/partes_{VER}.txt'; pend = []
    with open(lista, 'w') as fl:
        for k in range(partes):
            dst = f'{OUT}/parte_{VER}_{k}.mp4'; fl.write(f"file '{dst}'\n")
            if not os.path.exists(dst): pend.append((k, dst))
    corriendo = []
    while pend or corriendo:
        while pend and len(corriendo) < simult:
            k, dst = pend.pop(0)
            corriendo.append(subprocess.Popen([sys.executable, __file__, 'parte', str(cortes[k]), str(cortes[k + 1]), dst]))
        p = corriendo.pop(0)
        if p.wait() != 0: sys.exit('falló una parte')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy',
                    f'{OUT}/vsl_{VER}_video.mp4'], check=True)
    n = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames',
                        '-of', 'csv=p=0', f'{OUT}/vsl_{VER}_video.mp4'], capture_output=True, text=True).stdout.strip()
    print('video', f'{OUT}/vsl_{VER}_video.mp4', 'cuadros', n, '(esperados', NF, ')')

# ---------------- audio ----------------
# SFX de la v3 (PLAN-FINAL §5 y §7): solo de gráficos, sutiles, en el cuadro del evento visual (fin de trazo o punch-in).
TICK, POP, WHOOSH, DING = 'fs528561.ogg', 'fs527522.ogg', 'fs393811.ogg', 'fs-571513-soft-notifications-bell-ding-d.ogg'
def sfx_v3():
    P = G.PASOS; L = []
    L.append((P[3][1] + 0.38, TICK, -22, 'g3 fin del tachado'))
    for k, p in enumerate(P[5]):
        L.append((p + (0.08 if k else 0) + 0.10 + 0.32, TICK, -18, f'g5 segmento {k + 1} lleno'))
    for k, p in enumerate(P[6]):
        L.append((p + 0.06, POP, -20, f'g6 agregado {k + 1}'))
    p64, ptach, p28, ptodo, p46, p113 = P[7]
    L.append((ptach + 0.38, TICK, -22, 'g7 fin del tachado $64.200'))
    L.append((round(E.PUNCH[1][0] * FPS) / FPS, POP, -16, 'g7 $28.900 + punch-in'))
    L.append((round(E.PUNCH[2][0] * FPS) / FPS, POP, -16, 'g7 $46.900 + punch-in'))
    L.append((p113 + 0.25 + 0.38, TICK, -22, 'g7 fin del tachado $113.900'))
    p40, pbaja, pelegi, py = P[8]
    L.append((p40 + 0.80, TICK, -20, 'g8 anillo dibujado'))
    L.append((pbaja, WHOOSH, -24, 'g8 flecha'))
    L.append((111.55, DING, -18, 'g8 campanita de cierre (mismo momento que la v2)'))
    return [dict(t=round(t, 3), archivo=a, pico_db=d, por=por) for t, a, d, por in L]

def mezclar(sfx, destino):
    """Misma receta que editar_vsl.audio() (voz procesada, música generada con semilla fija, ducking -6 dB,
    normalización a -16 LUFS y limitador a -2,4 dBTP); solo cambia la lista de SFX."""
    n = int(round(E2.DUR * SR)); db = E2.db
    vp = f'{OUT}/voz_proc.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/limpio.wav', '-af',
                    'highpass=f=75,equalizer=f=260:t=q:w=1.0:g=-1.5,equalizer=f=3600:t=q:w=0.9:g=1.5,'
                    'acompressor=threshold=-24dB:ratio=2.5:attack=8:release=160:knee=4,'
                    'alimiter=limit=0.5:attack=3:release=60:level=0', '-ar', str(SR), '-ac', '1', vp], check=True)
    Iv, _, _ = E2.medir(vp)
    voz = E2.leer_wav(vp)[:, 0]; voz = np.pad(voz, (0, max(0, n - len(voz))))[:n] * db(-17 - Iv)
    mp = os.environ.get('MUSICA', f'{OUT}/musica.wav')
    if not os.path.exists(mp):
        subprocess.run([sys.executable, f'{VSL}/musica_vsl.py', mp, f'{E2.DUR:.3f}'], check=True)
    Im, _, _ = E2.medir(mp)
    mus = E2.leer_wav(mp); mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n] * db(-17 - float(os.environ.get('MUS_LU', '9')) - Im)
    env = E2.suavizar(np.abs(voz), 0.005, 0.12)
    act = E2.suavizar((env > db(-38)).astype(float), 0.08, 0.55)
    mus *= db(-float(os.environ.get('MUS_DUCK', '6')) * act)[:, None]
    mezcla = np.stack([voz, voz], 1) + mus
    for s in sfx:
        x = E2.decodificar(f'{VSL}/sfx/{s["archivo"]}')
        x = x / (np.abs(x).max() + 1e-9) * db(s['pico_db'])
        i = int(s['t'] * SR); j = min(n, i + len(x))
        mezcla[i:j] += x[:j - i, None]
    crudo = destino.replace('.wav', '_cruda.wav'); E2.escribir_wav(crudo, mezcla * .5)
    I, TP, _ = E2.medir(crudo); I += 20 * np.log10(2)
    g = -16 - I
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', crudo, '-af',
                    f'volume={g + 20 * np.log10(2):.3f}dB,alimiter=limit={db(-2.4):.4f}:attack=2:release=50:level=0',
                    '-ar', str(SR), '-c:a', 'pcm_s16le', destino], check=True)
    print(destino, 'I/TP/LRA', E2.medir(destino))

def audio_check():
    dst = f'{PRU}/mezcla_v2_rehecha.wav'; mezclar(E2.PLAN['sfx'], dst)
    a = E2.leer_wav(dst); b = E2.leer_wav(f'{OUT}/mezcla.wav'); m = min(len(a), len(b))
    d = a[:m] - b[:m]
    print('diferencia con mezcla.wav aprobada: pico', 20 * np.log10(np.abs(d).max() + 1e-12), 'dBFS, rms',
          20 * np.log10(np.sqrt((d ** 2).mean()) + 1e-12), 'dBFS')

def audio():
    s = sfx_v3(); json.dump(s, open(f'{AQUI}/sfx_v3.json', 'w'), ensure_ascii=False, indent=1)
    for x in s: print(f"  {x['t']:8.3f}  {x['pico_db']:4d} dB  {x['archivo']:12.12s}  {x['por']}")
    mezclar(s, f'{OUT}/mezcla_v3.wav')

def mux():
    dst = f'{OUT}/vsl_{VER}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/vsl_{VER}_video.mp4', '-i', f'{OUT}/mezcla_v3.wav',
                    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR),
                    '-shortest', '-movflags', '+faststart', dst], check=True)
    print('listo', dst, E2.medir(dst))

def web():
    src, dst = f'{OUT}/vsl_{VER}.mp4', f'{OUT}/vsl_{VER}_web.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:v', '-map', '0:a', '-c:v', 'libx264', '-profile:v', 'high',
                    '-preset', 'slow', '-crf', '23', '-maxrate', '4M', '-bufsize', '8M', '-threads', '2',
                    '-vf', 'setsar=1', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                    '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'copy', '-movflags', '+faststart', dst], check=True)
    print('web', dst, round(os.path.getsize(dst) / 1e6, 1), 'MB')

def hoja(paso=2.0, por_hoja=20, cols=4, ancho=480):
    from grafica_v3 import fuente
    ts = list(np.arange(1.0, NF / FPS, paso)); h = ancho * 9 // 16
    for k in range(0, len(ts), por_hoja):
        grupo = ts[k:k + por_hoja]; filas = (len(grupo) + cols - 1) // cols
        hj = Image.new('RGB', (cols * (ancho + 6) + 6, filas * (h + 30) + 6), (24, 18, 32)); d = ImageDraw.Draw(hj)
        for i, t in enumerate(grupo):
            r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', f'{OUT}/vsl_{VER}.mp4', '-frames:v', '1',
                                '-vf', f'scale={ancho}:{h}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
            im = Image.frombuffer('RGB', (ancho, h), r.stdout, 'raw', 'RGB', 0, 1)
            x = 6 + (i % cols) * (ancho + 6); y = 6 + (i // cols) * (h + 30)
            hj.paste(im, (x, y)); d.text((x, y + h + 3), f'{t:6.1f} s', font=fuente(700, 20), fill=(235, 230, 245))
        p = f'{OUT}/hoja_{VER}_{k // por_hoja + 1}.jpg'; hj.save(p, quality=88); print('->', p)

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'parte':
        tmp = sys.argv[4].replace('.mp4', '.tmp.mp4'); render(int(sys.argv[2]), int(sys.argv[3]), tmp); os.replace(tmp, sys.argv[4])
    elif cmd == 'tramo':
        a, b = float(sys.argv[2]), float(sys.argv[3])
        render(int(round(a * FPS)), int(round(b * FPS)), f'{PRU}/tramo_{sys.argv[2]}_{sys.argv[3]}.mp4', 2)
    elif cmd == 'cuadro':
        ts = sorted(float(x) for x in sys.argv[2:]); cam = E.Camara()
        for t in ts:
            j = int(round(t * FPS)); componer(cam.cuadro(j), j / FPS).save(f'{PRU}/c_{t:.2f}.png'); print(f'{PRU}/c_{t:.2f}.png')
        cam.cerrar()
    elif cmd == 'audio_check': audio_check()
    elif cmd == 'audio': audio()
    elif cmd == 'video': video(int(sys.argv[2]) if len(sys.argv) > 2 else 8)
    elif cmd == 'mux': mux()
    elif cmd == 'web': web()
    elif cmd == 'hoja': hoja()

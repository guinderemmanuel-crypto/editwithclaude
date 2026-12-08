import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import grafica16 as G

B = os.path.dirname(os.path.abspath(__file__))
caras = json.load(open(os.path.join(B, 'cara.json')))['caras']

def base(ts):
    fr = Image.open(os.path.join(B, f'muestras/crudo_{ts}.png')).convert('RGB')
    cx, cy = G.cara_suave(caras, ts)
    return G.encuadre(fr, cx, cy).convert('RGBA')

def guardar(im, nombre):
    im.convert('RGB').save(os.path.join(B, 'muestras', nombre), quality=92)

# (a) 35 s: gráfico 3 con el tachado hecho y "No me animo" visible
im = base(35); G.g3(im, 2.2, (0, .7, 1.3)); G.subtitulo(im, ['es', 'no', 'me', 'animo'], 3); guardar(im, 'm1.jpg')
# (b) 60 s: gráfico 5 con 3 ítems tildados
im = base(60); G.g5(im, 3.2, [0, 1.0, 2.0, 9, 10, 11, 12, 13]); G.subtitulo(im, ['para', 'mirar', 'desde', 'el', 'celu'], 4); guardar(im, 'm2.jpg')
# (c) 120 s: gráfico 7 mientras ella dice "$64.200": solo el precio viejo, todavía sin tachar
P7 = (0, 4.3, 4.3, 12.1, 18.3)          # palabras: 64 (119.6) · 28 (124.0) · todo (131.8) · 113 (138.0), -0,06 s
im = base(120); G.g7(im, 0.9, P7); G.subtitulo(im, ['El', 'curso', 'sale', '$64.200', 'pesos'], 3); guardar(im, 'm3.jpg')
# (d) a 360 px (celular): gráfico 7 en "28.900" con '$28.900' + 'hasta Navidad'
im = base(120); G.g7(im, 5.2, P7); G.subtitulo(im, ['lo', 'tenés', 'solo', 'por', '$28.900'], 4)
im.convert('RGB').resize((360, 203), Image.LANCZOS).save(os.path.join(B, 'muestras/m4.jpg'), quality=92)
im.convert('RGB').save(os.path.join(B, 'muestras/m4_1920.jpg'), quality=92)
print('ok')

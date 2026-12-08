# Música de fondo del VSL (original, sin derechos de terceros), generada por síntesis.
# Basada en anuncios/a-camara/musica.py: cálida y tranquila, 100 BPM, Re mayor.
# Guitarra punteada suave, piano eléctrico (Rhodes simple), pad y bajo redondo. Sin bombo ni percusión fuerte:
# solo un shaker muy bajo desde el compás 5. Pensada para ir 12 dB debajo de la voz.
# Uso: python3 musica_vsl.py salida.wav duración_s [semilla]
import sys, wave, numpy as np
SR = 48000
out, L = sys.argv[1], float(sys.argv[2]); seed = int(sys.argv[3]) if len(sys.argv) > 3 else 3
rng = np.random.RandomState(seed)
N = int(SR * (L + 3)); mix = np.zeros((N, 2))
def f(m): return 440 * 2 ** ((m - 69) / 12)
def add(t, sig, g, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(sig)); s = sig[:j - i] * g
    mix[i:j, 0] += s * (1 - pan) * 0.7; mix[i:j, 1] += s * (1 + pan) * 0.7
def pluck(m, dur=1.6, bright=1.0):
    tt = np.arange(int(dur * SR)) / SR; fr = f(m); s = np.zeros_like(tt)
    for h in range(1, 6):
        s += (1 / h ** 1.5) * np.sin(2 * np.pi * fr * h * (1 + 0.0004 * h * h) * tt) * np.exp(-tt * (2.0 + 1.6 * h * bright))
    return s * np.minimum(1, tt / 0.006)
def rhodes(m, dur):
    tt = np.arange(int(dur * SR)) / SR; fr = f(m)
    mod = 0.9 * np.exp(-tt * 3) * np.sin(2 * np.pi * fr * tt)
    s = np.sin(2 * np.pi * fr * tt + mod) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * tt))
    return s * np.minimum(1, tt / 0.01) * np.exp(-tt * 1.1) * np.minimum(1, (dur - tt) / 0.15)
def bajo(m, dur):
    tt = np.arange(int(dur * SR)) / SR; fr = f(m)
    s = np.sin(2 * np.pi * fr * tt) + 0.2 * np.sin(2 * np.pi * 2 * fr * tt)
    return s * np.minimum(1, tt / 0.02) * np.exp(-tt * 0.9) * np.minimum(1, (dur - tt) / 0.08)
def pad(ch, dur):
    tt = np.arange(int(dur * SR)) / SR; s = np.zeros_like(tt)
    for m in ch:
        for det in (-0.1, 0.1):
            s += np.sin(2 * np.pi * f(m) * 2 ** (det / 12) * tt + rng.rand() * 6)
    return s * np.minimum(1, tt / 0.8) * np.minimum(1, (dur - tt) / 0.8)
def shaker():
    n = int(0.05 * SR); x = np.diff(rng.randn(n), prepend=0)
    return x * np.exp(-np.arange(n) / SR * 80)
BPM = 100; beat = 60 / BPM; bar = 4 * beat
prog = [([62, 66, 69], 38), ([57, 61, 64], 33), ([59, 62, 66], 35), ([55, 59, 62], 31)]   # D A Bm G
patron = [0, 2, 1, 2, 0, 2, 1, 2]
b = 0
while b * bar < L + bar:
    t0 = b * bar; ch, raiz = prog[b % 4]
    add(t0, pad([m + 12 for m in ch], bar * 1.15), 0.016)
    notas = ch + [ch[0] + 12]
    for k, idx in enumerate(patron):
        m = notas[idx] + (12 if k in (3, 7) else 0)
        add(t0 + k * beat / 2 + rng.rand() * 0.01, pluck(m, bright=0.8), 0.045 * (1.0 if k % 2 == 0 else 0.75), pan=-0.3 + 0.6 * (k % 2))
    if b >= 2:
        add(t0, bajo(raiz, beat * 2.8), 0.10); add(t0 + 3 * beat, bajo(raiz + 7, beat * 0.9), 0.06)
        for k, m in enumerate(ch):
            add(t0 + 0.012 * k, rhodes(m - 12, bar * 0.95), 0.03, pan=0.15)
    if b >= 4:
        for k in range(8): add(t0 + k * beat / 2, shaker(), 0.010 * (1.3 if k % 2 else 0.7), pan=0.35)
    b += 1
for d, g in ((0.029, 0.25), (0.053, 0.2), (0.083, 0.14), (0.121, 0.09)):   # reverb simple
    k = int(d * SR); mix[k:, 0] += mix[:-k, 1] * g; mix[k:, 1] += mix[:-k, 0] * g
n = int(L * SR); mix = mix[:n]; tt = np.arange(n) / SR
mix *= np.minimum(1, tt / 1.5)[:, None] * np.minimum(1, (L - tt) / 2.5)[:, None]
mix /= np.abs(mix).max() + 1e-9; mix *= 0.7
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print('ok', out, L)

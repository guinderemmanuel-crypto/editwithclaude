# Música de fondo original (sin derechos de terceros), generada por síntesis.
# Acústica, cálida y esperanzada: guitarra punteada, bajo, pad suave, bombo blando y shaker. 92 BPM, Sol mayor.
# Uso: python3 musica.py salida.wav duración_s [semilla]
import sys, wave, numpy as np
SR = 48000
out, L = sys.argv[1], float(sys.argv[2]); seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
rng = np.random.RandomState(seed)
N = int(SR * (L + 2)); mix = np.zeros((N, 2))
def f(m): return 440 * 2 ** ((m - 69) / 12)
def add(t, sig, g, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(sig)); s = sig[:j - i] * g
    mix[i:j, 0] += s * (1 - pan) * 0.7; mix[i:j, 1] += s * (1 + pan) * 0.7
def pluck(m, dur=1.4, bright=1.0):
    tt = np.arange(int(dur * SR)) / SR; fr = f(m); s = np.zeros_like(tt)
    for h in range(1, 7):
        s += (1 / h ** 1.3) * np.sin(2 * np.pi * fr * h * (1 + 0.0004 * h * h) * tt) * np.exp(-tt * (2.2 + 1.4 * h * bright))
    att = np.minimum(1, tt / 0.004)
    return s * att
def bajo(m, dur):
    tt = np.arange(int(dur * SR)) / SR; fr = f(m)
    s = np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * 2 * fr * tt)
    return s * np.minimum(1, tt / 0.01) * np.exp(-tt * 1.2) * np.minimum(1, (dur - tt) / 0.05)
def pad(ch, dur):
    tt = np.arange(int(dur * SR)) / SR; s = np.zeros_like(tt)
    for m in ch:
        for det in (-0.12, 0.12):
            s += np.sin(2 * np.pi * f(m) * 2 ** (det / 12) * tt + rng.rand() * 6)
    return s * np.minimum(1, tt / 0.6) * np.minimum(1, (dur - tt) / 0.6)
def bombo():
    tt = np.arange(int(0.35 * SR)) / SR
    return np.sin(2 * np.pi * (45 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)
def shaker():
    n = int(0.06 * SR); x = rng.randn(n); x = np.diff(x, prepend=0)   # ruido agudo
    return x * np.exp(-np.arange(n) / SR * 70)
BPM = 92; beat = 60 / BPM; bar = 4 * beat
prog = [([55, 59, 62], 43), ([50, 54, 57], 38), ([52, 55, 59], 40), ([48, 52, 55], 36)]   # G D Em C
patron = [0, 2, 1, 2, 0, 2, 1, 2]   # arpegio en corcheas sobre las notas del acorde (+octava)
b = 0
while b * bar < L + bar:
    t0 = b * bar; ch, raiz = prog[b % 4]
    intro = b < 2
    add(t0, pad([m + 12 for m in ch], bar * 1.1), 0.020)
    notas = ch + [ch[0] + 12]
    for k, idx in enumerate(patron):
        m = notas[idx] + (12 if k in (3, 7) else 0)
        add(t0 + k * beat / 2 + rng.rand() * 0.008, pluck(m, bright=0.9), 0.055 * (1.0 if k % 2 == 0 else 0.8), pan=-0.25 + 0.5 * (k % 2))
    if not intro:
        add(t0, bajo(raiz, beat * 1.9), 0.11); add(t0 + 2 * beat, bajo(raiz, beat * 1.9), 0.10)
        for k in (0, 2): add(t0 + k * beat, bombo(), 0.20)
        for k in range(8): add(t0 + k * beat / 2, shaker(), 0.025 * (1.3 if k % 2 else 0.8), pan=0.3)
    b += 1
# reverb simple (dos retardos) y fundidos
for d, g in ((0.031, 0.25), (0.057, 0.18), (0.089, 0.12)):
    k = int(d * SR); mix[k:, 0] += mix[:-k, 1] * g; mix[k:, 1] += mix[:-k, 0] * g
n = int(L * SR); mix = mix[:n]
tt = np.arange(n) / SR
mix *= np.minimum(1, tt / 1.0)[:, None] * np.minimum(1, (L - tt) / 2.0)[:, None]
mix /= np.abs(mix).max() + 1e-9; mix *= 0.7
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print('ok', out, L)

# Música de fondo motivacional del VSL v4 (original, sin derechos de terceros), generada por síntesis.
# Más energía que musica_vsl.py: 112 BPM, Re mayor, progresión I-V-vi-IV (D A Bm G), piano en corcheas,
# bajo con pulso, bombo suave en negras y palmas en 2 y 4, con secciones que van creciendo:
#   intro (piano + pad) -> desde 8 s bajo y bombo -> desde 44 s (el curso) palmas y arpegio arriba
#   -> desde 88 s (precios) acordes más llenos -> últimos 2,5 s fundido.
# Uso: python3 musica_motiv.py salida.wav duración_s
import sys, wave, numpy as np
SR = 48000
out, L = sys.argv[1], float(sys.argv[2])
rng = np.random.RandomState(7)
N = int(SR * (L + 3)); mix = np.zeros((N, 2))
def f(m): return 440 * 2 ** ((m - 69) / 12)
def add(t, sig, g, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(sig)); s = sig[:j - i] * g
    mix[i:j, 0] += s * (1 - pan) * 0.7; mix[i:j, 1] += s * (1 + pan) * 0.7
def env_ar(n, a, d):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / a) * np.exp(-tt * d)
def piano(m, dur=0.9, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; fr = f(m); s = np.zeros(n)
    for h in range(1, 7):
        s += (1 / h ** 1.3) * np.sin(2 * np.pi * fr * h * (1 + 0.0003 * h * h) * tt) * np.exp(-tt * (2.2 + 1.4 * h * bright))
    return s * np.minimum(1, tt / 0.004) * np.minimum(1, (dur - tt) / 0.05)
def pad(ch, dur):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for m in ch:
        for det in (-0.08, 0.08):
            fr = f(m) * 2 ** (det / 12)
            s += np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * 2 * fr * tt)
    return s * np.minimum(1, tt / 0.35) * np.minimum(1, (dur - tt) / 0.4)
def bajo(m, dur):
    n = int(dur * SR); tt = np.arange(n) / SR; fr = f(m)
    s = np.sin(2 * np.pi * fr * tt) + 0.25 * np.sin(2 * np.pi * 2 * fr * tt)
    return s * np.minimum(1, tt / 0.008) * np.exp(-tt * 3.0) * np.minimum(1, (dur - tt) / 0.03)
def bombo():
    n = int(0.28 * SR); tt = np.arange(n) / SR
    fr = 48 + 70 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 14)
def palma():
    n = int(0.16 * SR); x = rng.randn(n)
    x = np.diff(x, prepend=0)
    e = np.zeros(n)
    for o in (0, 0.009, 0.018):
        k = int(o * SR); e[k:] += np.exp(-np.arange(n - k) / SR * 38)
    return x * e * 0.5
def hat():
    n = int(0.05 * SR); x = np.diff(np.diff(rng.randn(n), prepend=0), prepend=0)
    return x * np.exp(-np.arange(n) / SR * 90)

BPM = 112; beat = 60 / BPM; bar = 4 * beat
prog = [([62, 66, 69], 38), ([61, 64, 69], 33), ([62, 66, 71], 35), ([62, 67, 71], 31)]   # D  A/C#  Bm  G (voicings cercanos)
b = 0
while b * bar < L + bar:
    t0 = b * bar; ch, raiz = prog[b % 4]
    s1 = t0 >= 8; s2 = t0 >= 44; s3 = t0 >= 88
    add(t0, pad([m + 12 for m in ch], bar * 1.1), 0.010 if not s3 else 0.014)
    # piano en corcheas (acorde partido), acento en 1 y en el "y" del 2
    notas = ch + [ch[0] + 12]
    for k in range(8):
        m = notas[[0, 1, 2, 1, 3, 1, 2, 1][k]]
        acc = 1.0 if k in (0, 3, 4) else 0.72
        add(t0 + k * beat / 2 + rng.rand() * 0.006, piano(m, 0.8, 0.9), 0.040 * acc, pan=-0.2 + 0.4 * (k % 2))
    if s3:
        for m in ch: add(t0, piano(m - 12, 2.2, 0.6), 0.030)
    if s2:   # arpegio arriba, brillante, en semicorcheas suaves en la segunda mitad del compás
        for k in range(8):
            add(t0 + 2 * beat + k * beat / 4, piano(notas[k % 4] + 12, 0.35, 1.2), 0.016, pan=0.35)
    if s1:
        for k in range(8):   # bajo en corcheas con pulso
            add(t0 + k * beat / 2, bajo(raiz if k < 6 else raiz + 7, beat * 0.45), 0.075 * (1.0 if k % 2 == 0 else 0.6))
        for k in range(4): add(t0 + k * beat, bombo(), 0.20)
        for k in range(8): add(t0 + k * beat / 2 + beat / 4 * 0, hat(), 0.012 * (1.4 if k % 2 else 0.6), pan=0.3)
    if s2:
        for k in (1, 3): add(t0 + k * beat, palma(), 0.10, pan=-0.1)
    b += 1

# bombeo suave (sidechain) que da empuje
n_all = len(mix); tt = np.arange(n_all) / SR
fase = (tt % beat) / beat
pump = 1 - 0.18 * np.exp(-fase * 6) * (tt >= 8)
mix[:, 0] *= pump; mix[:, 1] *= pump
for d, g in ((0.031, 0.22), (0.057, 0.17), (0.089, 0.12), (0.131, 0.08)):   # reverb simple
    k = int(d * SR); mix[k:, 0] += mix[:-k, 1] * g; mix[k:, 1] += mix[:-k, 0] * g
n = int(L * SR); mix = mix[:n]; tt = np.arange(n) / SR
mix *= np.minimum(1, tt / 1.2)[:, None] * np.minimum(1, (L - tt) / 2.5)[:, None]
mix /= np.abs(mix).max() + 1e-9; mix *= 0.7
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print('ok', out, L)

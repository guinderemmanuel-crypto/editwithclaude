# Reducción suave de eco (reverberación tardía) por supresión espectral (método de Lebart).
# Uso: python3 dereverb.py entrada.wav salida.wav [fuerza 0-1] [t60_s]
import sys, wave, numpy as np
fin, fout = sys.argv[1], sys.argv[2]
fuerza = float(sys.argv[3]) if len(sys.argv) > 3 else 0.6
T60 = float(sys.argv[4]) if len(sys.argv) > 4 else 0.45
w = wave.open(fin); sr = w.getframerate(); ch = w.getnchannels(); n = w.getnframes()
x = np.frombuffer(w.readframes(n), np.int16).astype(np.float32).reshape(-1, ch) / 32768; w.close()
N = 1024; H = 256; win = np.hanning(N).astype(np.float32)
D = int(0.05 * sr / H)                     # la reverberación tardía empieza ~50 ms después del sonido directo
delta = 3 * np.log(10) / T60               # constante de caída
dec = np.exp(-2 * delta * D * H / sr)
out = np.zeros_like(x)
for c in range(ch):
    s = np.pad(x[:, c], (N, N)); F = 1 + (len(s) - N) // H
    fr = np.lib.stride_tricks.as_strided(s, (F, N), (s.strides[0] * H, s.strides[0])) * win
    X = np.fft.rfft(fr, axis=1); P = np.abs(X) ** 2
    Ps = P.copy()                           # suavizado temporal de la potencia
    for k in range(1, F): Ps[k] = 0.7 * Ps[k - 1] + 0.3 * P[k]
    L = np.zeros_like(P); L[D:] = dec * Ps[:-D]   # potencia estimada de la cola del eco
    G = np.maximum(1 - fuerza * L / (P + 1e-10), 0.25) ** 0.5
    Gs = G.copy()                           # ganancia suavizada para evitar artefactos "musicales"
    for k in range(1, F): Gs[k] = 0.5 * Gs[k - 1] + 0.5 * G[k]
    Y = np.fft.irfft(X * Gs, n=N, axis=1) * win
    y = np.zeros(len(s)); norm = np.zeros(len(s))
    for k in range(F): y[k * H:k * H + N] += Y[k]; norm[k * H:k * H + N] += win ** 2
    out[:, c] = (y / np.maximum(norm, 1e-6))[N:N + len(x)]
out = np.clip(out, -1, 1)
w = wave.open(fout, 'wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', fout)

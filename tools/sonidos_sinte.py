# v0.78: sonidos hechos aquí por síntesis (numpy), sin licencias de terceros. Escribe MP3 mono en assets/sonidos/motos/.
#   viento      bucle de aire (sube con la velocidad en el juego)
#   carraca     pistola neumática al montar una pieza de motor
#   spray       bote de spray al pintar (agita la bola y pulveriza)
#   pegatina    despegar y pegar un vinilo
#   intermitente  relé del intermitente (tic-tac) al cambiar de carril
# Uso: python3 -I tools/sonidos_sinte.py
import os, subprocess, tempfile, wave, numpy as np

SR = 44100
rng = np.random.default_rng(78)
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sonidos', 'motos')

def t(d): return np.arange(int(SR * d)) / SR
def noise(n): return rng.standard_normal(n)
def lp(x, f):  # paso bajo de un polo
    a = np.exp(-2 * np.pi * f / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def bp(x, f, q=4):  # paso banda (biquad RBJ)
    w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); b0, b2 = al, -al; a0, a1, a2 = 1 + al, -2 * np.cos(w), 1 - al
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    for i, v in enumerate(x):
        o = (b0 * v + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2, x1 = x1, v; y2, y1 = y1, o; y[i] = o
    return y
def env(n, a, r):  # ataque y caída en segundos
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def click(f, d=0.012, k=1.0):  # golpecito metálico: ruido muy corto + resonancia
    n = int(SR * d); x = noise(n) * np.exp(-np.arange(n) / (SR * d / 5)); return k * (bp(x, f, 6) * 3 + x * 0.3)
def save(name, x, peak=0.9):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: tmp = f.name
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-b:a', '96k', os.path.join(OUT, name + '.mp3')], check=True); os.unlink(tmp)
    print(name, round(len(x) / SR, 2), 's')

# viento: ruido rosa-ish con ráfagas lentas; el final se funde con el principio para que el bucle no salte
d = 4.0; n = int(SR * d); w = noise(n + SR)
gust = 0.65 + 0.35 * np.sin(2 * np.pi * 0.5 * t(d + 1) + 1.3) * np.sin(2 * np.pi * 0.27 * t(d + 1))
x = ((lp(w, 900) * 2.2 + bp(w, 1700, 0.8) * 0.6 + bp(w, 380, 1.2) * 1.2) * gust)[:n]
xf = int(SR * 0.6)
y = x[:n - xf].copy(); y[:xf] = x[:xf] * np.linspace(0, 1, xf) + x[n - xf:] * np.linspace(1, 0, xf)
save('viento', y, 0.7)

# carraca: tres ráfagas de pistola neumática (brrrt) y un «tac» final
parts = []
for dur, rate in ((0.22, 34), (0.16, 38), (0.3, 30)):
    nn = int(SR * dur); s = np.zeros(nn); per = int(SR / rate)
    for i in range(0, nn - 600, per): c = click(2600 + rng.uniform(-300, 300), 0.01, rng.uniform(0.7, 1)); s[i:i + len(c)] += c
    air = bp(noise(nn), 4200, 1.2) * 0.25 * env(nn, 0.01, 0.05); mot = np.sin(2 * np.pi * rate * 6 * t(dur)) * 0.12
    parts += [s + air + mot, np.zeros(int(SR * 0.07))]
parts.append(click(1500, 0.03, 2.2)); parts.append(np.zeros(int(SR * 0.1)))
save('carraca', np.concatenate(parts))

# spray: dos «clac» de la bola, y pulverizado (ruido agudo con siseo)
nn = int(SR * 0.9); hiss = noise(nn); hiss = (hiss - lp(hiss, 3000)) * 0.5 + bp(hiss, 7000, 1.5) * 0.6
hiss *= env(nn, 0.04, 0.25) * (0.85 + 0.15 * np.sin(2 * np.pi * 9 * t(0.9)))
balls = np.concatenate([click(3200, 0.015, 1.4), np.zeros(int(SR * 0.09)), click(2900, 0.015, 1.2), np.zeros(int(SR * 0.12))])
save('spray', np.concatenate([balls, hiss]), 0.75)

# pegatina: despegar (rasgado que sube) y palmada al pegar
nn = int(SR * 0.32); r = noise(nn) * (0.4 + 0.6 * (rng.random(nn) > 0.7)); f = np.linspace(1200, 4800, nn)
peel = np.zeros(nn)
for k in range(0, nn, 512): seg = r[k:k + 512]; peel[k:k + len(seg)] = bp(seg, f[k], 2.5)
peel *= env(nn, 0.02, 0.06)
pat = noise(int(SR * 0.08)) * np.exp(-np.arange(int(SR * 0.08)) / (SR * 0.012)); pat = lp(pat, 1400) * 3
save('pegatina', np.concatenate([peel, np.zeros(int(SR * 0.08)), pat, np.zeros(int(SR * 0.05))]), 0.8)

# intermitente: relé tic... tac
tic = click(1900, 0.008, 1.0); tic[:176] += click(5200, 0.004, 0.4); tac = click(1300, 0.01, 0.8)
save('intermitente', np.concatenate([tic, np.zeros(int(SR * 0.33)), tac, np.zeros(int(SR * 0.05))]), 0.7)

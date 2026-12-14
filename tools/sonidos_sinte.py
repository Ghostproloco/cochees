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

# ---- v0.79 ----
# raspado: bucle de metal arrastrándose por el asfalto (matrícula o moto tirada): siseo agudo, crujidos y algo de grave
d = 1.6; n = int(SR * d); w = noise(n + SR // 2)
grit = bp(w, 3800, 0.9) * 0.8 + bp(w, 6500, 1.2) * 0.5 + lp(w, 300) * 0.9
mod = 0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 7.3 * t(d + 0.5))) * (0.6 + 0.4 * rng.random(n + SR // 2))
x = (grit * mod)[:n + SR // 2]
for i in rng.integers(0, n, 140): c = click(rng.uniform(2500, 7000), 0.006, rng.uniform(0.6, 1.6)); x[i:i + len(c)] += c[:len(x) - i]
xf = int(SR * 0.3); y = x[:n].copy(); y[:xf] = x[:xf] * np.linspace(0, 1, xf) + x[n:n + xf] * np.linspace(1, 0, xf)
save('raspado', y, 0.7)

# chapa: golpe metálico (la matrícula toca el suelo): parciales inarmónicos que se apagan
d = 0.55; tt = t(d); x = np.zeros_like(tt)
for f, a, k in ((520, 1, 7), (1310, 0.7, 10), (2270, 0.5, 14), (3410, 0.35, 18), (4700, 0.2, 24)): x += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * k)
x += noise(len(tt)) * np.exp(-tt * 60) * 0.8
save('chapa', x, 0.8)

# bocinas: dos bocinas de ciclomotor a la vez (pi-pi-piiii), la señal de la banda
d = 1.25; tt = t(d); gate = ((tt < 0.16) | ((tt > 0.24) & (tt < 0.4)) | (tt > 0.5)).astype(float); gate = lp(gate, 60)
h1 = np.sign(np.sin(2 * np.pi * 415 * tt)) * 0.5 + np.sin(2 * np.pi * 830 * tt) * 0.3
h2 = np.sign(np.sin(2 * np.pi * 523 * tt + 0.7)) * 0.45 + np.sin(2 * np.pi * 1046 * tt) * 0.25
x = bp((h1 + h2) * gate * env(len(tt), 0.005, 0.12), 1100, 0.6) + lp((h1 + h2) * gate, 2500) * 0.4
save('bocinas', x, 0.75)

# Sonidos del juego entero (assets/snd/fx_*.mp3, los carga js/audio.js)
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'snd')
# ui_tap: toque de botón (golpecito suave con cuerpo)
d = 0.07; tt = t(d); x = np.sin(2 * np.pi * (900 - 4000 * tt) * tt) * np.exp(-tt * 70)
x[:176] += click(3000, 0.004, 0.25)
save('fx_ui_tap', x, 0.6)
# whoosh: cambio de pantalla (ruido que barre de grave a agudo y vuelve)
d = 0.36; n = int(SR * d); w = noise(n); f = 300 + 2600 * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
x = np.zeros(n)
for k in range(0, n, 256): seg = w[k:k + 256]; x[k:k + len(seg)] = bp(seg, f[k], 1.4)
save('fx_whoosh', x * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5, 0.55)
# caja: «ka-ching» al pagar (cajón y campanilla)
d = 0.7; tt = t(d); bell = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, a, k in ((2093, 1, 5), (2637, 0.7, 6), (3136, 0.5, 7), (4186, 0.3, 9)))
drawer = np.zeros_like(tt); c1 = click(900, 0.03, 1.5); drawer[:len(c1)] += c1
off = int(SR * 0.07); x = drawer; x[off:] += bell[:len(tt) - off] * 0.8
save('fx_caja', x, 0.7)

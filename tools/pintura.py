# Máscaras de pintura de las motos (v0.64): para cada dibujo de assets/motos/<key>.png escribe <key>_m.png con
#   R = color principal (los paneles más grandes: blancos o del color de la moto), G = color secundario,
#   B = casco (255 = carcasa negra, 128 = rayas de color).
# Desde v0.66 los dibujos no traen piloto (va aparte: tools/piloto.py hace piloto_m.png), así que con PILOTO = False
# no se buscan vaqueros, zapatillas ni casco.
# Uso: python3 -I tools/pintura.py [carpeta_para_capturas]
import sys, json, glob, os, numpy as np
from PIL import Image
from scipy import ndimage as nd

def hsv(a):
    r, g, b = [a[..., i] / 255.0 for i in range(3)]
    mx = np.max(a[..., :3], 2) / 255.0; mn = np.min(a[..., :3], 2) / 255.0; d = mx - mn + 1e-9
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, d / (mx + 1e-9), 0); return h, s, mx

def clean(m, mn=40):
    lab, n = nd.label(m); sz = nd.sum(m, lab, range(1, n + 1)); keep = np.zeros(n + 1, bool); keep[1:] = sz >= mn; return keep[lab]

PILOTO = False

def masks(path):
    a = np.array(Image.open(path).convert('RGBA')).astype(float); A = a[..., 3] > 128
    h, s, v = hsv(a); H, W = A.shape
    ys = np.where(A.any(1))[0]; top = ys[0]
    if not PILOTO: return masks_body(a, A, h, s, v, os.path.basename(path)[:-4])
    jeans = A & (h > 195) & (h < 240) & (s > 0.12) & (s < 0.6) & (v > 0.2) & (v < 0.9)
    lab, n = nd.label(jeans)
    if n:  # las piernas: la mancha azul vaquero más grande (y las que se le parezcan en tamaño)
        sz = nd.sum(jeans, lab, range(1, n + 1)); keep = np.zeros(n + 1, bool); keep[1:] = sz >= 0.35 * sz.max(); jeans = keep[lab]
    orange = A & (h > 8) & (h < 45) & (s > 0.45) & (v > 0.35)                   # rayas de la chaqueta y del casco
    pink = A & ((h > 290) | (h < 8)) & (s > 0.35) & (v > 0.35) & (np.arange(H)[:, None] < top + 0.3 * H)
    light = A & (s < 0.24) & (v > 0.6)
    sat = A & (s > 0.42) & (v > 0.22) & ~orange & ~jeans
    # zapatillas: lo claro que hay justo debajo y delante del final de los vaqueros
    shoe = np.zeros_like(light)
    jy = np.where(jeans.any(1))[0]
    if len(jy):
        jb = jy[-1]; band = jeans[max(0, jb - 18): jb + 1]; xs = np.where(band.any(0))[0]
        x0, x1 = xs[0] - 0.06 * W, xs[-1] + 0.14 * W; y0, y1 = jb - 0.1 * H, jb + 0.12 * H
        cols = np.arange(W)[None, :]; rows = np.arange(H)[:, None]
        box = (cols > x0) & (cols < x1) & (rows > y0) & (rows < y1)
        cand = light & box; lab, n = nd.label(light)
        for i in set(lab[cand].tolist()) - {0}:
            c = lab == i
            shoe |= c if c.sum() < 0.005 * H * W else (c & box)
    # el casco: un círculo bajo el punto más alto del dibujo (la cabeza siempre es lo más alto)
    rows = np.arange(H)[:, None]; cols = np.arange(W)[None, :]
    xt = int(np.mean(np.where(A[top])[0])); r = 0.068 * W
    hb = A & ((cols - xt) ** 2 + (rows - (top + r * 0.98)) ** 2 < (r * 1.08) ** 2)
    shell = hb & (v < 0.34) & ~orange & ~pink
    accent = hb & (orange | pink)
    light = light & ~shoe & ~hb; sat = sat & ~hb & ~pink
    light = clean(light, 60); sat = clean(sat, 60)
    pri, sec = (light, sat) if light.sum() >= sat.sum() else (sat, light)
    def soft(m): return np.clip(nd.gaussian_filter(m.astype(float), 0.6) * 1.15, 0, 1)
    out = np.zeros((H, W, 3), np.uint8)
    out[..., 0] = (soft(pri) * A * 255).astype(np.uint8); out[..., 1] = (soft(sec) * A * 255).astype(np.uint8)
    out[..., 2] = np.where(shell, 255, np.where(accent, 128, 0)).astype(np.uint8)
    return out, a.astype(np.uint8)

# v0.77: scooters de carrocería NEGRA (antes no se podían pintar: solo se buscaba plástico blanco o de color).
# Lo pintable es el plástico negro grande; fuera el asiento y el manillar (recuadros en píxeles del dibujo).
DARK = {'neos2': [(75, 222, 285, 290), (262, 160, 372, 214), (95, 335, 200, 395)],      # asiento, manillar, tapa del variador (v0.78)
        'booster': [(60, 250, 266, 314), (258, 150, 382, 250), (85, 375, 200, 432)]}
DARKSEC = {'neos2': [(395, 305, 432, 380)], 'booster': [(378, 355, 418, 420)]}  # v0.78: la horquilla no es chapa

# v0.78: las LUCES (faros, pilotos y intermitentes) no se pintan nunca. Se buscan las zonas que el contorno negro separa
# y se quedan como luz las pequeñas que son: naranja (intermitente), rojo atrás (piloto) o claras delante (faro).
MARCHAS = {'sendasm', 'mrt', 'shercosm', 'sendar', 'rr', 'shercose', 'rs50', 'gpr'}
def lamps(a, A, h, s, v, key=''):
    H, W = A.shape; xs = np.where(A.any(0))[0]; x0, x1 = xs[0], xs[-1]; bw = x1 - x0
    ys = np.where(A.any(1))[0]; y0, y1 = ys[0], ys[-1]
    reg, n = nd.label(A & (v > 0.3)); out = np.zeros_like(A)
    if not n: return out
    idx = range(1, n + 1); area = np.array(nd.sum(np.ones_like(v), reg, idx)); cy, cx = np.array(nd.center_of_mass(np.ones_like(v), reg, idx)).T
    mh = np.array(nd.mean(np.cos(np.radians(h)), reg, idx)), np.array(nd.mean(np.sin(np.radians(h)), reg, idx))
    hue = np.degrees(np.arctan2(mh[1], mh[0])) % 360; ms = np.array(nd.mean(s, reg, idx)); mv = np.array(nd.mean(v, reg, idx))
    fx = (cx - x0) / bw; fy = (cy - y0) / (y1 - y0)
    small = (area >= 12) & (area < 0.0032 * H * W)
    amber = (hue > 18) & (hue < 52) & (ms > 0.5) & (mv > 0.55)
    red = ((hue < 14) | (hue > 340)) & (ms > 0.5) & (fx < 0.2) & (fy < 0.62)
    head = (mv > 0.62) & (ms < 0.35) & (fx > 0.74) & (fy > 0.12) & (fy < 0.62)
    keep = np.zeros(n + 1, bool); keep[1:] = small & (amber | red | head); out = keep[reg]
    # y píxel a píxel, para luces sin contorno propio: manchas naranjas pequeñas, y manchas blancas pequeñas delante
    # y píxel a píxel, para luces sin contorno propio: manchas naranjas pequeñas, y manchas blancas pequeñas delante
    # (se mide la mancha entera y se mira dónde cae su centro; en las de marchas el dorsal blanco es chapa)
    for m, zone in ((A & (h > 18) & (h < 48) & (s > 0.55) & (v > 0.55), None),
                    (A & (s < 0.2) & (v > 0.72), key not in MARCHAS)):
        if zone is False: continue
        lab, k = nd.label(m)
        if not k: continue
        ii = range(1, k + 1); sz = np.array(nd.sum(m, lab, ii)); ok = np.zeros(k + 1, bool); ok[1:] = (sz >= 12) & (sz < 0.0032 * H * W)
        if zone:
            yy, xx = np.array(nd.center_of_mass(m, lab, ii)).T; ok[1:] &= ((xx - x0) / bw > 0.72) & ((yy - y0) / (y1 - y0) > 0.12) & ((yy - y0) / (y1 - y0) < 0.62)
        out |= ok[lab]
    return nd.binary_dilation(out, iterations=2) & A

def masks_body(a, A, h, s, v, key=''):
    H, W = A.shape
    light = clean(A & (s < 0.24) & (v > 0.6), 60); sat = clean(A & (s > 0.42) & (v > 0.22), 60)
    lab, n = nd.label(light)  # fuera lo metálico (basculante, motor, horquilla): gris, nunca tan claro como el plástico blanco
    if n:
        med = nd.median(v, lab, range(1, n + 1)); keep = np.zeros(n + 1, bool); keep[1:] = np.array(med) >= (0.62 if key in DARK else 0.83)
        # v0.78: fuera también las piezas finas y con huecos (metal del motor): la chapa es maciza
        for i, sl in enumerate(nd.find_objects(lab)):
            if sl is None or not keep[i + 1]: continue
            ar = (lab[sl] == i + 1).sum(); bb = (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start)
            if ar < 1500 and ar / bb < 0.3: keep[i + 1] = False
        light = keep[lab]
    pri, sec = (light, sat) if light.sum() >= sat.sum() else (sat, light)
    if key in DARK:
        dark = A & (v < 0.36) & (s < 0.35)
        for x0, y0, x1, y1 in DARK[key]: dark[y0:y1, x0:x1] = False
        dark = nd.binary_opening(dark, np.ones((5, 5)))   # fuera los contornos y las piezas finas
        dark = clean(dark, 300)
        pri, sec = dark, light | sat
        for x0, y0, x1, y1 in DARKSEC[key]: sec[y0:y1, x0:x1] = False
    L = lamps(a, A, h, s, v, key); pri = pri & ~L; sec = sec & ~L
    def soft(m): return np.clip(nd.gaussian_filter(m.astype(float), 0.6) * 1.15, 0, 1) * ~L
    out = np.zeros((H, W, 3), np.uint8)
    out[..., 0] = (soft(pri) * A * 255).astype(np.uint8); out[..., 1] = (soft(sec) * A * 255).astype(np.uint8)
    out[..., 2] = np.where(L, 64, 0).astype(np.uint8)  # B = 64: luz (el juego no la tiñe nunca)
    return out, a.astype(np.uint8)

def demo(a, m, cols):
    # vista previa: principal, secundario y casco pintados como en el juego
    rgb = a[..., :3].astype(float) / 255; L = rgb @ [0.3, 0.59, 0.11]; out = rgb.copy()
    for ch, col in zip((0, 1), cols[:2]):
        w = m[..., ch] / 255.0
        if w.max() == 0: continue
        lm = np.percentile(L[w > 0.5], 92) if (w > 0.5).any() else 1
        sh = np.clip(L / lm, 0, 1.15)[..., None] ** 1.1 * np.array(col) / 255
        sh = np.where(sh > 1, 1, sh); out = out * (1 - w[..., None]) + sh * w[..., None]
    sw = (m[..., 2] == 255)[..., None]; sh = np.clip(L / 0.3, 0, 1.3)[..., None] * np.array(cols[2]) / 255
    out = np.where(sw, np.clip(sh, 0, 1), out)
    return np.dstack([np.clip(out * 255, 0, 255).astype(np.uint8), a[..., 3]])

if __name__ == '__main__':
    ver = sys.argv[1] if len(sys.argv) > 1 else None; prev = []
    for f in sorted(glob.glob('assets/motos/*.png')):
        k = os.path.basename(f)[:-4]
        if k in ('ruedas', 'escapes', 'piloto', 'policia') or k.endswith('_m'): continue
        m, a = masks(f); Image.fromarray(m).save(f'assets/motos/{k}_m.png', optimize=True)
        if ver: prev.append((k, a, m))
    if ver:
        os.makedirs(ver, exist_ok=True)
        S = Image.new('RGBA', (4 * 240, len(prev) * 200), (40, 40, 40, 255))
        for i, (k, a, m) in enumerate(prev):
            for j, im in enumerate([a, np.dstack([m, a[..., 3]]), demo(a, m, [(30, 200, 80), (250, 200, 20), (220, 30, 40)]), demo(a, m, [(230, 40, 140), (20, 20, 25), (240, 240, 245)])]):
                t = Image.fromarray(im.astype(np.uint8)); t.thumbnail((230, 190)); S.alpha_composite(t, (j * 240, i * 200))
        S.save(f'{ver}/pintura.png')

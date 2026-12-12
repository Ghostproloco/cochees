# Prepara los sprites de coches: quita logos, saca la capa de pintura en gris y detecta los pasos de rueda.
# Uso: python3 -I tools/sprites.py <carpeta_recortes> <carpeta_repo> [id ...]
# Con ids, solo procesa esos coches y los añade a js/carmeta.js (el resto se queda como estaba).
import sys, json, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, REPO = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3:]
OUTW = 400
WHITE = ['s180', 'gr86', 't3', 'escortv', 'nevera', 'm720', 'dbs', 'lmp919', 'abarth', 'rs911', 'mini', 'alpine', 's1', 'yaris', 'samurai', 'cayenne', 'express', 'veyron', 'chiron', 'aventa',
         'seis', 'inca', 'brisatd', 'felin', 'corsario',
         'lince', 'hachi', 'nordik', 'falke30', 'r32', 'kaze', 'bravo', 'toro69', 'evo', 'gecko', 'oni', 'raijin', 'geckot', 'ryu', 'seika', 'quattro', 'p959',
         'tenku', 'ritter', 'vinter', 'sirena', 'cuneo', 'grava', 'aquilon', 'lumen', 'rafaga', 'spettro']
COLOR = ['brisagti', 'bambino', 'familia', 'zephyr', 'monte', 'cubo', 'viva',
         'civic', 'v850', 'c10', 'falkem', 'sti', 'r7', 'nx', 'tauro', 'furia', 'kenzan35', 'hana', 'tsubasa', 'sora', 'rally6',
         'm3', 'delta', 'cosworth', 'p205', 'r5t', 'cupra', 'testa', 'diablo', 'camaro', 'cuda', 'vette', 'cobra', 'viper', 'gt40']
GREY = ['kenzan', 'tornado']  # gris medio
BLACK = ['xara', 'evo190', 'transam', 'chaser']
SOFT = ['gt40', 'cubo', 'familia']  # colores claros poco saturados (azul celeste)
WHEELS_FIX = {'familia': [[79.5, 28.8, 109.4], [321.5, 28.8, 109.4]], 'xara': [[73.5, 33.8, 125.2], [323, 33.8, 125.2]], 'cobra': [[85, 36, 96], [308, 36, 95]], 'evo190': [[94, 30, 104], [325, 30, 102]], 'p205': [[65, 29.5, 109], [318, 29.5, 109]], 'escortv': [[94, 27, 114.4], [326, 27, 114.4]]}  # pasos rellenos de negro: ruedas puestas a mano
WHEEL_K = {}  # p. ej. {'id': 0.8}: rueda algo más pequeña que el paso, apoyada en el mismo suelo
DARK = ['demonio']

def inpaint(id, a):
    if id == 'gecko':  # letras sobre la franja verde -> franja lisa
        r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
        green = (g > r + 30) & (g > b + 10)
        med = np.median(a[80:90, 108:228][green[80:90, 108:228]][:, :3], axis=0)
        box = np.zeros(green.shape, bool); box[80:90, 108:229] = True
        light = box & ~green & (np.maximum(np.maximum(r, g), b) > 120)
        a[light, :3] = med
    if id == 'furia':  # escudo de la puerta -> chapa
        for y in range(41, 58):
            L, R = a[y, 231, :3].astype(float), a[y, 248, :3].astype(float)
            for x in range(232, 248):
                t = (x - 231) / 17
                a[y, x, :3] = (L * (1 - t) + R * t).astype(np.uint8)
    return a

meta = {}
if ONLY:
    import re
    meta = json.loads(re.search(r'CARMETA = (\{.*\});', open(f'{REPO}/js/carmeta.js').read()).group(1))
for id in WHITE + COLOR + DARK + GREY + BLACK:
    if ONLY and id not in ONLY: continue
    im = Image.open(f'{SRC}/{id}.png').convert('RGBA')
    a = np.array(im)
    a = inpaint(id, a)
    # recorte justo
    al = a[..., 3] > 127
    ys, xs = np.nonzero(al); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    H0, W0 = a.shape[:2]
    # reescala
    s = OUTW / W0; H = round(H0 * s)
    im = Image.fromarray(a).resize((OUTW, H), Image.LANCZOS)
    a = np.array(im); al = a[..., 3] > 127
    a[..., 3] = np.where(al, 255, 0)
    rgb = a[..., :3].astype(float) / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    V = mx; S = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    hsv = np.array(Image.fromarray(a[..., :3]).convert('HSV')).astype(float)
    Hh = hsv[..., 0] * 360 / 255
    lum = rgb @ [0.299, 0.587, 0.114]
    # ---- pasos de rueda: por columna, tramo oscuro/vacío desde abajo
    dark = (~al) | (lum < 0.12)
    darkA = (~al) | (lum < 0.2)
    def detect(darkA):
        run = np.zeros(OUTW, int)
        for x in range(OUTW):
            col = darkA[:, x]; n = 0
            for y in range(H - 1, -1, -1):
                if col[y]: n += 1
                else: break
            run[x] = n
        big = run > 0.2 * H
        lab, nl = ndimage.label(big)
        segs = []
        for k in range(1, nl + 1):
            idx = np.nonzero(lab == k)[0]
            if idx[0] == 0 or idx[-1] == OUTW - 1: continue
            segs.append((len(idx), idx[0], idx[-1], H - run[idx].max()))
        segs = sorted(sorted(segs, reverse=True)[:2], key=lambda s: s[1])
        if len(segs) != 2: return None
        arcs = []
        for w, x0, x1, apex in segs:
            # ancho real del paso de rueda (cuerda de abajo), sin meterse en los voladizos
            a0, a1, lim = x0, x1, 0.3 * w
            while a0 > 0 and x0 - a0 < lim and run[a0 - 1] > 0.05 * H: a0 -= 1
            while a1 < OUTW - 1 and a1 - x1 < lim and run[a1 + 1] > 0.05 * H: a1 += 1
            arcs.append(((a0 + a1) / 2, (a1 - a0 + 1) / 2, apex))
        ra = min(a[1] for a in arcs)  # las dos ruedas iguales; manda el paso más limpio
        wk = WHEEL_K.get(id, 1)
        wheels = [[round(cx, 1), round(ra * 0.9 * wk, 1), round(apex + ra * 0.98 + ra * 0.9 * (1 - wk), 1)] for cx, _, apex in arcs]
        return wheels
    wheels = detect(dark)
    if wheels is None or min(w[1] for w in wheels) < 15: wheels = detect(darkA)  # pasos poco oscuros (p. ej. evo)
    assert wheels, id
    if id in WHEELS_FIX: wheels = WHEELS_FIX[id]
    # ---- pintura
    if id in WHITE:
        paint = al & (S < 0.2) & (V > 0.42)
    elif id in COLOR:
        sel = al & (S > (0.2 if id in SOFT else 0.45)) & (V > 0.3)
        hh = Hh[sel]; hist = np.histogram(hh, 36, (0, 360))[0]; h0 = (np.argmax(hist) + 0.5) * 10
        d = np.abs((Hh - h0 + 180) % 360 - 180)
        smin = 0.2 if id in SOFT else 0.45
        paint = al & (d < 40) & (S > smin) & (V > 0.1)
    elif id in BLACK:
        bl = a[..., 2].astype(int) - a[..., 0].astype(int)
        paint = al & (S < 0.3) & (V > 0.035) & (V < 0.5) & (bl < 22)
    elif id in GREY:
        paint = al & (S < 0.17) & (V > 0.19) & (V < 0.7)
    else:
        paint = al & (S < 0.3) & (V > 0.17) & (V < 0.75)
    # nada de pintura dentro de los pasos de rueda ni en el borde negro
    if id in WHITE or id in GREY: paint &= ~dark
    if id in BLACK:
        paint &= ~((~al) | (lum < 0.03))
        yy, xx = np.mgrid[0:H, 0:OUTW]
        for wx, wr, wy in wheels: paint &= (xx - wx) ** 2 + (yy - wy) ** 2 > (wr * 1.08) ** 2  # nada de pintura dentro de los pasos
    if id in DARK:  # gris oscuro: rellena huecos de la chapa
        yy = np.arange(H)[:, None] * np.ones((1, OUTW))
        xx = np.ones((H, 1)) * np.arange(OUTW)[None, :]
        paint = al & (S < 0.35) & (V > 0.06) & (V < 0.62) & ~((yy > 12) & (yy < 39) & (V > 0.19)) & ~((yy > 14) & (yy < 38) & (xx > 118) & (xx < 298))
    paint = ndimage.binary_opening(paint, np.ones((2, 2)))
    lab, nl = ndimage.label(paint)
    if nl:
        sizes = ndimage.sum(paint, lab, range(1, nl + 1))
        paint = np.isin(lab, 1 + np.nonzero(sizes >= 12)[0])
    v = V[paint]; vm = np.median(v); v98 = np.percentile(v, 99)
    Lp = np.where(V < vm, 0.5 * V / vm, 0.5 + 0.38 * np.clip((V - vm) / max(v98 - vm, 1e-3), 0, 1))
    g8 = (np.clip(Lp, 0, 1) * 255).astype(np.uint8)
    P = np.zeros((H, OUTW, 4), np.uint8)
    P[..., 0] = P[..., 1] = P[..., 2] = g8; P[..., 3] = np.where(paint, 255, 0)
    Image.fromarray(a).save(f'{REPO}/assets/cars/{id}.png', optimize=True)
    Image.fromarray(P).save(f'{REPO}/assets/cars/{id}_p.png', optimize=True)
    # color original de la pintura
    near = paint & (np.abs(V - vm) < 0.04)  # el color que queda en gris medio
    c = np.median(a[..., :3][near], axis=0)
    if id in WHITE and id != 'geckot': c = c * (240 / c.max())  # los blancos, blancos de verdad
    c = c.astype(int)
    # línea de cintura: fila más baja con mucho cristal (oscuro azulado) entre las ruedas
    x0, x1 = int(wheels[0][0]), int(wheels[1][0])
    glass = al & (lum < 0.35) & ~paint
    rows = glass[:, x0:x1].sum(1) > 0.25 * (x1 - x0)
    gy = np.nonzero(rows[: int(H * 0.6)])[0]
    belt = int(gy.max()) + 2 if len(gy) else int(H * 0.4)
    # bajo de la carrocería entre ruedas
    colb = [np.nonzero(al[:, x])[0].max() for x in range(x0 + 10, x1 - 10)]
    sill = int(np.median(colb))
    # altura de faro delantero y escape trasero
    ground = round(max(H, max(w[2] + w[1] for w in wheels)), 1)
    meta[id] = dict(w=OUTW, h=H, ground=ground, wheels=wheels, belt=belt, sill=sill, color='#%02x%02x%02x' % tuple(c),
                    paintPx=int(paint.sum()))
    print(id, OUTW, H, wheels, belt, sill, meta[id]['color'], paint.sum())

with open(f'{REPO}/js/carmeta.js', 'w') as f:
    f.write('// Generado por tools/sprites.py: tamaño de cada sprite, ruedas [x, radio], cintura, bajos y color original.\n')
    f.write('window.CARMETA = ' + json.dumps(meta, separators=(',', ':')) + ';\n')

#!/usr/bin/env python3
"""Piloto aparte (v0.66): motos sin piloto + 6 posturas del piloto + moto de policía.

Lee de una carpeta las 3 hojas de ChatGPT (fondo blanco):
  motos_sin_piloto.png  20 motos sin ruedas ni piloto en 4 filas de 5 (orden alfabético de IDS, como montar.py)
  piloto_poses.png      6 posturas en una fila: sentado, agachado, de pie, echado atrás (caballito), saludando, celebrando
  moto_policia.png      la moto de la patrulla (sin ruedas)
y escribe:
  assets/motos/<id>.png       cuerpo nuevo, colocado para que el basculante y la horquilla caigan en los ejes de siempre
  assets/motos/policia.png    la moto de la patrulla
  assets/motos/piloto.png     las 6 posturas en fila (a la escala de las motos, 260 px/m)
  assets/motos/piloto_m.png   máscara para pintarlo: R casco (255 carcasa, 128 rayas), G rayas de la chaqueta, B vaqueros
  js/motometa.js              añade MOTOMETA.policia y MOTOPILOTO (posturas y dónde se sienta en cada moto)
Las ruedas, el escape y la física no cambian: los ejes (MOTOMETA r y f) son los de antes.
El sitio del piloto en cada moto sale del piloto que traía el dibujo anterior (se ajusta la postura a su silueta)
y luego se baja hasta tocar el asiento.

Uso: python3 -I tools/piloto.py <carpeta con las 3 hojas> [repo]
Después: python3 -I tools/pintura.py (máscaras de pintura de los cuerpos nuevos).
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.signal import fftconvolve

SRC = sys.argv[1]
ROOT = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else '.'
VER = sys.argv[sys.argv.index('--ver') + 1] if '--ver' in sys.argv else None
IDS = ['aerox', 'aerox2', 'ark', 'booster', 'gpr', 'jogrr', 'jogrr2', 'mrt', 'neos', 'neos2',
       'rr', 'rs50', 'runner', 'sendar', 'sendasm', 'shercose', 'shercosm', 'speedfight', 'sr50', 'zip']
DEPORTIVAS = {'gpr', 'rs50'}          # el piloto de antes iba agachado
RS = 0.85                             # escala del piloto de la hoja respecto a las motos
POSES = ['sentado', 'agachado', 'de_pie', 'atras', 'saluda', 'celebra']
ANCLA = [0, 0, 1, 0, 0, 0]            # 0 = se apoya en el asiento (culo), 1 = en los pies (de pie)
POLI = dict(wb=1.40, R=0.30, rueda=10)  # batalla y radio (m) y rueda del atlas de la patrulla
PXM = 260
VIEJAS = 'c5775ac'                   # commit con los dibujos que aún traían el piloto (para saber dónde se sentaba)


def cutout(fn):
    a = np.array(Image.open(os.path.join(SRC, fn)).convert('RGB')).astype(float)
    d = np.abs(255 - a).max(-1); lab, n = nd.label(d < 28)
    edge = set(lab[0].tolist() + lab[-1].tolist() + lab[:, 0].tolist() + lab[:, -1].tolist()) - {0}
    fg = ~np.isin(lab, list(edge)); al = np.where(fg, 255, 0).astype(float)
    ring = nd.binary_dilation(fg) & ~fg; al[ring] = np.clip(d[ring] / 28 * 255, 0, 255)
    return np.dstack([a, al]).astype(np.uint8)


def pieces(rgba, n, rows, dil=4):
    m = rgba[..., 3] > 40; lab, k = nd.label(nd.binary_dilation(m, iterations=dil))
    sz = nd.sum(m, lab, range(1, k + 1)); big = np.argsort(sz)[::-1][:n] + 1; boxes = []
    for i in big:
        ys, xs = np.where((lab == i) & m); boxes.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1, i))
    H = rgba.shape[0]; boxes.sort(key=lambda b: (int((b[1] + b[3]) / 2 / (H / rows)), b[0])); out = []
    for x0, y0, x1, y1, i in boxes:
        c = rgba[y0:y1, x0:x1].copy(); c[~(lab[y0:y1, x0:x1] == i)] = 0; out.append(c)
    return out


def axles(rgba, rb=0.7):
    """Ejes en el dibujo sin ruedas: punta del basculante (abajo a la izquierda) y punta de la horquilla."""
    m = rgba[..., 3] > 100; H, W = m.shape
    lab, n = nd.label(m); m = lab == (np.argmax(nd.sum(m, lab, range(1, n + 1))) + 1)
    ys, xs = np.where(m); top, h = ys.min(), ys.max() - ys.min(); cap = max(4, 0.03 * W)
    # trasero: el punto más bajo del cuarto izquierdo (la tapa del basculante; la punta del guardabarros queda más arriba)
    xs0 = xs.min(); b = m.copy(); b[:int(top + rb * h)] = 0; b[:, int(xs0 + 0.22 * W):] = 0
    yy, xx = np.where(b); i = np.argmax(yy - 0.15 * xx); sel = (np.hypot(xx - xx[i], yy - yy[i]) < cap * 1.8)
    rear = (xx[sel].mean(), yy[sel].mean())
    b = m.copy(); b[:int(top + 0.6 * h)] = 0; b[:, :int(W * 0.6)] = 0
    yy, xx = np.where(b); i = np.argmax(yy + 0.6 * xx); sel = np.hypot(xx - xx[i], yy - yy[i]) < cap * 1.8
    return rear, (xx[sel].mean(), yy[sel].mean())


def fit2(P, Q):
    A, b = [], []
    for (px, py), (qx, qy) in zip(P, Q): A += [[px, 1, 0], [py, 0, 1]]; b += [qx, qy]
    return np.linalg.lstsq(np.array(A, float), np.array(b, float), rcond=None)[0]


def hsv(a):
    a = a.astype(float); r, g, b = [a[..., i] / 255 for i in range(3)]; mx = a[..., :3].max(-1) / 255; mn = a[..., :3].min(-1) / 255; d = mx - mn + 1e-9
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(mx > 0, d / (mx + 1e-9), 0), mx


def rider_parts(p):
    A = p[..., 3] > 100; h, s, v = hsv(p); H, W = A.shape
    jeans = A & (h > 195) & (h < 245) & (s > 0.15) & (v > 0.15)
    lab, n = nd.label(jeans); sz = nd.sum(jeans, lab, range(1, n + 1)); jeans = np.isin(lab, np.where(sz > 0.2 * sz.max())[0] + 1)
    top = np.where(A.any(1))[0][0]
    light = A & (s < 0.2) & (v > 0.7); lab, n = nd.label(light); sz = nd.sum(light, lab, range(1, n + 1)); shoe = np.zeros_like(A)
    for i in range(1, n + 1):
        yy, _ = np.where(lab == i)
        if sz[i - 1] > 0.002 * H * W and yy.mean() > top + 0.5 * (H - top): shoe |= lab == i
    orange = A & (h > 8) & (h < 45) & (s > 0.45) & (v > 0.35)
    pink = A & ((h > 300) | (h < 8)) & (s > 0.3) & (v > 0.4)
    return A, jeans, shoe, orange, pink, h, s, v


def split(p):
    """Separa la postura en piernas (vaqueros y zapatillas) y tronco (chaqueta, brazos y casco): el tronco gira en la cintura
    para que las manos lleguen al manillar de cada moto. El contorno de las piernas va con ellas."""
    A, jeans, shoe, orange, pink, h, s, v = rider_parts(p)
    L = nd.binary_fill_holes(nd.binary_closing(jeans | shoe, iterations=4)) & A   # las piernas enteras (con las arrugas oscuras)
    low = A & nd.binary_dilation(L, iterations=7)                                  # + su contorno negro y el halo blanco
    up = A & ~low; lab, n = nd.label(up); sz = nd.sum(up, lab, range(1, n + 1))
    keep = np.isin(lab, np.where(sz > 0.03 * sz.max())[0] + 1)                  # fuera motas sueltas junto a las zapatillas
    return low | (up & ~keep), up & keep


def hand_pivot(p, i):
    """Puño de delante (el punto más adelantado por encima de la cintura) y pivote del tronco (cintura, por detrás)."""
    A, jeans, *_ = rider_parts(p); H, W = A.shape
    ys, xs = np.where(jeans); x0 = xs.min(); wj = xs.max() - x0; back = xs < x0 + 0.25 * wj
    pv = (float(x0 + 0.12 * wj), float(ys[back].min() + 6))
    if i == 5: return None, pv                      # celebrando: sin manos en el manillar
    up = A.copy(); up[int(pv[1]):] = 0; up[:int(0.3 * H) if i == 4 else 0] = 0
    yy, xx = np.where(up); j = np.argmax(xx); sel = np.hypot(xx - xx[j], yy - yy[j]) < 14 * RS / 0.85
    return (float(xx[sel].mean()), float(yy[sel].mean())), pv


def anchors(p):
    A, jeans, shoe, *_ = rider_parts(p)
    ys, xs = np.where(jeans); x0 = xs.min(); wj = xs.max() - x0; sel = xs < x0 + 0.1 * wj
    butt = (x0 + 0.05 * wj, ys[sel].max())
    ys, xs = np.where(shoe); foot = (xs.mean(), ys.max())
    return butt, foot


CASCO = [(71, 46, 45), (143, 41, 40), (106, 37, 36), (57, 43, 42), (53, 40, 37), (82, 112, 36)]  # círculo del casco en cada postura (a escala RS)


def rider_mask(p, i):
    A, jeans, shoe, orange, pink, h, s, v = rider_parts(p); H, W = A.shape
    cx, cy, r = CASCO[i]; rows = np.arange(H)[:, None]; cols = np.arange(W)[None, :]
    d2 = (cols - cx) ** 2 + (rows - cy) ** 2
    # el casco: los trozos de dentro del contorno negro que caen casi enteros en el círculo
    lab, n = nd.label(A & (v >= 0.13) & ~jeans & (d2 < (1.3 * r) ** 2)); helmet = np.zeros_like(A)
    for j in range(1, n + 1):
        c = lab == j
        if (c & (d2 < (1.08 * r) ** 2)).sum() > 0.6 * c.sum(): helmet |= c
    helmet = nd.binary_closing(helmet, iterations=2) & A
    shell = helmet & (v < 0.5) & (v >= 0.2) & ~orange & ~pink
    accent = helmet & (orange | pink)
    stripes = orange & ~nd.binary_dilation(helmet, iterations=2)
    soft = lambda m: np.clip(nd.gaussian_filter(m.astype(float), 0.6) * 1.15, 0, 1)
    out = np.zeros((H, W, 4), np.uint8)
    out[..., 0] = np.where(shell, 255, np.where(nd.binary_dilation(accent) & helmet & (s > 0.3), 128, 0))
    out[..., 1] = (soft(nd.binary_dilation(stripes) & (s > 0.25)) * 255).astype(np.uint8)
    out[..., 2] = (soft(jeans) * A * 255).astype(np.uint8); out[..., 3] = 255
    return out


GRIP_AJUSTE = {'sendar': (0, -14)}   # corrección a ojo del puño detectado (px del dibujo)


def grip(can, m, seat, k):
    """Puño del manillar: la mancha oscura que más sale hacia atrás por encima del asiento, delante del piloto."""
    a = np.array(can).astype(float); A = a[..., 3] > 100; v = a[..., :3].max(-1) / 255; wb = m['f'][0] - m['r'][0]; sx, sy = seat
    reg = np.zeros_like(A); reg[:int(sy - 0.04 * wb), int(sx + (0.15 if k == 'policia' else 0.3) * wb):int(m['f'][0] + 0.05 * wb)] = True
    lab, n = nd.label(A & reg & (v < 0.3)); best = None
    for j in range(1, n + 1):
        c = lab == j
        if c.sum() < 40: continue
        ys, xs = np.where(c); x0 = xs.min(); yl = ys[xs < x0 + 6].mean()
        if best is None or x0 < best[0]: best = (x0, yl)
    dx, dy = GRIP_AJUSTE.get(k, (0, 0))
    return [round(float(best[0] + 0.04 * wb + dx), 1), round(float(best[1] + dy), 1)]


def main():
    js = open(os.path.join(ROOT, 'js/motometa.js')).read()
    meta = json.loads(js.split('window.MOTOMETA = ')[1].split(';\n')[0])
    pz = json.loads(js.split('window.MOTOPIEZAS = ')[1].split(';\n')[0])
    bikes = dict(zip(IDS, pieces(cutout('motos_sin_piloto.png'), 20, 4)))
    poses = [Image.fromarray(p) for p in pieces(cutout('piloto_poses.png'), 6, 1, dil=6)]
    poses = [p.resize((round(p.width * RS), round(p.height * RS)), Image.LANCZOS) for p in poses]
    pa = [np.array(p) for p in poses]; anc = [anchors(p) for p in pa]
    # --- atlas del piloto y su máscara ---
    # fila de arriba: piernas; fila de abajo (uy): tronco
    # cada casilla lleva margen (PX a los lados, PT arriba) para que quepan los adornos del casco (cresta, orejas, cuernos...)
    PX, PT = 14, 46
    PW = sum(p.width + 2 * PX for p in poses) + 4 * len(poses); PH = max(p.height for p in poses) + PT; UY = PH + 4
    at = Image.new('RGBA', (PW, 2 * PH + 4)); am = Image.new('RGBA', (PW, 2 * PH + 4)); pinfo = []; x = 0
    for i, p in enumerate(poses):
        low, upp = split(pa[i]); mk = Image.fromarray(rider_mask(pa[i], i))
        for part, yo in ((low, 0), (upp, UY)):
            q = pa[i].copy(); q[~part] = 0; qi = Image.fromarray(q); at.paste(qi, (x + PX, yo + PT)); am.paste(mk, (x + PX, yo + PT), qi)
        (bx, by), (fx, fy) = anc[i]; hd, pv = hand_pivot(pa[i], i); cx, cy, cr = CASCO[i]
        pinfo.append([x, 0, p.width + 2 * PX, p.height + PT, round(bx + PX, 1), round(by + PT, 1), round(fx + PX, 1), round(fy + PT, 1), ANCLA[i],
                      round(pv[0] + PX, 1), round(pv[1] + PT, 1), round(hd[0] + PX, 1) if hd else -1, round(hd[1] + PT, 1) if hd else -1,
                      cx + PX, cy + PT, cr]); x += p.width + 2 * PX + 4
    at.save(os.path.join(ROOT, 'assets/motos/piloto.png'), optimize=True)
    am.convert('RGB').save(os.path.join(ROOT, 'assets/motos/piloto_m.png'), optimize=True)
    # --- motos ---
    sitio = {}; vistas = []
    for k in IDS:
        m = meta[k]; rear, front = axles(bikes[k])
        s, tx, ty = fit2([rear, front], [m['r'][:2], m['f'][:2]])
        nb = Image.fromarray(bikes[k]); nb = nb.resize((round(nb.width * s), round(nb.height * s)), Image.LANCZOS)
        old = np.array(Image.open(io.BytesIO(subprocess.run(['git', '-C', ROOT, 'show', f'{VIEJAS}:assets/motos/{k}.png'], capture_output=True, check=True).stdout)).convert('RGBA'))[..., 3] > 100
        ox, oy = int(np.round(tx)), int(np.round(ty))
        if ox < 0 or oy < 0 or ox + nb.width > m['w'] or oy + nb.height > m['h']:
            raise SystemExit(f'{k}: el cuerpo nuevo se sale del lienzo ({ox},{oy},{nb.width},{nb.height}) en {m["w"]}x{m["h"]}')
        can = Image.new('RGBA', (m['w'], m['h'])); can.paste(nb, (ox, oy), nb)
        body = np.array(can)[..., 3] > 100
        # el piloto de antes = lo que sobra del dibujo viejo; se le ajusta la postura 0 (o la 1 en las deportivas)
        pi = 1 if k in DEPORTIVAS else 0; pm = (pa[pi][..., 3] > 100).astype(float)
        diff = nd.binary_opening(old & ~nd.binary_dilation(body, iterations=3), iterations=2)
        lab, n = nd.label(diff); rid = lab == (np.argmax(nd.sum(diff, lab, range(1, n + 1))) + 1)
        tgt = np.pad(np.where(rid, 1.0, np.where(body, 0.0, -1.0)), ((pm.shape[0],) * 2, (pm.shape[1],) * 2), constant_values=-1)
        sc = fftconvolve(tgt, pm[::-1, ::-1], mode='valid'); iy, ix = np.unravel_index(np.argmax(sc), sc.shape)
        px, py = ix - pm.shape[1], iy - pm.shape[0]
        # bajarlo (o subirlo) hasta que el culo toque el asiento
        (bx, by), _ = anc[pi]; cx0 = int(px + bx); cols = range(max(0, cx0), min(m['w'], cx0 + int(30 * RS / 0.85)))
        tops = [np.where(body[:, c])[0] for c in cols]; tops = [t[0] for t in tops if len(t) and abs(t[0] - (py + by)) < 90]
        if tops: py = int(np.median(tops) + 4 - by)
        seat = [round(px + bx, 1), round(py + by, 1)]; f = anc[pi][1]; foot = [round(px + f[0], 1), round(py + f[1], 1)]
        # pies de la postura 0 si el ajuste fue con la 1
        if pi: f0 = anc[0][1]; b0 = anc[0][0]; foot = [round(seat[0] + f0[0] - b0[0], 1), round(seat[1] + f0[1] - b0[1], 1)]
        sitio[k] = dict(seat=seat, foot=foot, p=pi, grip=grip(can, m, seat, k))
        can.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(ROOT, f'assets/motos/{k}.png'), optimize=True)
        vistas.append((k, can, m)); print(k, 'escala', round(s, 3), 'asiento', seat, 'postura', POSES[pi], flush=True)
    # --- patrulla ---
    pc = pieces(cutout('moto_policia.png'), 1, 1, dil=6)[0]; rear, front = axles(pc, 0.85)
    wb = POLI['wb'] * PXM; R = POLI['R'] * PXM; s = wb / (front[0] - rear[0])
    nb = Image.fromarray(pc); nb = nb.resize((round(nb.width * s), round(nb.height * s)), Image.LANCZOS)
    rx, ry = rear[0] * s, rear[1] * s; fx, fy = front[0] * s, front[1] * s
    pad = int(R) + 4; W = nb.width + 2 * pad; Hh = int(max(ry, fy) + R) + 4
    can = Image.new('RGBA', (W, Hh)); can.paste(nb, (pad, 0), nb); rx += pad; fx += pad
    g = max(ry, fy) + R
    meta['policia'] = dict(w=W, h=Hh, g=round(g, 1), r=[round(rx, 1), round(ry, 1), round(R, 1)], f=[round(fx, 1), round(fy, 1), round(R, 1)],
                           wr=POLI['rueda'], wf=POLI['rueda'], et='m', e=None)
    # asiento de la patrulla: la mancha negra grande de arriba (el sillín), hacia su parte de atrás
    a = np.array(can); h_, s_, v_ = hsv(a); dark = (a[..., 3] > 100) & (v_ < 0.22)
    dark[int(Hh * 0.62):] = 0; dark[:, :int(W * 0.3)] = 0; dark[:, int(W * 0.68):] = 0
    lab, n = nd.label(dark); seatm = lab == (np.argmax(nd.sum(dark, lab, range(1, n + 1))) + 1)
    ys, xs = np.where(seatm); sx = xs.min() + 0.45 * (xs.max() - xs.min())
    col = np.where(a[:, int(sx), 3] > 100)[0]; col = col[col > ys.min() - 5]
    seat = [round(float(sx), 1), round(float(col[0] + 4), 1)]
    b0, f0 = anc[0]; sitio['policia'] = dict(seat=seat, foot=[round(seat[0] + f0[0] - b0[0], 1), round(seat[1] + f0[1] - b0[1], 1)], p=0, grip=grip(can, meta['policia'], seat, 'policia'))
    # las dos luces del techo de la maleta (azul y roja): para el destello
    top = np.zeros((Hh, W), bool); top[:int(Hh * 0.16), :int(W * 0.4)] = True; sat = (a[..., 3] > 100) & (s_ > 0.55) & (v_ > 0.55) & top
    luces = []
    for m_ in (sat & (h_ > 200) & (h_ < 250), sat & ((h_ < 15) | (h_ > 340))):
        yy, xx = np.where(m_); luces.append([round(float(xx.mean()), 1), round(float(yy.mean()), 1)] if len(xx) else None)
    meta['policia']['luces'] = luces
    can.save(os.path.join(ROOT, 'assets/motos/policia.png'), optimize=True); vistas.append(('policia', can, meta['policia']))
    print('policia', W, Hh, meta['policia'], sitio['policia'])
    # --- motometa.js ---
    lines = js.split('\n')
    lines = [l for l in lines if not l.startswith('window.MOTOMETA') and not l.startswith('window.MOTOPILOTO')]
    PIV = '// pivote del tronco x, y, puño x, y (-1 sin mano), casco x, y, radio]; piernas en la fila de arriba y tronco a uy px más abajo.'
    head = [PIV if 'pivote del tronco' in l else l for l in lines if l.startswith('//')]
    rest = [l for l in lines if l and not l.startswith('//')]
    if not any('MOTOPILOTO' in l for l in head):
        head.append('// MOTOPILOTO: piloto.png (tools/piloto.py): posturas [x, y, ancho, alto, culo x, culo y, pie x, pie y, ancla 0 asiento / 1 pies,')
        head.append(PIV)

        head.append('// En cada moto: dónde va el culo (seat), los pies (foot) y el puño del manillar (grip) en px del dibujo, y la postura de serie (p).')
    with open(os.path.join(ROOT, 'js/motometa.js'), 'w') as fo:
        fo.write('\n'.join(head) + '\n')
        fo.write('window.MOTOMETA = ' + json.dumps(meta, separators=(',', ':'), default=float) + ';\n')
        fo.write('\n'.join(rest) + '\n')
        fo.write('window.MOTOPILOTO = ' + json.dumps(dict(poses=pinfo, uy=UY, nombres=POSES, motos=sitio), separators=(',', ':'), default=float) + ';\n')


if __name__ == '__main__':
    main()

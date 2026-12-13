#!/usr/bin/env python3
"""Motos por piezas (v0.60): cuerpo sin ruedas ni escape + ruedas que giran + escapes del Taller.

Lee las 3 hojas de ChatGPT de una carpeta:
  motos_sin_ruedas.png  20 motos en 4 filas (orden alfabético de IDS)
  escapes.png           8 escapes: fila 1 de scooter (serie, 1, 2, 3), fila 2 de marchas
  ruedas.png            10 ruedas en 2 filas (ver RUEDAS)
y escribe:
  assets/motos/<id>.png   cuerpo de cada moto, en la misma escala que antes (260 px/m)
  assets/motos/ruedas.png ruedas limpias (fila 1) y sus pinzas de freno (fila 2), con radio R0
  assets/motos/escapes.png los 8 escapes
  js/motometa.js          medidas de cada moto, ruedas, escape y piezas
La geometría (dónde van las ruedas, escala y posición de cada cuerpo nuevo) está en
tools/montar_base.json: sale de las motos anteriores, así la física no cambia.

Uso: python3 -I tools/montar.py <carpeta con las 3 hojas> [repo] [--ver carpeta]
Las hojas originales están en la rama claude/motos-originales (no se mezcla).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

SRC = sys.argv[1]
ROOT = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else '.'
VER = sys.argv[sys.argv.index('--ver') + 1] if '--ver' in sys.argv else None
IDS = ['aerox', 'aerox2', 'ark', 'booster', 'gpr', 'jogrr', 'jogrr2', 'mrt', 'neos', 'neos2',
       'rr', 'rs50', 'runner', 'sendar', 'sendasm', 'shercose', 'shercosm', 'speedfight', 'sr50', 'zip']
# Ruedas de la hoja: radios (0 = alambre) y si traen pinza de freno dibujada
RUEDAS = {1: (5, 1), 2: (5, 1), 3: (3, 1), 4: (6, 0), 5: (5, 1), 6: (0, 0), 7: (0, 1), 8: (0, 0), 9: (5, 1), 10: (5, 1)}
# 1 scooter negra 5 radios · 2 scooter plata 5 · 3 scooter plata 3 · 4 scooter negra 6 · 5 scooter tacos
# 6 enduro delantera 21" · 7 enduro trasera 18" · 8 supermotard alambre · 9 deportiva roja · 10 deportiva azul
LLEVA = dict(aerox=(1, 1), aerox2=(1, 1), ark=(2, 2), booster=(5, 5), gpr=(10, 10), jogrr=(4, 4), jogrr2=(4, 4),
             mrt=(8, 8), neos=(1, 1), neos2=(3, 3), rr=(7, 6), rs50=(9, 9), runner=(4, 4), sendar=(7, 6),
             sendasm=(8, 8), shercose=(7, 6), shercosm=(8, 8), speedfight=(3, 3), sr50=(9, 9), zip=(2, 2))  # (trasera, delantera)
MARCHAS = {'gpr', 'mrt', 'rr', 'rs50', 'sendar', 'sendasm', 'shercose', 'shercosm'}
# Ajuste fino del escape por moto: (dx, dy) en fracciones de la batalla, escala
AJUSTE = {}
R0 = 80                      # radio de las ruedas en el atlas (px)
ESC_K = 0.62                 # escala de los escapes en el atlas respecto a la hoja


def pieces(fn, n, rows, dil=6):
    a = np.array(Image.open(os.path.join(SRC, fn)).convert('RGBA'))
    m = a[..., 3] > 20
    lab, k = ndi.label(ndi.binary_dilation(m, iterations=dil))
    sz = ndi.sum(m, lab, range(1, k + 1)); big = np.argsort(sz)[::-1][:n] + 1
    boxes = []
    for i in big:
        ys, xs = np.where((lab == i) & m); boxes.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1, i))
    H = a.shape[0]; boxes.sort(key=lambda b: (int((b[1] + b[3]) / 2 / (H / rows)), b[0]))
    out = []
    for x0, y0, x1, y1, i in boxes:
        c = a[y0:y1, x0:x1].copy(); c[~(lab[y0:y1, x0:x1] == i)] = 0; out.append(c)
    return out


def wheels_from_sheet():
    """Corta las 10 ruedas: separa por columnas en cada fila (algunas se tocan con los tacos)."""
    a = np.array(Image.open(os.path.join(SRC, 'ruedas.png')).convert('RGBA'))
    H = a.shape[0]; out = []
    for row in (a[:H // 2], a[H // 2:]):
        col = (row[..., 3] > 20).sum(0); xs = np.where(col > 0)[0]
        # 5 ruedas: cortes en los mínimos cerca de cada quinto
        x0, x1 = xs.min(), xs.max() + 1; step = (x1 - x0) / 5; edges = [x0]
        for j in range(1, 5):
            c = int(x0 + j * step); w = col[c - 40:c + 40]; edges.append(c - 40 + int(np.argmin(w)))
        edges.append(x1)
        for j in range(5):
            c = row[:, edges[j]:edges[j + 1]].copy(); m = c[..., 3] > 20; ys, xx = np.where(m)
            out.append(c[ys.min():ys.max() + 1, xx.min():xx.max() + 1])
    return out


def rotimg(a, ang, c):
    return np.array(Image.fromarray(a.clip(0, 255).astype(np.uint8)).rotate(-np.degrees(ang), resample=Image.BICUBIC, center=c)).astype(float)


def clean_wheel(a, nsp, has_cal):
    """Rueda redonda centrada, sin la pinza de freno (se rellena con la rueda girada un radio)
    y la pinza aparte. Devuelve las dos piezas a radio R0."""
    a = a.astype(float)
    m = ndi.binary_fill_holes(a[..., 3] > 40)
    lab, n = ndi.label(m); m = lab == (np.argmax(ndi.sum(m, lab, range(1, n + 1))) + 1)
    a[~m] = 0
    e = m & ~ndi.binary_erosion(m); ys, xs = np.where(e)
    A = np.c_[2 * xs, 2 * ys, np.ones(len(xs))]; b = xs ** 2 + ys ** 2
    cx, cy, c = np.linalg.lstsq(A, b, rcond=None)[0]; R = np.sqrt(c + cx ** 2 + cy ** 2)
    H, W = m.shape; yy, xx = np.mgrid[:H, :W]; r = np.hypot(xx - cx, yy - cy)
    a[r > R + 2] = 0
    cal = np.zeros(m.shape, bool); fill = cal
    if has_cal:
        angs = [2 * np.pi / nsp, -2 * np.pi / nsp] if nsp else [np.pi, np.pi * 0.9]
        pm = a.copy(); pm[..., :3] *= pm[..., 3:4] / 255
        ds = []
        for t in angs:
            q = rotimg(a, t, (cx, cy)); q[..., :3] *= q[..., 3:4] / 255; ds.append(np.abs(pm - q).sum(-1))
        d = np.minimum(*ds); lum = a[..., :3] @ [0.3, 0.59, 0.11]
        cand = ndi.binary_opening((d > 140) & (r > 0.25 * R) & (r < 0.8 * R) & (lum > 110), iterations=2)
        lab, k = ndi.label(cand)
        if k:
            big = np.argmax(ndi.sum(cand, lab, range(1, k + 1))) + 1
            cal = ndi.binary_fill_holes(ndi.binary_dilation(lab == big, iterations=3)) & (r < 0.85 * R)
            fill = ndi.binary_dilation(cal, iterations=14) & (r < 0.84 * R) & (r > 0.16 * R)
    clean = a.copy()
    if fill.any():
        src = rotimg(a, -(2 * np.pi / nsp if nsp else np.pi), (cx, cy)); clean[fill] = src[fill]
    over = np.zeros_like(a); over[cal] = a[cal]
    k = R0 / R; T = 2 * (R0 + 4) + 1; out = []
    for x in (clean, over):
        im = Image.fromarray(x.clip(0, 255).astype(np.uint8))
        im = im.transform((T, T), Image.AFFINE, (1 / k, 0, cx - (R0 + 4) / k, 0, 1 / k, cy - (R0 + 4) / k), resample=Image.BICUBIC)
        out.append(np.array(im))
    return out


def main():
    base = json.load(open(os.path.join(ROOT, 'tools/montar_base.json')))
    bikes = dict(zip(IDS, pieces('motos_sin_ruedas.png', 20, 4)))
    escs = pieces('escapes.png', 8, 2)
    whs = wheels_from_sheet()
    # --- ruedas ---
    T = 2 * (R0 + 4) + 1
    atlas = np.zeros((2 * T, 10 * T, 4), np.uint8); rinfo = {}
    for i, a in enumerate(whs, 1):
        nsp, cal = RUEDAS[i]; cl, ov = clean_wheel(a, nsp, cal)
        atlas[:T, (i - 1) * T:i * T] = cl; atlas[T:, (i - 1) * T:i * T] = ov
        rinfo[i] = [nsp or 24, int(ov[..., 3].max() > 0)]
    Image.fromarray(atlas).save(os.path.join(ROOT, 'assets/motos/ruedas.png'), optimize=True)
    # --- escapes ---
    es = [Image.fromarray(e).resize((round(e.shape[1] * ESC_K), round(e.shape[0] * ESC_K)), Image.LANCZOS) for e in escs]
    EW = sum(e.width for e in es) + 2 * len(es); EH = max(e.height for e in es)
    eat = Image.new('RGBA', (EW, EH), (0, 0, 0, 0)); einfo = []; x = 0
    for e in es:
        eat.paste(e, (x, 0)); einfo.append([x, 0, e.width, e.height]); x += e.width + 2
    eat.save(os.path.join(ROOT, 'assets/motos/escapes.png'), optimize=True)
    # --- motos ---
    meta = {}; vistas = []
    for k in IDS:
        b = base[k]; mt = b['meta']; al = b['al']
        body = Image.fromarray(bikes[k]); body = body.resize((round(body.width * al['s']), round(body.height * al['s'])), Image.LANCZOS)
        rx, ry, Rr = mt['r']; fx, fy, Rf = mt['f']; wb = fx - rx
        tipo = 'm' if k in MARCHAS else 's'
        e0 = einfo[4 if tipo == 'm' else 0]
        if tipo == 's':
            ew = 0.56 * wb; ex = rx - 0.17 * wb; eyb = ry + 0.22 * Rr          # izquierda y abajo del escape
        else:
            ew = 0.62 * wb; ex = rx + 0.02 * wb; eyb = ry + 0.22 * Rr
        aj = AJUSTE.get(k, (0, 0, 1)); ew *= aj[2]; ex += aj[0] * wb; eyb += aj[1] * wb
        eh = ew * e0[3] / e0[2]; ey = eyb - eh
        # lienzo: que quepan cuerpo, ruedas y escape
        x0 = min(al['dx'], rx - Rr - 2, fx - Rf - 2, ex, 0); y0 = min(al['dy'], ry - Rr, fy - Rf, ey, 0)
        x1 = max(al['dx'] + body.width, rx + Rr + 2, fx + Rf + 2, ex + ew * 1.12, mt['w'])
        y1 = max(al['dy'] + body.height, mt['g'] + 1, ey + eh, mt['h'])
        ox, oy = -int(np.floor(x0)), -int(np.floor(y0)); W = int(np.ceil(x1)) + ox; H = int(np.ceil(y1)) + oy
        can = Image.new('RGBA', (W, H), (0, 0, 0, 0)); can.paste(body, (al['dx'] + ox, al['dy'] + oy), body)
        can.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(ROOT, f'assets/motos/{k}.png'), optimize=True)
        L, F = LLEVA[k]
        meta[k] = dict(w=W, h=H, g=round(mt['g'] + oy, 1), r=[round(rx + ox, 1), round(ry + oy, 1), Rr], f=[round(fx + ox, 1), round(fy + oy, 1), Rf],
                       wr=L, wf=F, et=tipo, e=[round(ex + ox, 1), round(ey + oy, 1), round(ew / e0[2], 4)])
        vistas.append((k, can, meta[k]))
        print(k, W, H, 'ruedas', L, F, 'escape', tipo, flush=True)
    with open(os.path.join(ROOT, 'js/motometa.js'), 'w') as f:
        f.write('// Generado por tools/montar.py. Por moto: tamaño (w, h) en px a 260 px/m, suelo (g), ruedas trasera (r) y delantera (f) [x, y, radio],\n')
        f.write('// rueda que lleva cada una (wr, wf), tipo de escape (et: s scooter, m marchas) y dónde va [x, y, escala].\n')
        f.write('// MOTOPIEZAS: ruedas.png (R0, lado de cada pieza T, por rueda [radios, tiene pinza]) y escapes.png [x, y, ancho, alto] (4 de scooter y 4 de marchas).\n')
        f.write('window.MOTOMETA = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
        f.write('window.MOTOPIEZAS = ' + json.dumps(dict(R0=R0, T=T, ruedas=rinfo, escapes=einfo), separators=(',', ':')) + ';\n')
    if VER:
        os.makedirs(VER, exist_ok=True)
        wat = Image.open(os.path.join(ROOT, 'assets/motos/ruedas.png')); cw = 360; sheet = Image.new('RGB', (4 * cw, 5 * cw), (60, 140, 60)); dd = ImageDraw.Draw(sheet)
        for i, (k, can, m) in enumerate(vistas):
            c = Image.new('RGBA', can.size, (60, 140, 60, 255))
            for key, wk in (('r', m['wr']), ('f', m['wf'])):
                x, y, R = m[key]; s = R / R0; t = wat.crop(((wk - 1) * T, 0, wk * T, T)).resize((round(T * s), round(T * s)), Image.LANCZOS)
                c.alpha_composite(t, (round(x - T * s / 2), round(y - T * s / 2)))
                p = wat.crop(((wk - 1) * T, T, wk * T, 2 * T)).resize((round(T * s), round(T * s)), Image.LANCZOS)
                c.alpha_composite(p, (round(x - T * s / 2), round(y - T * s / 2)))
            c.alpha_composite(can)
            lv = i % 4; ei = einfo[(4 if m['et'] == 'm' else 0) + lv]; es_ = m['e'][2]
            eim = eat.crop((ei[0], ei[1], ei[0] + ei[2], ei[1] + ei[3])).resize((round(ei[2] * es_), round(ei[3] * es_)), Image.LANCZOS)
            e0 = einfo[4 if m['et'] == 'm' else 0]; c.alpha_composite(eim, (round(m['e'][0] + (e0[2] - ei[2]) * es_), round(m['e'][1] + (e0[3] - ei[3]) * es_)))   # se apoya abajo a la derecha (junto al motor)
            c.thumbnail((cw - 6, cw - 20)); sheet.paste(c.convert('RGB'), ((i % 4) * cw, (i // 4) * cw)); dd.text(((i % 4) * cw + 4, (i // 4) * cw + cw - 16), f'{k} escape {lv}', fill=(255, 255, 255))
        sheet.save(os.path.join(VER, 'montadas.png'))


if __name__ == '__main__':
    main()

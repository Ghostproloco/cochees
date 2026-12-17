#!/usr/bin/env python3
"""Motos del carnet (v0.92): 10 motos de 110 a 400 cc, cada una de una imagen suelta de ChatGPT.

Cada imagen: vista lateral mirando a la derecha, SIN ruedas, SIN piloto, fondo transparente, CON su propio escape
(por eso en MOTOMETA llevan e = null: el escape del taller no se dibuja encima).
Los ejes de las ruedas se marcan a mano (EJES, en px de la imagen original) y se miden la batalla y el radio en metros.

Escribe:
  assets/motos/<id>.png     cuerpo a 260 px/m, en un lienzo donde caben las ruedas
  js/motometa.js            añade MOTOMETA[<id>] y MOTOPILOTO.motos[<id>] (asiento, pies y puño del manillar)
  imprime la línea PLACA de cada moto (punta de la cola, borde de la placa y ángulo de roce) para js/motos.js
  assets/motos/<id>_m.png   máscara de pintura (tools/pintura.py), sin el escape cromado (SIN_PINTURA)

Uso: python3 -I tools/motos_carnet.py <carpeta con <id>.png> [repo] [--ver carpeta]
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pintura
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

SRC = sys.argv[1]
ROOT = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else '.'
VER = sys.argv[sys.argv.index('--ver') + 1] if '--ver' in sys.argv else None
PXM = 260
# id: eje trasero (x, y), eje delantero (x, y) en px de la imagen, batalla (m), radio trasero y delantero (m),
#     rueda del atlas trasera y delantera, postura de serie (0 sentado, 1 agachado). ASIENTO y PUNO: dónde va el culo del piloto
#     (encima del sillín) y el final del puño del manillar, también en px de la imagen original y marcados a mano.
EJES = {
    'pistera':  ((78, 707), (1622, 707), 1.55, 0.26, 0.26, 8, 8, 0),
    'grau':     ((345, 800), (1528, 800), 1.32, 0.31, 0.31, 4, 4, 0),
    'semiauto': ((255, 815), (1305, 850), 1.24, 0.30, 0.30, 8, 8, 0),
    'motoneta': ((290, 900), (1390, 900), 1.31, 0.27, 0.27, 1, 1, 0),
    'chopera':  ((330, 822), (1580, 822), 1.49, 0.30, 0.30, 4, 4, 0),
    'doble':    ((167, 870), (1360, 878), 1.42, 0.33, 0.36, 7, 6, 0),
    'smoto125': ((190, 900), (1360, 912), 1.43, 0.30, 0.30, 8, 8, 0),
    'cafe125':  ((185, 742), (1385, 772), 1.32, 0.29, 0.29, 8, 8, 0),
    'sport300': ((140, 782), (1355, 802), 1.405, 0.30, 0.30, 9, 9, 1),
    'naked400': ((135, 870), (1428, 880), 1.357, 0.30, 0.30, 4, 4, 0),
}
ASIENTO = {'pistera': (560, 318), 'grau': (640, 360), 'semiauto': (560, 392), 'motoneta': (600, 450), 'chopera': (650, 428),
           'doble': (600, 372), 'smoto125': (600, 415), 'cafe125': (520, 385), 'sport300': (520, 362), 'naked400': (560, 395)}
PUNO = {'pistera': (1215, 140), 'grau': (1040, 185), 'semiauto': (910, 240), 'motoneta': (835, 280), 'chopera': (980, 185),
        'doble': (870, 190), 'smoto125': (910, 215), 'cafe125': (1025, 270), 'sport300': (955, 325), 'naked400': (1000, 200)}
# zonas que no se pintan (escapes cromados), en px de la imagen original
SIN_PINTURA = {'pistera': [(460, 590, 1310, 880)], 'cafe125': [(150, 760, 1070, 900), (980, 590, 1070, 900)], 'naked400': [(360, 820, 1060, 990)]}
# horquilla que no trae el dibujo (la motoneta: la rueda va bajo el guardabarros): [x arriba, y arriba, x abajo, y abajo, grosor] en px originales
HORQUILLA = {'motoneta': (1392, 735, 1390, 905, 46)}


def hsv(a):
    a = a.astype(float); r, g, b = [a[..., i] / 255 for i in range(3)]; mx = a[..., :3].max(-1) / 255; mn = a[..., :3].min(-1) / 255; d = mx - mn + 1e-9
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(mx > 0, d / (mx + 1e-9), 0), mx


def load(k):
    im = Image.open(os.path.join(SRC, k + '.png')).convert('RGBA')
    if k in HORQUILLA:  # tubo oscuro con brillo y contorno, por delante de la rueda
        x0, y0, x1, y1, t = HORQUILLA[k]; d = ImageDraw.Draw(im)
        d.line([(x0, y0), (x1, y1)], fill=(14, 14, 16, 255), width=t + 10)
        d.line([(x0, y0), (x1, y1)], fill=(52, 54, 58, 255), width=t)
        d.line([(x0 - t * 0.18, y0), (x1 - t * 0.18, y1)], fill=(120, 124, 130, 255), width=max(3, t // 6))
        d.ellipse([x1 - t * 0.32, y1 - t * 0.32, x1 + t * 0.32, y1 + t * 0.32], fill=(150, 152, 158, 255), outline=(14, 14, 16, 255), width=5)
    a = np.array(im); al = a[..., 3]
    # fuera el halo de las imágenes con brillo: lo casi transparente, y solo la pieza grande
    al[al < 40] = 0; m = al > 0; lab, n = nd.label(nd.binary_dilation(m, iterations=3))
    keep = lab == (np.argmax(nd.sum(m, lab, range(1, n + 1))) + 1); al[~keep] = 0; a[..., 3] = al
    return a


def main():
    js = open(os.path.join(ROOT, 'js/motometa.js')).read()
    meta = json.loads(js.split('window.MOTOMETA = ')[1].split(';\n')[0])
    pil = json.loads(js.split('window.MOTOPILOTO = ')[1].split(';\n')[0])
    b0 = pil['poses'][0][4:6]; f0 = pil['poses'][0][6:8]
    placas = {}; vistas = []
    for k, ((rx, ry), (fx, fy), wbm, Rrm, Rfm, wr, wf, pose) in EJES.items():
        a = load(k); s = wbm * PXM / np.hypot(fx - rx, fy - ry)
        body = Image.fromarray(a); body = body.resize((round(body.width * s), round(body.height * s)), Image.LANCZOS)
        Rr, Rf = Rrm * PXM, Rfm * PXM; RX, RY, FX, FY = rx * s, ry * s, fx * s, fy * s
        x0 = min(0, RX - Rr - 2); y0 = min(0, RY - Rr - 2, FY - Rf - 2)
        x1 = max(body.width, FX + Rf + 2); y1 = max(body.height, RY + Rr + 2, FY + Rf + 2)
        ox, oy = -int(np.floor(x0)), -int(np.floor(y0)); W = int(np.ceil(x1)) + ox; H = int(np.ceil(y1)) + oy
        can = Image.new('RGBA', (W, H), (0, 0, 0, 0)); can.paste(body, (ox, oy), body)
        RX += ox; FX += ox; RY += oy; FY += oy
        g = max(RY + Rr, FY + Rf)
        meta[k] = dict(w=W, h=H, g=round(float(g), 1), r=[round(float(RX), 1), round(float(RY), 1), round(float(Rr), 1)],
                       f=[round(float(FX), 1), round(float(FY), 1), round(float(Rf), 1)], wr=wr, wf=wf, et='m', e=None)
        c = np.array(can)
        P = lambda q, dx=0: [round(float(q[0] * s + ox + dx), 1), round(float(q[1] * s + oy), 1)]
        seat = P(ASIENTO[k]); seat[1] += 4; foot = [round(seat[0] + f0[0] - b0[0], 1), round(seat[1] + f0[1] - b0[1], 1)]
        pil['motos'][k] = dict(seat=seat, foot=foot, p=pose, grip=P(PUNO[k], 0.04 * (FX - RX)))
        # matrícula: la punta de atrás de la cola (lo opaco más a la izquierda en la mitad de arriba) y la placa colgando
        A = c[..., 3] > 100; up = A.copy(); up[int(seat[1] + 0.25 * (g - seat[1])):] = 0
        xs = np.where(up.any(0))[0]; tx = xs[0]; ty = np.where(up[:, tx:tx + 4].any(1))[0].mean()
        px_, py_ = tx - 8, ty + 28; cy = RY + Rr; th = np.arctan2(cy - py_, RX - px_)
        placas[k] = [int(tx), int(round(ty)), int(px_), int(round(py_)), round(float(th), 3)]
        can.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(ROOT, f'assets/motos/{k}.png'), optimize=True)
        pintura.MARCHAS.add(k)  # sin buscar manchas blancas sueltas como faros: la chapa es blanca
        mk, _ = pintura.masks(os.path.join(ROOT, f'assets/motos/{k}.png'))
        for (a0, b0_, a1, b1) in SIN_PINTURA.get(k, []):
            mk[int(b0_ * s + oy):int(b1 * s + oy) + 1, int(a0 * s + ox):int(a1 * s + ox) + 1, :2] = 0
        Image.fromarray(mk).save(os.path.join(ROOT, f'assets/motos/{k}_m.png'), optimize=True)
        vistas.append((k, can, meta[k], pil['motos'][k], placas[k]))
        print(k, W, H, 'escala', round(s, 3), 'asiento', seat, 'puño', pil['motos'][k]['grip'], flush=True)
    lines = js.split('\n'); out = []
    for l in lines:
        if l.startswith('window.MOTOMETA = '): l = 'window.MOTOMETA = ' + json.dumps(meta, separators=(',', ':')) + ';'
        elif l.startswith('window.MOTOPILOTO = '): l = 'window.MOTOPILOTO = ' + json.dumps(pil, separators=(',', ':')) + ';'
        out.append(l)
    open(os.path.join(ROOT, 'js/motometa.js'), 'w').write('\n'.join(out))
    print('PLACA', json.dumps(placas, separators=(',', ':')))
    if VER:
        os.makedirs(VER, exist_ok=True); wat = Image.open(os.path.join(ROOT, 'assets/motos/ruedas.png'))
        pz = json.loads(js.split('window.MOTOPIEZAS = ')[1].split(';\n')[0]); T, R0 = pz['T'], pz['R0']
        cw = 420; sheet = Image.new('RGB', (3 * cw, 4 * 300), (60, 140, 60)); dd = ImageDraw.Draw(sheet)
        for i, (k, can, m, p, pl) in enumerate(vistas):
            cv = Image.new('RGBA', (can.width, can.height + 10), (60, 140, 60, 255))
            for key, wk in (('r', m['wr']), ('f', m['wf'])):
                x, y, R = m[key]; sc = R / R0; t = wat.crop(((wk - 1) * T, 0, wk * T, T)).resize((round(T * sc), round(T * sc)), Image.LANCZOS)
                cv.alpha_composite(t, (round(x - T * sc / 2), round(y - T * sc / 2)))
            cv.alpha_composite(can); d2 = ImageDraw.Draw(cv)
            for (x, y), col in ((p['seat'], (255, 0, 0)), (p['foot'], (0, 0, 255)), (p['grip'], (255, 255, 0)), ((pl[2], pl[3]), (255, 0, 255))):
                d2.ellipse([x - 6, y - 6, x + 6, y + 6], fill=col)
            d2.line([(0, m['g']), (can.width, m['g'])], fill=(0, 0, 0), width=2)
            cv.thumbnail((cw - 6, 290)); sheet.paste(cv.convert('RGB'), ((i % 3) * cw, (i // 3) * 300)); dd.text(((i % 3) * cw + 4, (i // 3) * 300 + 4), k, fill=(255, 255, 255))
        sheet.save(os.path.join(VER, 'carnet.png'))


if __name__ == '__main__':
    main()

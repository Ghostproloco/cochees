# Busca en cada coche dónde están los faros delanteros y los pilotos traseros (para que la luz salga de ahí).
# Uso: python3 -I tools/faros.py .   → escribe js/lampmeta.js
import sys, json, glob, os
import numpy as np
from PIL import Image
from scipy import ndimage
REPO = sys.argv[1]
out = {}
for f in sorted(glob.glob(f'{REPO}/assets/cars/*.png')):
    id = os.path.basename(f)[:-4]
    if id.endswith('_p'): continue
    a = np.array(Image.open(f).convert('RGBA')).astype(float)
    p = np.array(Image.open(f'{REPO}/assets/cars/{id}_p.png').convert('RGBA'))[..., 3] > 127
    H, W = a.shape[:2]; al = a[..., 3] > 127
    r, g, b = a[..., 0] / 255, a[..., 1] / 255, a[..., 2] / 255
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    yy, xx = np.mgrid[0:H, 0:W]
    def best(mask, prefer):
        lab, n = ndimage.label(mask)
        if not n: return None
        bestk, bs = 0, -1
        for k in range(1, n + 1):
            m = lab == k; sz = m.sum()
            if sz < 3: continue
            sc = sz * (1 + prefer(xx[m].mean()))
            if sc > bs: bs, bestk = sc, k
        if not bestk: return None
        m = lab == bestk
        return [round(float(xx[m].mean()), 1), round(float(yy[m].mean()), 1)]
    # faro: claro (blanco o amarillo) en el 16 % delantero, por encima de los bajos, que no sea chapa
    front = al & (xx > W * 0.84) & (yy < H * 0.85) & (yy > H * 0.2)
    head = front & (lum > 0.7) & ~p & (b < 0.98 * r + 0.3)
    hf = best(head, lambda x: (x - W * 0.84) / (W * 0.16))
    if hf is None: hf = best(front & (lum > 0.6), lambda x: 0)
    # piloto: rojo o naranja en el 14 % trasero
    rear = al & (xx < W * 0.14) & (yy < H * 0.85)
    tail = rear & (r > 0.55) & (g < r * 0.62) & (b < r * 0.55) & ((mx - mn) > 0.35)
    tr = best(tail, lambda x: (W * 0.14 - x) / (W * 0.14))
    # bajos del parachoques delantero y trasero (para el labio y el difusor de los kits)
    import re
    M = json.loads(re.search(r'CARMETA = (\{.*\});', open(f'{REPO}/js/carmeta.js').read()).group(1))[id]
    (wr, rr, _), (wf, rf, _) = M['wheels']
    def bottom(x0, x1):
        cols = [np.nonzero(al[:, x])[0].max() for x in range(max(0, int(x0)), min(W, int(x1))) if al[:, x].any()]
        return round(float(np.median(cols)), 1) if cols else float(M['sill'])
    out[id] = {'f': hf, 'r': tr, 'bf': bottom(wf + rf * 1.15, W - 4), 'br': bottom(4, wr - rr * 1.15)}
    print(id, hf, tr)
with open(f'{REPO}/js/lampmeta.js', 'w') as fh:
    fh.write('// Generado por tools/faros.py: faro delantero (f) y piloto trasero (r) de cada coche, en píxeles de su imagen.\n')
    fh.write('window.LAMPMETA = ' + json.dumps(out, separators=(',', ':')) + ';\n')

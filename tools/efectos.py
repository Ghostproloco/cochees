# Prepara las hojas de efectos (llama, nitro, humo, chispas), el árbol de luces, trofeos, retratos y la 2.ª portada.
# Uso: python3 -I tools/efectos.py <carpeta con 01..15.png> <carpeta_repo>
# 01 llama · 02 nitro · 03 humo blanco · 04 humo negro · 05 chispas · 06 portada 2 · 07 árbol · 08-10 trofeos plata/bronce/oro · 11-15 retratos
import sys, os, json
import numpy as np
from PIL import Image

SRC, REPO = sys.argv[1], sys.argv[2]
FX = os.path.join(REPO, 'assets', 'fx'); UI = os.path.join(REPO, 'assets', 'ui')
os.makedirs(FX, exist_ok=True); os.makedirs(UI, exist_ok=True)
def load(n): return Image.open(os.path.join(SRC, '%02d.png' % n)).convert('RGBA')

def by_parts(im, frames):
    """Deja en cada recorte solo las manchas cuyo centro cae dentro de su fotograma (quita trozos de los vecinos)."""
    from scipy import ndimage
    a = np.array(im); m = ndimage.binary_dilation(a[..., 3] > 6, iterations=2)
    lab, n = ndimage.label(m); cx = ndimage.center_of_mass(m, lab, range(1, n + 1))
    keep = []
    for x0, x1, ax in frames:
        ids = [i + 1 for i in range(n) if x0 <= cx[i][1] < x1]
        keep.append(np.isin(lab, ids))
    return a, keep

def sheet(n, name, frames, y0, y1, ay, k, parts=False):
    """frames = [(x0, x1, ax)]: cada fotograma se recorta y se alinea por su punto de anclaje (ax, ay).
    Sale una tira de celdas iguales con el ancla en la misma posición de cada celda."""
    im = load(n)
    left = max(ax - x0 for x0, x1, ax in frames); right = max(x1 - ax for x0, x1, ax in frames)
    cw, ch = left + right, y1 - y0
    out = Image.new('RGBA', (cw * len(frames), ch))
    if parts: a, keep = by_parts(im, frames)
    for i, (x0, x1, ax) in enumerate(frames):
        src = im
        if parts: b = a.copy(); b[..., 3] = np.where(keep[i], b[..., 3], 0); src = Image.fromarray(b)
        out.paste(src.crop((x0, y0, x1, y1)), (i * cw + left - (ax - x0), 0))
    W, H = round(out.width * k / len(frames)) * len(frames), round(ch * k)
    out = out.resize((W, H), Image.LANCZOS)
    a = np.array(out); a[..., 3] = np.where(a[..., 3] < 6, 0, a[..., 3]); out = Image.fromarray(a)
    out.save(os.path.join(FX, name + '.png'), optimize=True)
    return dict(n=len(frames), w=W // len(frames), h=H, ax=round(left * k, 1), ay=round((ay - y0) * k, 1))

meta = {}
# llama del petardazo: tubo a la derecha; se corta justo en la boca del tubo
meta['llama'] = sheet(1, 'llama', [(0, 210, 210), (330, 565, 565), (672, 962, 962), (1085, 1332, 1332), (1440, 1695, 1695), (1820, 2036, 2036)], 220, 520, 383, 0.25)
meta['nitro'] = sheet(2, 'nitro', [(0, 395, 395), (540, 935, 935), (1085, 1480, 1480), (1635, 2025, 2025)], 260, 505, 385, 0.25)
meta['humo_negro'] = sheet(4, 'humo_negro', [(0, 185, 185), (270, 530, 530), (615, 918, 918), (1015, 1312, 1312), (1400, 1683, 1683), (1790, 2068, 2068)], 205, 485, 383, 0.25)
meta['humo'] = sheet(3, 'humo', [(15, 140, 140), (145, 350, 350), (352, 615, 615), (608, 940, 940), (905, 1290, 1282), (1250, 1600, 1592), (1560, 1900, 1895), (1868, 2150, 2140)], 200, 535, 530, 0.22, parts=True)
meta['chispas'] = sheet(5, 'chispas', [(40, 525, 522), (555, 1066, 1063), (1110, 1615, 1612), (1660, 2145, 2142)], 270, 490, 465, 0.2)

# portada 2 (coche con humo bajo la lluvia)
Image.open(os.path.join(SRC, '06.png')).convert('RGB').resize((1280, 720), Image.LANCZOS).save(os.path.join(UI, 'inicio2.jpg'), quality=85, optimize=True)

# árbol de luces: encendido y apagado (las lámparas de color se oscurecen, el poste no)
tree = load(7); k = 0.25
a = np.array(tree).astype(float); rgb = a[..., :3] / 255
mx, mn = rgb.max(-1), rgb.min(-1); S = (mx - mn) / np.maximum(mx, 1e-3)
H0, W0 = rgb.shape[:2]; yy = np.arange(H0)[:, None]; xx = np.arange(W0)[None, :]
lamp = (yy > 195) & (yy < 1275) & ((xx < 382) | (xx > 503)) & (S > 0.35) & (mx > 0.3)
off = a.copy(); off[..., :3][lamp] *= 0.22
size = (round(W0 * k), round(H0 * k))
tree.resize(size, Image.LANCZOS).save(os.path.join(FX, 'arbol.png'), optimize=True)
Image.fromarray(off.astype(np.uint8)).resize(size, Image.LANCZOS).save(os.path.join(FX, 'arbol_off.png'), optimize=True)
# filas de lámparas (en px de la imagen guardada): presalida, ámbar 1-3, verde, rojo
meta['arbol'] = dict(w=size[0], h=size[1], rows=[[round(y0 * k), round(y1 * k)] for y0, y1 in
                     [(200, 305), (325, 505), (515, 695), (705, 885), (895, 1080), (1090, 1270)]])

def icon(n, name, side):
    im = load(n); a = np.array(im); ys, xs = np.nonzero(a[..., 3] > 20)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); im.thumbnail((side, side), Image.LANCZOS)
    im.save(os.path.join(UI, name + '.png'), optimize=True)
for n, name in [(8, 'trofeo_plata'), (9, 'trofeo_bronce'), (10, 'trofeo_oro')]: icon(n, name, 200)
for n, name in [(11, 'cara_rata'), (12, 'cara_toro'), (13, 'cara_nils'), (14, 'cara_nova'), (15, 'cara_reina')]: icon(n, name, 240)

with open(os.path.join(REPO, 'js', 'fxmeta.js'), 'w') as f:
    f.write('// Generado por tools/efectos.py: fotogramas de cada hoja de efectos (n, tamaño de celda y punto de anclaje).\n')
    f.write('window.FXMETA = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print(json.dumps(meta))

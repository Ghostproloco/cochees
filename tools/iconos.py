# Iconos de motores y piezas (imágenes de ChatGPT con fondo transparente, o una hoja con fondo gris).
# Uso: python3 -I tools/iconos.py <carpeta_con_01..16.png> <raíz_del_repo>
#  o, para cambiar iconos sueltos: python3 -I tools/iconos.py - <raíz_del_repo> clave=imagen.png [clave=imagen.png ...]
import sys, os
from collections import deque
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, OUT = sys.argv[1], sys.argv[2]
PT = os.path.join(OUT, 'assets', 'parts'); os.makedirs(PT, exist_ok=True)
SIZE = 200

def load(n): return Image.open(os.path.join(SRC, '%02d.png' % n)).convert('RGBA')

def save(im, name):
    a = np.array(im).astype(np.float32)
    a[..., 3] = np.clip((a[..., 3] - 40) / 120, 0, 1) * 255
    im = Image.fromarray(a.astype(np.uint8), 'RGBA'); im = im.crop(im.getbbox())
    k = SIZE / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(os.path.join(PT, name + '.png'), optimize=True)

def cut_from_sheet(sheet, box, tol=6, floor=0):
    """Recorta una pieza de la hoja con fondo gris: crece el fondo desde el borde mientras el color cambie poco."""
    im = sheet.crop(box); a = np.array(im).astype(np.int32); rgb = a[..., :3]; H, W = rgb.shape[:2]
    bg = np.zeros((H, W), bool); q = deque()
    for x in range(W): q.append((0, x)); q.append((H - 1, x))
    for y in range(H): q.append((y, 0)); q.append((y, W - 1))
    for p in q: bg[p] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and not bg[ny, nx] and np.abs(rgb[ny, nx] - rgb[y, x]).max() < tol and rgb[ny, nx].max() > floor:
                bg[ny, nx] = True; q.append((ny, nx))
    obj = ndimage.binary_fill_holes(~bg)
    lab, n = ndimage.label(obj)
    if n > 1:  # quita trozos sueltos de las piezas vecinas
        sz = ndimage.sum(obj, lab, range(1, n + 1)); keep = [i + 1 for i in range(n) if sz[i] > 0.25 * sz.max()]
        obj = np.isin(lab, keep)
    a[..., 3] = np.where(obj, 255, 0)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

if SRC == '-':
    for arg in sys.argv[3:]:
        key, path = arg.split('=', 1); save(Image.open(path).convert('RGBA'), key)
    print('ok'); sys.exit()
# motores (clave de Cars.ENGINES ← número de imagen)
for key, n in {'v8': 1, 'v8sc': 2, 'v12': 3, 'i4t': 4, 'rot': 5, 'f6t': 6}.items(): save(load(n), key)
# piezas sueltas
for key, n in {'escape_deportivo': 11, 'escape_serie': 12, 'escape_directo': 13, 'nitro': 14, 'caja': 15, 'turbo': 16}.items(): save(load(n), key)
# de la hoja (10): centralita, slick, freno, intercooler, amortiguador
sheet = load(10)
for key, box in {'centralita': (0, 680, 400, 1010), 'gomas': (790, 350, 1130, 700), 'freno': (1140, 360, 1530, 700),
                 'intercooler': (420, 720, 1090, 990), 'amortiguador': (1120, 715, 1530, 1010)}.items():
    save(cut_from_sheet(sheet, box, floor=25 if key == 'gomas' else 0), key)  # el neumático es casi negro: no crecer por lo muy oscuro
print('ok')

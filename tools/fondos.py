# Prepara las imágenes de ChatGPT (calles, asfalto, charcos, salpicadura, taller, concesionario, iconos)
# para el juego. Uso:  python3 -I tools/fondos.py <carpeta_con_01..16.png> <raíz_del_repo>
# Las capas se guardan al doble de su tamaño lógico (la pantalla es de 640×360 lógicos).
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, OUT = sys.argv[1], sys.argv[2]
SC = os.path.join(OUT, 'assets', 'scenes'); os.makedirs(SC, exist_ok=True)
PT = os.path.join(OUT, 'assets', 'parts'); os.makedirs(PT, exist_ok=True)
UI = os.path.join(OUT, 'assets', 'ui'); os.makedirs(UI, exist_ok=True)

def load(n): return Image.open(os.path.join(SRC, '%02d.png' % n)).convert('RGBA')

def clean_alpha(im, lo=60, hi=200):
    a = np.array(im).astype(np.float32); al = a[..., 3]
    al = np.clip((al - lo) / (hi - lo), 0, 1) * 255; a[..., 3] = al
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def seamless(im, n):
    """Funde los últimos n píxeles con los primeros para que la capa se repita sin costura."""
    a = np.array(im).astype(np.float32); w = a.shape[1]
    out = a[:, :w - n].copy()
    t = np.linspace(0, 1, n)[None, :, None]
    out[:, :n] = a[:, :n] * t + a[:, w - n:] * (1 - t)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), im.mode)

def fit_h(im, h):
    w = round(im.width * h / im.height)
    return im.resize((w, h), Image.LANCZOS)

def crop_rows(im, y0, y1):
    return im.crop((0, y0, im.width, y1))

def top_of_alpha(im, thr=128):
    al = np.array(im)[..., 3]; rows = np.where((al > thr).mean(1) > 0.004)[0]; return int(rows.min())

def remove_sky(im):
    """La fachada del centro trae el cielo pintado: lo quita (desde arriba, columna a columna)."""
    a = np.array(im).astype(np.int32); rgb = a[..., :3]
    sm = ndimage.median_filter(rgb, size=(1, 11, 1))  # borra las gotas de lluvia finas
    sky = np.median(sm[:12].reshape(-1, 3), 0)
    d = np.sqrt(((sm - sky) ** 2).sum(2))
    issky = d < 30
    H, W = issky.shape; top = np.zeros(W, int)
    for x in range(W):
        y = 0; bad = 0
        while y < H:
            if issky[y, x]: bad = 0
            else:
                bad += 1
                if bad > 4: y -= 4; break
            y += 1
        top[x] = y
    # tejados rectos: filtro de mediana sobre la altura de cada columna
    top = ndimage.median_filter(top, size=9)
    al = a[..., 3].copy()
    for x in range(W): al[:top[x], x] = 0
    a[..., 3] = al
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def save_png(im, name, d=SC):
    im.save(os.path.join(d, name), optimize=True)

def save_jpg(im, name, d=SC, q=86):
    im.convert('RGB').save(os.path.join(d, name), quality=q, optimize=True)

# ---- capas de las calles: (cielo, lejos, fachadas, corte inferior lejos, corte inferior fachadas, alturas lógicas)
STREETS = {
    'centro':   dict(sky=1, far=2, mid=3, far_cut=724, mid_cut=655, far_h=118, mid_h=128, nosky=True),
    'barrio':   dict(sky=4, far=5, mid=6, far_cut=545, mid_cut=668, far_h=96, mid_h=128),
    'poligono': dict(sky=7, far=9, mid=10, far_cut=618, mid_cut=578, far_h=100, mid_h=116),
}
for sid, s in STREETS.items():
    sky = load(s['sky']).convert('RGB').resize((1280, 400), Image.LANCZOS)
    save_jpg(sky, sid + '_sky.jpg')
    far = clean_alpha(load(s['far']))
    far = crop_rows(far, top_of_alpha(far), s['far_cut'])
    far = seamless(far, 90)
    save_png(fit_h(far, s['far_h'] * 2), sid + '_far.png')
    mid = load(s['mid'])
    if s.get('nosky'):
        mid = Image.fromarray(np.dstack([np.array(mid)[..., :3], np.full(mid.size[::-1], 255, np.uint8)]), 'RGBA')
        mid = remove_sky(mid)
    else:
        mid = clean_alpha(mid)
    mid = crop_rows(mid, top_of_alpha(mid), s['mid_cut'])
    mid = seamless(mid, 70)
    save_png(fit_h(mid, s['mid_h'] * 2), sid + '_mid.png')

# ---- asfalto mojado: quita las rayas blancas (el juego pinta las suyas) y hace la textura repetible
asf = np.array(load(11).convert('RGB')).astype(np.float32)
lum = asf.mean(2); white = (lum > 105) & (asf.std(2) < 40)
rows = np.where(white.mean(1) > 0.05)[0]; rows = rows[(rows > 300) & (rows < 450)]  # solo la raya central
if len(rows):
    y0, y1 = rows.min() - 6, rows.max() + 6; h = y1 - y0
    m = ndimage.binary_dilation(white, iterations=12)
    src = asf[y0 - h - 4:y1 - h - 4]
    band = asf[y0:y1]; mb = m[y0:y1][..., None]
    asf[y0:y1] = np.where(mb, src, band)
asf = Image.fromarray(asf.astype(np.uint8))
asf = seamless(asf, 120)
save_jpg(fit_h(asf, 320), 'asfalto.jpg', q=82)

# ---- charcos: 6 piezas sueltas
pud = clean_alpha(load(12), 40, 160)
al = np.array(pud)[..., 3] > 0
lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=14))
objs = ndimage.find_objects(lab)
sizes = sorted([(((sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start)), sl) for sl in objs], key=lambda t: -t[0])[:6]
sizes = sorted(sizes, key=lambda t: -(t[1][1].stop - t[1][1].start))
for i, (_, sl) in enumerate(sizes):
    p = pud.crop((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop))
    w = min(p.width, 320); p = p.resize((w, round(p.height * w / p.width)), Image.LANCZOS)
    save_png(p, 'charco%d.png' % i)

# ---- salpicadura: 6 fotogramas en fila, todos del mismo tamaño y apoyados abajo
spl = clean_alpha(load(13), 90, 200)
al = np.array(spl)[..., 3] > 0
cols = np.where(al.any(0))[0]; rws = np.where(al.any(1))[0]
gaps = np.where(np.diff(cols) > 25)[0]
starts = [cols[0]] + [cols[g + 1] for g in gaps]; ends = [cols[g] for g in gaps] + [cols[-1]]
frames = [spl.crop((s, rws.min(), e + 1, rws.max() + 1)) for s, e in zip(starts, ends)]
fw = max(f.width for f in frames); fh = rws.max() + 1 - rws.min()
sheet = Image.new('RGBA', (fw * len(frames), fh))
for i, f in enumerate(frames): sheet.paste(f, (i * fw + (fw - f.width) // 2, 0))
k = 96 / fh; sheet = sheet.resize((round(sheet.width * k), 96), Image.LANCZOS)
save_png(sheet, 'salpicadura.png')
print('salpicadura fotogramas', len(frames))

# ---- taller y concesionario (sin los coches del lado derecho del concesionario)
gar = load(14).convert('RGB').crop((232, 0, 1440, 941)).resize((720, 561), Image.LANCZOS)
save_jpg(gar, 'taller.jpg', UI)
dea = load(15).convert('RGB').crop((20, 0, 1118, 941)).resize((740, 634), Image.LANCZOS)
save_jpg(dea, 'concesionario.jpg', UI)

# ---- iconos de piezas
ic = clean_alpha(load(16), 40, 160)
bb = ic.getbbox(); ic = ic.crop(bb); s = 200 / max(ic.size)
ic = ic.resize((round(ic.width * s), round(ic.height * s)), Image.LANCZOS)
save_png(ic, 'i6t.png', PT)
print('ok')

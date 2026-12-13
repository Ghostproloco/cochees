# Prepara los sprites de las motos 49cc (dibujos de ChatGPT, ya sin fondo ni resplandor): recorta, pasa todas a la
# misma escala (260 px por metro, según la batalla real de cada moto) y detecta las dos ruedas (centro y radio), que
# el juego usa para apoyar la moto en el suelo, girar al hacer caballitos y animar la banda de rodadura.
# Uso: python3 -I tools/motos.py <carpeta_con_los_png_limpios> <carpeta_repo>
# Salida: assets/motos/<id>.png y js/motometa.js
import sys, json, math
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, REPO = sys.argv[1], sys.argv[2]
PXM = 260  # píxeles por metro en las imágenes de salida
# id: (archivo, batalla en metros)
BIKES = {
    'neos': ('01_neos.png', 1.27), 'neos2': ('01_neos_morada.png', 1.27),
    'aerox': ('02_aerox.png', 1.28), 'aerox2': ('02_aerox_azul.png', 1.28),
    'jogrr': ('03_jogrr.png', 1.21), 'jogrr2': ('03_jogrr_b.png', 1.21),
    'zip': ('04_zip.png', 1.2), 'booster': ('05_booster.png', 1.23), 'ark': ('06_ark.png', 1.25),
    'sendasm': ('07_senda_sm.png', 1.38), 'sendar': ('08_senda_r.png', 1.4), 'mrt': ('09_mrt.png', 1.38),
    'rr': ('10_rr_fix.png', 1.4), 'shercosm': ('11_sherco_sm.png', 1.38), 'shercose': ('12_sherco_se.png', 1.4),
    'rs50': ('13_rs50.png', 1.3), 'gpr': ('14_gpr.png', 1.3), 'sr50': ('15_sr50.png', 1.26),
    'speedfight': ('16_speedfight.png', 1.26), 'runner': ('17_runner.png', 1.3),
}
ONLY = sys.argv[3:]


def find_wheels(a):
    """Centro y radio de las dos ruedas a partir del contorno inferior (las cubiertas son lo más bajo de la moto)."""
    al = a[..., 3] > 128
    H, W = al.shape
    bot = np.where(al.any(1))[0].max()
    # contacto con el suelo: columnas opacas en las 24 filas de abajo -> dos grupos (los tacos se unen)
    low = ndimage.binary_dilation(al[bot - 23:bot + 1].any(0), iterations=10)
    lab, n = ndimage.label(low)
    groups = sorted([np.where(lab == i)[0] for i in range(1, n + 1)], key=lambda g: -len(g))[:2]
    groups.sort(key=lambda g: g.mean())
    wheels = []
    allbot = bot
    for g in groups:
        bot = int(np.where(al[:, g.min():g.max() + 1].any(1))[0].max())  # el suelo de esta rueda
        x0 = int(round(np.where(al[bot - 3:bot + 1, g.min():g.max() + 1].any(0))[0].mean())) + g.min()
        est = []
        for d in range(4, 260):
            row = al[bot - d]
            if not row[x0]:
                if est: break
                continue
            l = x0
            while l > 0 and row[l - 1]: l -= 1
            r = x0
            while r < W - 1 and row[r + 1]: r += 1
            est.append((d, (r - l + 1) / 2, (l + r) / 2))
        rs = [((c * c + d * d) / (2 * d), d, xm) for d, c, xm in est]
        r0 = np.median([r for r, d, xm in rs if 10 <= d <= 45])
        good = [(r, xm) for r, d, xm in rs if 10 <= d <= 0.5 * r0 and abs(r - r0) < 0.2 * r0]
        R = float(np.median([r for r, xm in good])); cx = float(np.median([xm for r, xm in good])); cy = bot + 0.5 - R
        # ajuste fino: círculo por mínimos cuadrados con el borde exterior de la mitad de abajo
        for _ in range(3):
            pts = []
            for y in range(int(cy + 0.15 * R), bot + 1):
                row = al[y]
                for side in (-1, 1):
                    x = int(cx + side * math.sqrt(max(0, R * R - (y + 0.5 - cy) ** 2)))
                    # busca el borde real cerca del previsto
                    xs = range(x - int(0.08 * R), x + int(0.08 * R))
                    edge = None
                    for xx in (xs if side < 0 else reversed(xs)):
                        if 0 < xx < W - 1 and row[xx] and not row[xx + side]:
                            edge = xx + (0.5 if side > 0 else -0.5) + 0.5; break
                    if edge is not None:
                        pts.append((edge, y + 0.5))
            for x in range(int(cx - 0.5 * R), int(cx + 0.5 * R)):
                col = np.where(al[:, x])[0]
                if len(col):
                    pts.append((x + 0.5, col.max() + 1.0))
            P = np.array(pts)
            A = np.c_[2 * P[:, 0], 2 * P[:, 1], np.ones(len(P))]
            bb = (P ** 2).sum(1)
            sol = np.linalg.lstsq(A, bb, rcond=None)[0]
            cx, cy = sol[0], sol[1]; R = math.sqrt(sol[2] + cx * cx + cy * cy)
        wheels.append([cx, cy, R])
    return wheels, allbot


def main():
    meta = {}
    for id, (fn, wb) in BIKES.items():
        if ONLY and id not in ONLY:
            continue
        a = np.array(Image.open(f'{SRC}/{fn}').convert('RGBA')).astype(float)
        a = np.pad(a, ((40, 40), (40, 40), (0, 0)))
        wheels, bot = find_wheels(a)
        ys, xs = np.where(a[..., 3] > 8)
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        a = a[y0:y1, x0:x1]; bot -= y0
        (rx, ry, rR), (fx, fy, fR) = [(cx - x0, cy - y0, R) for cx, cy, R in wheels]
        k = PXM * wb / (fx - rx)  # escala a píxeles por metro
        Wt, Ht = int(round(a.shape[1] * k)), int(round(a.shape[0] * k))
        im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((Wt, Ht), Image.LANCZOS)
        im.quantize(colors=256, method=Image.FASTOCTREE, dither=Image.NONE).save(f'{REPO}/assets/motos/{id}.png', optimize=True)
        r1 = lambda v: round(float(v) * k, 1)
        meta[id] = {'w': Wt, 'h': Ht, 'g': r1(bot + 1), 'r': [r1(rx), r1(ry), r1(rR)], 'f': [r1(fx), r1(fy), r1(fR)]}
        print(id, meta[id])
    path = f'{REPO}/js/motometa.js'
    old = {}
    if ONLY:
        try:
            old = json.loads(open(path).read().split('=', 1)[1].strip().rstrip(';'))
        except Exception:
            old = {}
    old.update(meta)
    with open(path, 'w') as f:
        f.write('// Generado por tools/motos.py: tamaño de cada moto en px (a 260 px/m), suelo (g) y ruedas trasera (r) y delantera (f): [x, y, radio]\n')
        f.write('window.MOTOMETA = ' + json.dumps(old, separators=(',', ':')) + ';\n')

main()

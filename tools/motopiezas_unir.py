# Pasa las piezas de Blender (tools/blender/motopiezas.py) a los atlas del juego (v0.64):
# ruedas -> assets/motos/ruedas.png (casillas 11..), escapes -> assets/motos/escapes.png (índices 8..) y js/motometa.js.
# Uso: python3 -I tools/motopiezas_unir.py <carpeta_render>
import sys, os, json, re, numpy as np
from PIL import Image, ImageFilter, ImageEnhance
SRC = sys.argv[1]
def outline(im, w=2, col=(14, 12, 16)):
    a = im.split()[3]; grow = a.filter(ImageFilter.MaxFilter(2 * w + 1))
    base = Image.new('RGBA', im.size, col + (0,)); base.putalpha(grow); base.alpha_composite(im); return base
def look(im):  # más contraste y un poco más de color, como los dibujos
    rgb = ImageEnhance.Contrast(im.convert('RGB')).enhance(1.18); rgb = ImageEnhance.Sharpness(rgb).enhance(1.4)
    out = rgb.convert('RGBA'); out.putalpha(im.split()[3]); return out
meta_js = open('js/motometa.js').read()
m = re.search(r'window\.MOTOPIEZAS = (\{.*\});', meta_js); P = json.loads(m.group(1))
T = P['T']
# ruedas (solo si se han renderizado: v0.76 rehace solo los escapes)
if os.path.exists(f'{SRC}/ruedas.json'):
    R = json.load(open(f'{SRC}/ruedas.json')); at = Image.open('assets/motos/ruedas.png').convert('RGBA')
    base_n = 10; P['ruedas'] = {k: v for k, v in P['ruedas'].items() if int(k) <= base_n}
    new = Image.new('RGBA', (T * (base_n + len(R)), at.height)); new.alpha_composite(at.crop((0, 0, T * base_n, at.height)), (0, 0))
    for i, (name, sym) in enumerate(R):
        im = Image.open(f'{SRC}/rueda_{name}.png').convert('RGBA').resize((T, T), Image.LANCZOS)
        a = np.array(im).astype(float); yy, xx = np.mgrid[:T, :T]; rr = np.hypot(xx - T / 2, yy - T / 2)
        tyre = (rr > P['R0'] / 1.42 + 1)[..., None]; a[..., :3] = np.where(tyre, a[..., :3] * 0.55, a[..., :3])  # goma más negra, como las otras
        im = Image.fromarray(a.astype(np.uint8))
        new.alpha_composite(outline(look(im), 1), (T * (base_n + i), 0)); P['ruedas'][str(base_n + 1 + i)] = [sym, 0]
    new.save('assets/motos/ruedas.png', optimize=True)
    P['ruedasN'] = [n for n, _ in R]
# escapes
ea = Image.open('assets/motos/escapes.png').convert('RGBA'); E = P['escapes'][:8]
ESC = ['avispa', 'halcon', 'tifon', 'mamba', 'lince', 'trueno']; ims = []  # v0.76: forma real, nombres inventados
for k in ESC:
    for fam, wd in (('s', 250), ('m', 300)):
        hecho = f'tools/escapes_marchas/esc_{k}_{fam}.png'  # v0.77: en las de marchas se quedan los de antes (gustaban más)
        if os.path.exists(hecho): ims.append(Image.open(hecho).convert('RGBA')); continue
        im = Image.open(f'{SRC}/esc_{k}_{fam}.png').convert('RGBA'); im = im.crop(im.getbbox())
        im = im.resize((wd, round(im.height * wd / im.width)), Image.LANCZOS); ims.append(outline(look(im), 2))
x0 = max(e[0] + e[2] for e in E) + 2; Wt = x0 + sum(i.width + 2 for i in ims); Ht = max(ea.height, max(i.height for i in ims))
out = Image.new('RGBA', (Wt, Ht)); out.alpha_composite(ea.crop((0, 0, x0, ea.height)), (0, 0)); x = x0
for im in ims: out.alpha_composite(im, (x, 0)); E.append([x, 0, im.width, im.height]); x += im.width + 2
out.save('assets/motos/escapes.png', optimize=True); P['escapes'] = E; P['escapesN'] = ESC
meta_js = meta_js.replace(m.group(0), 'window.MOTOPIEZAS = ' + json.dumps(P, separators=(',', ':')) + ';')
open('js/motometa.js', 'w').write(meta_js); print('ruedas', len(P.get('ruedas', {})), 'escapes', len(E), out.size)

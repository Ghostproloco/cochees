# Pasa los renders de Blender al juego: mapas pixelados, hoja de llantas, alerones, escapes y js/accmeta.js.
# Uso (desde la raíz del repositorio): python3 -I tools/blender/procesar.py tools/blender/out
import sys, json, os, glob
from PIL import Image
OUT = sys.argv[1]; R = '.'
def pix(im, k):
    w, h = im.size; return im.resize((max(1, w // k), max(1, h // k)), Image.BOX).resize((w // k * k, h // k * k), Image.NEAREST)
# mapas: cielo a jpg; capas con transparencia reducidas a la mitad y ampliadas sin suavizado
for m in ('ciudad', 'puerto', 'desierto', 'montana', 'costa', 'autopista', 'barro'):
    d = f'{OUT}/mapas/{m}'
    if not os.path.exists(d + '_sky.png'): continue
    pix(Image.open(d + '_sky.png').convert('RGB'), 2).save(f'{R}/assets/scenes/{m}_sky.jpg', quality=88)
    for l in ('far', 'mid'): pix(Image.open(f'{d}_{l}.png').convert('RGBA'), 2).save(f'{R}/assets/scenes/{m}_{l}.png', optimize=True)
# fondo del menú
for f in ('menu3d', 'mapa_historia', 'nave'):
    if os.path.exists(f'{OUT}/{f}.png'): pix(Image.open(f'{OUT}/{f}.png').convert('RGB'), 2).save(f'{R}/assets/ui/{f}.jpg', quality=88)
A = f'{OUT}/acc'
sym = json.load(open(A + '/llantas.json')); ids = list(sym); S = 64
hoja = Image.new('RGBA', (S * 4, S * len(ids)))
for j, k in enumerate(ids):
    for f in range(4): hoja.alpha_composite(Image.open(f'{A}/llanta_{k}_{f}.png').convert('RGBA').resize((S, S), Image.LANCZOS), (f * S, j * S))
hoja.quantize(256, method=Image.FASTOCTREE, dither=Image.NONE).save(f'{R}/assets/acc/llantas.png', optimize=True)
meta = {'llantas': {'ids': ids, 'sym': sym, 'size': S, 'r': S / 2 / 1.02}, 'alerones': {}, 'escapes': {}}
for kind, fn in (('escapes', 'escape'),):  # v0.14: sin alerones
    js = json.load(open(f'{A}/{kind}.json'))
    for k, v in js.items():
        im = Image.open(f'{A}/{fn}_{k}.png').convert('RGBA'); im = im.resize((im.width // 3, im.height // 3), Image.BOX)
        bb = im.getbbox(); ax, ay = v['anchor']
        im = im.crop(bb); im.save(f'{R}/assets/acc/{fn}_{k}.png', optimize=True)
        meta[kind][k] = {'w': im.width, 'h': im.height, 'ax': round(ax - bb[0], 1), 'ay': round(ay - bb[1], 1)}
# punto de apoyo del alerón en cada coche (px de la imagen del coche): parte de arriba de la zaga
deck = {}
for p in sorted(glob.glob(f'{R}/assets/cars/*.png')):
    if p.endswith('_p.png'): continue
    im = Image.open(p).convert('RGBA'); w, h = im.size; a = im.getchannel('A').load()
    cols = [x for x in range(w) if any(a[x, y] > 100 for y in range(h))]; x0 = cols[0]
    tops = []
    for x in range(int(x0 + 0.05 * w), int(x0 + 0.13 * w)):
        ys = [y for y in range(h) if a[x, y] > 100]
        if ys: tops.append((ys[0], x))
    tops.sort(); y, x = tops[len(tops) // 2]
    deck[os.path.basename(p)[:-4]] = [int(x0 + 0.085 * w), y + 1]
meta['deck'] = deck
open(f'{R}/js/accmeta.js', 'w').write('// Generado por tools/blender/procesar.py: llantas, alerones y escapes en 3D (anclajes) y punto del alerón de cada coche.\nwindow.ACCMETA = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print(len(deck), meta['alerones'], meta['escapes'])

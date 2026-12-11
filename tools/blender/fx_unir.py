# Une las dos pasadas de fuego.py (transparente y fondo negro) y hace las hojas assets/fx/llama.png y nitro.png.
# Uso (desde la raíz): python3 -I tools/blender/fx_unir.py tools/blender/out/fx
import sys, json, re
import numpy as np
from PIL import Image
D = sys.argv[1]
SHEETS = {'llama': (6, 72, 48), 'nitro': (4, 100, 60)}   # fotogramas y tamaño de celda en el juego
meta = {}
for name, (n, cw, ch) in SHEETS.items():
    out = Image.new('RGBA', (cw * n, ch))
    for i in range(n):
        a = np.asarray(Image.open(f'{D}/{name}_{i}_a.png').convert('RGBA')).astype(np.float32) / 255
        b = np.asarray(Image.open(f'{D}/{name}_{i}_b.png').convert('RGB')).astype(np.float32) / 255
        al = np.clip(np.maximum(a[..., 3], b.max(axis=2) * 1.15), 0, 1)
        rgb = np.where(al[..., None] > 1e-3, b / np.maximum(al[..., None], 1e-3), 0)
        # el humo de los últimos fotogramas no brilla: su color sale de la pasada transparente
        smoke = (a[..., 3] > b.max(axis=2) * 1.15)[..., None]
        rgb = np.where(smoke, a[..., :3], rgb)
        if name == 'nitro':  # núcleo blanco y bordes azul eléctrico / violeta
            k = np.clip((al[..., None] - 0.7) / 0.3, 0, 1) ** 1.3; v = np.clip(al[..., None] / 0.35, 0, 1)
            edge = np.array([0.5, 0.2, 1.0]) * (1 - v) + np.array([0.1, 0.45, 1.0]) * v
            rgb = edge * (1 - k) + np.array([0.9, 0.98, 1.0]) * k
        im = Image.fromarray((np.dstack([np.clip(rgb, 0, 1), al]) * 255).astype(np.uint8), 'RGBA')
        out.alpha_composite(im.resize((cw, ch), Image.LANCZOS), (i * cw, 0))
    out.save(f'assets/fx/{name}.png', optimize=True)
    meta[name] = {'n': n, 'w': cw, 'h': ch, 'ax': cw, 'ay': ch / 2}
p = 'js/fxmeta.js'; s = open(p).read()
m = json.loads(re.search(r'window.FXMETA = (\{.*\});', s).group(1)); m.update(meta)
open(p, 'w').write(re.sub(r'window.FXMETA = \{.*\};', 'window.FXMETA = ' + json.dumps(m, separators=(',', ':')) + ';', s))
print(meta)

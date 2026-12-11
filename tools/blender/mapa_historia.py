# Mapa del modo historia: Puerto Rojo de noche visto desde arriba (vista de maqueta).
# Uso: ../../blendenv/bin/python mapa_historia.py out/mapa_historia.png
# Además escribe out/mapa_historia.json con la posición en pantalla (640x360) de cada lugar, para js/historia_datos.js.
import sys, math, random, json
sys.path.insert(0, '.')
from comun import *
from mapas import ventanas, ruido_color, cono, roca as pena
from bpy_extras.object_utils import world_to_camera_view
OUT = sys.argv[-1]; rnd = random.Random(11)
reset(); s = setup(1280, 720, samples=40, exposure=-0.6); world((0.01, 0.014, 0.03), 0.6)

# ---------- materiales ----------
asfalto = ruido_color('acera', (0.07, 0.072, 0.08), (0.1, 0.1, 0.11), escala=4)
calle = mat('calle', (0.012, 0.013, 0.016), rough=0.25)
linea = emis('linea', (1, 0.75, 0.3), 1.2)
agua = mat('agua', (0.005, 0.02, 0.04), rough=0.08, coat=1)
arena = ruido_color('arena', (0.25, 0.15, 0.07), (0.38, 0.24, 0.12), escala=0.8)
piedra = ruido_color('roca', (0.07, 0.07, 0.08), (0.16, 0.15, 0.15), escala=1.2)
nieve = mat('nieve', (0.75, 0.8, 0.9), rough=0.6)
cesped = ruido_color('cesped', (0.02, 0.05, 0.03), (0.04, 0.08, 0.04), escala=1.5)
edif = [ventanas('ed%d' % i, c, lit=l, estr=3, bw=0.35, rh=0.45, umbral=u) for i, (c, l, u) in enumerate([
    ((0.06, 0.065, 0.08), (1, 0.78, 0.5), 0.6), ((0.08, 0.06, 0.06), (1, 0.7, 0.4), 0.65), ((0.05, 0.06, 0.07), (0.6, 0.8, 1), 0.62), ((0.07, 0.07, 0.07), (1, 0.85, 0.6), 0.7)])]
techo = mat('techo', (0.05, 0.05, 0.055), rough=0.8)
nave_m = ruido_color('nave', (0.14, 0.15, 0.16), (0.2, 0.21, 0.22), escala=3)
neon = {k: emis('n_' + k, c, e) for k, c, e in [('naranja', (1, 0.4, 0.05), 25), ('rosa', (1, 0.15, 0.7), 25), ('cian', (0.1, 0.8, 1), 25), ('azul', (0.1, 0.3, 1), 30), ('rojo', (1, 0.05, 0.05), 30), ('blanco', (1, 0.95, 0.85), 18), ('verde', (0.2, 1, 0.4), 20)]}
farola = emis('farola', (1, 0.65, 0.3), 14)
cont = [mat('c%d' % i, c, rough=0.6) for i, c in enumerate([(0.5, 0.06, 0.04), (0.05, 0.2, 0.45), (0.6, 0.35, 0.02), (0.05, 0.3, 0.12), (0.4, 0.4, 0.42)])]

# ---------- suelo, mar y zonas ----------
box((0, 0, -0.06), (90, 70, 0.1), cesped)
box((-38, 0, -0.08), (24, 80, 0.1), agua)                      # mar a la izquierda
box((-26.2, 0, 0), (1.2, 80, 0.3), mat('dique', (0.12, 0.12, 0.13)))   # muelle de piedra
box((0, -1, 0.0), (52, 42, 0.04), asfalto)                    # ciudad
box((26, -17, 0.0), (26, 18, 0.05), arena)                     # desierto abajo a la derecha
# calles en cuadrícula con farolas
for x in range(-24, 19, 5):
    box((x, -1, 0.03), (0.9, 40, 0.02), calle)
    for y in range(-19, 19, 5): box((x + 0.55, y + 0.55, 0.25), (0.08, 0.08, 0.5), farola)
for y in range(-19, 19, 5):
    box((-3, y, 0.034), (44, 0.9, 0.02), calle)
    for x in range(-24, 18, 5): box((x + 2.5, y + 0.55, 0.25), (0.08, 0.08, 0.5), farola)
# avenida principal con líneas
box((-3, 1, 0.038), (46, 1.6, 0.02), calle); box((-3, 1, 0.05), (46, 0.06, 0.01), linea)

ZONAS = []  # zonas reservadas (sin edificios): (x0, x1, y0, y1)
def libre(x, y): return all(not (a <= x <= b and c <= y <= d) for a, b, c, d in ZONAS)
LUG = {}
def marca(k, loc): LUG[k] = loc

# ---------- lugares ----------
# Taller de Nils (abajo a la izquierda): nave con letrero naranja
ZONAS.append((-21, -13, -12, -5))
box((-17, -8.5, 1.0), (6, 4, 2), nave_m); box((-17, -8.5, 2.05), (6.2, 4.2, 0.1), techo)
box((-17, -10.55, 0.9), (3, 0.06, 1.6), mat('persiana', (0.3, 0.3, 0.32), 0.5, 0.6))
box((-17, -10.6, 1.95), (3.6, 0.05, 0.35), neon['naranja']); light_point((-17, -11.5, 1.5), 80, (1, 0.45, 0.1), 0.5)
for i in range(3): box((-19.6 + i * 1.6, -11.5, 0.25), (1.1, 2.0, 0.5), cont[i % 4], bevel=0.1)
marca('taller', (-17, -10.8, 0))
# El Muelle: contenedores y grúas junto al mar
ZONAS.append((-26, -18, -3, 6))
for i in range(28):
    x = -24.5 + (i % 4) * 1.4; y = -2 + (i // 4) * 1.1; h = 0.5 * (1 + rnd.randint(0, 2))
    box((x, y, h / 2), (1.2, 0.9, h), cont[rnd.randint(0, 4)])
for y in (0, 4):
    box((-26.3, y, 2.5), (0.3, 0.3, 5), neon['rojo'] if y else cont[2]); box((-27.5, y, 5), (5, 0.4, 0.3), cont[2])
    light_point((-26.3, y, 5.4), 40, (1, 0.1, 0.05), 0.2)
for i in range(3): box((-30 - i * 2.5, -6 + i * 5, 0.3), (2, 0.8, 0.6), mat('barco%d' % i, (0.4, 0.42, 0.45)))
marca('muelle', (-22.5, 1.5, 0))
# Centro: rascacielos con luces de colores
ZONAS.append((-3, 4, 2, 9))
for i, (x, y, h, n) in enumerate([(-1.5, 4, 9, 'cian'), (1.8, 4.2, 12, 'rosa'), (0, 7.2, 7, 'naranja'), (2.6, 7.4, 5, 'azul')]):
    box((x, y, h / 2), (2, 2, h), edif[i % 4]); box((x, y, h + 0.15), (1.6, 1.6, 0.3), neon[n])
    light_point((x, y, h + 1), 60, neon[n].node_tree.nodes['Emission'].inputs[0].default_value[:3], 0.4)
marca('centro', (0.5, 2.4, 0))
# Azotea Neón: aparcamiento de varios pisos con neones rosas
ZONAS.append((5, 12, 8, 14))
for f in range(4):
    box((8.5, 11, 0.6 + f * 1.1), (6, 4.5, 0.15), techo)
    box((8.5, 8.7, 0.95 + f * 1.1), (6, 0.08, 0.08), neon['rosa'] if f % 2 else neon['cian'])
for x in (5.8, 11.2):
    for y in (9, 13): box((x, y, 2.3), (0.3, 0.3, 4.6), techo)
box((8.5, 11, 4.0), (6.1, 4.6, 0.2), mat('azotea', (0.08, 0.08, 0.09), rough=0.15))
light_point((8.5, 11, 5.5), 120, (1, 0.2, 0.75), 1.0)
marca('azotea', (8.5, 8.6, 0))
# Comisaría: edificio con sirenas azules y rojas
ZONAS.append((-8, -3, -8, -3))
box((-5.6, -5.5, 1.2), (4, 3, 2.4), mat('comis', (0.25, 0.27, 0.32), 0.7)); box((-5.6, -5.5, 2.45), (4.1, 3.1, 0.1), techo)
box((-6.6, -5.5, 2.6), (0.5, 0.5, 0.2), neon['azul']); box((-4.6, -5.5, 2.6), (0.5, 0.5, 0.2), neon['rojo'])
for i in range(3): box((-7 + i * 1.4, -7.6, 0.25), (1.0, 1.9, 0.5), mat('poli', (0.9, 0.92, 0.95), 0.4))
light_point((-6.6, -5.5, 3.2), 50, (0.1, 0.3, 1), 0.3); light_point((-4.6, -5.5, 3.2), 50, (1, 0.05, 0.05), 0.3)
marca('comisaria', (-5.6, -7.4, 0))
# Polígono: naves con tejado de sierra
ZONAS.append((11, 21, -11, -2))
for i in range(4):
    x = 13 + (i % 2) * 5; y = -4 - (i // 2) * 4.5
    box((x, y, 0.8), (4, 3.2, 1.6), nave_m)
    for k in range(4): box((x - 1.5 + k, y, 1.75), (0.9, 3.2, 0.3), mat('sierra', (0.2, 0.22, 0.25), 0.5, 0.5), rot=(0, 0.35, 0))
    box((x, y - 1.65, 1.2), (2, 0.05, 0.15), neon['blanco'])
light_point((15.5, -6, 3), 60, (1, 0.9, 0.7), 1)
marca('poligono', (15.5, -6.5, 0))
# Puerto de montaña (arriba a la derecha): montes con nieve y carretera de curvas
ZONAS.append((16, 40, 4, 30))
for i in range(14):
    x = 20 + rnd.uniform(0, 14); y = 9 + rnd.uniform(0, 12); h = rnd.uniform(3, 7)
    r = rnd.uniform(3, 5); a = rnd.uniform(0, 3)
    cono((x, y, 0), r, h, piedra, verts=7).rotation_euler[2] = a
    cono((x, y, h * 0.62 + 0.02), r * 0.39, h * 0.38, nieve, verts=7).rotation_euler[2] = a
pts = [(17, 4.5, 0.1), (20, 7, 0.5), (23, 6.5, 1), (25, 9, 1.6), (22.5, 11, 2.2), (25, 13.5, 2.8)]
tube(pts, 0.25, calle);
for p in pts[1:]: light_point((p[0], p[1], p[2] + 0.6), 15, (1, 0.6, 0.3), 0.2)
marca('montana', (24.5, 9.5, 1.6))
# Recta del desierto: carretera recta con cactus
box((26, -17, 0.07), (26, 1.2, 0.02), calle); box((26, -17, 0.09), (26, 0.06, 0.01), linea)
for i in range(18):
    x = 14 + rnd.uniform(0, 24); y = -24 + rnd.uniform(0, 14)
    if abs(y + 17) < 1.4: continue
    box((x, y, 0.3), (0.12, 0.12, 0.6), mat('cactus', (0.05, 0.18, 0.07)))
for i in range(5): pena((15 + i * 5, -12 - (i % 2) * 9, 0), 0.8, ruido_color('roja', (0.3, 0.12, 0.05), (0.42, 0.2, 0.08)), seed=i)
marca('desierto', (25, -17, 0))
# Aeródromo: pista con balizas
ZONAS.append((-12, 14, -22, -13))
box((1, -17, 0.06), (24, 2.4, 0.02), mat('pista', (0.07, 0.07, 0.08), 0.5))
for x in range(-10, 13, 2): box((x, -17, 0.08), (0.9, 0.12, 0.01), neon['blanco'])
for x in range(-11, 14, 1): box((x, -18.35, 0.1), (0.12, 0.12, 0.12), neon['verde' if x % 2 else 'blanco']); box((x, -15.65, 0.1), (0.12, 0.12, 0.12), neon['verde' if x % 2 else 'blanco'])
box((-8, -14.3, 1.2), (3, 1.5, 2.4), nave_m); box((-8, -14.3, 3.0), (0.6, 0.6, 1.2), mat('torre', (0.2, 0.2, 0.22))); box((-8, -14.3, 3.7), (1.1, 1.1, 0.4), neon['verde'])
marca('pista', (1, -15.4, 0))

# ---------- edificios de relleno ----------
for bx in range(-24, 15, 5):
    for by in range(-19, 15, 5):
        for k in range(rnd.randint(1, 3)):
            x = bx + 1.2 + rnd.uniform(0, 2.4); y = by + 1.2 + rnd.uniform(0, 2.4)
            if not libre(x, y) or x < -23.5: continue
            d = math.hypot(x, y - 3); h = max(0.5, rnd.uniform(0.6, 1.0) * (6.5 - d * 0.22))
            w = rnd.uniform(1.0, 1.9); dp = rnd.uniform(1.0, 1.9)
            box((x, y, h / 2), (w, dp, h), edif[rnd.randint(0, 3)]); box((x, y, h + 0.03), (w, dp, 0.06), techo)
            if rnd.random() < 0.18: box((x, y - dp / 2 - 0.02, h * 0.8), (w * 0.8, 0.04, 0.15), neon[rnd.choice(['rosa', 'cian', 'naranja', 'verde'])])

# ---------- luz y cámara ----------
sun = bpy.data.lights.new('luna', 'SUN'); sun.energy = 0.35; sun.color = (0.55, 0.65, 1.0)
so = bpy.data.objects.new('luna', sun); bpy.context.collection.objects.link(so); so.rotation_euler = (0.7, 0.2, -0.6)
light_area((0, 0, 30), (0, 0, 0), 60, 900, (0.5, 0.55, 0.8))
tilt = math.radians(46); D = 80
cam = camera((-1, 1 - D * math.sin(tilt), D * math.cos(tilt)), (-1, 1, 0), ortho=63); cam.data.clip_end = 300
s.render.film_transparent = False
bpy.context.view_layer.update()
pos = {}
for k, v in LUG.items():
    p = world_to_camera_view(s, cam, mathutils.Vector(v)); pos[k] = [round(p.x * 640), round((1 - p.y) * 360)]
json.dump(pos, open(OUT.replace('.png', '.json'), 'w'))
print('LUGARES', pos)
render(OUT)

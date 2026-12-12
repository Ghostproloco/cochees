# Accesorios 3D del coche: llantas (de frente, 4 fotogramas de giro), alerones y salidas de escape (de lado).
# Uso: ../../blendenv/bin/python accesorios.py <llantas|alerones|escapes> <carpeta_salida> [solo_id]
import sys, math, json, os
sys.path.insert(0, '.')
from comun import *
import bmesh
from bpy_extras.object_utils import world_to_camera_view
QUE, OUT = sys.argv[-2], sys.argv[-1]
if QUE not in ('llantas', 'alerones', 'escapes'): QUE, OUT, SOLO = sys.argv[-3], sys.argv[-2], sys.argv[-1]
else: SOLO = None
TAU = math.pi * 2

def mesh(verts, faces, m, name='m'):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return put(o, m)

def prism(pts, y0, y1, m):
    """Prisma a partir de un contorno 2D (x, z) entre las profundidades y0 (delante) e y1."""
    n = len(pts); v = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]
    f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = mesh(v, f, m); md = o.modifiers.new('b', 'BEVEL'); md.width = 0.006; md.segments = 2
    return o

def rot(p, a):
    x, z = p; c, s = math.cos(a), math.sin(a); return (x * c - z * s, x * s + z * c)

# ---------------------------------------------------------------- llantas
# Plano de la llanta: X-Z, la cámara mira desde -Y. Radio de la llanta = 1.
def spoke(a, r0, r1, w0, w1, m, skew=0.0, y0=-0.16, y1=0.05, concave=0.14, fit=False):
    # radio trapezoidal; skew desplaza la punta exterior (radios curvos/girados)
    pts = [(-w0 / 2, r0), (w0 / 2, r0), (w1 / 2 + skew, r1), (-w1 / 2 + skew, r1)]
    if fit:  # v0.37: la punta exterior acaba justo en el aro (con mucho giro se salía)
        pts = pts[:2] + [(x * r1 / math.hypot(x, z), z * r1 / math.hypot(x, z)) for x, z in pts[2:]]
    pts = [rot((x, z), a) for x, z in pts]
    # cóncavo: el extremo interior va más hacia la cámara
    n = 4; v = []
    for (x, z), k in zip(pts, (0, 0, 1, 1)):
        v.append((x, y0 - concave * (1 - k), z))
    for (x, z), k in zip(pts, (0, 0, 1, 1)):
        v.append((x, y1, z))
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = mesh(v, f, m); md = o.modifiers.new('b', 'BEVEL'); md.width = 0.012; md.segments = 2
    return o

def ring(r0, r1, y0, y1, m, seg=96):
    v = []; f = []
    for i in range(seg):
        a = i / seg * TAU; c, s = math.cos(a), math.sin(a)
        v += [(r0 * c, y0, r0 * s), (r1 * c, y0, r1 * s), (r0 * c, y1, r0 * s), (r1 * c, y1, r1 * s)]
    for i in range(seg):
        j = (i + 1) % seg; a, b = i * 4, j * 4
        f += [(a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3), (a + 1, a + 3, b + 3, b + 1), (a, b, b + 2, a + 2)]
    o = mesh(v, f, m); bpy.context.view_layer.objects.active = o
    for p in o.data.polygons: p.use_smooth = True
    return o

def disc(r, y0, y1, m, holes=(), seg=96):
    """Disco con agujeros (lista de (x, z, radio, lados, giro)), con booleanas."""
    o = cyl((0, (y0 + y1) / 2, 0), r, y1 - y0, m, rot=(math.pi / 2, 0, 0), verts=seg)
    cutters = []
    for (x, z, hr, sides, a) in holes:
        c = cyl((x, (y0 + y1) / 2, z), hr, (y1 - y0) * 3, m, rot=(math.pi / 2, a, 0), verts=sides)
        cutters.append(c)
    for c in cutters:
        md = o.modifiers.new('h', 'BOOLEAN'); md.object = c; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    for c in cutters: bpy.data.objects.remove(c)
    for p in o.data.polygons: p.use_smooth = False  # v0.37: liso tras los agujeros (en suave salían manchas)
    return o

def hub(m, nuts=5, cap=None, r=0.2):
    cyl((0, -0.2, 0), r, 0.1, m, rot=(math.pi / 2, 0, 0), verts=48, bevel=0.02)
    tu = mat('tuerca', (0.6, 0.62, 0.65), rough=0.25, metal=1)
    for i in range(nuts):
        a = i / nuts * TAU + math.pi / 2; x, z = math.cos(a) * r * 0.62, math.sin(a) * r * 0.62
        cyl((x, -0.27, z), 0.03, 0.05, tu, rot=(math.pi / 2, 0, 0), verts=6)
    cyl((0, -0.27, 0), r * 0.38, 0.06, cap or m, rot=(math.pi / 2, 0, 0), verts=32, bevel=0.015)

LLANTAS = {}
def llanta(fn):
    LLANTAS[fn.__name__] = (fn, 0); return fn

def lip(m, w=0.07):
    ring(1 - w, 1.0, -0.06, 0.25, m)
    torus((0, -0.06, 0), 1 - w / 2, w / 2, m, rot=(math.pi / 2, 0, 0), seg=96)
    ring(0.9, 0.97, 0.18, 0.45, mat('barril', (0.08, 0.08, 0.09), rough=0.6, metal=0.6))

@llanta
def r5(m):
    lip(m); hub(m)
    for i in range(5): spoke(i / 5 * TAU, 0.16, 0.94, 0.24, 0.3, m)
@llanta
def malla(m):
    lip(m); hub(m, cap=m)
    for i in range(12):
        a = i / 12 * TAU
        spoke(a, 0.2, 0.94, 0.05, 0.05, m, skew=0.42, y0=-0.12, y1=-0.06, concave=0.06)
        spoke(a, 0.2, 0.94, 0.05, 0.05, m, skew=-0.42, y0=-0.1, y1=-0.04, concave=0.06)
@llanta
def disco(m):
    lip(m, 0.05)
    hs = [(math.cos(a) * 0.72, math.sin(a) * 0.72, 0.035, 16, 0) for a in [i / 12 * TAU for i in range(12)]]
    disc(0.95, -0.12, -0.04, m, hs)
    ring(0.5, 0.53, -0.14, -0.1, mat('raya', (0.15, 0.15, 0.16), rough=0.4, metal=0.8))
    hub(m, cap=m)
@llanta
def dish(m):
    cromo = mat('cromo', (0.95, 0.95, 0.97), rough=0.06, metal=1)
    ring(0.66, 0.97, -0.08, 0.0, cromo); torus((0, -0.08, 0), 0.97, 0.035, cromo, rot=(math.pi / 2, 0, 0), seg=96)
    ring(0.62, 0.67, -0.08, 0.3, mat('barril', (0.08, 0.08, 0.09), rough=0.6, metal=0.6))
    hub(m)
    for i in range(8): spoke(i / 8 * TAU, 0.16, 0.66, 0.1, 0.13, m, y0=0.02, y1=0.12, concave=0.05)
@llanta
def turbina(m):
    lip(m); hub(m)
    for i in range(10): spoke(i / 10 * TAU, 0.18, 0.94, 0.1, 0.2, m, skew=0.28)
@llanta
def acero(m):
    lip(m, 0.05)
    hs = [(math.cos(a) * 0.62, math.sin(a) * 0.62, 0.12, 24, 0) for a in [i / 6 * TAU for i in range(6)]]
    disc(0.95, -0.1, -0.02, m, hs)
    cromo = mat('cromo', (0.95, 0.95, 0.97), rough=0.06, metal=1)
    sphere((0, -0.12, 0), 0.34, cromo, scale=(1, 0.35, 1))
@llanta
def estrella(m):
    lip(m); hub(m)
    for i in range(5):
        a = i / 5 * TAU
        spoke(a, 0.16, 0.94, 0.12, 0.1, m, skew=0.12); spoke(a, 0.16, 0.94, 0.12, 0.1, m, skew=-0.12)
@llanta
def multi(m):
    lip(m); hub(m, cap=m)
    for i in range(20): spoke(i / 20 * TAU, 0.2, 0.94, 0.05, 0.06, m, y0=-0.1, concave=0.1)
@llanta
def rally(m):
    lip(m, 0.05)
    hs = [(math.cos(a) * 0.6, math.sin(a) * 0.6, 0.15, 24, 0) for a in [i / 8 * TAU for i in range(8)]]
    disc(0.95, -0.13, -0.05, m, hs)
    hub(m, cap=mat('tapaR', (0.1, 0.1, 0.11), rough=0.4, metal=0.5))
@llanta
def cuchillas(m):
    lip(m); hub(m)
    for i in range(7): spoke(i / 7 * TAU, 0.16, 0.94, 0.16, 0.08, m, skew=0.45)
@llanta
def y6(m):
    lip(m); hub(m, nuts=6)
    for i in range(6):
        a = i / 6 * TAU
        spoke(a, 0.16, 0.55, 0.16, 0.12, m)
        spoke(a, 0.5, 0.94, 0.08, 0.1, m, skew=0.2, concave=0.04); spoke(a, 0.5, 0.94, 0.08, 0.1, m, skew=-0.2, concave=0.04)
@llanta
def forjada(m):
    lip(m, 0.05); hub(m, nuts=5)
    for i in range(10): spoke(i / 10 * TAU, 0.17, 0.95, 0.07, 0.09, m, skew=0.08, concave=0.22)
@llanta
def panal(m):
    lip(m, 0.05)
    hs = []
    for rr, n, hr in ((0.42, 6, 0.1), (0.72, 12, 0.11)):
        for i in range(n):
            a = (i + (0.5 if n == 12 else 0)) / n * TAU
            hs.append((math.cos(a) * rr, math.sin(a) * rr, hr, 6, a))
    disc(0.95, -0.12, -0.04, m, hs); hub(m, cap=m)
@llanta
def aero(m):
    lip(m, 0.05); hub(m, nuts=4)
    for i in range(3): spoke(i / 3 * TAU, 0.16, 0.95, 0.42, 0.62, m, skew=0.25, concave=0.06)
# v0.37: diez llantas nuevas
def cromo_m(): return mat('cromo', (0.95, 0.95, 0.97), rough=0.06, metal=1)
def barril_m(): return mat('barril', (0.08, 0.08, 0.09), rough=0.6, metal=0.6)
@llanta
def beadlock(m):  # de drag: aro atornillado que sujeta la goma y 5 radios finos
    lip(m, 0.05)
    ring(0.78, 0.95, -0.13, -0.04, mat('bead', (0.13, 0.13, 0.14), rough=0.3, metal=0.9))
    tu = mat('tuerca', (0.6, 0.62, 0.65), rough=0.25, metal=1)
    for i in range(25):
        a = i / 25 * TAU; cyl((math.cos(a) * 0.865, -0.15, math.sin(a) * 0.865), 0.024, 0.05, tu, rot=(math.pi / 2, 0, 0), verts=6)
    hub(m)
    for i in range(5): spoke(i / 5 * TAU, 0.16, 0.8, 0.1, 0.07, m, concave=0.05)
@llanta
def turbofan(m):  # tapa de carreras con aspas de ventilador
    lip(m, 0.05)
    disc(0.95, -0.04, 0.02, mat('fondo', (0.05, 0.05, 0.06), rough=0.5, metal=0.4))
    for i in range(16): spoke(i / 16 * TAU, 0.3, 0.93, 0.13, 0.22, m, skew=0.2, y0=-0.12, y1=-0.05, concave=0.03, fit=True)
    cyl((0, -0.14, 0), 0.33, 0.06, m, rot=(math.pi / 2, 0, 0), verts=48, bevel=0.02)
    hub(m, nuts=4, r=0.2)
@llanta
def cruz(m):  # 4 radios anchos
    lip(m); hub(m, nuts=4, r=0.24)
    for i in range(4): spoke(i / 4 * TAU + TAU / 8, 0.18, 0.94, 0.34, 0.5, m, concave=0.1)
@llanta
def tornado(m):  # 15 radios finos muy girados
    lip(m); hub(m)
    for i in range(15): spoke(i / 15 * TAU, 0.18, 0.94, 0.07, 0.11, m, skew=0.55, concave=0.12, fit=True)
@llanta
def copa(m):  # muy cóncava, 6 radios dobles y labio pulido ancho
    cr = cromo_m()
    ring(0.84, 0.97, -0.1, -0.02, cr); torus((0, -0.1, 0), 0.97, 0.03, cr, rot=(math.pi / 2, 0, 0), seg=96)
    ring(0.8, 0.85, -0.1, 0.3, barril_m())
    hub(m, nuts=6)
    for i in range(6):
        a = i / 6 * TAU
        spoke(a, 0.16, 0.85, 0.1, 0.1, m, skew=0.11, concave=0.35); spoke(a, 0.16, 0.85, 0.1, 0.1, m, skew=-0.11, concave=0.35)
@llanta
def directa(m):  # 9 radios inclinados, en dirección de la marcha
    lip(m); hub(m, nuts=3, r=0.18)
    for i in range(9): spoke(i / 9 * TAU, 0.17, 0.94, 0.17, 0.07, m, skew=0.7, concave=0.1, fit=True)
@llanta
def artilleria(m):  # de acero, con agujeros redondos y remaches
    lip(m, 0.05)
    hs = [(math.cos(a) * 0.66, math.sin(a) * 0.66, 0.09, 20, 0) for a in [i / 10 * TAU for i in range(10)]]
    disc(0.95, -0.1, -0.02, m, hs)
    rm = mat('remache', (0.5, 0.5, 0.52), rough=0.3, metal=1)
    for i in range(10):
        a = (i + 0.5) / 10 * TAU; sphere((math.cos(a) * 0.44, -0.11, math.sin(a) * 0.44), 0.03, rm, scale=(1, 0.5, 1))
    hub(m, nuts=5, cap=cromo_m())
@llanta
def cuchara(m):  # 5 radios anchos como palas
    lip(m, 0.05); hub(m)
    for i in range(5): spoke(i / 5 * TAU, 0.17, 0.95, 0.4, 0.95, m, skew=0.12, concave=0.2, fit=True)
@llanta
def escalon(m):  # 10 radios finos y labio escalonado pulido
    cr = cromo_m()
    ring(0.76, 0.97, -0.09, -0.01, cr); torus((0, -0.09, 0), 0.97, 0.03, cr, rot=(math.pi / 2, 0, 0), seg=96)
    ring(0.73, 0.77, -0.12, -0.03, cr); ring(0.71, 0.75, -0.1, 0.3, barril_m())
    hub(m)
    for i in range(10): spoke(i / 10 * TAU, 0.16, 0.75, 0.07, 0.09, m, concave=0.08)
@llanta
def satelite(m):  # aro interior con agujeros y 5 radios hasta el labio
    lip(m); hub(m)
    hs = [(math.cos(a) * 0.4, math.sin(a) * 0.4, 0.05, 16, 0) for a in [(i + 0.5) / 10 * TAU for i in range(10)]]
    disc(0.56, -0.11, -0.05, m, hs)
    for i in range(5): spoke(i / 5 * TAU, 0.5, 0.94, 0.2, 0.26, m, concave=0.04)
# v0.45: ocho llantas más
@llanta
def hilos(m):  # clásica de radios de alambre cruzados y tuerca central de mariposa
    cr = cromo_m(); lip(cr, 0.05)
    for i in range(20):
        a = i / 20 * TAU
        spoke(a, 0.22, 0.93, 0.025, 0.02, cr, skew=0.18, y0=-0.06, y1=-0.03, concave=0.12, fit=True)
        spoke(a, 0.22, 0.93, 0.025, 0.02, cr, skew=-0.18, y0=-0.03, y1=0.0, concave=0.06, fit=True)
    cyl((0, -0.18, 0), 0.24, 0.12, cr, rot=(math.pi / 2, 0, 0), verts=48, bevel=0.02)
    for i in range(2): spoke(i / 2 * TAU, 0.0, 0.36, 0.1, 0.07, cr, y0=-0.3, y1=-0.24, concave=0.0)
@llanta
def ranuras(m):  # de los 70: 8 ranuras alargadas en un disco
    lip(m, 0.06)
    hs = []
    for i in range(8):
        a = i / 8 * TAU
        for r in (0.4, 0.45, 0.5, 0.55, 0.6, 0.65): hs.append((math.cos(a) * r, math.sin(a) * r, 0.075, 20, 0))
    disc(0.94, -0.1, -0.02, m, hs); hub(m, nuts=4, cap=cromo_m())
@llanta
def trebol(m):  # tres huecos enormes
    lip(m, 0.05)
    hs = [(math.cos(a) * 0.52, math.sin(a) * 0.52, 0.3, 40, 0) for a in [i / 3 * TAU + math.pi / 2 for i in range(3)]]
    disc(0.95, -0.12, -0.03, m, hs); hub(m, nuts=3, r=0.17)
@llanta
def gemelos(m):  # 7 radios dobles rectos
    lip(m); hub(m)
    for i in range(7):
        a = i / 7 * TAU; spoke(a + 0.11, 0.18, 0.94, 0.08, 0.08, m, concave=0.12); spoke(a - 0.11, 0.18, 0.94, 0.08, 0.08, m, concave=0.12)
@llanta
def helice(m):  # tres palas muy curvas
    lip(m, 0.05); hub(m, nuts=3, r=0.2)
    for i in range(3): spoke(i / 3 * TAU, 0.16, 0.95, 0.38, 0.75, m, skew=0.5, concave=0.1, fit=True)
@llanta
def centro(m):  # de competición: 6 radios y una sola tuerca central hexagonal
    lip(m, 0.05)
    for i in range(6): spoke(i / 6 * TAU, 0.2, 0.94, 0.2, 0.13, m, concave=0.16)
    cyl((0, -0.22, 0), 0.24, 0.1, m, rot=(math.pi / 2, 0, 0), verts=48, bevel=0.02)
    cyl((0, -0.3, 0), 0.15, 0.08, mat('tuercaR', (0.85, 0.1, 0.08), rough=0.3, metal=0.8), rot=(math.pi / 2, 0, 0), verts=6, bevel=0.01)
@llanta
def carenada(m):  # tapa aerodinámica lisa con 10 respiraderos pequeños
    lip(m, 0.04)
    hs = [(math.cos(a) * 0.78, math.sin(a) * 0.78, 0.06, 16, 0) for a in [i / 10 * TAU for i in range(10)]]
    disc(0.95, -0.08, -0.01, m, hs)
    sphere((0, -0.08, 0), 0.55, m, scale=(1, 0.18, 1)); hub(m, nuts=5, r=0.16)
@llanta
def lagrima(m):  # 5 huecos en forma de lágrima
    lip(m, 0.05)
    hs = []
    for i in range(5):
        a = i / 5 * TAU
        hs += [(math.cos(a) * r, math.sin(a) * r, hr, 32, 0) for r, hr in ((0.66, 0.17), (0.58, 0.14), (0.5, 0.11), (0.43, 0.08), (0.37, 0.055))]
    disc(0.95, -0.11, -0.03, m, hs); hub(m)
SYM = dict(r5=5, malla=12, disco=12, dish=8, turbina=10, acero=6, estrella=5, multi=20, rally=8, cuchillas=7,
           y6=6, forjada=10, panal=6, aero=3,
           beadlock=5, turbofan=16, cruz=4, tornado=15, copa=6, directa=9, artilleria=10, cuchara=5, escalon=10, satelite=5,
           hilos=20, ranuras=8, trebol=3, gemelos=7, helice=3, centro=6, carenada=10, lagrima=5)
FRAMES = 4

def escena_llanta(N):
    reset(); setup(N, N, samples=40, film_transparent=True); world((0.55, 0.58, 0.65), 0.9)
    light_area((-3, -4, 4), (math.radians(50), 0, math.radians(-35)), 3, 900, (1, 0.97, 0.92))
    light_area((4, -3, -2), (math.radians(110), 0, math.radians(50)), 4, 250, (0.7, 0.8, 1))
    camera((0, -10, 0), (0, 0, 0)); c = bpy.context.scene.camera; c.data.type = 'ORTHO'; c.data.ortho_scale = 2.04

def hacer_llantas():
    N = 120; meta = {}
    for k, (fn, _) in LLANTAS.items():
        meta[k] = SYM[k]
        if SOLO and k != SOLO: continue
        if not SOLO and all(os.path.exists(f'{OUT}/llanta_{k}_{f}.png') for f in range(FRAMES)): continue  # ya hecha
        for f in range(FRAMES):
            escena_llanta(N)
            m = mat('llanta', (0.78, 0.79, 0.81), rough=0.22, metal=1.0)
            fn(m)
            per = TAU / SYM[k]; ang = f / FRAMES * per
            # se gira todo con un padre vacío
            emp = bpy.data.objects.new('eje', None); bpy.context.collection.objects.link(emp)
            for o in list(bpy.context.scene.objects):
                if o.type in ('MESH', 'CURVE') and o.parent is None: o.parent = emp
            emp.rotation_euler = (0, ang, 0)
            render(f'{OUT}/llanta_{k}_{f}.png')
    json.dump(meta, open(f'{OUT}/llantas.json', 'w'))

# ---------------------------------------------------------------- alerones (de lado; el coche mira a la derecha)
# Unidades en metros. Origen = punto de apoyo en la tapa del maletero. X+ = hacia delante del coche.
def airfoil(chord, thick, camber=0.0, n=14):
    up = []; lo = []
    for i in range(n + 1):
        t = i / n; x = -chord * t  # borde de ataque en x=0, salida hacia atrás (izquierda)
        th = 5 * thick * (0.2969 * math.sqrt(t) - 0.126 * t - 0.3516 * t ** 2 + 0.2843 * t ** 3 - 0.1036 * t ** 4)
        cz = camber * 4 * t * (1 - t) * chord + camber * t * chord * 0.8
        up.append((x, cz + th * chord)); lo.append((x, cz - th * chord))
    return up + lo[::-1][1:-1]

def wing(x, z, chord, span, m, thick=0.12, camber=0.08, aoa=12):
    pts = [rot(p, math.radians(aoa)) for p in airfoil(chord, thick, camber)]
    pts = [(px + x, pz + z) for px, pz in pts]
    return prism(pts, -span / 2, span / 2, m)

def plate(pts, y, m, t=0.012):
    if m.name == 'aleron': m = mat('placa', (0.025, 0.025, 0.03), rough=0.45)
    return prism(pts, y - t / 2, y + t / 2, m)

def strut(x0, z0, x1, z1, y, w, m, t=0.02):
    dx, dz = x1 - x0, z1 - z0; L = math.hypot(dx, dz); nx, nz = -dz / L * w / 2, dx / L * w / 2
    return plate([(x0 + nx, z0 + nz), (x1 + nx, z1 + nz), (x1 - nx, z1 - nz), (x0 - nx, z0 - nz)], y, m, t)

ALERONES = {}
def aleron(fn): ALERONES[fn.__name__] = fn; return fn
SPAN = 1.35
@aleron
def labio(m):
    pts = [(0.05, 0), (-0.22, 0.0), (-0.25, 0.05), (-0.2, 0.055), (0.0, 0.02)]
    prism(pts, -SPAN / 2, SPAN / 2, m)
@aleron
def pato(m):
    pts = [(0.15, 0), (-0.3, -0.01), (-0.36, 0.13), (-0.3, 0.14), (-0.1, 0.06), (0.15, 0.025)]
    prism(pts, -SPAN / 2, SPAN / 2, m)
@aleron
def gt(m):
    wing(-0.02, 0.3, 0.32, SPAN, m)
    for y in (-0.42, 0.42): strut(-0.12, 0, -0.16, 0.29, y, 0.07, m)
    for y in (SPAN / 2,): plate([(0.02, 0.24), (-0.36, 0.2), (-0.38, 0.4), (-0.02, 0.4)], y, m)
@aleron
def cisne(m):
    wing(-0.02, 0.26, 0.34, SPAN, m, aoa=10)
    for y in (-0.38, 0.38):
        # cuello de cisne: sube por detrás y engancha el ala por arriba
        pts = [(-0.05, 0), (0.04, 0), (0.02, 0.2), (-0.06, 0.37), (-0.16, 0.36), (-0.12, 0.32), (-0.05, 0.3), (-0.04, 0.19)]
        plate(pts, y, m, 0.025)
    for y in (SPAN / 2,): plate([(0.03, 0.18), (-0.38, 0.15), (-0.4, 0.38), (0.0, 0.36)], y, m)
@aleron
def drag(m):
    wing(-0.04, 0.6, 0.46, SPAN * 1.05, m, thick=0.1, aoa=16)
    for y in (-0.36, 0.36):
        strut(-0.05, 0, -0.18, 0.58, y, 0.05, m); strut(-0.3, 0, -0.2, 0.58, y, 0.04, m)
    for y in (SPAN * 0.53,): plate([(0.06, 0.5), (-0.52, 0.42), (-0.56, 0.74), (0.02, 0.72)], y, m)
@aleron
def doble(m):
    wing(-0.02, 0.33, 0.3, SPAN, m, aoa=8); wing(-0.25, 0.43, 0.16, SPAN, m, aoa=28, thick=0.1)
    for y in (-0.42, 0.42): strut(-0.1, 0, -0.14, 0.32, y, 0.07, m)
    for y in (SPAN / 2,): plate([(0.03, 0.26), (-0.42, 0.22), (-0.46, 0.55), (-0.08, 0.5)], y, m)

PXM = 90  # px de la imagen del coche por metro (los coches miden 400 px)
SS = 3    # se renderiza 3 veces más grande y luego se reduce
def side_cam(xmin, xmax, zmin, zmax):
    w = xmax - xmin; h = zmax - zmin
    W, H = round(w * PXM) * SS, round(h * PXM) * SS
    setup(W, H, samples=48, film_transparent=True)
    cx, cz = (xmin + xmax) / 2, (zmin + zmax) / 2
    # casi de lado, un poco desde arriba y desde atrás para que se vea el volumen
    loc = mathutils.Vector((cx - 0.25, -12, cz + 0.35)); look = mathutils.Vector((cx, 0, cz))
    camera(tuple(loc), tuple(look)); c = bpy.context.scene.camera; c.data.type = 'ORTHO'
    c.data.ortho_scale = max(w, h * W / H if False else w)
    return W, H

def ancla(W, H, pt=(0, 0, 0)):
    bpy.context.view_layer.update()
    sc = bpy.context.scene; p = world_to_camera_view(sc, sc.camera, mathutils.Vector(pt))
    return [round(p.x * W / SS, 1), round((1 - p.y) * H / SS, 1)]

def hacer_alerones():
    meta = {}
    for k, fn in ALERONES.items():
        if SOLO and k != SOLO: continue
        reset(); setup(16, 16); world((0.5, 0.52, 0.58), 0.35)
        m = mat('aleron', (0.42, 0.42, 0.44), rough=0.3, coat=0.6)
        fn(m)
        light_area((-1, -3, 3), (math.radians(40), 0, math.radians(-20)), 3, 90, (1, 0.97, 0.92))
        light_area((2, -2, -1), (math.radians(110), 0, math.radians(40)), 3, 40, (0.7, 0.8, 1))
        # encuadre a partir de la caja de todos los objetos
        bpy.context.view_layer.update()
        xs, zs = [], []
        for o in bpy.context.scene.objects:
            if o.type == 'MESH':
                for c in o.bound_box:
                    v = o.matrix_world @ mathutils.Vector(c); xs.append(v.x); zs.append(v.z)
        pad = 0.06
        W, H = side_cam(min(xs) - pad - 0.2, max(xs) + pad + 0.05, min(zs) - pad, max(zs) + pad + 0.15)
        render(f'{OUT}/aleron_{k}.png'); meta[k] = {'anchor': ancla(W, H)}
    json.dump(meta, open(f'{OUT}/alerones.json', 'w'))

# ---------------------------------------------------------------- salidas de escape (de lado, salen hacia atrás = izquierda)
ESCAPES = {}
def escape(fn): ESCAPES[fn.__name__] = fn; return fn
def pipe(y, z, r, L, m, cut=0.0, sides=32):
    o = cyl((-L / 2, y, z), r, L, m, rot=(0, math.pi / 2, 0), verts=sides)
    inner = mat('hollin', (0.02, 0.018, 0.016), rough=0.9)
    cyl((-L + 0.004, y, z), r * 0.82, 0.01, inner, rot=(0, math.pi / 2, 0), verts=sides)
    return o
def cromo(): return mat('cromoE', (0.95, 0.95, 0.97), rough=0.07, metal=1)
def titanio():
    m = bpy.data.materials.new('titanio'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = 0.18
    tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); mp = nt.nodes.new('ShaderNodeMapRange')
    mp.inputs['From Min'].default_value = 0.0; mp.inputs['From Max'].default_value = 1.0
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp
    e.elements[0].position = 0; e.elements[0].color = (0.85, 0.8, 0.7, 1); e.elements[1].position = 1; e.elements[1].color = (0.7, 0.55, 0.2, 1)
    for pos, col in ((0.3, (0.25, 0.2, 0.75, 1)), (0.55, (0.1, 0.35, 0.85, 1)), (0.8, (0.8, 0.45, 0.2, 1))):
        el = e.elements.new(pos); el.color = col
    nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs[2], mp.inputs['Value'])
    nt.links.new(mp.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color'])
    return m
@escape
def redonda(m): pipe(0, 0, 0.045, 0.22, cromo())
@escape
def doble(m): pipe(0.0, 0.03, 0.035, 0.22, cromo()); pipe(0.08, -0.04, 0.035, 0.22, cromo())
@escape
def titan(m): pipe(0, 0, 0.055, 0.28, titanio())
@escape
def cuadrada(m):
    c = cromo(); box((-0.11, 0, 0), (0.22, 0.12, 0.07), c, bevel=0.012)
    box((-0.221, 0, 0), (0.004, 0.1, 0.052), mat('hollin', (0.02, 0.018, 0.016), rough=0.9))
@escape
def canon(m):
    o = pipe(0, 0, 0.075, 0.3, cromo())
    # corte en bisel
    cut = box((-0.3, 0, 0), (0.12, 0.4, 0.4), cromo(), rot=(0, math.radians(30), 0))
    md = o.modifiers.new('c', 'BOOLEAN'); md.object = cut; md.operation = 'DIFFERENCE'; cut.hide_render = True
@escape
def lateral(m):  # salida doble de carreras, hacia abajo-atrás
    c = titanio(); pipe(0, 0.0, 0.04, 0.26, c); pipe(0.1, 0.0, 0.04, 0.26, c)

# v0.37: tres salidas nuevas
@escape
def cuadruple(m):  # cuatro tubos finos, dos arriba y dos abajo
    c = cromo()
    for y, z in ((0.0, 0.035), (0.08, 0.035), (0.0, -0.035), (0.08, -0.035)): pipe(y, z, 0.03, 0.22, c)
@escape
def hexagonal(m):  # de seis lados, en titanio quemado
    pipe(0, 0, 0.058, 0.26, titanio(), sides=6)
@escape
def ovalada(m):  # ovalada y ancha
    o = pipe(0, 0, 0.05, 0.24, cromo()); o.scale = (1, 1.6, 0.75)
BOCA = dict(redonda=-0.22, doble=-0.22, titan=-0.28, cuadrada=-0.22, canon=-0.27, lateral=-0.26, cuadruple=-0.22, hexagonal=-0.26, ovalada=-0.24)
def hacer_escapes():
    meta = {}
    old = json.load(open(f'{OUT}/escapes.json')) if os.path.exists(f'{OUT}/escapes.json') else {}
    for k, fn in ESCAPES.items():
        if SOLO and k != SOLO:
            if k in old: meta[k] = old[k]
            continue
        reset(); setup(16, 16); world((0.5, 0.52, 0.58), 0.9)
        fn(None)
        light_area((-1, -3, 3), (math.radians(40), 0, math.radians(-20)), 2, 300, (1, 0.97, 0.92))
        light_area((-2, -1, -1), (math.radians(100), 0, math.radians(-60)), 2, 100, (1, 0.6, 0.3))
        W, H = round(0.46 * PXM) * SS, round(0.26 * PXM) * SS
        setup(W, H, samples=48, film_transparent=True)
        # más de lado y desde atrás, para ver la boca del tubo
        camera((-3.2, -9, 0.6), (-0.19, 0, -0.01)); c = bpy.context.scene.camera
        c.data.type = 'ORTHO'; c.data.ortho_scale = 0.46
        render(f'{OUT}/escape_{k}.png'); meta[k] = {'anchor': ancla(W, H, (BOCA[k], 0, 0))}
    json.dump(meta, open(f'{OUT}/escapes.json', 'w'))

{'llantas': hacer_llantas, 'alerones': hacer_alerones, 'escapes': hacer_escapes}[QUE]()

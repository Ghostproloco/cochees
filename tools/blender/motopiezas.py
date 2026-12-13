# Piezas 3D de las motos (v0.64): ruedas (llanta + neumático, de lado) y escapes de expansión, para el taller de estilo.
# Uso: ../../blendenv/bin/python motopiezas.py <ruedas|escapes> <carpeta_salida> [solo_id]
# Reutiliza las llantas de accesorios.py (las de los coches) con un neumático de moto alrededor.
import sys, math, os, json
sys.path.insert(0, '.')
QUE, OUT = sys.argv[1], sys.argv[2]; SOLO = sys.argv[3] if len(sys.argv) > 3 else None
src = open('accesorios.py').read().split('\n')
src = [l for l in src if not l.startswith('QUE, OUT = ') and not l.startswith('if QUE not in') and not l.startswith('else: SOLO') and not l.startswith("{'llantas'")]
exec('\n'.join(src))
QUE, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

def estudio(strength=1.0):
    # entorno de estudio: suelo oscuro, horizonte claro y una franja muy brillante arriba, para que el cromo brille como en los dibujos
    w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree
    bg = nt.nodes.get('Background'); tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); mt = nt.nodes.new('ShaderNodeMath'); mt.operation = 'MULTIPLY_ADD'; mt.inputs[1].default_value = 0.5; mt.inputs[2].default_value = 0.5
    nt.links.new(sep.outputs[2], mt.inputs[0]); nt.links.new(mt.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
    e = cr.color_ramp.elements; e[0].position = 0.0; e[0].color = (0.02, 0.02, 0.025, 1); e[1].position = 1.0; e[1].color = (1.0, 1.0, 1.05, 1)
    for pos, col in ((0.44, (0.05, 0.05, 0.06, 1)), (0.5, (0.55, 0.58, 0.64, 1)), (0.66, (0.85, 0.88, 0.95, 1)), (0.82, (1.8, 1.8, 1.85, 1))):
        el = e.new(pos); el.color = col
    bg.inputs[1].default_value = strength

N = 338                     # se renderiza al doble de la casilla del juego (169 px)
RT = 1.42                   # radio exterior del neumático (llanta = 1)
def cone(x0, x1, r0, r1, z0, z1, m, verts=40):
    L = math.hypot(x1 - x0, z1 - z0); a = math.atan2(z1 - z0, x1 - x0)
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r0, radius2=r1, depth=L, location=((x0 + x1) / 2, 0, (z0 + z1) / 2), rotation=(0, math.pi / 2 - a, 0))
    o = bpy.context.active_object; bpy.ops.object.shade_smooth(); return put(o, m)

def neumatico(tacos):
    goma = mat('goma', (0.012, 0.012, 0.014), rough=0.7)
    ring(1.0, RT - 0.05, -0.12, 0.12, goma, seg=128)
    torus((0, 0, 0), RT - 0.12, 0.13, goma, rot=(math.pi / 2, 0, 0), seg=128)
    if tacos:   # tacos de campo alrededor
        for i in range(40):
            a = i / 40 * TAU; r = RT - 0.02
            box((math.cos(a) * r, 0, math.sin(a) * r), (0.11, 0.26, 0.09), goma, rot=(0, -a, 0), bevel=0.01)
    else:       # dibujo de carretera: ranuras finas en el flanco
        ran = mat('ranura', (0.008, 0.008, 0.01), rough=0.9)
        for i in range(28):
            a = i / 28 * TAU; r = RT - 0.07
            box((math.cos(a) * r, -0.135, math.sin(a) * r), (0.012, 0.01, 0.08), ran, rot=(0, -a + 0.5, 0))
    # disco de freno detrás de la llanta (se ve entre los radios)
    disco = mat('discof', (0.6, 0.61, 0.63), rough=0.3, metal=1)
    disc(0.62, 0.14, 0.17, disco, [(math.cos(i / 9 * TAU) * 0.48, math.sin(i / 9 * TAU) * 0.48, 0.035, 12, 0) for i in range(9)])

RUEDAS = [('r5', 0), ('y6', 0), ('estrella', 0), ('cuchillas', 0), ('gemelos', 0), ('helice', 0), ('trebol', 0), ('tornado', 0),
          ('directa', 0), ('cruz', 0), ('forjada', 0), ('satelite', 0), ('hilos', 1), ('y6', 1)]

def hacer_ruedas():
    meta = []
    for i, (k, tac) in enumerate(RUEDAS):
        name = f'{k}{"_t" if tac else ""}'; meta.append([name, SYM[k]])
        if SOLO and name != SOLO: continue
        if not SOLO and os.path.exists(f'{OUT}/rueda_{name}.png'): continue
        reset(); setup(N, N, samples=40, film_transparent=True); estudio(0.8)
        light_area((-3, -4, 4), (math.radians(50), 0, math.radians(-35)), 3, 500, (1, 0.97, 0.92))
        camera((0, -10, 0), (0, 0, 0)); c = bpy.context.scene.camera; c.data.type = 'ORTHO'; c.data.ortho_scale = 2 * RT * 169 / 160
        m = mat('llanta', (0.78, 0.79, 0.81), rough=0.22, metal=1.0)
        LLANTAS[k][0](m); neumatico(tac)
        render(f'{OUT}/rueda_{name}.png')
    json.dump(meta, open(f'{OUT}/ruedas.json', 'w'))

# ---------------------------------------------------------------- escapes de expansión (de lado, la moto mira a la derecha)
# La brida (unión con el motor) va arriba a la derecha; la panza de expansión abajo y el silencioso arriba a la izquierda.
ESC = {
    'yasuni_r':  ('cromo', 'carbono', 'cromo'),
    'yasuni_z':  ('titanio', 'titanio', 'cromo'),
    'malossi':   ('negro', 'aluminio', 'rojo'),
    'polini':    ('cromo', 'negro', 'rojo'),
    'giannelli': ('titanio', 'carbono', 'titanio'),
    'stage6':    ('negro', 'cromo', 'cromo'),
}
def mats():
    return {'cromo': mat('cromo', (0.95, 0.95, 0.97), rough=0.16, metal=1), 'titanio': mat('titanio', (0.42, 0.45, 0.72), rough=0.18, metal=1, coat=0.6),
            'negro': mat('negro', (0.04, 0.04, 0.045), rough=0.45, metal=0.3), 'aluminio': mat('alu', (0.8, 0.81, 0.83), rough=0.3, metal=1),
            'carbono': mat('carbono', (0.035, 0.035, 0.04), rough=0.25, coat=1.0), 'rojo': mat('rojoesc', (0.75, 0.05, 0.04), rough=0.3, metal=0.6)}

def escape_geo(fam, belly, sil, band, M):
    tub = M[belly]
    if fam == 's':   # scooter: escape compacto, panza bajo el motor
        tube([(1.05, 0, 0.32), (1.03, 0, 0.12), (0.92, 0, -0.04), (0.74, 0, -0.1)], 0.045, tub)
        cone(0.74, 0.3, 0.05, 0.15, -0.1, -0.06, tub); cone(0.3, -0.12, 0.15, 0.15, -0.06, -0.02, tub); cone(-0.12, -0.44, 0.15, 0.045, -0.02, 0.03, tub)
        tube([(-0.44, 0, 0.03), (-0.56, 0, 0.1), (-0.62, 0, 0.18)], 0.03, tub)
        sx0, sx1, sz0, sz1, sr = -0.55, -1.12, 0.17, 0.32, 0.09
    else:            # marchas: curva hacia abajo y panza larga, silencioso alto
        tube([(1.05, 0, 0.62), (1.07, 0, 0.36), (0.98, 0, 0.12), (0.8, 0, 0.0)], 0.05, tub)
        cone(0.8, 0.3, 0.055, 0.17, 0.0, -0.02, tub); cone(0.3, -0.2, 0.17, 0.17, -0.02, 0.0, tub); cone(-0.2, -0.5, 0.17, 0.05, 0.0, 0.08, tub)
        tube([(-0.5, 0, 0.08), (-0.58, 0, 0.25), (-0.6, 0, 0.42)], 0.032, tub)
        sx0, sx1, sz0, sz1, sr = -0.52, -1.15, 0.42, 0.62, 0.1
    cone(sx0, sx1, sr, sr * 0.92, sz0, sz1, M[sil], verts=48)
    for t, w in ((0.06, 0.05), (0.92, 0.06)):   # abrazaderas y tapa
        x, z = sx0 + (sx1 - sx0) * t, sz0 + (sz1 - sz0) * t
        cone(x + 0.025, x - 0.025, sr * 1.06, sr * 1.06, z, z + 0.003, M[band], verts=48)
    cone(sx1 + 0.01, sx1 - 0.06, sr * 0.8, sr * 0.45, sz1, sz1 + 0.02, M['cromo'])
    # brida y soporte
    cyl((1.05, 0, 0.32 if fam == 's' else 0.62), 0.075, 0.03, M['cromo'], rot=(0, 0, 0), verts=24)
    box((0.1, 0.0, 0.1 if fam == 's' else 0.2), (0.05, 0.03, 0.14), M['negro'], rot=(0, 0.3, 0))

def hacer_escapes():
    for k, (belly, sil, band) in ESC.items():
        for fam in ('s', 'm'):
            name = f'{k}_{fam}'
            if SOLO and name != SOLO: continue
            if not SOLO and os.path.exists(f'{OUT}/esc_{name}.png'): continue
            reset(); W, H = (520, 260) if fam == 's' else (540, 300)
            setup(W, H, samples=48, film_transparent=True); estudio(1.0)
            light_area((-1, -3, 3), (math.radians(40), 0, math.radians(-20)), 3, 250, (1, 0.97, 0.92))
            escape_geo(fam, belly, sil, band, mats())
            camera((0, -10, 0.12 if fam == 's' else 0.25), (0, 0, 0.12 if fam == 's' else 0.25)); c = bpy.context.scene.camera
            c.data.type = 'ORTHO'; c.data.ortho_scale = 2.5
            render(f'{OUT}/esc_{name}.png')

{'ruedas': hacer_ruedas, 'escapes': hacer_escapes}[QUE]()

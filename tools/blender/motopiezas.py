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
# v0.76: rehechos con la forma de los de verdad. Un solo tubo continuo cuyo grosor cambia poco a poco (radio por punto de la curva):
# codo que baja desde la brida, cono que se abre, panza, contracono, y luego
#   · scooter: curva en «U» por detrás que sube y vuelve hacia delante, y el silencioso ENCIMA de la panza (como los de carreras de scooter);
#   · marchas: la panza bajo el motor y el silencioso subiendo hacia atrás por debajo del colín.
# La brida queda arriba a la derecha (así se engancha en el juego). Nombres inventados: no son marcas.
ESC = {  # id: (panza, silencioso, abrazaderas/tapas)
    'avispa': ('acero', 'rojo', 'alu'),        # Avispa R: acero en bruto + silencioso de aluminio rojo
    'halcon': ('acero', 'negro', 'alu'),       # Halcón Z: acero + silencioso negro mate
    'tifon':  ('ceramica', 'carbono', 'cromo'),# Tifón Corsa: panza negra cerámica + carbono
    'mamba':  ('cromo', 'cromo', 'titanio'),   # Mamba X: todo cromado con remates azulados
    'lince':  ('arcoiris', 'titanio', 'cromo'),# Lince Extra: titanio quemado (azul-dorado)
    'trueno': ('acero', 'oro', 'negro'),       # Trueno R/T: acero + silencioso dorado
}
def node_mat(name, base, rough, metal, coat=0.0, kind=None):
    """Material de metal con matices: «acero» con calor (dorado/azul) cerca del codo, «arcoiris» de titanio quemado,
    «carbono» con tejido, y un cepillado suave a lo largo del tubo en todos."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = (*base, 1)
    if coat: b.inputs['Coat Weight'].default_value = coat
    tc = nt.nodes.new('ShaderNodeTexCoord')
    # cepillado: ruido estirado en X -> rugosidad
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.0, 60.0, 60.0); nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 8.0; nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough * 0.75; rr.inputs['To Max'].default_value = rough * 1.3 + 0.02
    nt.links.new(nz.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs['Result'], b.inputs['Roughness'])
    if kind in ('acero', 'arcoiris'):
        sx = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sx.inputs[0])
        cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -0.7; mr.inputs['From Max'].default_value = 1.1
        nt.links.new(sx.outputs[0], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], cr.inputs['Fac'])
        if kind == 'acero':   # acero en bruto, con el codo dorado y azulado por el calor
            e[0].position = 0.0; e[0].color = (*base, 1); e[1].position = 1.0; e[1].color = (0.32, 0.36, 0.62, 1)
            for pos, col in ((0.62, base), (0.78, (0.78, 0.6, 0.32)), (0.9, (0.55, 0.38, 0.5))): el = e.new(pos); el.color = (*col, 1)
        else:                 # titanio quemado: azul, violeta y oro a lo largo
            e[0].position = 0.0; e[0].color = (0.82, 0.66, 0.36, 1); e[1].position = 1.0; e[1].color = (0.75, 0.6, 0.35, 1)
            for pos, col in ((0.22, (0.35, 0.3, 0.75)), (0.42, (0.2, 0.42, 0.85)), (0.6, (0.55, 0.35, 0.7)), (0.8, (0.85, 0.62, 0.3))): el = e.new(pos); el.color = (*col, 1)
        nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    if kind == 'carbono':     # tejido de carbono: cuadros finos con un poco más de brillo en una dirección
        ck = nt.nodes.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 60.0
        ck.inputs['Color1'].default_value = (0.012, 0.012, 0.014, 1); ck.inputs['Color2'].default_value = (0.07, 0.07, 0.08, 1)
        nt.links.new(tc.outputs['Object'], ck.inputs['Vector']); nt.links.new(ck.outputs['Color'], b.inputs['Base Color'])
    return m
def mats():
    return {'acero': node_mat('acero', (0.62, 0.62, 0.64), 0.3, 1.0, kind='acero'),
            'arcoiris': node_mat('arcoiris', (0.6, 0.5, 0.6), 0.22, 1.0, kind='arcoiris'),
            'cromo': node_mat('cromo', (0.95, 0.95, 0.97), 0.1, 1.0),
            'ceramica': node_mat('ceramica', (0.03, 0.03, 0.035), 0.55, 0.2),
            'titanio': node_mat('titanio', (0.45, 0.5, 0.78), 0.2, 1.0, coat=0.5),
            'alu': node_mat('alu', (0.86, 0.87, 0.89), 0.24, 1.0),
            'negro': node_mat('negro', (0.025, 0.025, 0.03), 0.6, 0.15),
            'rojo': node_mat('rojoano', (0.72, 0.03, 0.04), 0.28, 0.85, coat=0.4),
            'oro': node_mat('oro', (0.95, 0.68, 0.22), 0.25, 1.0, coat=0.3),
            'carbono': node_mat('carbono', (0.03, 0.03, 0.035), 0.3, 0.0, coat=1.0, kind='carbono'),
            'goma': mat('goma', (0.02, 0.02, 0.02), rough=0.8)}

def pipe(pts, m, interp='BSPLINE'):
    """Tubo continuo por puntos (x, z, radio): curva suave y grosor que cambia sin escalones ni codos rotos."""
    cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1.0; cu.bevel_resolution = 10; cu.use_fill_caps = True
    cu.resolution_u = 24
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1); sp.radius_interpolation = interp
    for p, (x, z, r) in zip(sp.bezier_points, pts):
        p.co = (x, 0, z); p.radius = r; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('pipe', cu); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth()
    return o
def ring(x, z, r, ang, w, m):   # cordón de soldadura o abrazadera alrededor del tubo
    bpy.ops.mesh.primitive_torus_add(location=(x, 0, z), rotation=(0, math.pi / 2 - ang, 0), major_radius=r, minor_radius=w, major_segments=64, minor_segments=10)
    o = bpy.context.active_object; bpy.ops.object.shade_smooth(); return put(o, m)
def can(x0, z0, x1, z1, r, M, body, band, tip_back):
    """Silencioso: cuerpo con tapas redondeadas, abrazaderas en los dos extremos, tapa de aluminio y boquilla."""
    L = math.hypot(x1 - x0, z1 - z0); a = math.atan2(z1 - z0, x1 - x0); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=L, location=(cx, 0, cz), rotation=(0, math.pi / 2 - a, 0))
    o = bpy.context.active_object; md = o.modifiers.new('b', 'BEVEL'); md.width = r * 0.35; md.segments = 6; md.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth(); put(o, M[body])
    ux, uz = math.cos(a), math.sin(a)
    for t in (0.07, 0.93):
        ring(x0 + ux * L * t, z0 + uz * L * t, r * 1.0, a, r * 0.11, M[band])
    # tapa del lado de la salida y boquilla
    ex, ez = (x0, z0) if tip_back else (x1, z1); sgn = -1 if tip_back else 1
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r * 0.86, depth=r * 0.25, location=(ex + sgn * ux * r * 0.1, 0, ez + sgn * uz * r * 0.1), rotation=(0, math.pi / 2 - a, 0))
    t = bpy.context.active_object; md = t.modifiers.new('b', 'BEVEL'); md.width = r * 0.08; md.segments = 3; bpy.ops.object.shade_smooth(); put(t, M['alu'] if band != 'alu' else M['cromo'])
    pipe([(ex + sgn * ux * r * 0.15, ez + sgn * uz * r * 0.15, r * 0.34), (ex + sgn * ux * r * 0.55, ez + sgn * uz * r * 0.55 - 0.004, r * 0.32)], M['cromo'], 'LINEAR')
    return ux, uz

def escape_geo(fam, belly, sil, band, M):
    tub = M[belly]
    if fam == 's':
        # scooter: brida -> codo -> cono -> panza -> contracono -> «U» por detrás -> silencioso encima de la panza
        P = [(1.0, 0.30, 0.040), (1.02, 0.21, 0.040), (0.99, 0.09, 0.041), (0.89, 0.0, 0.044), (0.74, -0.05, 0.052),
             (0.56, -0.075, 0.085), (0.36, -0.088, 0.135), (0.14, -0.092, 0.162), (-0.06, -0.085, 0.162), (-0.22, -0.068, 0.128),
             (-0.38, -0.042, 0.075), (-0.51, -0.012, 0.040), (-0.61, 0.045, 0.034), (-0.655, 0.135, 0.034), (-0.615, 0.215, 0.034), (-0.53, 0.255, 0.035), (-0.45, 0.268, 0.036)]
        pipe(P, tub)
        for x, z, r in ((0.56, -0.075, 0.086), (-0.06, -0.085, 0.163), (-0.38, -0.042, 0.076)): ring(x, z, r, 0.0, 0.006, tub)  # soldaduras
        ux, uz = can(-0.47, 0.262, 0.24, 0.318, 0.088, M, sil, band, tip_back=False)
        # soporte: pletina desde la abrazadera delantera hacia el chasis (arriba a la derecha) y orejeta sobre la panza
        box((0.3, 0.0, 0.47), (0.3, 0.026, 0.042), M['negro'], rot=(0, -0.75, 0), bevel=0.01)          # pletina al chasis desde la abrazadera
        box((-0.08, 0.0, 0.13), (0.045, 0.03, 0.13), M['negro'], rot=(0, 0.08, 0), bevel=0.008)        # puente panza-silencioso
        cyl((1.0, 0, 0.30), 0.072, 0.028, M['cromo'], rot=(0, 0, 0), verts=32, bevel=0.006)   # brida
    else:
        # marchas: brida -> codo largo -> panza bajo el motor -> contracono -> tubo que sube hacia atrás -> silencioso bajo el colín
        P = [(1.04, 0.40, 0.044), (1.07, 0.29, 0.045), (1.03, 0.16, 0.048), (0.93, 0.06, 0.053), (0.8, 0.015, 0.07),
             (0.64, 0.0, 0.1), (0.42, -0.02, 0.15), (0.18, -0.02, 0.172), (-0.04, 0.0, 0.168), (-0.2, 0.035, 0.13),
             (-0.34, 0.08, 0.075), (-0.45, 0.13, 0.042), (-0.53, 0.2, 0.036), (-0.58, 0.27, 0.036)]
        pipe(P, tub)
        for x, z, r in ((0.64, 0.0, 0.101), (-0.04, 0.0, 0.169), (-0.34, 0.08, 0.076)): ring(x, z, r, 0.0, 0.006, tub)
        can(-1.18, 0.62, -0.56, 0.28, 0.095, M, sil, band, tip_back=True)
        box((-0.86, 0.0, 0.6), (0.05, 0.028, 0.22), M['negro'], rot=(0, 0.2, 0), bevel=0.008)   # soporte al colín
        cyl((1.04, 0, 0.40), 0.075, 0.028, M['cromo'], rot=(0, 0, 0), verts=32, bevel=0.006)

def hacer_escapes():
    for k, (belly, sil, band) in ESC.items():
        for fam in ('s', 'm'):
            name = f'{k}_{fam}'
            if SOLO and SOLO not in (name, k, fam): continue
            reset(); W, H = (680, 300) if fam == 's' else (720, 400)
            setup(W, H, samples=64, film_transparent=True); estudio(1.0)
            light_area((-1, -3, 3), (math.radians(40), 0, math.radians(-20)), 3, 260, (1, 0.97, 0.92))
            light_area((2, -2, -1.5), (math.radians(120), 0, math.radians(30)), 2, 80, (0.8, 0.85, 1.0))   # contraluz bajo
            escape_geo(fam, belly, sil, band, mats())
            cz = 0.1 if fam == 's' else 0.3
            camera((0, -10, cz), (0, 0, cz)); c = bpy.context.scene.camera
            c.data.type = 'ORTHO'; c.data.ortho_scale = 2.0 if fam == 's' else 2.5
            render(f'{OUT}/esc_{name}.png')

{'ruedas': hacer_ruedas, 'escapes': hacer_escapes}[QUE]()

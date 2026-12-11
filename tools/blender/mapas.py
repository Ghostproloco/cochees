# Mapas en 3D: cielo, capa lejana y capa media de cada escenario (se repiten en horizontal sin cortes).
# Uso: ../../blendenv/bin/python mapas.py <ciudad|puerto|desierto|montana|costa|autopista|barro> <cielo|lejos|medio|todo> <carpeta_salida>
import sys, math, random
sys.path.insert(0, '.')
from comun import *
MAPA, CAPA, OUT = (sys.argv[1:] + ['', '', ''])[:3]
TAU = math.pi * 2
FW, FH = 70, 15      # capa lejana: 70 x 15 m -> 1400 x 300 px
MW, MH = 24, 6       # capa media: 24 x 6 m -> 1200 x 300 px

def nodes(m):
    m.use_nodes = True; return m.node_tree, m.node_tree.nodes['Principled BSDF']

def rep(W, fn, x, *a, **k):
    """Construye en x y en x±W, para que la imagen se repita sin costuras."""
    for d in (-W, 0, W): fn(x + d, *a, **k)

def ventanas(name, base, lit=(1, 0.75, 0.45), estr=6, bw=0.55, rh=0.75, umbral=0.62, mortero=0.35, alt=None):
    """Fachada con ventanas: textura de ladrillos usada como cuadrícula; unas se encienden y otras no."""
    m = bpy.data.materials.new(name); nt, b = nodes(m)
    b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Roughness'].default_value = 0.6
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(tc.outputs['Object'], sp.inputs[0]); nt.links.new(sp.outputs[0], cb.inputs[0]); nt.links.new(sp.outputs[2], cb.inputs[1])
    br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = 0.0
    br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (0, 0, 0, 1); br.inputs['Mortar'].default_value = (0, 0, 0, 1)
    br.inputs['Scale'].default_value = 1; br.inputs['Mortar Size'].default_value = mortero * min(bw, rh)
    br.inputs['Brick Width'].default_value = bw; br.inputs['Row Height'].default_value = rh; br.inputs['Bias'].default_value = 0
    nt.links.new(cb.outputs[0], br.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
    e = cr.color_ramp.elements; e[0].color = (0, 0, 0, 1); e[1].position = umbral; e[1].color = (*lit, 1)
    if alt:
        el = e.new(min(0.99, umbral + (1 - umbral) * 0.55)); el.color = (*alt, 1)
    nt.links.new(br.outputs['Color'], cr.inputs[0])
    nt.links.new(cr.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = estr
    return m

def ruido_color(name, c1, c2, escala=2.0, rough=0.8, bandas=None, bump=0.0):
    """Material con manchas de ruido (roca, tierra, óxido). bandas = estratos horizontales."""
    m = bpy.data.materials.new(name); nt, b = nodes(m)
    tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = escala; n.inputs['Detail'].default_value = 8; n.inputs['Roughness'].default_value = 0.6
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    mx.inputs[6].default_value = (*c1, 1); mx.inputs[7].default_value = (*c2, 1)
    if bandas:
        w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'Z'
        w.inputs['Scale'].default_value = bandas; w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 4
        nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
        ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 0.5
        nt.links.new(w.outputs['Fac'], ad.inputs[0]); nt.links.new(n.outputs['Fac'], ad.inputs[2])
        nt.links.new(ad.outputs[0], mx.inputs[0])
    else:
        nt.links.new(n.outputs['Fac'], mx.inputs[0])
    nt.links.new(mx.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if bump:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        nt.links.new(n.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m

def ortho(W, H, cx, cz, scale, dist=60):
    camera((cx, -dist, cz), (cx, 0, cz)); c = bpy.context.scene.camera; c.data.type = 'ORTHO'; c.data.ortho_scale = scale
    c.data.clip_end = 1000

def prisma_xz(pts, y0, y1, m):
    n = len(pts); v = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]
    f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); return put(o, m)

def cono(loc, r, h, m, verts=10):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=0, depth=h, location=(loc[0], loc[1], loc[2] + h / 2))
    o = bpy.context.active_object; return put(o, m)

def roca(loc, r, m, sc=(1, 1, 0.6), seed=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=loc)
    o = bpy.context.active_object; o.scale = sc
    rnd = random.Random(seed)
    for v in o.data.vertices: v.co *= 0.8 + rnd.random() * 0.4
    return put(o, m)

def periodico(x, W, ondas, rnd):
    """Altura periódica en x (periodo W): suma de senos con frecuencias enteras."""
    return sum(a * math.sin(TAU * k * x / W + p) for k, a, p in ondas)

# ---------------------------------------------------------------- cielo (plano con degradado, nubes y sol, todo en nodos)
def cielo(stops, nube, dens, sol=None, escala=(2.5, 6), estr=1.0, out='cielo'):
    reset(); setup(1280, 400, samples=16)
    world((0, 0, 0), 0)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    p = bpy.context.active_object; p.scale = (32, 10, 1)
    m = bpy.data.materials.new('cielo'); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    o = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value = estr
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    gr = nt.nodes.new('ShaderNodeValToRGB'); e = gr.color_ramp.elements
    e[0].position = 0; e[0].color = (*stops[-1], 1); e[1].position = 1; e[1].color = (*stops[0], 1)
    for i, c in enumerate(stops[1:-1][::-1]):
        el = e.new((i + 1) / (len(stops) - 1)); el.color = (*c, 1)
    nt.links.new(sp.outputs[1], gr.inputs[0])
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (escala[0], escala[1], 1)
    nt.links.new(tc.outputs['Generated'], mp.inputs[0])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 10; nz.inputs['Roughness'].default_value = 0.62
    nt.links.new(mp.outputs[0], nz.inputs['Vector'])
    th = nt.nodes.new('ShaderNodeValToRGB'); t = th.color_ramp.elements
    t[0].position = 0.5 - dens * 0.25; t[0].color = (0, 0, 0, 1); t[1].position = 0.72; t[1].color = (1, 1, 1, 1)
    nt.links.new(nz.outputs['Fac'], th.inputs[0])
    # las nubes se aclaran por abajo (luz del sol o de la ciudad)
    nc = nt.nodes.new('ShaderNodeMix'); nc.data_type = 'RGBA'; nc.inputs[6].default_value = (*nube[0], 1); nc.inputs[7].default_value = (*nube[1], 1)
    inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1
    nt.links.new(sp.outputs[1], inv.inputs[1]); nt.links.new(inv.outputs[0], nc.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    nt.links.new(th.outputs[0], mx.inputs[0]); nt.links.new(gr.outputs[0], mx.inputs[6]); nt.links.new(nc.outputs[2], mx.inputs[7])
    last = mx.outputs[2]
    if sol:
        sx, sy, r, col = sol
        gv = nt.nodes.new('ShaderNodeVectorMath'); gv.operation = 'DISTANCE'; gv.inputs[1].default_value = (sx, sy, 0)
        asp = nt.nodes.new('ShaderNodeMapping'); asp.inputs['Scale'].default_value = (3.2, 1, 1)
        nt.links.new(tc.outputs['Generated'], asp.inputs[0])
        sxn = nt.nodes.new('ShaderNodeVectorMath'); sxn.operation = 'MULTIPLY'; sxn.inputs[1].default_value = (3.2, 1, 0)
        nt.links.new(tc.outputs['Generated'], sxn.inputs[0]); nt.links.new(sxn.outputs[0], gv.inputs[0])
        gv.inputs[1].default_value = (sx * 3.2, sy, 0)
        disc = nt.nodes.new('ShaderNodeMapRange'); disc.inputs['From Min'].default_value = r; disc.inputs['From Max'].default_value = r * 1.15
        disc.inputs['To Min'].default_value = 1; disc.inputs['To Max'].default_value = 0
        glow = nt.nodes.new('ShaderNodeMapRange'); glow.inputs['From Min'].default_value = 0; glow.inputs['From Max'].default_value = r * 9
        glow.inputs['To Min'].default_value = 0.9; glow.inputs['To Max'].default_value = 0; glow.interpolation_type = 'SMOOTHSTEP'
        nt.links.new(gv.outputs['Value'], disc.inputs['Value']); nt.links.new(gv.outputs['Value'], glow.inputs['Value'])
        sm = nt.nodes.new('ShaderNodeMath'); sm.operation = 'MAXIMUM'
        nt.links.new(disc.outputs[0], sm.inputs[0]); nt.links.new(glow.outputs[0], sm.inputs[1])
        mx2 = nt.nodes.new('ShaderNodeMix'); mx2.data_type = 'RGBA'; mx2.blend_type = 'SCREEN'
        nt.links.new(sm.outputs[0], mx2.inputs[0]); nt.links.new(last, mx2.inputs[6]); mx2.inputs[7].default_value = (*col, 1)
        last = mx2.outputs[2]
    nt.links.new(last, em.inputs[0]); nt.links.new(em.outputs[0], o.inputs[0])
    p.data.materials.append(m)
    bpy.context.scene.view_settings.view_transform = 'Standard'
    ortho(1280, 400, 0, 0, 32, dist=10)
    render(f'{OUT}/{MAPA}_sky.png')

# ---------------------------------------------------------------- CIUDAD: de noche, lloviendo
def ciudad_cielo():
    cielo([(0.01, 0.012, 0.025), (0.02, 0.025, 0.05), (0.06, 0.05, 0.08), (0.2, 0.11, 0.09)], ((0.05, 0.05, 0.07), (0.35, 0.2, 0.15)), 0.9, escala=(2, 5))

def ciudad_lejos():
    reset(); setup(FW * 20, FH * 20, samples=40, film_transparent=True); world((0.02, 0.025, 0.05), 0.4)
    rnd = random.Random(5)
    atras = ventanas('torreA', (0.03, 0.035, 0.05), lit=(0.55, 0.65, 0.9), estr=2.5, bw=0.6, rh=0.9, umbral=0.75)
    delante = ventanas('torreB', (0.04, 0.04, 0.05), lit=(1, 0.72, 0.4), estr=5, bw=0.5, rh=0.8, umbral=0.66, alt=(0.7, 0.85, 1))
    remate = mat('remate', (0.05, 0.05, 0.06), rough=0.5, metal=0.6)
    rojo = emis('rojo', (1, 0.1, 0.05), 30); cian = emis('cianN', (0.2, 0.85, 1), 14); rosa = emis('rosaN', (1, 0.25, 0.7), 14)
    def torre(x, w, h, y, m, deco):
        box((x, y, h / 2), (w, 3, h), m)
        if deco:
            box((x, y, h + 0.25), (w * 0.8, 2.6, 0.5), remate)
            if rnd.random() < 0.5: box((x + w * 0.2, y, h + 1.6), (0.12, 0.12, 2.6), remate); box((x + w * 0.2, y - 0.1, h + 2.95), (0.25, 0.25, 0.25), rojo)
            if rnd.random() < 0.35: box((x, y - 1.55, h - 0.1), (w, 0.08, 0.12), rnd.choice([cian, rosa]))
    x = -FW / 2
    while x < FW / 2:
        w = 2.5 + rnd.random() * 4; h = 6 + rnd.random() * 8
        rep(FW, torre, x + w / 2, w, h, 12, atras, True); x += w + rnd.random() * 0.6
    x = -FW / 2 + 1
    while x < FW / 2:
        w = 2.5 + rnd.random() * 4.5; h = 3 + rnd.random() * 7
        rep(FW, torre, x + w / 2, w, h, 0, delante, True); x += w + 0.5 + rnd.random() * 3
    light_area((0, -30, 20), (math.radians(60), 0, 0), 60, 300, (0.6, 0.7, 1))
    ortho(FW * 20, FH * 20, 0, FH / 2, FW)
    render(f'{OUT}/{MAPA}_far.png')

def ciudad_medio():
    reset(); setup(MW * 50, MH * 50, samples=64, film_transparent=True); world((0.03, 0.035, 0.06), 0.5)
    rnd = random.Random(9)
    ladr = [ruido_color('l%d' % i, c, tuple(v * 0.6 for v in c), escala=6, bump=0.2) for i, c in enumerate([(0.22, 0.08, 0.06), (0.13, 0.12, 0.13), (0.25, 0.17, 0.11), (0.09, 0.1, 0.13)])]
    pisos = ventanas('pisos', (0.02, 0.02, 0.025), lit=(1, 0.72, 0.4), estr=2.2, bw=1.1, rh=1.2, umbral=0.55, mortero=0.45, alt=(0.6, 0.8, 1))
    marco = mat('marco', (0.03, 0.03, 0.035), rough=0.4, metal=0.5)
    tienda = emis('tienda', (1, 0.62, 0.32), 0.5); tienda2 = emis('tienda2', (0.45, 0.7, 1), 0.4)
    cristal = mat('cristal', (0.02, 0.03, 0.04), rough=0.05, metal=0.2)
    luzv = [emis('luzv', (1, 0.68, 0.36), 2.2), emis('luzv2', (0.55, 0.75, 1), 1.6)]
    neones = [emis('n%d' % i, c, 18) for i, c in enumerate([(1, 0.15, 0.6), (0.15, 0.9, 1), (1, 0.55, 0.05), (0.4, 1, 0.3), (0.6, 0.3, 1)])]
    toldos = [mat('t%d' % i, c, 0.7) for i, c in enumerate([(0.5, 0.05, 0.05), (0.05, 0.25, 0.15), (0.05, 0.1, 0.35), (0.45, 0.25, 0.02)])]
    hierro = mat('hierro', (0.02, 0.02, 0.02), rough=0.5, metal=0.8)
    acera = mat('acera', (0.06, 0.06, 0.07), rough=0.08, metal=0.0, coat=1.0)
    clima = mat('clima', (0.35, 0.36, 0.38), rough=0.5, metal=0.3)
    def edificio(x, w, h, k):
        L = ladr[k % len(ladr)]
        box((x, 0.6, h / 2), (w, 1.2, h), L)
        box((x, 0.6, h + 0.15), (w + 0.2, 1.3, 0.3), marco)
        # pisos de arriba: ventanas con marco
        # ventanas de los pisos: unas encendidas (cálidas o frías) y otras apagadas
        for z in [3.95 + i * 1.25 for i in range(int((h - 3.6) / 1.25) + 1)]:
            if z > h - 0.4: break
            n = max(2, int((w - 0.8) / 1.15))
            for i in range(n):
                wx = x - (n - 1) * 1.15 / 2 + i * 1.15; r = rnd.random()
                box((wx, -0.02, z), (0.8, 0.06, 0.9), marco)
                box((wx, -0.05, z), (0.66, 0.02, 0.76), luzv[0] if r < 0.35 else luzv[1] if r < 0.5 else cristal)
                box((wx, -0.065, z), (0.04, 0.02, 0.76), marco); box((wx, -0.065, z + 0.05), (0.66, 0.02, 0.035), marco)
        # planta baja: escaparate iluminado o portal
        if k % 3 != 2:
            box((x, -0.02, 1.25), (w - 0.8, 0.04, 2.1), tienda if k % 2 else tienda2)
            for i in range(int(w // 1.2)): box((x - w / 2 + 0.6 + i * 1.2, -0.06, 1.25), (0.08, 0.06, 2.1), marco)
            for zz in (0.75, 1.45): box((x, -0.045, zz), (w - 0.8, 0.02, 0.05), marco)  # estantes
            for i in range(int(w * 2)):
                box((x - w / 2 + 0.5 + i * 0.5 + rnd.uniform(-0.1, 0.1), -0.05, 0.86 + (i % 2) * 0.7), (0.18, 0.02, 0.18 + rnd.random() * 0.12), rnd.choice(toldos + [marco]))
            box((x, -0.35, 2.55), (w - 0.5, 0.7, 0.12), toldos[k % len(toldos)], rot=(math.radians(-12), 0, 0))
            # neón sin letras: barras, círculos y flechas
            n = neones[k % len(neones)]; t = k % 3
            if t == 0:
                for j in range(3): box((x - 0.8 + j * 0.8, -0.1, 3.05), (0.6, 0.05, 0.06), n)
            elif t == 1: torus((x, -0.1, 3.15), 0.35, 0.035, n, rot=(math.pi / 2, 0, 0), seg=32)
            else:
                box((x, -0.1, 3.1), (1.4, 0.05, 0.06), n); box((x + 0.6, -0.1, 3.2), (0.3, 0.05, 0.06), n, rot=(0, math.radians(-40), 0)); box((x + 0.6, -0.1, 3.0), (0.3, 0.05, 0.06), n, rot=(0, math.radians(40), 0))
        else:
            box((x, -0.02, 1.15), (1.3, 0.04, 2.3), mat('puerta', (0.08, 0.05, 0.03), 0.6))
            box((x, -0.04, 2.0), (1.0, 0.03, 0.35), tienda)
        # escalera de incendios
        if k % 2 == 0 and h > 4.4:
            for z in range(4, int(h), 2):
                box((x + w * 0.2, -0.45, z), (2.2, 0.9, 0.06), hierro)
                for i in range(12): box((x + w * 0.2 - 1.05 + i * 0.19, -0.88, z + 0.4), (0.025, 0.025, 0.8), hierro)
                box((x + w * 0.2, -0.88, z + 0.8), (2.2, 0.03, 0.03), hierro)
                box((x + w * 0.2 + 0.3, -0.45, z + 1.0), (0.4, 0.04, 2.3), hierro, rot=(0, math.radians(38), 0))
        if k % 3 == 1: box((x - w * 0.3, -0.25, 4.3), (0.7, 0.5, 0.45), clima)
        # bajante de agua
        box((x + w / 2 - 0.15, -0.1, h / 2), (0.1, 0.1, h), marco)
    x = -MW / 2; k = 0
    while x < MW / 2 - 2:
        w = 5 + rnd.random() * 3.5
        if x + w > MW / 2: w = MW / 2 - x
        h = 3.6 + rnd.random() * 1.6
        rep(MW, edificio, x + w / 2, w, h, k); x += w; k += 1
    box((0, -1.2, 0.08), (MW * 3, 2.4, 0.16), acera)
    light_area((0, -8, 3), (math.radians(80), 0, 0), 30, 250, (1, 0.85, 0.65))
    light_area((-6, -4, 6), (math.radians(40), 0, math.radians(-30)), 8, 200, (0.5, 0.6, 1))
    ortho(MW * 50, MH * 50, 0, MH / 2, MW)
    render(f'{OUT}/{MAPA}_mid.png')

# ---------------------------------------------------------------- PUERTO: atardecer
def puerto_cielo():
    cielo([(0.04, 0.08, 0.2), (0.15, 0.2, 0.4), (0.8, 0.35, 0.25), (1, 0.6, 0.3)], ((0.25, 0.15, 0.25), (1, 0.55, 0.35)), 0.6, sol=(0.32, 0.12, 0.035, (1, 0.85, 0.6)), escala=(1.5, 7))

def puerto_lejos():
    reset(); setup(FW * 20, FH * 20, samples=40, film_transparent=True); world((0.6, 0.35, 0.3), 0.6)
    rnd = random.Random(3)
    acero = mat('grua', (0.5, 0.12, 0.06), rough=0.5, metal=0.4); oscuro = mat('osc', (0.06, 0.07, 0.1), rough=0.7)
    casco = mat('casco', (0.08, 0.1, 0.16), rough=0.5); casco2 = mat('casco2', (0.4, 0.06, 0.05), rough=0.5)
    cont = [mat('c%d' % i, c, 0.6) for i, c in enumerate([(0.5, 0.12, 0.08), (0.08, 0.25, 0.4), (0.55, 0.35, 0.08), (0.12, 0.3, 0.18), (0.4, 0.4, 0.42)])]
    rojo = emis('rojo', (1, 0.1, 0.05), 30); luz = emis('luzP', (1, 0.85, 0.6), 12)
    colina = mat('colina', (0.1, 0.12, 0.18), rough=0.9)
    # colinas al fondo (perfil periódico)
    ondas = [(k, rnd.uniform(0.4, 1.4) / k, rnd.uniform(0, TAU)) for k in range(1, 7)]
    pts = [(-FW / 2 * 3 + i * 0.5, 2.2 + periodico(-FW / 2 * 3 + i * 0.5, FW, ondas, rnd)) for i in range(int(FW * 3 / 0.5) + 1)]
    prisma_xz([(pts[0][0], 0)] + pts + [(pts[-1][0], 0)], 40, 42, colina)
    def grua(x):
        # grúa de muelle: patas en A, viga horizontal y pluma levantada
        for dx in (-2.4, 2.4):
            box((x + dx, 8, 4.5), (0.4, 0.4, 9), acero)
        box((x, 8, 1.2), (5.6, 0.5, 0.5), acero); box((x, 8, 8.8), (5.6, 0.5, 0.6), acero)
        box((x - 1.3, 8, 4.9), (0.2, 0.3, 8.2), acero, rot=(0, math.radians(32), 0)); box((x + 1.3, 8, 4.9), (0.2, 0.3, 8.2), acero, rot=(0, math.radians(-32), 0))
        box((x - 2.5, 8, 9.5), (13, 0.6, 0.6), acero)
        box((x + 5.6, 8, 10.6), (8, 0.5, 0.5), acero, rot=(0, math.radians(-25), 0))
        box((x + 0.6, 8, 11.6), (0.3, 0.3, 4.2), acero)
        box((x + 0.6, 8, 9.9), (1.6, 1.4, 1.0), oscuro); box((x + 0.6, 7.25, 9.9), (1.0, 0.05, 0.35), luz)
        for dx in (-3, 0.6, 9): box((x + dx, 7.8, 13.75 if dx == 0.6 else 9.95), (0.25, 0.25, 0.25), rojo)
    def barco(x, L, col):
        prisma_xz([(x - L / 2, 0.4), (x + L / 2 + 1.2, 0.4), (x + L / 2 + 1.8, 2.4), (x - L / 2, 2.4)], 18, 22, col)
        box((x - L / 2 + 2, 20, 4.4), (3, 3, 4), mat('puente', (0.7, 0.7, 0.68), 0.6))
        for i in range(4): box((x - L / 2 + 1.2 + i * 0.8, 18.4, 5.3), (0.5, 0.1, 0.4), luz)
        for i in range(int(L / 2.6) - 2):
            for s in range(rnd.randint(1, 3)): box((x - L / 2 + 5 + i * 2.6, 20, 2.9 + s * 1.05), (2.5, 3.6, 1.0), rnd.choice(cont))
    for x in (-26, -5, 17): rep(FW, grua, x)
    rep(FW, barco, -14, 26, casco); rep(FW, barco, 22, 18, casco2)
    light_area((-40, 30, 6), (math.radians(80), 0, math.radians(-120)), 60, 6000, (1, 0.6, 0.35))
    light_area((0, -30, 15), (math.radians(60), 0, 0), 60, 500, (0.5, 0.55, 0.8))
    ortho(FW * 20, FH * 20, 0, FH / 2, FW)
    render(f'{OUT}/{MAPA}_far.png')

def puerto_medio():
    reset(); setup(MW * 50, MH * 50, samples=56, film_transparent=True); world((0.55, 0.4, 0.4), 0.5)
    rnd = random.Random(21)
    cols = [(0.55, 0.12, 0.08), (0.07, 0.22, 0.4), (0.6, 0.38, 0.06), (0.1, 0.32, 0.18), (0.5, 0.5, 0.52), (0.35, 0.1, 0.3)]
    def contenedor_mat(i, c):
        m = bpy.data.materials.new('cont%d' % i); nt, b = nodes(m); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = 0.55
        tc = nt.nodes.new('ShaderNodeTexCoord'); w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 6; w.bands_direction = 'X'
        nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.5; nt.links.new(w.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
        return m
    cont = [contenedor_mat(i, c) for i, c in enumerate(cols)]
    marco = mat('marcoC', (0.05, 0.05, 0.05), 0.6)
    valla = mat('valla', (0.45, 0.47, 0.5), rough=0.4, metal=0.9)
    suelo = mat('muelle', (0.25, 0.24, 0.23), rough=0.8)
    amarillo = mat('amar', (0.8, 0.55, 0.02), 0.5); luz = emis('farola', (1, 0.8, 0.5), 25)
    def pila(x, n, alto):
        for i in range(n):
            for s in range(alto):
                xx = x + i * 0.0; yy = 1.5 + i * 2.6
                c = rnd.choice(cont)
                box((x, yy, 0.25 + s * 1.3 + 0.65), (6.0, 2.4, 1.28), c)
                for e in (-3, 3): box((x + e, yy - 1.21, 0.25 + s * 1.3 + 0.65), (0.12, 0.04, 1.28), marco)
                if rnd.random() < 0.5: box((x + rnd.uniform(-2, 2), yy - 1.22, 0.25 + s * 1.3 + 0.65), (0.05, 0.02, 1.0), marco)
    x = -MW / 2 + 3; i = 0
    while x < MW / 2:
        rep(MW, pila, x, 2, 1 + (i * 7 + 3) % 3); x += 6.4 + (1.5 if i % 2 else 0); i += 1
    # valla de malla delante
    def tramo(x):
        box((x, -0.3, 1.1), (0.07, 0.07, 2.2), valla)
        for z in (0.3, 1.2, 2.15): box((x + 1.5, -0.3, z), (3, 0.04, 0.04), valla)
        for j in range(30): box((x + j * 0.1, -0.29, 1.15), (0.008, 0.008, 1.8), valla, rot=(0, math.radians(30 if j % 2 else -30), 0))
    for xx in range(-int(MW / 2), int(MW / 2), 3): rep(MW, tramo, xx)
    def farola(x):
        box((x, 0.6, 2.8), (0.14, 0.14, 5.6), valla); box((x + 0.5, 0.6, 5.55), (1.2, 0.2, 0.12), valla); box((x + 0.9, 0.6, 5.45), (0.4, 0.25, 0.06), luz)
    for xx in (-8, 4): rep(MW, farola, xx)
    def bolardo(x): cyl((x, -0.8, 0.3), 0.18, 0.6, amarillo);
    for xx in range(-11, 12, 4): rep(MW, bolardo, xx)
    box((0, 2, 0.12), (MW * 3, 8, 0.25), suelo)
    light_area((-15, 10, 5), (math.radians(85), 0, math.radians(-120)), 20, 3000, (1, 0.6, 0.35))
    light_area((0, -10, 8), (math.radians(50), 0, 0), 30, 400, (0.5, 0.55, 0.85))
    ortho(MW * 50, MH * 50, 0, MH / 2, MW)
    render(f'{OUT}/{MAPA}_mid.png')

# ---------------------------------------------------------------- DESIERTO: atardecer dorado
def desierto_cielo():
    cielo([(0.1, 0.2, 0.45), (0.3, 0.45, 0.75), (0.95, 0.6, 0.4), (1, 0.82, 0.55)], ((0.6, 0.45, 0.55), (1, 0.75, 0.5)), 0.35, sol=(0.72, 0.18, 0.03, (1, 0.95, 0.8)), escala=(1, 9))

def desierto_lejos():
    reset(); setup(FW * 20, FH * 20, samples=40, film_transparent=True); world((0.8, 0.6, 0.5), 0.6)
    rnd = random.Random(7)
    roca = ruido_color('mesa', (0.55, 0.2, 0.08), (0.75, 0.38, 0.18), escala=0.6, bandas=1.5)
    lejos = ruido_color('sierra', (0.45, 0.3, 0.35), (0.55, 0.38, 0.4), escala=0.4)
    ondas = [(k, rnd.uniform(0.5, 1.6) / k, rnd.uniform(0, TAU)) for k in range(2, 9)]
    pts = [(-FW * 1.5 + i * 0.5, 3 + periodico(-FW * 1.5 + i * 0.5, FW, ondas, rnd)) for i in range(int(FW * 3 / 0.5) + 1)]
    prisma_xz([(pts[0][0], 0)] + pts + [(pts[-1][0], 0)], 40, 42, lejos)
    def mesa(x, w, h):
        # meseta con talud: perfil escalonado e irregular
        r = random.Random(int(x * 10) % 97)
        pts = [(x - w / 2 - 2.2, 0), (x - w / 2 - 0.8, h * 0.45), (x - w / 2 - 0.4, h * 0.55), (x - w / 2, h * 0.97), (x - w / 2 + 0.6, h),
               (x + w / 2 - 0.5, h), (x + w / 2, h * 0.95), (x + w / 2 + 0.3, h * 0.6), (x + w / 2 + 1.2, h * 0.45), (x + w / 2 + 2.6, 0)]
        o = prisma_xz(pts, 6, 14, roca)
        bpy.context.view_layer.objects.active = o
        md = o.modifiers.new('s', 'SUBSURF'); md.levels = 3; md.subdivision_type = 'SIMPLE'
        tx = bpy.data.textures.new('t', 'CLOUDS'); tx.noise_scale = 0.8
        d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = 0.5
    for x, w, h in ((-26, 9, 9), (-8, 4, 12), (6, 13, 7), (24, 6, 10.5)): rep(FW, mesa, x, w, h)
    light_area((40, -20, 6), (math.radians(80), 0, math.radians(60)), 60, 9000, (1, 0.7, 0.45))
    light_area((-20, -30, 20), (math.radians(50), 0, math.radians(-20)), 60, 600, (0.5, 0.6, 0.95))
    ortho(FW * 20, FH * 20, 0, FH / 2, FW)
    render(f'{OUT}/{MAPA}_far.png')

def desierto_medio():
    reset(); setup(MW * 50, MH * 50, samples=56, film_transparent=True); world((0.7, 0.55, 0.5), 0.6)
    rnd = random.Random(13)
    verde = ruido_color('cactus', (0.12, 0.3, 0.1), (0.2, 0.42, 0.15), escala=8, rough=0.7, bump=0.3)
    piedra = ruido_color('piedra', (0.45, 0.25, 0.14), (0.62, 0.4, 0.25), escala=3, bump=0.5)
    arena = ruido_color('arena', (0.72, 0.5, 0.3), (0.85, 0.62, 0.38), escala=1.5)
    madera = ruido_color('madera', (0.25, 0.15, 0.08), (0.4, 0.26, 0.15), escala=10)
    alambre = mat('alambre', (0.3, 0.3, 0.3), rough=0.5, metal=0.8)
    cartel = mat('cartel', (0.75, 0.35, 0.12), rough=0.8); cartel2 = mat('cartel2', (0.85, 0.8, 0.65), rough=0.8)
    def saguaro(x, h, y=1.5):
        cyl((x, y, h / 2), 0.22, h, verde, verts=12)
        sphere((x, y, h), 0.22, verde)
        for s, zh, ah in ((-1, h * 0.45, h * 0.35), (1, h * 0.6, h * 0.25)):
            if rnd.random() < 0.85:
                tube([(x, y, zh), (x + s * 0.55, y, zh + 0.05), (x + s * 0.6, y, zh + ah)], 0.15, verde)
                sphere((x + s * 0.6, y, zh + ah), 0.15, verde)
    def piedras(x):
        for i in range(3): roca((x + rnd.uniform(-1, 1), 1 + rnd.uniform(0, 2), 0.1), rnd.uniform(0.25, 0.7), piedra, seed=rnd.randint(0, 999))
    def valla(x):
        box((x, -0.2, 0.6), (0.12, 0.12, 1.2), madera, rot=(0, math.radians(rnd.uniform(-6, 6)), 0))
        for z in (0.5, 0.9): box((x + 1.5, -0.2, z), (3, 0.01, 0.01), alambre)
    def anuncio(x):
        for dx in (-1.6, 1.6): box((x + dx, 3, 2), (0.15, 0.15, 4), madera)
        box((x, 2.9, 3.4), (4.2, 0.1, 1.8), cartel2); box((x - 0.8, 2.84, 3.4), (1.8, 0.02, 1.5), cartel); box((x + 1.2, 2.84, 3.6), (1.2, 0.02, 0.3), cartel)
    for x, h in ((-9, 3.4), (-2.5, 2.2), (5, 4.2), (10, 2.8)): rep(MW, saguaro, x, h)
    for x in (-6, 1, 8): rep(MW, piedras, x)
    for x in range(-12, 12, 3): rep(MW, valla, x)
    rep(MW, anuncio, -5.5)
    box((0, 3, -0.05), (MW * 3, 8, 0.2), arena)
    light_area((15, -10, 4), (math.radians(80), 0, math.radians(60)), 20, 4000, (1, 0.7, 0.45))
    light_area((-10, -10, 10), (math.radians(45), 0, math.radians(-30)), 20, 300, (0.5, 0.6, 0.95))
    ortho(MW * 50, MH * 50, 0, MH / 2, MW)
    render(f'{OUT}/{MAPA}_mid.png')

# ---------------------------------------------------------------- MONTAÑA: cumbres nevadas
def montana_cielo():
    cielo([(0.1, 0.25, 0.55), (0.3, 0.5, 0.8), (0.65, 0.78, 0.92), (0.95, 0.88, 0.8)], ((0.75, 0.78, 0.85), (1, 0.97, 0.95)), 0.45, sol=(0.18, 0.3, 0.03, (1, 0.97, 0.9)), escala=(1.3, 5))

def montana_lejos():
    reset(); setup(FW * 20, FH * 20, samples=48, film_transparent=True); world((0.55, 0.65, 0.85), 0.8)
    rnd = random.Random(17)
    m = bpy.data.materials.new('monte'); nt, b = nodes(m); b.inputs['Roughness'].default_value = 0.85
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo.outputs['Position'], sp.inputs[0])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.5; nz.inputs['Detail'].default_value = 8
    nt.links.new(geo.outputs['Position'], nz.inputs['Vector'])
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 3.0
    nt.links.new(nz.outputs['Fac'], ad.inputs[0]); nt.links.new(sp.outputs[2], ad.inputs[2])
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.12, 0.16, 0.22, 1); e[1].position = 1; e[1].color = (0.95, 0.97, 1, 1)
    el = e.new(0.62); el.color = (0.3, 0.33, 0.4, 1); el2 = e.new(0.7); el2.color = (0.9, 0.93, 0.98, 1)
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 2; mr.inputs['From Max'].default_value = 14
    nt.links.new(ad.outputs[0], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color'])
    def cordillera(y, base, alto, n, seed, mt, fondo=20):
        r = random.Random(seed)
        ondas = [(k, alto * r.uniform(0.6, 1.2) / (k ** 0.8), r.uniform(0, TAU)) for k in range(2, 16)]
        nx, ny = 560, 24; xs = [-FW * 1.5 + i * FW * 3 / nx for i in range(nx + 1)]
        v = []; f = []
        for j in range(ny + 1):
            t = j / ny; prof = max(0.0, 1 - abs(t - 0.5) * 2) ** 0.8
            for x in xs:
                # crestas afiladas: valor absoluto de la suma de senos
                h = base + abs(periodico(x, FW, ondas, r)) * 1.6 + periodico(x, FW, ondas[6:], r) * 0.4
                v.append((x, y + t * fondo, max(0.0, h * prof + r.uniform(-0.12, 0.12) * prof)))
        for j in range(ny):
            for i in range(nx): a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
        me = bpy.data.meshes.new('mt'); me.from_pydata(v, [], f); me.update()
        o = bpy.data.objects.new('mt', me); bpy.context.collection.objects.link(o)
        for p in o.data.polygons: p.use_smooth = True
        put(o, mt)
    lejano = mat('lejano', (0.45, 0.55, 0.75), rough=0.9)
    cordillera(45, 7, 2.6, 0, 2, m)
    cordillera(12, 3.5, 2.4, 0, 4, m)
    light_area((-60, -10, 30), (math.radians(60), 0, math.radians(-70)), 80, 9000, (1, 0.95, 0.88))
    light_area((30, -40, 10), (math.radians(70), 0, math.radians(30)), 60, 900, (0.5, 0.6, 0.9))
    ortho(FW * 20, FH * 20, 0, FH / 2, FW)
    render(f'{OUT}/{MAPA}_far.png')

def montana_medio():
    reset(); setup(MW * 50, MH * 50, samples=56, film_transparent=True); world((0.6, 0.7, 0.9), 0.7)
    rnd = random.Random(23)
    pino = ruido_color('pino', (0.03, 0.12, 0.07), (0.06, 0.2, 0.1), escala=6, bump=0.4)
    nieve = mat('nieve', (0.92, 0.95, 1), rough=0.6); tronco = mat('tronco', (0.18, 0.1, 0.06), 0.8)
    piedra = ruido_color('piedraM', (0.25, 0.27, 0.3), (0.42, 0.44, 0.47), escala=3, bump=0.5)
    acero = mat('bionda', (0.6, 0.62, 0.65), rough=0.3, metal=0.9)
    def arbol(x, h, y):
        cyl((x, y, h * 0.1), 0.1, h * 0.2, tronco, verts=8)
        for i, (k, r) in enumerate(((0.15, 0.8), (0.4, 0.62), (0.62, 0.45))):
            cono((x, y, h * k), r * h / 3.2, h * 0.45, pino)
            cono((x, y - 0.02, h * k + h * 0.28), r * h / 3.2 * 0.45, h * 0.17, nieve)
    for i in range(22):
        x = -MW / 2 + i * MW / 22 + rnd.uniform(-0.4, 0.4); h = rnd.uniform(1.8, 4.4)
        rep(MW, arbol, x, h, rnd.uniform(1, 6))
    for x in (-8, -1, 7): rep(MW, lambda xx: [roca((xx + rnd.uniform(-1, 1), 0.6, 0.1), rnd.uniform(0.3, 0.8), piedra, seed=rnd.randint(0, 99)) for _ in range(2)], x)
    def bionda(x):
        box((x, -0.4, 0.4), (0.12, 0.12, 0.8), acero); box((x + 1, -0.5, 0.65), (2, 0.05, 0.3), acero)
    for x in range(-12, 12, 2): rep(MW, bionda, x)
    box((0, 3, 0.0), (MW * 3, 9, 0.3), nieve)
    light_area((-15, -10, 12), (math.radians(55), 0, math.radians(-50)), 25, 3000, (1, 0.96, 0.88))
    light_area((10, -10, 5), (math.radians(70), 0, math.radians(40)), 20, 300, (0.5, 0.6, 0.95))
    ortho(MW * 50, MH * 50, 0, MH / 2, MW)
    render(f'{OUT}/{MAPA}_mid.png')

# ---------------------------------------------------------------- COSTA: paseo marítimo al atardecer (v0.16)
def costa_cielo():
    cielo([(0.06, 0.08, 0.28), (0.35, 0.22, 0.45), (1, 0.45, 0.3), (1, 0.72, 0.38)], ((0.4, 0.18, 0.35), (1, 0.6, 0.4)), 0.45, sol=(0.5, 0.08, 0.05, (1, 0.8, 0.45)), escala=(1.2, 8))

def costa_lejos():
    reset(); setup(FW * 20, FH * 20, samples=40, film_transparent=True); world((0.8, 0.5, 0.45), 0.6)
    rnd = random.Random(31)
    mar = mat('mar', (0.08, 0.12, 0.25), rough=0.05, metal=0.3)
    acant = ruido_color('acant', (0.18, 0.12, 0.16), (0.32, 0.2, 0.2), escala=0.8, bandas=2.0, bump=0.4)
    isla = mat('isla', (0.28, 0.2, 0.32), rough=0.9)
    blanco = mat('faroB', (0.9, 0.88, 0.85), 0.5); rojoF = mat('faroR', (0.6, 0.06, 0.05), 0.5)
    luzF = emis('luzF', (1, 0.9, 0.6), 60); casas = ventanas('casasC', (0.5, 0.4, 0.38), lit=(1, 0.8, 0.5), estr=3, bw=0.5, rh=0.6, umbral=0.7)
    vela = mat('vela', (0.95, 0.93, 0.9), 0.6); casco = mat('cascoV', (0.15, 0.1, 0.08), 0.5)
    # mar: plano ancho hasta el horizonte, que refleja el sol
    box((0, 20, 0.6), (FW * 3, 40, 1.2), mar)
    # islas lejanas (perfil periódico)
    ondas = [(k, rnd.uniform(0.3, 1.0) / k, rnd.uniform(0, TAU)) for k in range(2, 8)]
    pts = [(-FW * 1.5 + i * 0.5, max(0.8, 1.2 + periodico(-FW * 1.5 + i * 0.5, FW, ondas, rnd) * 1.6)) for i in range(int(FW * 3 / 0.5) + 1)]
    prisma_xz([(pts[0][0], 0)] + pts + [(pts[-1][0], 0)], 38, 40, isla)
    # cabo con acantilado, pueblo blanco y faro
    def cabo(x):
        pts = [(x - 12, 0), (x - 10, 2.5), (x - 7, 4.2), (x - 3, 5.2), (x + 2, 5.6), (x + 6, 5.0), (x + 7.5, 3.5), (x + 8, 1.2), (x + 8.6, 0)]
        o = prisma_xz(pts, 8, 16, acant)
        md = o.modifiers.new('s', 'SUBSURF'); md.levels = 3; md.subdivision_type = 'SIMPLE'
        tx = bpy.data.textures.new('t', 'CLOUDS'); tx.noise_scale = 0.6
        d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = 0.35
        for i in range(9):
            cx = x - 6 + i * 1.1 + rnd.uniform(-0.2, 0.2); cz = 4.6 + 0.6 * math.sin(i * 0.7)
            box((cx, 7.6, cz + 0.45), (0.9, 1.0, 0.9 + rnd.random() * 0.6), casas)
        box((x + 5, 7.5, 6.8), (0.7, 0.7, 2.6), blanco)
        for k in range(3): box((x + 5, 7.48, 5.9 + k * 0.8), (0.72, 0.72, 0.25), rojoF)
        box((x + 5, 7.5, 8.35), (0.55, 0.55, 0.5), luzF); box((x + 5, 7.5, 8.75), (0.8, 0.8, 0.15), rojoF)
    rep(FW, cabo, 18)
    def velero(x, s):
        box((x, 4, 1.3), (1.8 * s, 0.4, 0.3 * s), casco)
        prisma_xz([(x - 0.1, 1.45), (x - 0.1, 1.45 + 2.2 * s), (x + 0.9 * s, 1.45)], 3.9, 4.1, vela)
        prisma_xz([(x - 0.2, 1.45), (x - 0.2, 1.45 + 1.8 * s), (x - 0.9 * s, 1.45)], 3.9, 4.1, vela)
    for x, s in ((-24, 0.8), (-6, 0.55), (4, 0.7)): rep(FW, velero, x, s)
    light_area((0, 40, 3), (math.radians(95), 0, math.radians(180)), 60, 9000, (1, 0.55, 0.3))
    light_area((0, -30, 15), (math.radians(60), 0, 0), 60, 500, (0.5, 0.45, 0.8))
    ortho(FW * 20, FH * 20, 0, FH / 2, FW)
    render(f'{OUT}/{MAPA}_far.png')

def costa_medio():
    reset(); setup(MW * 50, MH * 50, samples=56, film_transparent=True); world((0.7, 0.45, 0.45), 0.5)
    rnd = random.Random(33)
    tronco = ruido_color('troncoP', (0.25, 0.17, 0.1), (0.4, 0.28, 0.16), escala=10, bandas=8, bump=0.5)
    hoja = ruido_color('hojaP', (0.03, 0.15, 0.06), (0.1, 0.3, 0.1), escala=5, bump=0.3)
    arena = ruido_color('arena', (0.75, 0.55, 0.35), (0.9, 0.7, 0.45), escala=3, bump=0.1)
    muro = ruido_color('muroC', (0.8, 0.78, 0.72), (0.65, 0.62, 0.58), escala=4, bump=0.2)
    madera = ruido_color('maderaC', (0.35, 0.2, 0.1), (0.5, 0.3, 0.15), escala=8, bandas=12)
    toldo = [mat('tC%d' % i, c, 0.7) for i, c in enumerate([(0.1, 0.4, 0.6), (0.8, 0.2, 0.15), (0.95, 0.75, 0.2)])]
    bombilla = emis('bomb', (1, 0.75, 0.4), 30); cartel = [emis('cC%d' % i, c, 2.5) for i, c in enumerate([(0.2, 0.9, 1), (1, 0.3, 0.6)])]
    hierro = mat('hierroC', (0.85, 0.85, 0.85), rough=0.3, metal=0.8)
    def palmera(x, h, y, lean):
        pts = [(x + lean * (k / 6) ** 1.6 * h, y, k / 6 * h) for k in range(7)]
        tube(pts, 0.12, tronco)
        tx, tz = pts[-1][0], pts[-1][2]
        for i in range(9):
            a = i / 9 * TAU + rnd.uniform(-0.2, 0.2); L = rnd.uniform(1.4, 2.0)
            tube([(tx, y, tz), (tx + math.cos(a) * L * 0.5, y + math.sin(a) * L * 0.3, tz + 0.35), (tx + math.cos(a) * L, y + math.sin(a) * L * 0.5, tz - 0.4)], 0.09, hoja)
        for i in range(3): sphere((tx + rnd.uniform(-0.1, 0.1), y - 0.1, tz - 0.15), 0.11, tronco)
    def chiringuito(x):
        box((x, 2.5, 1.1), (3.2, 2, 2.2), madera)
        box((x, 1.3, 2.35), (3.6, 1.6, 0.1), toldo[int(x * 7) % 3], rot=(math.radians(-14), 0, 0))
        box((x, 1.48, 1.6), (2.6, 0.05, 0.7), cartel[int(abs(x)) % 2])
        for i in range(10): sphere((x - 1.6 + i * 0.36, 0.9, 2.5 - 0.15 * math.sin(i / 9 * math.pi)), 0.05, bombilla)
    def tramo(x):
        box((x, -0.35, 0.45), (0.06, 0.06, 0.9), hierro)
        for z in (0.45, 0.9): box((x + 1, -0.35, z), (2, 0.04, 0.04), hierro)
    box((0, -0.2, 0.18), (MW * 3, 0.5, 0.36), muro)
    for xx in range(-12, 12, 2): rep(MW, tramo, xx)
    box((0, 3, 0.1), (MW * 3, 7, 0.2), arena)
    for x in (-7, 6): rep(MW, chiringuito, x)
    for i in range(9):
        x = -MW / 2 + i * MW / 9 + rnd.uniform(-0.5, 0.5)
        rep(MW, palmera, x, rnd.uniform(3.2, 4.8), rnd.uniform(0.6, 4), rnd.uniform(-0.7, 0.7))
    def farolaC(x):
        box((x, 0.1, 1.8), (0.1, 0.1, 3.6), hierro); sphere((x, 0.1, 3.7), 0.18, bombilla)
    for xx in (-10, -2, 4): rep(MW, farolaC, xx)
    light_area((15, 20, 3), (math.radians(95), 0, math.radians(150)), 20, 3500, (1, 0.55, 0.3))
    light_area((0, -10, 8), (math.radians(50), 0, 0), 30, 400, (0.5, 0.5, 0.85))
    ortho(MW * 50, MH * 50, 0, MH / 2, MW)
    render(f'{OUT}/{MAPA}_mid.png')

# ---------------------------------------------------------------- AUTOPISTA: elevada, de noche, rascacielos de neón (v0.16)
def autopista_cielo():
    cielo([(0.02, 0.01, 0.05), (0.06, 0.03, 0.12), (0.25, 0.06, 0.25), (0.5, 0.15, 0.35)], ((0.05, 0.03, 0.08), (0.6, 0.2, 0.45)), 0.7, escala=(2, 5))

def autopista_lejos():
    reset(); setup(FW * 20, FH * 20, samples=40, film_transparent=True); world((0.03, 0.02, 0.06), 0.4)
    rnd = random.Random(41)
    t1 = ventanas('rasA', (0.02, 0.02, 0.04), lit=(0.5, 0.75, 1), estr=3.5, bw=0.4, rh=0.55, umbral=0.6, alt=(1, 0.5, 0.9))
    t2 = ventanas('rasB', (0.03, 0.02, 0.04), lit=(1, 0.7, 0.4), estr=4, bw=0.5, rh=0.7, umbral=0.62, alt=(0.4, 1, 0.9))
    remate = mat('remateA', (0.04, 0.04, 0.05), rough=0.4, metal=0.7)
    neon = [emis('nA%d' % i, c, 16) for i, c in enumerate([(1, 0.15, 0.6), (0.15, 0.85, 1), (1, 0.6, 0.1), (0.6, 0.3, 1), (0.3, 1, 0.5)])]
    pant = [emis('pA%d' % i, c, 2.2) for i, c in enumerate([(1, 0.25, 0.55), (0.2, 0.6, 1), (1, 0.75, 0.3)])]
    rojo = emis('rojoA', (1, 0.08, 0.05), 40)
    def torre(x, w, h, y, m):
        box((x, y, h / 2), (w, 3, h), m)
        box((x, y, h + 0.2), (w * 0.85, 2.6, 0.4), remate)
        r = rnd.random()
        if r < 0.35: box((x, y - 1.55, h * rnd.uniform(0.5, 0.85)), (w * 0.8, 0.05, w * 0.5), rnd.choice(pant))   # pantalla gigante
        elif r < 0.7:
            n = rnd.choice(neon)
            for k in range(rnd.randint(2, 4)): box((x - w / 2 + 0.05, y - 1.55, h - 0.6 - k * 1.2), (0.12, 0.05, 0.9), n)  # letrero vertical
        if rnd.random() < 0.5:
            box((x, y, h + 2), (0.1, 0.1, 3.2), remate); box((x, y - 0.1, h + 3.65), (0.3, 0.3, 0.3), rojo)
        if rnd.random() < 0.4: box((x, y - 1.55, h - 0.05), (w, 0.05, 0.1), rnd.choice(neon))
    x = -FW / 2
    while x < FW / 2:
        w = 2 + rnd.random() * 3; h = 9 + rnd.random() * 6
        rep(FW, torre, x + w / 2, w, h, 14, t1); x += w + rnd.random() * 0.4
    x = -FW / 2 + 1
    while x < FW / 2:
        w = 2.5 + rnd.random() * 3.5; h = 4 + rnd.random() * 7
        rep(FW, torre, x + w / 2, w, h, 2, t2); x += w + 0.6 + rnd.random() * 2.5
    light_area((0, -30, 20), (math.radians(60), 0, 0), 60, 250, (0.7, 0.5, 1))
    ortho(FW * 20, FH * 20, 0, FH / 2, FW)
    render(f'{OUT}/{MAPA}_far.png')

def autopista_medio():
    reset(); setup(MW * 50, MH * 50, samples=56, film_transparent=True); world((0.03, 0.03, 0.06), 0.4)
    rnd = random.Random(43)
    hormigon = ruido_color('horm', (0.2, 0.2, 0.22), (0.3, 0.3, 0.32), escala=5, bump=0.3)
    acero = mat('aceroA', (0.6, 0.62, 0.66), rough=0.3, metal=0.9)
    panel = mat('panelA', (0.08, 0.1, 0.14), rough=0.3, metal=0.5)
    sodio = emis('sodio', (1, 0.6, 0.2), 40); verde = mat('cartelV', (0.02, 0.25, 0.12), 0.5); blancoE = emis('blancoE', (0.95, 0.95, 1), 3)
    cint = emis('cinta', (0.2, 0.85, 1), 10); cint2 = emis('cinta2', (1, 0.2, 0.6), 10)
    # pantalla acústica de paneles transparentes, con una cinta de luz arriba
    def pantalla(x):
        box((x, 0.4, 1.0), (0.12, 0.12, 2.0), acero)
        box((x + 1, 0.42, 1.0), (1.9, 0.04, 1.9), panel)
        box((x + 1, 0.38, 2.02), (2, 0.05, 0.05), cint if int(x) % 4 == 0 else cint2)
    for xx in range(-12, 12, 2): rep(MW, pantalla, xx)
    # farolas de sodio de doble brazo
    def farola(x):
        box((x, 0.7, 2.7), (0.14, 0.14, 5.4), acero)
        for d in (-1, 1):
            box((x + d * 0.6, 0.7, 5.35), (1.2, 0.12, 0.1), acero); box((x + d * 1.15, 0.7, 5.25), (0.5, 0.22, 0.08), sodio)
    for xx in (-9, -1, 7): rep(MW, farola, xx)
    # pórtico con cartel verde (sin texto: flechas)
    def portico(x):
        for d in (-3.5, 3.5): box((x + d, 1.2, 2.9), (0.25, 0.25, 5.8), acero)
        box((x, 1.2, 5.6), (7.4, 0.3, 0.35), acero)
        box((x, 1.0, 4.9), (5, 0.1, 1.3), verde)
        for k in range(3):
            ax = x - 1.6 + k * 1.6
            box((ax, 0.94, 4.75), (0.12, 0.02, 0.6), blancoE)   # flecha hacia arriba: palo y punta en V
            box((ax - 0.12, 0.94, 5.1), (0.34, 0.02, 0.1), blancoE, rot=(0, math.radians(-40), 0)); box((ax + 0.12, 0.94, 5.1), (0.34, 0.02, 0.1), blancoE, rot=(0, math.radians(40), 0))
    rep(MW, portico, 3)
    # pilares de otra autopista por detrás
    for xx in range(-11, 12, 5):
        rep(MW, lambda x: (box((x, 4, 2), (0.8, 0.8, 4), hormigon), box((x, 4, 4.2), (6, 1.6, 0.5), hormigon)), xx)
    box((0, 4, 4.5), (MW * 3, 1.4, 0.3), hormigon)
    for xx in range(-12, 12, 1): rep(MW, lambda x: box((x, 3.25, 4.62), (0.4, 0.05, 0.05), sodio), xx)
    box((0, 0.2, 0.05), (MW * 3, 1.2, 0.1), hormigon)
    light_area((0, -8, 3), (math.radians(80), 0, 0), 30, 150, (1, 0.7, 0.4))
    light_area((-6, -4, 6), (math.radians(40), 0, math.radians(-30)), 8, 150, (0.6, 0.4, 1))
    ortho(MW * 50, MH * 50, 0, MH / 2, MW)
    render(f'{OUT}/{MAPA}_mid.png')

# ---------------------------------------------------------------- BARRO: camino de campo después de la lluvia, a media tarde (v0.34)
def barro_cielo():
    cielo([(0.16, 0.22, 0.36), (0.38, 0.46, 0.6), (0.78, 0.74, 0.66), (1, 0.82, 0.56)], ((0.32, 0.34, 0.4), (0.95, 0.85, 0.72)), 0.85, sol=(0.72, 0.22, 0.035, (1, 0.9, 0.7)), escala=(1.4, 6))

def barro_lejos():
    reset(); setup(FW * 20, FH * 20, samples=48, film_transparent=True); world((0.6, 0.65, 0.75), 0.8)
    rnd = random.Random(41)
    def campo(name, c1, c2, esc):
        m = bpy.data.materials.new(name); nt, b = nodes(m); b.inputs['Roughness'].default_value = 0.9
        tc = nt.nodes.new('ShaderNodeTexCoord'); w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'X'
        w.inputs['Scale'].default_value = esc; w.inputs['Distortion'].default_value = 2; w.inputs['Detail'].default_value = 2
        nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*c1, 1); mx.inputs[7].default_value = (*c2, 1)
        nt.links.new(w.outputs['Fac'], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color']); return m
    def colina(y, base, alto, seed, mt, fondo=18):
        r = random.Random(seed); ondas = [(k, alto * r.uniform(0.6, 1.2) / k, r.uniform(0, TAU)) for k in range(1, 9)]
        nx, ny = 420, 16; xs = [-FW * 1.5 + i * FW * 3 / nx for i in range(nx + 1)]; v = []; f = []
        for j in range(ny + 1):
            t = j / ny; prof = max(0.0, 1 - abs(t - 0.5) * 2) ** 0.6
            for x in xs: v.append((x, y + t * fondo, max(0.0, (base + periodico(x, FW, ondas, r)) * prof)))
        for j in range(ny):
            for i in range(nx): a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
        me = bpy.data.meshes.new('c'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('c', me); bpy.context.collection.objects.link(o)
        for pp in o.data.polygons: pp.use_smooth = True
        put(o, mt)
    colina(40, 4.5, 1.6, 3, mat('lejos', (0.36, 0.45, 0.52), rough=0.9))
    colina(20, 3.0, 1.4, 5, campo('campo1', (0.22, 0.36, 0.12), (0.4, 0.42, 0.16), 0.35))
    colina(6, 1.6, 0.9, 7, campo('campo2', (0.18, 0.32, 0.1), (0.3, 0.38, 0.12), 0.6))
    hoja = ruido_color('hojaL', (0.08, 0.2, 0.06), (0.16, 0.3, 0.08), escala=4, bump=0.3); tronco = mat('troncoL', (0.16, 0.1, 0.06), 0.9)
    def arbol(x, y, s):
        cyl((x, y, 1.5 + s * 0.4), 0.12 * s, s * 0.9, tronco, verts=6)
        for k in range(3): sphere((x + rnd.uniform(-0.3, 0.3) * s, y, 1.9 + s * 0.9 + rnd.uniform(-0.2, 0.3) * s), s * rnd.uniform(0.5, 0.7), hoja)
    for i in range(16):
        x = -FW / 2 + i * FW / 16 + rnd.uniform(-1.5, 1.5); rep(FW, arbol, x, rnd.uniform(8, 12), rnd.uniform(0.9, 1.5))
    # granja: casa blanca de tejado rojo, granero rojo y silo
    pared = mat('pared', (0.85, 0.82, 0.74), 0.8); teja = mat('teja', (0.5, 0.12, 0.08), 0.7); granero = mat('granero', (0.55, 0.1, 0.07), 0.8)
    silo = mat('silo', (0.55, 0.57, 0.6), 0.55, metal=0.25); madera = mat('maderaL', (0.3, 0.2, 0.12), 0.9)
    def granja(x):
        box((x, 9, 2.6), (3.2, 2.4, 1.8), pared); prisma_xz([(x - 1.8, 3.5), (x + 1.8, 3.5), (x, 4.6)], 7.7, 10.3, teja)
        box((x + 0.2, 7.79, 2.2), (0.5, 0.02, 0.9), madera); box((x - 0.9, 7.79, 3.0), (0.45, 0.02, 0.45), madera); box((x + 1.0, 7.79, 3.0), (0.45, 0.02, 0.45), madera)
        box((x + 5, 10, 2.9), (4, 3, 2.4), granero); prisma_xz([(x + 2.8, 4.1), (x + 7.2, 4.1), (x + 5, 5.6)], 8.4, 11.6, mat('tejaG', (0.25, 0.25, 0.27), 0.6))
        box((x + 5, 8.48, 2.6), (1.6, 0.02, 1.6), mat('puerta', (0.85, 0.82, 0.74), 0.8))
        cyl((x + 8.2, 10, 3.6), 0.8, 5.2, silo, verts=24); sphere((x + 8.2, 10, 6.2), 0.8, silo, scale=(1, 1, 0.5))
    rep(FW, granja, -14); rep(FW, granja, 19)
    # aerogeneradores muy lejos
    blanco = mat('molino', (0.9, 0.9, 0.92), 0.4)
    def molino(x):
        cyl((x, 30, 5.2), 0.07, 5.6, blanco, verts=8)
        for a in (0.4, 0.4 + TAU / 3, 0.4 + 2 * TAU / 3):
            box((x + math.sin(a) * 0.9, 29.8, 8 + math.cos(a) * 0.9), (0.1, 0.04, 1.8), blanco, rot=(0, a, 0))
    for x in (-24, -20): rep(FW, molino, x)
    light_area((-40, -20, 25), (math.radians(60), 0, math.radians(-60)), 80, 7000, (1, 0.9, 0.75))
    light_area((30, -40, 10), (math.radians(70), 0, math.radians(30)), 60, 900, (0.55, 0.62, 0.85))
    ortho(FW * 20, FH * 20, 0, FH / 2, FW)
    render(f'{OUT}/{MAPA}_far.png')

def barro_medio():
    reset(); setup(MW * 50, MH * 50, samples=56, film_transparent=True); world((0.6, 0.66, 0.78), 0.8)
    rnd = random.Random(29)
    hierba = ruido_color('hierba', (0.12, 0.26, 0.06), (0.26, 0.36, 0.1), escala=5, bump=0.5)
    barro = mat('barroM', (0.13, 0.08, 0.045), rough=0.25)
    madera = ruido_color('valla', (0.32, 0.22, 0.13), (0.45, 0.33, 0.2), escala=8, bump=0.4)
    paja = ruido_color('paja', (0.72, 0.56, 0.24), (0.86, 0.7, 0.36), escala=14, bump=0.6)
    hoja = ruido_color('hojaM', (0.07, 0.18, 0.05), (0.15, 0.3, 0.07), escala=5, bump=0.4); tronco = mat('troncoM', (0.17, 0.11, 0.07), 0.9)
    # talud de hierba con el borde embarrado
    box((0, 2.5, 0.18), (MW * 3, 5, 0.36), hierba); box((0, -0.05, 0.05), (MW * 3, 0.5, 0.1), barro)
    for i in range(220):
        x = rnd.uniform(-MW / 2, MW / 2); h = rnd.uniform(0.15, 0.4)
        rep(MW, lambda xx: cono((xx, rnd.uniform(0.2, 1.0), 0.3), 0.04, h, hierba, verts=4), x)
    # valla de madera: postes cada 2 m y dos tablas
    def poste(x):
        box((x, 0.6, 0.85), (0.14, 0.14, 1.1), madera, rot=(0, rnd.uniform(-0.06, 0.06), 0))
    for x in range(-12, 12, 2): rep(MW, poste, x)
    for z in (0.75, 1.2): box((0, 0.52, z), (MW * 3, 0.04, 0.14), madera)
    # balas de paja (rodillos tumbados y alguna cuadrada) y árboles detrás
    def rodillo(x, y): cyl((x, y, 0.36 + 0.55), 0.55, 1.1, paja, rot=(math.pi / 2, 0, rnd.uniform(-0.3, 0.3)), verts=28, bevel=0.05)
    for x, y in ((-9, 1.8), (-7.6, 2.2), (-1, 1.7), (6.5, 2.0), (8, 2.4)): rep(MW, rodillo, x, y)
    for x in (3, 3.9): rep(MW, lambda xx: box((xx, 1.9, 0.36 + 0.3), (0.85, 0.55, 0.6), paja, bevel=0.04), x)
    def arbol(x, s):
        cyl((x, 4, 0.36 + s * 1.2), 0.16 * s, s * 2.4, tronco, verts=8)
        for k in range(4): sphere((x + rnd.uniform(-0.6, 0.6) * s, 4 + rnd.uniform(-0.3, 0.3), 0.36 + s * (2.6 + rnd.uniform(-0.2, 0.6))), s * rnd.uniform(0.8, 1.1), hoja)
    for x, s in ((-11, 0.95), (-8.2, 0.7), (-4.5, 1.15), (1.5, 0.8), (5.2, 0.65), (10, 1.0)): rep(MW, arbol, x, s)
    light_area((-15, -10, 12), (math.radians(55), 0, math.radians(-50)), 25, 3200, (1, 0.9, 0.75))
    light_area((10, -10, 5), (math.radians(70), 0, math.radians(40)), 20, 400, (0.55, 0.62, 0.9))
    ortho(MW * 50, MH * 50, 0, MH / 2, MW)
    render(f'{OUT}/{MAPA}_mid.png')

if __name__ == '__main__':
    F = {k: globals()[MAPA + '_' + v] for k, v in (('cielo', 'cielo'), ('lejos', 'lejos'), ('medio', 'medio'))}
    for k in (('cielo', 'lejos', 'medio') if CAPA == 'todo' else (CAPA,)): F[k]()

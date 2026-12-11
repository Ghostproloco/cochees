# v0.34: suelo de los caminos de tierra en 3D (roderas, charcos que reflejan el cielo, piedras y barro), repetible en horizontal.
# Uso: ../../blendenv/bin/python camino.py <tierra|barro> out/camino      -> out/camino/<tipo>.png (luego procesar.py -> assets/scenes/<tipo>.jpg)
# La imagen es la banda de la carretera vista un poco desde arriba: arriba el lado lejano, abajo el cercano.
# Los 4 carriles del juego están al 25, 40, 59 y 81 % de la altura: ahí van las roderas.
import sys, math, random
sys.path.insert(0, '.')
from comun import *
TIPO, OUT = (sys.argv[1:] + ['tierra', 'out/camino'])[:2]
TAU = math.pi * 2
W, D, ANG = 16.0, 7.0, math.radians(52)        # periodo (m), fondo de la banda (m) y ángulo de la cámara
PX = 1600; PH = int(PX * D * math.sin(ANG) / W)
LANES = (0.25, 0.40, 0.59, 0.81)
WET = TIPO == 'barro'
rnd = random.Random(5 if WET else 3)

def per(x, ondas):
    return sum(a * math.sin(TAU * k * x / W + p) for k, a, p in ondas)

def noise_per(nt, escala, detalle=6, rough=0.6):
    """Ruido que se repite cada W metros en x: x se pasa a un círculo (cos, sin) y y queda igual."""
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
    k = nt.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = TAU / W; nt.links.new(sp.outputs[0], k.inputs[0])
    R = W / TAU
    c = nt.nodes.new('ShaderNodeMath'); c.operation = 'COSINE'; nt.links.new(k.outputs[0], c.inputs[0])
    s = nt.nodes.new('ShaderNodeMath'); s.operation = 'SINE'; nt.links.new(k.outputs[0], s.inputs[0])
    cr = nt.nodes.new('ShaderNodeMath'); cr.operation = 'MULTIPLY'; cr.inputs[1].default_value = R; nt.links.new(c.outputs[0], cr.inputs[0])
    sr = nt.nodes.new('ShaderNodeMath'); sr.operation = 'MULTIPLY'; sr.inputs[1].default_value = R; nt.links.new(s.outputs[0], sr.inputs[0])
    cb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(cr.outputs[0], cb.inputs[0]); nt.links.new(sr.outputs[0], cb.inputs[1]); nt.links.new(sp.outputs[1], cb.inputs[2])
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = escala; n.inputs['Detail'].default_value = detalle; n.inputs['Roughness'].default_value = rough
    nt.links.new(cb.outputs[0], n.inputs['Vector']); return n, sp

reset(); setup(PX, PH, samples=64); world((0.42, 0.58, 0.85) if not WET else (0.5, 0.58, 0.75), 0.55)
bpy.context.scene.view_settings.view_transform = 'Standard'
def cielo_mundo():  # degradado del horizonte al cénit con nubes: es lo que se refleja en los charcos
    w = bpy.context.scene.world; nt = w.node_tree; bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.95, 0.8, 0.62, 1) if not WET else (0.75, 0.72, 0.7, 1); e[1].position = 0.6; e[1].color = (0.25, 0.42, 0.78, 1) if not WET else (0.35, 0.42, 0.55, 1)
    nt.links.new(sp.outputs[2], cr.inputs[0])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.5; nz.inputs['Detail'].default_value = 8
    nt.links.new(tc.outputs['Generated'], nz.inputs['Vector'])
    th = nt.nodes.new('ShaderNodeValToRGB'); t = th.color_ramp.elements; t[0].position = 0.42; t[0].color = (0, 0, 0, 1); t[1].position = 0.6; t[1].color = (1, 1, 1, 1)
    nt.links.new(nz.outputs['Fac'], th.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (0.95, 0.93, 0.9, 1)
    nt.links.new(th.outputs[0], mx.inputs[0]); nt.links.new(cr.outputs[0], mx.inputs[6]); nt.links.new(mx.outputs[2], bg.inputs[0])
cielo_mundo()
# ---- suelo: malla con roderas y baches (alturas periódicas en x) ----
# ruido de valores en una rejilla que se repite cada W metros en x (varias escalas)
def capa(cel, amp, seed):
    r = random.Random(seed); nxc = max(2, int(round(W / cel))); nyc = int(D / cel) + 4
    g = [[r.uniform(-1, 1) for _ in range(nxc)] for _ in range(nyc)]; cx = W / nxc
    def f(x, y):
        u = x / cx; v = (y + 1) / cel; i, j = math.floor(u), math.floor(v); fu, fv = u - i, v - j
        su, sv = fu * fu * (3 - 2 * fu), fv * fv * (3 - 2 * fv); j = max(0, min(nyc - 2, j))
        a = g[j][i % nxc]; b2 = g[j][(i + 1) % nxc]; c = g[j + 1][i % nxc]; d = g[j + 1][(i + 1) % nxc]
        return amp * ((a * (1 - su) + b2 * su) * (1 - sv) + (c * (1 - su) + d * su) * sv)
    return f
CAPAS = [capa(1.6, 0.035, 1), capa(0.7, 0.016, 2), capa(0.3, 0.007, 3), capa(0.12, 0.003, 4)]
bache = [(rnd.uniform(-W / 2, W / 2), rnd.uniform(0.3, D - 0.3), rnd.uniform(0.35, 0.9), rnd.uniform(0.03, 0.06)) for _ in range(9 if WET else 5)]
def h(x, y):
    z = sum(c(x, y) for c in CAPAS)
    for f in LANES:                                   # dos roderas por carril (las ruedas de los coches)
        yc = D * (1 - f)
        for dy in (-0.42, 0.42):
            d = (y - yc - dy) / 0.17; z -= (0.05 if WET else 0.035) * math.exp(-d * d) * (0.8 + 0.25 * math.sin(TAU * 3 * x / W + f * 9))
            d2 = (y - yc - dy * 1.45) / 0.06; z += 0.012 * math.exp(-d2 * d2)   # caballón de barro al lado de la rodera
    for bx, by, br, bd in bache:                       # baches (periódicos: se miran también en x±W)
        for o in (-W, 0, W):
            r2 = ((x - bx - o) ** 2 + (y - by) ** 2) / (br * br)
            if r2 < 4: z -= bd * math.exp(-r2 * 1.6)
    return z
nx, ny = 640, 220
xs = [-W * 0.75 + i * W * 1.5 / nx for i in range(nx + 1)]; ys = [-0.6 + j * (D + 1.2) / ny for j in range(ny + 1)]
v = [(x, y, h(x, y)) for y in ys for x in xs]; f = []
for j in range(ny):
    for i in range(nx): a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
me = bpy.data.meshes.new('suelo'); me.from_pydata(v, [], f); me.update()
suelo = bpy.data.objects.new('suelo', me); bpy.context.collection.objects.link(suelo)
for p in suelo.data.polygons: p.use_smooth = True
# material: tierra seca arriba, barro mojado y oscuro en lo hondo; manchas y grano con ruido repetible
m = bpy.data.materials.new('tierra'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
geo = nt.nodes.new('ShaderNodeNewGeometry'); gz = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo.outputs['Position'], gz.inputs[0])
n1, _ = noise_per(nt, 0.9, 8); n2, _ = noise_per(nt, 7.0, 10, 0.75)
hum = nt.nodes.new('ShaderNodeMapRange'); hum.inputs['From Min'].default_value = 0.0 if WET else -0.02; hum.inputs['From Max'].default_value = -0.07 if WET else -0.06
nt.links.new(gz.outputs[2], hum.inputs['Value'])
mezcla = nt.nodes.new('ShaderNodeMath'); mezcla.operation = 'MULTIPLY_ADD'; mezcla.inputs[1].default_value = 0.6 if WET else 0.5
nt.links.new(n1.outputs['Fac'], mezcla.inputs[0]); nt.links.new(hum.outputs[0], mezcla.inputs[2])
cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
seco, medio, mojado = ((0.3, 0.19, 0.1), (0.19, 0.115, 0.06), (0.07, 0.043, 0.025)) if WET else ((0.42, 0.29, 0.16), (0.3, 0.2, 0.11), (0.13, 0.085, 0.05))
e[0].position = 0.2; e[0].color = (*seco, 1); e[1].position = 0.95; e[1].color = (*mojado, 1); el = e.new(0.55); el.color = (*medio, 1)
nt.links.new(mezcla.outputs[0], cr.inputs[0])
gr = nt.nodes.new('ShaderNodeMix'); gr.data_type = 'RGBA'; gr.blend_type = 'MULTIPLY'; gr.inputs[0].default_value = 0.6
nt.links.new(cr.outputs[0], gr.inputs[6])
grc = nt.nodes.new('ShaderNodeValToRGB'); ge = grc.color_ramp.elements; ge[0].color = (0.45, 0.4, 0.36, 1); ge[1].color = (1, 1, 1, 1)
nt.links.new(n2.outputs['Fac'], grc.inputs[0]); nt.links.new(grc.outputs[0], gr.inputs[7])
nt.links.new(gr.outputs[2], b.inputs['Base Color'])
rg = nt.nodes.new('ShaderNodeMapRange'); rg.inputs['To Min'].default_value = 0.55 if WET else 0.92; rg.inputs['To Max'].default_value = 0.12 if WET else 0.55
nt.links.new(mezcla.outputs[0], rg.inputs['Value']); nt.links.new(rg.outputs[0], b.inputs['Roughness'])
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.35; bp.inputs['Distance'].default_value = 0.02
nt.links.new(n2.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
put(suelo, m)
# ---- charcos: un plano de agua que solo asoma en las roderas y baches más hondos ----
agua = mat('agua', (0.55, 0.55, 0.55) if not WET else (0.42, 0.38, 0.34), rough=0.05, metal=0.8)
if True:  # ondas: con cámara ortográfica un espejo liso refleja un solo color; las ondas hacen que se vean el cielo y las nubes
    ant = agua.node_tree; abp = ant.nodes.new('ShaderNodeBump'); abp.inputs['Strength'].default_value = 0.5; abp.inputs['Distance'].default_value = 0.3
    an, _ = noise_per(ant, 1.6, 4, 0.5); ant.links.new(an.outputs['Fac'], abp.inputs['Height']); ant.links.new(abp.outputs[0], ant.nodes['Principled BSDF'].inputs['Normal'])
box((0, D / 2, -0.052 if WET else -0.058), (W * 1.5, D + 1.2, 0.002), agua)
# ---- piedras y terrones (se repiten en x±W para no cortar) ----
piedra = mat('piedra', (0.24, 0.22, 0.2), rough=0.7); terron = mat('terron', seco if not WET else medio, rough=0.85)
def guija(x, y, r, mt, seed):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x, y, h(x, y) + r * 0.15))
    o = bpy.context.active_object; o.scale = (1.2, 1, 0.55); rr = random.Random(seed)
    for vv in o.data.vertices: vv.co *= 0.75 + rr.random() * 0.5
    put(o, mt)
for i in range(160 if not WET else 110):
    x, y = rnd.uniform(-W / 2, W / 2), rnd.uniform(0, D); r = rnd.uniform(0.02, 0.07)
    for o in (-W, 0, W):
        if -W * 0.75 < x + o < W * 0.75: guija(x + o, y, r, piedra if rnd.random() < 0.6 else terron, i)
# ---- luz de tarde y cámara (ortográfica, inclinada) ----
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(58), 0, math.radians(-35)))
sol = bpy.context.active_object; sol.data.energy = 2.6 if not WET else 2.1; sol.data.color = (1, 0.92, 0.8); sol.data.angle = math.radians(3)
cx, cy = 0, D / 2; dist = 30
camera((cx, cy - dist * math.cos(ANG), dist * math.sin(ANG)), (cx, cy, 0))
c = bpy.context.scene.camera; c.data.type = 'ORTHO'; c.data.ortho_scale = W; c.data.clip_end = 200
render(f'{OUT}/{TIPO}.png')

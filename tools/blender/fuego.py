# Llamarada del petardazo y llama del nitro como volumen (humo y fuego de verdad) con Cycles.
# Uso: ../../blendenv/bin/python fuego.py out/fx      → out/fx/llama_0..5.png y nitro_0..3.png
# La boca del escape está en el borde derecho, a media altura; la llama sale hacia la izquierda.
import sys, os, math
sys.path.insert(0, '.')
from comun import *
OUT = sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
PRUEBA = 'prueba' in sys.argv  # solo un fotograma de cada, para ajustar

class N:
    """Ayudante para montar árboles de nodos de material con menos líneas."""
    def __init__(s, nt): s.nt = nt
    def node(s, t, **kw):
        n = s.nt.nodes.new(t)
        for k, v in kw.items(): setattr(n, k, v)
        return n
    def link(s, a, b): s.nt.links.new(a, b)
    def m(s, op, a, b=None, c=None, clamp=False):
        n = s.node('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: s.link(v, n.inputs[i])
        return n.outputs[0]

def volumen(name, L, R0, R1, frame, nitro=False, smoke=0.0, heat=1.0, seed=0.0):
    """L = largo de la llama, R0/R1 = radio en la boca y al final, frame = fase del ruido.
    smoke = 0 fuego, 1 todo humo. heat = brillo del fuego."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    B = N(nt); out = B.node('ShaderNodeOutputMaterial'); vol = B.node('ShaderNodeVolumePrincipled')
    B.link(vol.outputs[0], out.inputs['Volume'])
    tc = B.node('ShaderNodeNewGeometry'); sep = B.node('ShaderNodeSeparateXYZ'); B.link(tc.outputs['Position'], sep.inputs[0])  # posición en el mundo: la boca está en x = 0
    # ruido 4D que deforma las coordenadas (turbulencia)
    nz = B.node('ShaderNodeTexNoise', noise_dimensions='4D'); nz.inputs['Scale'].default_value = 2.4 if not nitro else 2.2
    nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = 0.62; nz.inputs['W'].default_value = frame * 0.45 + seed
    B.link(tc.outputs['Position'], nz.inputs['Vector'])
    d = B.m('MULTIPLY', sep.outputs[0], -1.0)                   # distancia desde la boca hacia la izquierda
    t = B.m('DIVIDE', d, L, clamp=True)                          # 0 en la boca, 1 al final
    # radio que crece con la distancia, con ondas (diamantes de choque en el nitro)
    rad = B.m('MULTIPLY_ADD', B.m('POWER', t, 0.55 if not nitro else 0.9), R1 - R0, R0)
    if nitro:
        ond = B.m('SINE', B.m('MULTIPLY', d, 20.0)); rad = B.m('MULTIPLY', rad, B.m('MULTIPLY_ADD', ond, 0.1, 0.97))
    wob = B.m('MULTIPLY_ADD', nz.outputs['Fac'], 1.3, -0.65)    # -0.65..0.65
    y = B.m('ADD', sep.outputs[1], B.m('MULTIPLY', wob, B.m('MULTIPLY', t, 0.85 if not nitro else 0.16)))
    z = B.m('ADD', sep.outputs[2], B.m('MULTIPLY', wob, B.m('MULTIPLY', t, 0.75 if not nitro else 0.14)))
    r = B.m('SQRT', B.m('ADD', B.m('MULTIPLY', y, y), B.m('MULTIPLY', z, z)))
    core = B.m('POWER', B.m('SUBTRACT', 1.0, B.m('DIVIDE', r, rad), clamp=True), 1.4)   # 1 en el eje, 0 en el borde
    front = B.m('GREATER_THAN', d, -0.01)
    fade = B.m('POWER', B.m('SUBTRACT', 1.0, t, clamp=True), 0.7)
    shape = B.m('MULTIPLY', B.m('MULTIPLY', core, fade), front)
    nz2 = B.node('ShaderNodeTexNoise', noise_dimensions='4D'); nz2.inputs['Scale'].default_value = 7.5; nz2.inputs['Detail'].default_value = 6
    nz2.inputs['W'].default_value = frame * 0.6 + seed * 2; B.link(tc.outputs['Position'], nz2.inputs['Vector'])
    tex = B.m('MULTIPLY_ADD', nz2.outputs['Fac'], 3.2, -1.15)
    dens = B.m('MULTIPLY', B.m('POWER', shape, 0.8), B.m('MAXIMUM', tex, 0.0))
    # densidad (humo) y emisión (fuego)
    B.link(B.m('MULTIPLY', dens, 6.0 * (0.25 + smoke * 1.4) if not nitro else 0.4), vol.inputs['Density'])
    vol.inputs['Color'].default_value = (0.05, 0.045, 0.04, 1) if not nitro else (0.4, 0.5, 1, 1)
    hot = B.m('MULTIPLY', B.m('POWER', shape, 1.6), B.m('MAXIMUM', tex, 0.0))
    if nitro:
        # núcleo blanco-cian, borde azul y violeta
        ramp = B.node('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
        e[0].position = 0.0; e[0].color = (0.3, 0.05, 1, 1); e[1].position = 0.7; e[1].color = (0.7, 0.92, 1, 1)
        mid = e.new(0.22); mid.color = (0.05, 0.35, 1, 1)
        B.link(B.m('POWER', core, 1.2), ramp.inputs[0]); B.link(ramp.outputs[0], vol.inputs['Emission Color'])
        B.link(B.m('MULTIPLY', hot, 110.0 * heat), vol.inputs['Emission Strength'])
    else:
        temp = B.m('MULTIPLY_ADD', B.m('POWER', hot, 0.6), 4200.0 * heat, 900.0)
        bb = B.node('ShaderNodeBlackbody'); B.link(temp, bb.inputs[0]); B.link(bb.outputs[0], vol.inputs['Emission Color'])
        B.link(B.m('MULTIPLY', B.m('POWER', hot, 1.3), 130.0 * heat * (1 - smoke)), vol.inputs['Emission Strength'])
    return m

def escena(W, H, ortho):
    reset(); s = setup(W, H, samples=32, film_transparent=True); world((0, 0, 0), 0.0)
    s.cycles.volume_step_rate = 0.5; s.cycles.volume_max_steps = 256; s.cycles.volume_bounces = 1
    light_area((0, -2, 3), (0.7, 0, 0), 4, 60, (1, 0.9, 0.85))   # poca luz para que el humo tenga forma
    cam = camera((-ortho / 2, -10, 0), (-ortho / 2, 0, 0), ortho=ortho)
    return s

def dominio(Lbox, Rbox, m):
    o = box((-Lbox / 2, 0, 0), (Lbox, 2 * Rbox, 2 * Rbox), m); return o

def doble(base):
    """El PNG transparente pierde la luz de un volumen que brilla sin tapar: se hace otra pasada con fondo negro."""
    s = bpy.context.scene; s.render.film_transparent = True; render(base + '_a.png')
    s.render.film_transparent = False; render(base + '_b.png')

# ---------- Petardazo: chispazo → bola de fuego → humo ----------
LL = [  # (largo, radio boca, radio final, humo, calor)
    (0.55, 0.06, 0.22, 0.0, 1.4),
    (1.05, 0.08, 0.42, 0.05, 1.25),
    (1.35, 0.1, 0.55, 0.15, 1.0),
    (1.4, 0.12, 0.6, 0.45, 0.7),
    (1.3, 0.12, 0.62, 0.8, 0.35),
    (1.2, 0.1, 0.6, 1.0, 0.0),
]
for i, (L, r0, r1, sm, ht) in enumerate(LL):
    if PRUEBA and i != 2: continue
    escena(288, 192, 1.8)
    dominio(1.7, 0.75, volumen('ll%d' % i, L, r0, r1, i, smoke=sm, heat=ht, seed=3.0))
    doble(f'{OUT}/llama_{i}')
# ---------- Nitro: dardo azul largo con diamantes de choque ----------
for i in range(4):
    if PRUEBA and i: continue
    escena(320, 192, 2.2)
    dominio(2.15, 0.5, volumen('ni%d' % i, 1.9 + 0.12 * math.sin(i * 1.7), 0.07, 0.24, i * 1.3, nitro=True, heat=1.0 + 0.1 * (i % 2), seed=7.0))
    doble(f'{OUT}/nitro_{i}')

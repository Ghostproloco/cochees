# Fondo del menú principal: azotea de un aparcamiento de noche, suelo mojado, luces y la ciudad detrás.
# Uso: ../../blendenv/bin/python menu.py out/menu3d.png
import sys, math, random
sys.path.insert(0, '.')
from comun import *
from mapas import ventanas, ruido_color  # reutiliza materiales de los mapas
OUT = sys.argv[-1]; rnd = random.Random(4)
reset(); setup(1280, 720, samples=64, exposure=-1.3); world((0.015, 0.02, 0.04), 1.0)
# suelo mojado: rugosidad con manchas (charcos)
suelo = bpy.data.materials.new('suelo'); suelo.use_nodes = True; nt = suelo.node_tree; b = nt.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (0.02, 0.02, 0.025, 1)
tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.35; nz.inputs['Detail'].default_value = 6
nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = 0.45; e[0].color = (0.02, 0.02, 0.02, 1); e[1].position = 0.6; e[1].color = (0.35, 0.35, 0.35, 1)
nt.links.new(nz.outputs['Fac'], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Roughness'])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 10, 0)); p = bpy.context.active_object; p.scale = (60, 40, 1); put(p, suelo)
# plazas pintadas en el suelo
linea = mat('linea', (0.8, 0.8, 0.75), rough=0.5)
for x in range(-14, 16, 4): box((x + 0.5, 4.5, 0.005), (0.12, 4.5, 0.01), linea)
# techo con tiras de luz (solo en la parte de delante, como un porche)
horm = ruido_color('hormigon', (0.16, 0.16, 0.17), (0.24, 0.24, 0.25), escala=2)
box((0, 2.5, 3.6), (40, 9, 0.3), horm)
tira = emis('tira', (0.85, 0.92, 1), 7); naranja = emis('naranja', (1, 0.42, 0.06), 30); cian = emis('cian', (0.2, 0.85, 1), 20)
for x in range(-12, 13, 4): box((x, 2.5, 3.43), (0.12, 7.5, 0.04), tira)
box((0, -1.95, 3.2), (40, 0.08, 0.1), naranja)
# columnas
for x in (-9, -3, 3, 9):
    box((x, 6.6, 1.8), (0.6, 0.6, 3.6), horm)
    box((x, 6.29, 0.6), (0.61, 0.02, 1.2), mat('franja', (0.85, 0.6, 0.02), 0.6))
# borde de la azotea con barandilla y luz naranja
box((0, 16, 0.5), (60, 0.4, 1.0), horm); box((0, 15.78, 0.95), (60, 0.04, 0.06), naranja)
acero = mat('acero', (0.5, 0.52, 0.55), rough=0.3, metal=0.9)
for x in range(-30, 31, 2): box((x, 16, 1.5), (0.05, 0.05, 1.0), acero)
box((0, 16, 2.0), (60, 0.06, 0.06), acero)
# ciudad al fondo
tA = ventanas('tA', (0.02, 0.025, 0.04), lit=(0.5, 0.65, 1), estr=3, bw=0.8, rh=1.2, umbral=0.72)
tB = ventanas('tB', (0.03, 0.03, 0.04), lit=(1, 0.72, 0.4), estr=5, bw=0.7, rh=1.0, umbral=0.64, alt=(0.7, 0.85, 1))
rojo = emis('rojo', (1, 0.1, 0.05), 40)
x = -70
while x < 70:
    w = 4 + rnd.random() * 7; h = 8 + rnd.random() * 30; y = 60 + rnd.random() * 40
    box((x + w / 2, y, h / 2 - 6), (w, 4, h), rnd.choice([tA, tB]))
    if rnd.random() < 0.4: box((x + w / 2, y - 2.1, h - 6 + 0.3), (0.4, 0.4, 0.4), rojo)
    if rnd.random() < 0.25: box((x + w / 2, y - 2.05, h - 6 - 0.2), (w, 0.1, 0.15), rnd.choice([cian, emis('rosa', (1, 0.25, 0.7), 20)]))
    x += w + rnd.random() * 2
# plataforma giratoria donde va el coche (anillo de luz en el suelo)
torus((-2.6, 2.2, 0.02), 2.6, 0.035, naranja, seg=96)
torus((-2.6, 2.2, 0.02), 2.9, 0.012, cian, seg=96)
cyl((-2.6, 2.2, 0.005), 2.55, 0.01, mat('disco', (0.08, 0.08, 0.09), rough=0.15, metal=0.4), verts=96)
# focos
light_area((-2.6, 2, 3.3), (0, 0, 0), 2.5, 260, (1, 0.9, 0.8))
light_area((8, 3, 3.3), (0, 0, 0), 4, 60, (0.7, 0.8, 1))
light_area((0, 30, 6), (math.radians(-80), 0, 0), 40, 500, (0.4, 0.5, 0.9))
light_point((-12, 14, 2), 300, (1, 0.45, 0.1), 0.5)
camera((0, -9, 1.5), (0, 6, 1.4), lens=26)
render(OUT)

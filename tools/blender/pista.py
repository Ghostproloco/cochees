import sys, math, random; sys.path.insert(0, '.')
from comun import *
OUT = sys.argv[-1]; random.seed(11)
# ---- capa lejana: gradas, torres de luz y marcadores (70 m de ancho, se repite) ----
reset(); setup(1400, 300, samples=48, film_transparent=True); world((0.02,0.03,0.06), 0.5)
hor = mat('hor', (0.05,0.055,0.07), rough=0.7); metal = mat('metal', (0.12,0.13,0.15), rough=0.4, metal=0.8)
techo = mat('techoG', (0.09,0.1,0.12), rough=0.5, metal=0.5)
foco = emis('foco', (1,0.95,0.85), 60); naranja_e = emis('nar', (1,0.4,0.08), 12); cian_e = emis('cian', (0.3,0.8,1), 8)
pant = mat('pant', (0.01,0.02,0.04), rough=0.2, emit=(0.15,0.35,0.6), estr=1.5)
gente = [mat('g%d'%i, c, 0.8) for i, c in enumerate([(0.6,0.1,0.05),(0.05,0.1,0.4),(0.7,0.7,0.65),(0.8,0.45,0.05),(0.1,0.1,0.12),(0.2,0.4,0.15)])]
# grada de -28 a 18
for k in range(7):
    box((-5,1+k*0.8,0.4+k*0.55),(46,0.8,0.8+k*1.1*0+0.1), hor)
    for x in range(-27,18):
        for d in (0,0.5):
            if random.random() < 0.75: box((x+d+random.random()*0.2,0.9+k*0.8,0.95+k*0.55),(0.3,0.25,0.45), random.choice(gente))
for x in range(-28,19,4): box((x,3,4.5),(0.25,0.25,9), metal)
box((-5,3.5,9.1),(47,6,0.3), techo); box((-5,0.6,8.9),(47,0.15,0.2), naranja_e)
# torres de luz
for x in (-32,1,24):
    box((x,6,7),(0.5,0.5,14), metal)
    box((x,5.7,13.8),(3.2,0.3,1.6), metal)
    for i in range(4):
        for j in range(2): box((x-1.2+i*0.8,5.5,13.4+j*0.75),(0.55,0.1,0.55), foco)
# marcador grande sin letras (pantalla y franjas)
box((28,8,4.5),(6,0.3,3.2), pant); box((28,7.8,2.9),(6.2,0.2,0.15), cian_e); box((28,8.3,1.5),(0.4,0.4,3), metal)
light_area((0,-20,10),(math.radians(70),0,0),40,2500,(0.7,0.8,1))
camera((-1,-60,7.5),(-1,0,7.5)); c = bpy.context.scene.camera; c.data.type = 'ORTHO'; c.data.ortho_scale = 70
render(OUT + '/pista_far.png')
# ---- capa media: muro de hormigón con franjas y valla (24 m, se repite) ----
reset(); setup(1200, 200, samples=48, film_transparent=True); world((0.03,0.04,0.07), 0.6)
horm = mat('horm', (0.42,0.42,0.43), rough=0.85); nar = mat('narM', (0.9,0.28,0.03), rough=0.5); neg = mat('negM', (0.02,0.02,0.025), rough=0.6)
poste = mat('poste', (0.3,0.31,0.33), rough=0.35, metal=0.9); red = mat('red', (0.5,0.52,0.55), rough=0.4, metal=0.9)
box((0,0,0.55),(24,0.5,1.1), horm, bevel=0.03)
for x in range(-12,12,2):
    box((x+0.5,-0.26,0.55),(1.0,0.02,0.3), nar); box((x+1.5,-0.26,0.55),(1.0,0.02,0.3), neg)
for x in range(-12,13,3): box((x,0.1,2.3),(0.08,0.08,2.4), poste)
for z in [1.2+k*0.16 for k in range(15)]: box((0,0.12,z),(24,0.012,0.012), red)
for x in [k*0.16-12 for k in range(151)]: box((x,0.12,2.3),(0.012,0.012,2.3), red)
box((0,0.1,3.5),(24,0.06,0.06), poste)
light_area((0,-10,6),(math.radians(60),0,0),30,900,(1,0.95,0.85))
camera((0,-40,2),(0,0,2)); c = bpy.context.scene.camera; c.data.type = 'ORTHO'; c.data.ortho_scale = 24
render(OUT + '/pista_mid.png')

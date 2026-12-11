import sys, math, random; sys.path.insert(0, '.')
from comun import *
random.seed(4)
reset(); s = setup(640, 360, samples=64); world((0.01,0.015,0.03), 1)
OUT = sys.argv[-1]
suelo = mat('suelo', (0.06,0.058,0.055), rough=0.22, coat=0.5)
junta = mat('junta', (0.02,0.02,0.02), rough=0.7)
ladrillo = mat('ladrillo', (0.20,0.075,0.045), rough=0.85)
ladrillo2 = mat('ladrillo2', (0.15,0.055,0.035), rough=0.85)
mortero = mat('mortero', (0.09,0.085,0.08), rough=0.9)
hormigon = mat('hormigon', (0.11,0.115,0.12), rough=0.8)
puerta = mat('puerta', (0.16,0.18,0.2), rough=0.45, metal=0.7)
acero = mat('acero', (0.35,0.36,0.38), rough=0.3, metal=1.0)
negro = mat('negro', (0.012,0.012,0.014), rough=0.7)
goma = mat('goma', (0.018,0.018,0.02), rough=0.85)
azul = mat('azul', (0.02,0.08,0.22), rough=0.35, metal=0.3, coat=0.5)
naranja = mat('naranja', (0.9,0.25,0.03), rough=0.35, coat=0.4)
perfo = mat('perfo', (0.06,0.065,0.07), rough=0.6, metal=0.4)
nar_e = emis('nar_e', (1,0.35,0.06), 20)
calida_e = emis('calida_e', (1,0.7,0.4), 30)
cian_e = emis('cian_e', (0.2,0.75,1), 6)
box((0,2,-0.05),(30,20,0.1), suelo)
for i in range(-10,11): box((i*1.6,2,0.001),(0.025,20,0.004), junta)
# pared de ladrillo
Y = 5.5
box((0,Y+0.2,4),(30,0.3,8), mortero)
for row in range(40):
    off = 0.14 if row%2 else 0
    for i in range(-36,37):
        box((i*0.29+off,Y,0.04+row*0.105),(0.27,0.08,0.09), ladrillo if random.random()<0.6 else ladrillo2)
# puerta enrollable a la derecha, con luz cálida por la rendija
box((4.3,Y-0.12,1.8),(4.2,0.1,3.6), hormigon)
for k in range(30): box((4.3,Y-0.2,0.25+k*0.115),(3.8,0.06,0.1), puerta)
box((4.3,Y-0.25,0.04),(3.8,0.05,0.04), nar_e)
box((4.3,Y-0.22,3.65),(4.0,0.18,0.25), acero)
# panel perforado con herramientas a la izquierda
box((-4.4,Y-0.1,1.9),(3.4,0.05,1.6), perfo)
for k in range(10):
    x = -5.8+k*0.3; box((x,Y-0.16,1.7+random.random()*0.4),(0.05,0.03,0.4+random.random()*0.3), acero)
for k in range(4): cyl((-5.6+k*0.8,Y-0.2,2.45),0.12,0.06,naranja,rot=(math.radians(90),0,0))
# banco y carro azul
box((-4.4,Y-0.5,0.9),(3.6,0.9,0.08), mat('madera',(0.3,0.16,0.07),0.55))
box((-4.4,Y-0.5,0.44),(3.5,0.85,0.88), azul, bevel=0.02)
for k in range(4): box((-5.7+k*0.88,Y-0.94,0.45),(0.75,0.02,0.7), acero)
# columna de elevador amarilla-naranja a la izquierda
box((-7.3,3.6,1.9),(0.4,0.4,3.8), naranja, bevel=0.02); box((-7.3,3.1,0.9),(0.15,1.0,0.1), acero)
# neumáticos apilados y llanta junto a la puerta
for k in range(4): torus((1.4,4.4,0.13+k*0.27),0.34,0.13,goma)
for k in range(2): torus((2.1,4.8,0.13+k*0.27),0.34,0.13,goma)
# neón naranja: rayo dibujado en el ladrillo (inventado)
pts=[(-1.4,3.6),(-0.4,3.6),(-0.9,2.9),(0.2,2.9),(-1.0,1.9)]
for a,b in zip(pts,pts[1:]):
    L=math.hypot(b[0]-a[0],b[1]-a[1]); ang=math.atan2(b[1]-a[1],b[0]-a[0])
    box(((a[0]+b[0])/2,Y-0.1,(a[1]+b[1])/2),(L,0.05,0.05),nar_e,rot=(0,-ang,0))
# lámparas colgantes cálidas
for x in (-3.0,0.0,3.0):
    cyl((x,1.5,4.6),0.01,1.6,negro)
    cyl((x,1.5,3.75),0.32,0.18,negro,verts=24)
    sphere((x,1.5,3.62),0.1,calida_e)
    light_point((x,1.5,3.5),180,(1,0.72,0.45),0.3)
box((0,2,5.4),(30,20,0.1), negro)
light_area((0,-3,4),(math.radians(30),0,0),8,220,(0.6,0.75,1),size_y=3)
# plataforma con aro naranja y franja cian
cyl((0,0,0.03),2.7,0.06,acero,bevel=0.01)
cyl((0,0,0.065),2.55,0.01,negro)
torus((0,0,0.07),2.66,0.022,nar_e)
torus((0,0,0.07),2.4,0.008,cian_e)
light_point((0,0,0.3),60,(1,0.4,0.1),0.6)
camera((0.9,-7.4,1.35),(0.3,0,1.4),lens=25)
render(OUT)

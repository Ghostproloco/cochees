import sys, math, random; sys.path.insert(0, '.')
from comun import *
random.seed(7)
reset(); s = setup(640, 360, samples=64); world((0.004,0.005,0.008), 1)
OUT = sys.argv[-1]
suelo = mat('suelo', (0.05,0.052,0.056), rough=0.3, coat=0.4)
panel = mat('panel', (0.045,0.07,0.1), rough=0.4, metal=0.3)
panel2 = mat('panel2', (0.03,0.05,0.075), rough=0.45, metal=0.3)
negro = mat('negro', (0.012,0.012,0.014), rough=0.7)
acero = mat('acero', (0.4,0.41,0.43), rough=0.25, metal=1.0)
amarillo = mat('amarillo', (0.8,0.55,0.02), rough=0.5)
rojo = mat('rojo', (0.9,0.25,0.03), rough=0.35, coat=0.4)
blanco_e = emis('blanco_e', (0.55,0.85,1), 10)
rojo_e = emis('rojo_e', (1,0.35,0.06), 22)
box((0,2,-0.05),(30,20,0.1), suelo)
# foso del banco: placa de acero con rejilla
box((0,0,0.005),(8,1.8,0.01), acero)
for i in range(-38,39): box((i*0.1,0,0.012),(0.02,1.7,0.004), negro)
# franjas de peligro delante y detrás de la placa
for yy in (-1.05,1.05):
    for i in range(-40,41):
        box((i*0.2,yy,0.006),(0.1,0.18,0.004), amarillo, rot=(0,0,math.radians(35)))
# pared del fondo: paneles
Y = 4.0
box((0,Y+0.2,3),(30,0.3,6), panel2)
for i in range(-14,15):
    for j in range(3):
        box((i*1.0,Y,0.55+j*1.1),(0.96,0.06,1.04), panel if (i+j)%2 else panel2, bevel=0.01)
box((0,Y-0.06,3.6),(30,0.1,0.14), negro)
box((0,Y-0.12,3.6),(30,0.03,0.04), rojo_e)
box((0,Y-0.12,0.12),(30,0.03,0.03), rojo_e)
# tiras de luz horizontales en la pared superior
for j in range(2): box((0,Y-0.08,4.2+j*0.5),(30,0.04,0.05), blanco_e)
box((-9,2,3),(0.3,20,6), panel2); box((9,2,3),(0.3,20,6), panel2)
box((0,2,5.2),(30,20,0.1), negro)
for k in range(-3,4): box((k*2.4,1,5.1),(0.12,6,0.05), blanco_e)
light_area((0,0,4.8),(0,0,0),8,700,(1,0.97,0.93),size_y=5)
light_area((0,-4,2.5),(math.radians(75),0,0),6,250)
# ventilador industrial a la derecha
fx, fy = 4.7, 1.7
cyl((fx,fy,1.0),0.75,0.25,negro,rot=(math.radians(90),0,math.radians(-12)),bevel=0.02)
torus((fx,fy,1.0),0.75,0.06,acero,rot=(math.radians(90),0,math.radians(-12)))
for k in range(5):
    box((fx,fy,1.0),(0.12,0.04,1.2),acero,rot=(math.radians(90)+0,math.radians(k*36),math.radians(-12)))
box((fx,fy+0.1,0.3),(0.9,0.6,0.6),negro,bevel=0.02)
# poste rojo con marcas (como en un banco de pruebas)
cyl((3.0,3.0,1.6),0.12,3.2,rojo)
for k in range(12): box((3.0,2.87,0.3+k*0.25),(0.18,0.02,0.04), mat('marca',(0.95,0.9,0.2),0.4))
# armario y mesa de control a la izquierda con pantalla
box((-6.3,3.2,0.6),(2.2,0.9,1.2), negro, bevel=0.02)
box((-6.3,2.8,1.5),(1.2,0.08,0.8), mat('pant',(0.02,0.05,0.08),0.1,emit=(0.2,0.5,0.9),estr=2.5))
box((-3.8,3.5,1.0),(0.9,0.7,2.0), rojo, bevel=0.02)
# cables en el suelo
tube([(-5.8,2.8,0.03),(-3,1.5,0.03),(-1.2,1.6,0.03)],0.03,negro)
# manguera de extracción de gases colgando del techo (naranja)
tube([(-4.8,1.5,5.1),(-4.6,0.6,3.2),(-3.6,0.2,1.2),(-2.9,0.1,0.55)],0.16,rojo)
cyl((-2.85,0.1,0.5),0.2,0.2,negro,rot=(0,math.radians(80),0))
fx, fy = 4.7, 1.7
camera((0,-7.0,1.5),(0,0,1.25),lens=26)
render(OUT)

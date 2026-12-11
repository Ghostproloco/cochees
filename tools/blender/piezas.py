import sys, math; sys.path.insert(0, '.')
from comun import *
OUT = sys.argv[-1]
def escena():
    reset(); setup(256, 256, samples=48, film_transparent=True); world((0.25,0.28,0.32), 0.6)
    light_area((2,-3,4),(math.radians(40),math.radians(20),0),3,500)
    light_area((-3,-1,2),(math.radians(60),math.radians(-50),0),2,180,(0.6,0.8,1))
    light_area((0,3,3),(math.radians(-50),0,0),2,250,(1,0.7,0.4))
alu = lambda: mat('alu', (0.75,0.76,0.78), rough=0.3, metal=1.0)
acero = lambda: mat('acero', (0.5,0.51,0.53), rough=0.2, metal=1.0)
negro = lambda: mat('negro', (0.02,0.02,0.025), rough=0.5)
naranja = lambda: mat('naranja', (0.9,0.25,0.03), rough=0.35, coat=0.5)
azul = lambda: mat('azulp', (0.03,0.15,0.6), rough=0.3, metal=0.4, coat=0.5)
def titanio():
    m = bpy.data.materials.new('ti'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = 0.25
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(sep.outputs[2], ramp.inputs[0])
    e = ramp.color_ramp.elements; e[0].position = 0.0; e[0].color = (0.85,0.6,0.2,1); e[1].position = 1.0; e[1].color = (0.25,0.3,0.85,1)
    mid = e.new(0.5); mid.color = (0.55,0.25,0.6,1)
    nt.links.new(ramp.outputs[0], b.inputs['Base Color']); return m
def cam(d=4.2, h=2.4, lens=50, look=(0,0,0)):
    camera((d*0.7,-d,h),look,lens=lens)
P = {}
def culata():
    escena(); a = alu(); n = naranja()
    box((0,0,0),(2.6,1.0,0.5),a,bevel=0.03)
    for i in range(4):
        for j in (-0.22,0.22):
            cyl((-0.95+i*0.63,j,0.35),0.1,0.25,acero(),verts=16)
            cyl((-0.95+i*0.63,j,0.5),0.06,0.06,n,verts=16)
    for j in (-0.22,0.22): cyl((0,j,0.62),0.06,2.6,acero(),rot=(0,math.radians(90),0))
    for i in range(5): box((-1.26+i*0.63,0,0.62),(0.1,0.8,0.12),a)
    cam(4.3,2.6)
def piston():
    escena(); a = alu()
    cyl((0,0,0.6),0.55,0.6,a,bevel=0.02)
    for k in range(3): torus((0,0,0.72+k*0.09-0.12),0.555,0.012,negro())
    cyl((0,0,0.42),0.12,0.9,acero(),rot=(math.radians(90),0,0),verts=20)
    box((0,0,-0.35),(0.22,0.14,1.3),acero(),bevel=0.02)
    torus((0,0,-1.05),0.28,0.08,acero(),rot=(math.radians(90),0,0))
    cam(4.2,1.6,look=(0,0,-0.15))
def levas():
    escena(); s = acero()
    for j in (-0.35,0.35):
        cyl((0,j,0),0.08,3.0,s,rot=(0,math.radians(90),0))
        for i in range(8):
            o = cyl((-1.3+i*0.37,j,0.04*(1 if i%2 else -1)),0.17,0.12,s,rot=(0,math.radians(90),0),verts=24)
            o.scale = (1,1,1.35); o.rotation_euler[0] = math.radians(i*45)
        cyl((1.6,j,0),0.3,0.08,naranja(),rot=(0,math.radians(90),0))
    cam(4.2,2.4)
def colector():
    escena(); t = titanio()
    box((0,0.9,0.2),(2.4,0.12,0.5),acero(),bevel=0.02)
    for i in range(4):
        x = -0.9+i*0.6
        tube([(x,0.85,0.2),(x,0.3,0.25),(x*0.6,-0.4,-0.2),(x*0.15,-0.8,-0.75)],0.13,t)
    cyl((0,-0.9,-0.95),0.3,0.35,t); cyl((0,-0.9,-1.15),0.42,0.06,acero())
    cam(4.0,2.4,look=(0,0,-0.3))
def downpipe():
    escena(); s = acero()
    cyl((0,0,1.1),0.45,0.08,s)
    tube([(0,0,1.05),(0,0,0.3),(0.3,-0.3,-0.4),(1.1,-0.6,-0.8)],0.3,s)
    cyl((1.25,-0.65,-0.85),0.42,0.08,s,rot=(0,math.radians(70),math.radians(-25)))
    cam(4.0,1.8,look=(0.3,0,0.1))
def intercooler():
    escena()
    box((0,0,0),(2.4,0.35,1.2),negro(),bevel=0.01)
    for k in range(22): box((-1.1+k*0.105,-0.18,0),(0.02,0.02,1.15),alu())
    for x in (-1.35,1.35): box((x,0,0),(0.3,0.42,1.3),alu(),bevel=0.05); cyl((x,0,0.55),0.14,0.4,alu(),rot=(0,math.radians(90),0))
    cam(4.2,1.4)
def filtro():
    escena()
    o = cyl((0,0,0.2),0.6,1.2,mat('filt',(0.85,0.3,0.05),0.7),rot=(0,math.radians(90),0),verts=48)
    for k in range(10): torus((-0.5+k*0.11,0,0.2),0.6,0.02,negro(),rot=(0,math.radians(90),0))
    cyl((0.7,0,0.2),0.62,0.08,acero(),rot=(0,math.radians(90),0)); cyl((-0.65,0,0.2),0.35,0.25,alu(),rot=(0,math.radians(90),0))
    cam(3.8,1.4,look=(0,0,0.2))
def embrague():
    escena()
    cyl((0,0,0),1.0,0.08,mat('fric',(0.25,0.2,0.18),0.8),rot=(math.radians(90),0,0),verts=48)
    cyl((0,-0.05,0),0.65,0.06,acero(),rot=(math.radians(90),0,0),verts=48)
    for k in range(6):
        a = k*math.pi/3; cyl((0.42*math.cos(a),-0.1,0.42*math.sin(a)),0.08,0.3,naranja(),rot=(0,math.radians(90)-a,0),verts=12)
    cyl((0,-0.12,0),0.18,0.2,acero(),rot=(math.radians(90),0,0))
    camera((1.6,-3.8,1.2),(0,0,0),lens=50)
def traccion():
    escena(); s = acero()
    cyl((0,0,0),0.12,2.6,s,rot=(0,math.radians(90),0))
    sphere((0,0,0),0.45,naranja())
    cyl((0,-0.55,0),0.18,0.6,s,rot=(math.radians(90),0,0))
    for x in (-1.3,1.3): cyl((x,0,0),0.35,0.08,s,rot=(0,math.radians(90),0))
    cam(4.2,2.2)
SOLO = sys.argv[-2] if len(sys.argv) > 2 else None
for nm, f in [('culata',culata),('piston',piston),('levas',levas),('colector',colector),('downpipe',downpipe),('intercooler',intercooler),('filtro',filtro),('embrague',embrague),('traccion',traccion)]:
    if SOLO and SOLO != nm and SOLO != 'todas': continue
    f(); render(OUT + '/' + nm + '.png')

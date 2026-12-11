import bpy, math, addon_utils, mathutils
addon_utils.enable('cycles')
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable('cycles')
def setup(w, h, samples=48, film_transparent=False, exposure=0.0):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples
    s.cycles.use_denoising = True
    try: s.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.render.film_transparent = film_transparent
    s.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
    s.view_settings.look = 'None'; s.view_settings.exposure = exposure
    s.cycles.max_bounces = 6; s.cycles.glossy_bounces = 3; s.cycles.transmission_bounces = 2
    if s.world is None: s.world = bpy.data.worlds.new('W')
    return s
def world(color=(0.01,0.01,0.015), strength=1.0):
    w = bpy.context.scene.world; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background'); bg.inputs[0].default_value = (*color, 1); bg.inputs[1].default_value = strength
def mat(name, color, rough=0.5, metal=0.0, emit=None, estr=0.0, alpha=1.0, coat=0.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = estr
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    return m
def emis(name, color, strength):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = strength
    nt.links.new(e.outputs[0], o.inputs[0]); return m
def put(obj, m):
    obj.data.materials.clear(); obj.data.materials.append(m); return obj
_CUBE = {}
def box(loc, size, m, rot=(0,0,0), bevel=0.0, name=None):
    x, y, z = size[0]/2, size[1]/2, size[2]/2
    me = bpy.data.meshes.new('b')
    v = [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    f = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new('box', me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2
    if name: o.name = name
    return put(o, m)
def cyl(loc, r, depth, m, rot=(0,0,0), verts=32, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2
    bpy.ops.object.shade_smooth()
    return put(o, m)
def torus(loc, R, r, m, rot=(0,0,0), seg=48):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=rot, major_radius=R, minor_radius=r, major_segments=seg, minor_segments=12)
    o = bpy.context.active_object; bpy.ops.object.shade_smooth(); return put(o, m)
def sphere(loc, r, m, scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, radius=r, segments=24, ring_count=12)
    o = bpy.context.active_object; o.scale = scale; bpy.ops.object.shade_smooth(); return put(o, m)
def tube(points, r, m, res=12):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points) - 1)
    for p, c in zip(sp.bezier_points, points):
        p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('tube', cu); bpy.context.collection.objects.link(o)
    o.data.materials.append(m); return o
def light_area(loc, rot, size, power, color=(1,1,1), shape='RECTANGLE', size_y=None):
    bpy.ops.object.light_add(type='AREA', location=loc, rotation=rot)
    l = bpy.context.active_object; l.data.energy = power; l.data.color = color; l.data.shape = shape
    l.data.size = size
    if size_y: l.data.size_y = size_y
    return l
def light_point(loc, power, color=(1,1,1), r=0.1):
    bpy.ops.object.light_add(type='POINT', location=loc); l = bpy.context.active_object
    l.data.energy = power; l.data.color = color; l.data.shadow_soft_size = r; return l
def camera(loc, look, lens=28, ortho=None):
    bpy.ops.object.camera_add(location=loc); c = bpy.context.active_object
    d = mathutils.Vector(look) - mathutils.Vector(loc)
    c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lens
    if ortho: c.data.type = 'ORTHO'; c.data.ortho_scale = ortho
    bpy.context.scene.camera = c; return c
def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)

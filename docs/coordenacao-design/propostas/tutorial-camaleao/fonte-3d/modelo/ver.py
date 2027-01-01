# Abre um GLB no Blender e tira fotos de vários ângulos (conferência). uso: python ver.py modelo.glb saida_prefixo
import bpy, sys, math, mathutils
glb, pre = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
mn = mathutils.Vector((1e9,)*3); mx = mathutils.Vector((-1e9,)*3); nv = nf = 0
for o in objs:
    nv += len(o.data.vertices); nf += len(o.data.polygons)
    for c in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(c)
        mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
ctr = (mn + mx) / 2; tam = max(mx - mn)
print('MALHAS', len(objs), 'vert', nv, 'faces', nf, 'min', [round(v,3) for v in mn], 'max', [round(v,3) for v in mx])
for o in objs:
    print(' ', o.name, len(o.data.vertices), [m.name for m in o.data.materials], 'uv', len(o.data.uv_layers))
for im in bpy.data.images: print(' IMG', im.name, im.size[:])
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12; sc.cycles.use_denoising = False
sc.render.resolution_x = 640; sc.render.resolution_y = 520; sc.render.film_transparent = False
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.86,.86,.86,1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
sun = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); sun.data.energy = 2.5; sun.rotation_euler = (math.radians(50), 0, math.radians(30)); sc.collection.objects.link(sun)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = tam * 1.15
if sc.render.engine == 'BLENDER_WORKBENCH':
    sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'TEXTURE'
vistas = {'lado': (1,0,0) , 'frente': None}
def foto(nome, d):
    d = mathutils.Vector(d).normalized()
    cam.location = ctr + d * tam * 3
    cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'{pre}-{nome}.png'; bpy.ops.render.render(write_still=True)
# sem saber o eixo de frente, fotografa pelos 4 lados + de cima + 3/4
for nome, d in [('x+', (1,0,0)), ('x-', (-1,0,0)), ('y+', (0,1,0)), ('y-', (0,-1,0)), ('cima', (0,0.001,1)), ('tq', (1,-1,.5))]:
    foto(nome, d)

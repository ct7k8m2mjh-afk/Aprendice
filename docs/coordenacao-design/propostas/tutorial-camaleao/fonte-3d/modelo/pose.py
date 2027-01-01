# aplica uma pose e fotografa. uso: python pose.py rig.blend pose.json saida_prefixo "vista;vista" 
# pose.json: lista [[osso, [ex,ey,ez], graus], ...] em eixos do modelo, pais antes dos filhos
import bpy, sys, math, json, mathutils
V = mathutils.Vector
a = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[-4:]
bpy.ops.wm.open_mainfile(filepath=a[0])
pose = json.load(open(a[1])); pre = a[2]; vistas = a[3].split(';')
ao = bpy.data.objects['esqueleto']; 
for nome, eixo, g in pose:
    pb = ao.pose.bones[nome]
    h = pb.matrix.to_translation()
    R = mathutils.Matrix.Rotation(math.radians(g), 4, V(eixo))
    pb.matrix = mathutils.Matrix.Translation(h) @ R @ mathutils.Matrix.Translation(-h) @ pb.matrix
    bpy.context.view_layer.update()
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = False
sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.8,.8,.8,1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
sun = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); sun.data.energy = 2.2; sun.data.angle = .3; sc.collection.objects.link(sun)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
for i, v in enumerate(vistas):
    p = v.split('|'); d = V([float(x) for x in p[0].split(',')]).normalized(); c = V([float(x) for x in p[1].split(',')]); cam.data.ortho_scale = float(p[2])
    sc.render.resolution_x = int(p[3]) if len(p) > 3 else 900; sc.render.resolution_y = int(p[4]) if len(p) > 4 else 600
    cam.location = c + d * 5; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    sun.rotation_euler = (-d + V((0.3, 0.2, -0.8))).normalized().to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'{pre}-{i}.png'; bpy.ops.render.render(write_still=True)

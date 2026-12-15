# fotos de perto. uso: python foto.py modelo.glb saida.png "dx,dy,dz" "cx,cy,cz" escala [largura altura amostras]
import bpy, sys, math, mathutils
a = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
glb, out = a[0], a[1]
d = mathutils.Vector([float(v) for v in a[2].split(',')]).normalized(); c = mathutils.Vector([float(v) for v in a[3].split(',')]); esc = float(a[4])
W = int(a[5]) if len(a) > 5 else 900; H = int(a[6]) if len(a) > 6 else 700; S = int(a[7]) if len(a) > 7 else 24
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = S; sc.cycles.use_denoising = False
sc.render.resolution_x = W; sc.render.resolution_y = H
sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.8,.8,.8,1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
sun = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); sun.data.energy = 2.2; sun.data.angle = .3
sun.rotation_euler = (-d + mathutils.Vector((0.3, 0.2, -0.8))).normalized().to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(sun)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = esc
cam.location = c + d * 5; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
sc.render.filepath = out; bpy.ops.render.render(write_still=True)

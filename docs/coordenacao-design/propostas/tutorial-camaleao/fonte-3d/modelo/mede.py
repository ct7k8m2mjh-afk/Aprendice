# mede a malha: eixos, patas, olhos, boca, cauda. Salva npz para análise.
import bpy, sys, numpy as np, mathutils
glb = sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
o = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
me = o.data; M = np.array(o.matrix_world)
n = len(me.vertices); co = np.empty(n*3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(n,3)
co = (M[:3,:3] @ co.T).T + M[:3,3]
nl = len(me.loops); lv = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', lv)
uv = np.empty(nl*2, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(nl,2)
vuv = np.zeros((n,2),'f'); vuv[lv] = uv
img = [i for i in bpy.data.images if 'normal' not in i.name and 'rough' not in i.name and i.size[0] > 0][0]
print('IMG', img.name, img.size[:], 'obj', o.name, 'rot', o.rotation_euler[:], 'scale', o.scale[:], 'parent', o.parent)
W, H = img.size; px = np.array(img.pixels[:], 'f').reshape(H, W, 4)
x = np.clip((vuv[:,0] % 1) * W, 0, W-1).astype(int); y = np.clip((vuv[:,1] % 1) * H, 0, H-1).astype(int)
cor = px[y, x, :3]
tri = np.array([p.vertices[:] for p in me.polygons if len(p.vertices) == 3], 'i')
print('polys', len(me.polygons), 'tris', len(tri))
np.savez('malha.npz', co=co, cor=cor, tri=tri, uv=vuv)
print('bbox', co.min(0), co.max(0))

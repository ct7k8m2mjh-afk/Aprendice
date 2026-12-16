# Monta o esqueleto do camaleão e calcula os pesos. uso: python rig.py entrada.glb saida.blend
import bpy, sys, math, numpy as np, mathutils, json
V = mathutils.Vector
ent, sai = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ent, merge_vertices=True)
ob = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
ob.name = 'camaleao'
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = ob.data
import bmesh
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free(); me.update()
print('vertices depois de soldar', len(me.vertices))
n = len(me.vertices); co = np.empty(n*3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(n, 3)

# linha do meio da cauda, medida na malha
def centro_cauda(y):
    m = np.abs(co[:,1] - y) < 0.02
    c = co[m]
    return V((0, y, (c[:,2].min() + c[:,2].max()) / 2)) if len(c) > 3 else None

OSSOS = {}   # nome: (cabeça, ponta, pai)
def osso(nome, a, b, pai): OSSOS[nome] = (V(a), V(b), pai)
osso('raiz', (0, -0.25, -0.04), (0, -0.25, 0.10), None)
osso('quadril', (0, 0.02, -0.06), (0, -0.14, -0.03), 'raiz')
osso('esp2', (0, -0.14, -0.03), (0, -0.32, -0.01), 'quadril')
osso('esp3', (0, -0.32, -0.01), (0, -0.50, 0.01), 'esp2')
osso('pescoco', (0, -0.50, 0.01), (0, -0.585, 0.03), 'esp3')
osso('cabeca', (0, -0.585, 0.03), (0, -0.90, 0.07), 'pescoco')
osso('queixo', (0, -0.665, 0.025), (0, -0.90, -0.045), 'cabeca')
for s, L in ((-1, 'E'), (1, 'D')):
    osso('olho' + L, (s*0.085, -0.775, 0.12), (s*0.17, -0.775, 0.12), 'cabeca')
    osso('braco' + L, (s*0.145, -0.44, -0.12), (s*0.20, -0.47, -0.285), 'esp3')
    osso('antebraco' + L, (s*0.20, -0.47, -0.285), (s*0.21, -0.585, -0.40), 'braco' + L)
    osso('mao' + L, (s*0.21, -0.585, -0.40), (s*0.215, -0.68, -0.425), 'antebraco' + L)
    osso('coxa' + L, (s*0.115, -0.01, -0.13), (s*0.19, -0.095, -0.265), 'quadril')
    osso('canela' + L, (s*0.19, -0.095, -0.265), (s*0.25, -0.075, -0.40), 'coxa' + L)
    osso('pe' + L, (s*0.25, -0.075, -0.40), (s*0.27, -0.17, -0.425), 'canela' + L)
# cauda: 14 ossos, cada um 10% menor que o anterior
NC = 14; y0, y1 = 0.02, 0.945; l0 = (y1 - y0) * 0.1 / (1 - 0.9**NC)
ys = [y0]; 
for i in range(NC): ys.append(ys[-1] + l0 * 0.9**i)
pts = [centro_cauda(y) or V((0, y, -0.2)) for y in ys]
pts[0] = V((0, 0.02, -0.06))
for i in range(NC): osso(f'cauda{i+1}', pts[i], pts[i+1], 'quadril' if i == 0 else f'cauda{i}')

arm = bpy.data.armatures.new('esqueleto'); ao = bpy.data.objects.new('esqueleto', arm); bpy.context.scene.collection.objects.link(ao)
bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = ao; ao.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
for nome, (a, b, pai) in OSSOS.items():
    e = arm.edit_bones.new(nome); e.head = a; e.tail = b; e.roll = 0
    if pai: e.parent = arm.edit_bones[pai]
    if nome in ('raiz',): e.use_deform = False
bpy.ops.object.mode_set(mode='OBJECT')

# pesos automáticos (calor)
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); ao.select_set(True); bpy.context.view_layer.objects.active = ao
r = bpy.ops.object.parent_set(type='ARMATURE_AUTO')
print('pesos automaticos:', r, 'grupos', len(ob.vertex_groups))
vazios = sum(1 for v in me.vertices if len(v.groups) == 0)
print('vertices sem peso', vazios)

# ---- olhos: peso próprio, em volta do eixo de cada torre (a torre inteira gira, como no animal)
co = np.empty(n := len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
meta = {'olhos': {}}
for s, L in ((-1, 'E'), (1, 'D')):
    lado = (co[:,0] * s > 0.07) & (np.abs(co[:,1] + 0.775) < 0.12) & (np.abs(co[:,2] - 0.12) < 0.12)
    idx = np.where(lado)[0]
    # ápice da torre: o ponto mais para fora
    cy, cz = -0.775, 0.12
    r = np.hypot(co[idx,1] - cy, co[idx,2] - cz)
    perto = idx[r < 0.02]
    ap = co[perto[np.argmax(co[perto,0] * s)]].copy(); ap[1] = cy; ap[2] = cz
    prof = (co[idx,0] * s - 0.085) / (abs(ap[0]) - 0.085)          # 0 na base, 1 no ápice
    w = np.clip((0.082 - r) / (0.082 - 0.050), 0, 1) * np.clip(prof / 0.35, 0, 1)
    w = w * w * (3 - 2 * w)
    g = ob.vertex_groups['olho' + L]
    outros = [vg for vg in ob.vertex_groups if vg.name != g.name]
    for i, wi in zip(idx, w):
        v = me.vertices[int(i)]
        for ge in v.groups:
            if ge.group != g.index: ge.weight *= (1 - float(wi))
        g.add([int(i)], float(wi), 'REPLACE')
    # tira o peso do olho de quem ficou fora da torre
    fora = set(range(len(me.vertices))) - set(int(i) for i in idx)
    g.remove(list(fora))
    meta['olhos'][L] = {'apice': [float(x) for x in ap], 'centro': [s * 0.085, cy, cz]}
    print('olho', L, 'apice', ap.round(4), 'vertices com peso', int((w > 0.01).sum()))
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
bpy.ops.object.vertex_group_limit_total(limit=4)
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
json.dump(meta, open(sai.replace('.blend', '-meta.json'), 'w'))

# ---- texturas mais leves e exportação
for im in bpy.data.images:
    if im.size[0] == 0: continue
    print('IMG', im.name, im.size[:])
    if 'normal' in im.name: im.scale(1024, 1024)
    elif 'rough' in im.name or 'metal' in im.name: im.scale(512, 512)
bpy.ops.wm.save_as_mainfile(filepath=sai)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=sai.replace('.blend', '.glb'), export_format='GLB', export_image_format='WEBP', export_image_quality=86,
    export_skins=True, export_animations=False, export_yup=True, export_tangents=False, export_normals=True, export_apply=False)

json.dump({k: [list(a), list(b), p] for k, (a, b, p) in OSSOS.items()}, open(sai.replace('.blend', '-ossos.json'), 'w'))

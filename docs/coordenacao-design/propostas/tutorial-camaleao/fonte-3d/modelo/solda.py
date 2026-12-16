import bpy, bmesh, sys, collections
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=sys.argv[-1], merge_vertices=True)
ob = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]; me = ob.data
def comps(bm):
    vis = set(); out = []
    for v in bm.verts:
        if v.index in vis: continue
        st = [v]; vis.add(v.index); k = 0
        while st:
            a = st.pop(); k += 1
            for e in a.link_edges:
                b = e.other_vert(a)
                if b.index not in vis: vis.add(b.index); st.append(b)
        out.append(k)
    return sorted(out, reverse=True)
for d in (0, 1e-5, 1e-4, 5e-4, 1e-3):
    bm = bmesh.new(); bm.from_mesh(me)
    if d: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=d)
    bm.verts.index_update()
    c = comps(bm)
    nm = sum(1 for e in bm.edges if not e.is_manifold); bd = sum(1 for e in bm.edges if e.is_boundary)
    print('dist', d, 'verts', len(bm.verts), 'componentes', len(c), c[:6], 'arestas nao-manifold', nm, 'de borda', bd)
    bm.free()

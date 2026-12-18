# Confere a grade do mat-d001 no PNG: conta as pintas de cada dadinho e verifica os 36 pares distintos.
# uso: python3 mat-d001-conta.py grade.png
import sys, numpy as np
from PIL import Image
from scipy import ndimage
g = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(int)
op = g[..., 3] > 128
escuro = op & (g[..., :3].sum(-1) < 250)
creme = op & (g[..., :3].min(-1) > 235)            # miolo creme dos dadinhos
lab, n = ndimage.label(ndimage.binary_fill_holes(creme))
faces = [s for s in ndimage.find_objects(lab) if (s[0].stop - s[0].start) > 30 and (s[1].stop - s[1].start) > 30]
assert len(faces) == 72, len(faces)
res = []
for s in faces:
    sub = escuro[s] & ndimage.binary_fill_holes(creme)[s]
    _, k = ndimage.label(sub)
    cy = (s[0].start + s[0].stop) / 2; cx = (s[1].start + s[1].stop) / 2
    res.append((cy, cx, k))
res.sort(key=lambda t: (round(t[0] / 50), t[1]))
linhas = [res[i:i + 12] for i in range(0, 72, 12)]
pares = []
for i, l in enumerate(linhas):
    l.sort(key=lambda t: t[1])
    for j in range(6):
        pares.append((l[2 * j][2], l[2 * j + 1][2]))
    print('linha', i + 1, pares[-6:])
ok = sorted(pares) == [(a, b) for a in range(1, 7) for b in range(1, 7)]
print('36 pares distintos (1..6 x 1..6):', ok, len(set(pares)))
assert ok

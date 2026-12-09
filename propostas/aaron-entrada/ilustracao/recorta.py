# Recorta os 5 objetos da faixa (fundo creme liso) em PNGs com transparência, sem a sombra original.
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
A = np.asarray(Image.open('faixa-larga-1.png').convert('RGB')).astype(float)
bg = np.array([251., 245., 234.])
segs = {'celula': (64, 475), 'caderno': (532, 871), 'livros': (923, 1304), 'cubo': (1368, 1688), 'frasco': (1745, 2006)}
def medidas(a):
    L = a.sum(2); n = a / np.maximum(L[..., None], 1)
    crom = np.abs(n - bg / bg.sum()).sum(2); r = L / bg.sum()
    sat = (a.max(2) - a.min(2)) / np.maximum(a.max(2), 1)
    return crom, r, sat
def ligado_a_borda(m):
    lab, n = ndi.label(m)
    b = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return np.isin(lab, list(b))
for nome, (x0, x1) in segs.items():
    p = 30; xa, xb = max(0, x0 - p), min(A.shape[1], x1 + p)
    a = A[:, xa:xb]
    crom, r, sat = medidas(a)
    fundo = ligado_a_borda((crom < 0.022) & (r > 0.86) & (r < 1.03))
    if nome != 'frasco':
        s = ndi.gaussian_filter(a, (1.2, 1.2, 0))
        g = np.sqrt(sum(ndi.sobel(s[..., c], 0) ** 2 + ndi.sobel(s[..., c], 1) ** 2 for c in range(3))) / 8
        linhas = np.where((~fundo).any(1))[0]; yb = linhas.max()          # sombra só existe junto da base
        faixa = np.zeros_like(fundo); faixa[yb - {'celula': 85, 'caderno': 60, 'livros': 26, 'cubo': 60}[nome]:] = True
        macio = (g < 7.0) & (r > 0.62) & (sat < 0.40) & faixa
        fundo = ligado_a_borda(fundo | macio)
        fundo = ndi.binary_dilation(fundo, iterations=3) & ~((sat > 0.42) | (r < 0.6))   # come a franja da sombra junto do contorno
        fundo = ligado_a_borda(fundo)
    obj = ~fundo
    obj = ndi.binary_opening(obj, iterations=2)
    lab2, n2 = ndi.label(obj); tam = ndi.sum(obj, lab2, range(1, n2 + 1))
    obj = np.isin(lab2, [i + 1 for i, t in enumerate(tam) if t > 0.02 * tam.max()])
    alpha = obj.astype(float)
    if nome == 'livros':     # miolo das órbitas do átomo fica vazado
        oco = (crom < 0.014) & (r > 0.955) & obj
        lab3, n3 = ndi.label(oco); ys = ndi.center_of_mass(oco, lab3, range(1, n3 + 1)); t3 = ndi.sum(oco, lab3, range(1, n3 + 1))
        for i, (c, t) in enumerate(zip(ys, t3)):
            if t > 60 and c[0] < 262: alpha[lab3 == i + 1] = 0
    if nome == 'frasco':     # vidro acima do líquido fica translúcido
        vidro = (sat < 0.10) & (r > 0.86) & obj
        alpha[ndi.binary_erosion(vidro, iterations=2)] = 0.55
    alpha = ndi.gaussian_filter(np.where(ndi.binary_erosion(alpha > 0, iterations=1), alpha, 0), 0.8)
    im = Image.fromarray(np.dstack([a, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    im = im.crop(im.getbbox()); im.save(f'obj-{nome}.png'); print(nome, im.size)
objs = [Image.open(f'obj-{n}.png') for n in segs]
W = sum(o.size[0] for o in objs) + 40 * 6
C = Image.new('RGB', (W, 520), (40, 60, 90)); x = 40
for o in objs:
    C.paste(o, (x, 510 - o.size[1]), o); x += o.size[0] + 40
C.save('confere-recortes.jpg', quality=88)
C.crop((0, 380, W, 520)).resize((W * 2 // 2, 140)).save('confere-bases.jpg', quality=90)

"""Rodada 15: recorta a pista do cenário 3D (fundo3d.webp) para ela ficar solta sobre o fundo da página.
Fica o asfalto com as zebras e o que está encostado nele (pneus e cones); saem a grama, a areia e as árvores.
A máscara vem da cor (grama e areia saem) e da distância ao meio do asfalto (VIA3, os mesmos pontos do programa da pista)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

origem, destino = sys.argv[1], sys.argv[2]
VIA3 = [[-70, 250], [-35, 265], [-3, 284], [28, 291], [60, 305], [92, 316], [124, 323], [156, 325], [188, 320], [220, 301], [251, 279], [283, 262], [315, 243], [347, 220], [379, 205], [411, 200], [443, 205], [474, 221], [506, 243], [538, 257], [570, 277], [602, 298], [634, 319], [666, 327], [697, 326], [729, 307], [761, 283], [793, 268], [825, 247], [857, 219], [889, 205], [920, 207], [952, 214], [984, 227], [1037, 253], [1069, 271], [1101, 286], [1133, 296]]

im = Image.open(origem).convert('RGB')
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx, mn = a.max(-1), a.min(-1)
lum = (mx + mn) / 2
sat = np.where(mx - mn < 1e-5, 0, (mx - mn) / (1 - np.abs(2 * lum - 1) + 1e-5))
d = mx - mn + 1e-5
hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60

grama = (hue > 50) & (hue < 150) & (sat > .22)
areia = (hue > 28) & (hue <= 50) & (sat > .3) & (lum > .5) & (lum < .81)
fica = ~(grama | areia)

# distância ao meio do asfalto (pontos em px do palco de 1062; a imagem tem o dobro)
k = W / 1062
linha = Image.new('L', (W, H), 0)
from PIL import ImageDraw
pts = [(x * k, y * k) for x, y in VIA3]
ImageDraw.Draw(linha).line(pts, fill=255, width=3, joint='curve')
dist = ndimage.distance_transform_edt(np.asarray(linha) == 0)
RAIO = float(sys.argv[3]) if len(sys.argv) > 3 else 150
fica &= dist < RAIO
# o miolo do asfalto fica sempre (as faixas claras do meio não podem furar)
fica |= dist < 46

# só o que está ligado ao asfalto; tira ilhas pequenas e fecha furinhos
fica = ndimage.binary_opening(fica, iterations=2)
rot, n = ndimage.label(fica)
nucleo = np.unique(rot[dist < 20]); nucleo = nucleo[nucleo > 0]
fica = np.isin(rot, nucleo)
fica = ndimage.binary_closing(fica, iterations=3)
fica = ndimage.binary_fill_holes(fica)

alfa = Image.fromarray((fica * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
alfa = alfa.point(lambda v: 0 if v < 96 else min(255, int((v - 96) * 255 / 110)))
saida = im.convert('RGBA'); saida.putalpha(alfa)
saida.save(destino, quality=88, method=6)
print('salvo', destino, saida.size, 'cobertura', round(float(fica.mean()), 3))

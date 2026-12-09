# Separa o átomo dos livros: o átomo vira uma camada própria e o risco que ele deixava na capa verde é preenchido.
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
im = np.asarray(Image.open('obj-livros.png')).astype(float)
rgb, al = im[..., :3], im[..., 3] / 255
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
verde = (g > r * 1.18) & (g > b * 1.25)                      # capa verde
H, W = al.shape
linhas_verdes = np.where(verde.sum(1) > 40)[0]; topo_livro = linhas_verdes.min()
print('topo do livro', topo_livro)
atomo = (al > 0.05) & ~verde
atomo[topo_livro + 62:] = False                               # abaixo disso já é livro
lab, n = ndi.label(atomo); tam = ndi.sum(atomo, lab, range(1, n + 1))
# fica só o que está ligado ao corpo do átomo (componente que alcança o topo)
keep = [i + 1 for i in range(n) if np.where(lab == i + 1)[0].min() < topo_livro - 10]
atomo = np.isin(lab, keep)
a_at = np.where(atomo, al, 0); a_at = ndi.gaussian_filter(a_at, 0.5)
at = Image.fromarray(np.dstack([rgb, a_at * 255]).clip(0, 255).astype(np.uint8), 'RGBA'); at = at.crop(at.getbbox()); at.save('obj-atomo.png'); print('atomo', at.size)
# livros: tira o átomo e preenche o buraco com o verde vizinho
buraco = ndi.binary_dilation(atomo, iterations=3) & (np.arange(H)[:, None] >= topo_livro - 2)
# região do livro = contorno do livro preenchido (casco convexo simples por linha)
livro = (al > 0.5) & ~ndi.binary_dilation(atomo, iterations=3)
livro[:topo_livro - 2] = False
cheio = livro.copy()
for y in range(topo_livro + 4, topo_livro + 70):               # só na faixa onde o átomo cruzava a capa
    xs = np.where(livro[y])[0]
    if len(xs): cheio[y, xs.min():xs.max() + 1] = True
preenche = buraco & cheio
fill = rgb.copy(); conhecido = livro & ~preenche
for _ in range(60):                                           # difusão a partir dos vizinhos conhecidos
    falta = preenche & ~conhecido
    if not falta.any(): break
    soma = np.zeros_like(fill); cont = np.zeros((H, W))
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        k = np.roll(conhecido, (dy, dx), (0, 1)); soma += np.roll(fill, (dy, dx), (0, 1)) * k[..., None]; cont += k
    novo = falta & (cont > 0); fill[novo] = soma[novo] / cont[novo][:, None]; conhecido |= novo
sua = ndi.gaussian_filter(fill, (2, 2, 0)); fill[preenche] = sua[preenche]
a_l = np.maximum(al * ~ndi.binary_dilation(atomo, iterations=2), preenche * 1.0); a_l[:topo_livro - 2] = 0
a_l = ndi.gaussian_filter(a_l, 0.6)
lv = Image.fromarray(np.dstack([fill, a_l * 255]).clip(0, 255).astype(np.uint8), 'RGBA'); lv = lv.crop(lv.getbbox()); lv.save('obj-pilha.png'); print('pilha', lv.size)
C = Image.new('RGB', (900, 480), (40, 60, 90)); C.paste(at, (20, 20), at); C.paste(lv, (440, 60), lv); C.save('confere-atomo.jpg', quality=90)

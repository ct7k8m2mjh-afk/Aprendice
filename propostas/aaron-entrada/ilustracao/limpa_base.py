# Tira o resto de sombra clara que sobrou embaixo de cada objeto: em cada coluna, nada fica abaixo do último pixel "de objeto" (saturado ou escuro).
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
for nome in ['celula', 'pilha', 'cubo', 'caderno']:
    im = np.asarray(Image.open(f'obj-{nome}.png')).astype(float)
    rgb, al = im[..., :3], im[..., 3] / 255
    sat = (rgb.max(2) - rgb.min(2)) / np.maximum(rgb.max(2), 1); lum = rgb.sum(2) / 765
    firme = (al > 0.5) & ((sat > 0.45) | (lum < 0.5))
    H, W = al.shape; ys = np.arange(H)[:, None]
    ult = np.where(firme.any(0), H - 1 - np.argmax(firme[::-1], 0), -1)
    ult = ndi.maximum_filter1d(ult, 5)
    al = np.where(ys > ult[None, :] + 1, 0, al)
    out = Image.fromarray(np.dstack([rgb, ndi.gaussian_filter(al, 0.5) * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    out = out.crop(out.getbbox()); out.save(f'obj-{nome}.png'); print(nome, out.size)
nomes = ['celula', 'caderno', 'pilha', 'atomo', 'cubo', 'frasco']
objs = [Image.open(f'obj-{n}.png') for n in nomes]
W = sum(o.size[0] for o in objs) + 40 * 7
for cor, arq in (((40, 60, 90), 'confere-final-escuro.jpg'), ((251, 246, 241), 'confere-final-claro.jpg')):
    C = Image.new('RGB', (W, 470), cor); x = 40
    for o in objs:
        C.paste(o, (x, 450 - o.size[1]), o); x += o.size[0] + 40
    C.save(arq, quality=90)

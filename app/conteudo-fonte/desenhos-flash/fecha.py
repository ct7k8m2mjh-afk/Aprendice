#!/usr/bin/env python3
# Fecha os furos que a chave de cor abre DENTRO do desenho: parte pintada numa cor parecida com a do fundo (marrom em História, verde em Biologia)
# sai meio transparente, clara no tema claro e escura no escuro. Recompõe a cor de antes (o fundo medido na borda do original) e volta a ficar
# opaca; só a borda de fora, a até 2 px do vazio, continua suave. Vão de verdade (vazio fechado, com mais de 40 px) fica vazio.
#   python3 fecha.py <recorte.webp> <r,g,b do fundo original> <saida.webp>
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def fecha(im, fundo, borda=2):
    a = np.array(im.convert('RGBA')).astype(float); al = a[..., 3] / 255
    p = np.pad(al < .12, 1, constant_values=True); l, n = nd.label(p); t = np.bincount(l.ravel()); vazio = (p & (t[l] > 40) | (l == l[0, 0]))[1:-1, 1:-1]
    dentro = ~nd.binary_dilation(vazio, iterations=borda) & (al < .995)
    a[dentro, :3] = a[dentro, :3] * al[dentro, None] + np.array(fundo, float) * (1 - al[dentro, None]); a[dentro, 3] = 255
    return Image.fromarray(a.round().clip(0, 255).astype('uint8')), dentro, al
if __name__ == '__main__':
    im, d, al = fecha(Image.open(sys.argv[1]), [float(x) for x in sys.argv[2].split(',')]); im.save(sys.argv[3], lossless=True); print(sys.argv[1], int(d.sum()), 'px fechados; opacidade menor:', round(float(al[d].min()), 2) if d.any() else '-')

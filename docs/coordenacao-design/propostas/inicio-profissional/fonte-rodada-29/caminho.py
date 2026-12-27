"""Rodada 29: mede o meio do asfalto no cenário novo (pista4k.png, 8192 x 2048) e grava o caminho em px do mundo
(2400 x 600), do ponto de largada (depois do arco) até a linha de chegada (antes da faixa quadriculada).
Uso: python3 -I caminho.py <pista4k.png> <saida.json> <conferencia.jpg>"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from skimage.graph import route_through_array

origem, saida, confere = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(origem).convert('RGB')
W8, H8 = im.size
peq = im.resize((W8 // 4, H8 // 4), Image.LANCZOS)          # 2048 x 512
a = np.asarray(peq).astype(np.int16)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx, mn = a.max(axis=2), a.min(axis=2)
# asfalto: marrom acinzentado, perto de (160, 130, 110); a grama tem pouco azul, a areia é mais clara, os pneus são quase pretos
asf = (r > 132) & (r < 190) & (g > 100) & (g < 160) & (b > 82) & (b < 140) & (r - b > 26) & (r - b < 66) & (g - b > 6) & (g - b < 34)
asf = ndimage.binary_closing(asf, iterations=3)             # fecha os tracinhos brancos do meio
asf = ndimage.binary_opening(asf, iterations=2)
rot, n = ndimage.label(asf)
tam = ndimage.sum(asf, rot, range(1, n + 1))
asf = rot == (1 + int(np.argmax(tam)))                      # só a pista (a maior mancha)
asf = ndimage.binary_fill_holes(asf)
dist = ndimage.distance_transform_edt(asf)
custo = np.where(asf, 1.0 / (dist + .5) ** 2, 1e6)

def perto(x, y):
    """o ponto de maior distância à borda numa janela em volta de (x, y): cai no meio da pista"""
    j = dist[y - 30:y + 31, x - 30:x + 31]
    k = np.unravel_index(np.argmax(j), j.shape)
    return (y - 30 + k[0], x - 30 + k[1])

ini, fim = perto(218, 301), perto(1832, 322)
rota, _ = route_through_array(custo, ini, fim, fully_connected=True, geometric=True)
rota = np.array(rota, dtype=float)                          # (y, x) na escala 1/4
# suaviza (média móvel) e reamostra a cada ~9 px da escala 1/4
k = 21
nucleo = np.ones(k) / k
ys = np.convolve(np.pad(rota[:, 0], k // 2, mode='edge'), nucleo, mode='valid')
xs = np.convolve(np.pad(rota[:, 1], k // 2, mode='edge'), nucleo, mode='valid')
d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(xs), np.diff(ys)))])
alvo = np.linspace(0, d[-1], int(d[-1] / 9) + 1)
xs, ys = np.interp(alvo, d, xs), np.interp(alvo, d, ys)
esc = 2400 / (W8 / 4)                                       # da escala 1/4 para o mundo de 2400 x 600
pontos = [[round(float(x) * esc, 1), round(float(y) * esc, 1)] for x, y in zip(xs, ys)]
larg = [round(float(dist[int(round(y)), int(round(x))]) * 2 * esc, 1) for x, y in zip(xs, ys)]
json.dump({'mundo': [2400, 600], 'pontos': pontos, 'largura': larg}, open(saida, 'w'))
print(len(pontos), 'pontos; comprimento', round(float(d[-1]) * esc), 'px; largura do asfalto', min(larg), 'a', max(larg), 'mediana', float(np.median(larg)))
ver = peq.copy()
des = ImageDraw.Draw(ver)
des.line([(float(x), float(y)) for x, y in zip(xs, ys)], fill=(255, 0, 255), width=3)
for i, (x, y) in enumerate(zip(xs, ys)):
    if i % 10 == 0:
        des.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(0, 0, 255))
ver.save(confere, quality=88)
Image.fromarray((asf * 255).astype(np.uint8)).save(confere.replace('.jpg', '-mascara.png'))

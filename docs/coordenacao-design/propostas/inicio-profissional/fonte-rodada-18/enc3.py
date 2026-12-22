"""Reexporta o camaleão parado das boas-vindas: mais largo e mais fluido, sem o tremor da textura.
O que não se mexe (o tronco, as patas) fica igual em todos os quadros (a mediana no tempo); só o que se mexe de verdade
(olhos, cabeça) muda de quadro para quadro. Assim o arquivo também fica mais leve.
Uso: python3 -I enc3.py <parado.webp> <saída.webp> <largura> <passo> <qualidade> <limiar>"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

src, dst, W, passo, q, T = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
im = Image.open(src)
quadros = []
for i in range(0, im.n_frames, passo):
    im.seek(i)
    f = im.convert('RGBA')
    quadros.append(f.resize((W, round(f.height * W / f.width)), Image.LANCZOS))
pilha = np.stack([np.asarray(f, dtype=np.int16) for f in quadros])
mediana = np.median(pilha, axis=0).astype(np.int16)
base = Image.fromarray(mediana.astype(np.uint8), 'RGBA')
saida, mexe = [], []
for k, f in enumerate(quadros):
    dif = np.abs(pilha[k] - mediana).max(axis=2)
    m = Image.fromarray(((dif > T) * 255).astype(np.uint8), 'L')
    # tira pontos soltos, alarga a área que se mexe e suaviza a beirada
    m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2.5))
    mexe.append(round(np.asarray(m).mean() / 255 * 100, 1))
    saida.append(Image.composite(f, base, m))
dur = round(1000 / 24 * passo)
saida[0].save(dst, save_all=True, append_images=saida[1:], duration=dur, loop=0, quality=q, method=int(os.environ.get('METODO', '4')), minimize_size=os.environ.get('MIN') == '1', **({'kmin': int(os.environ['KMIN']), 'kmax': int(os.environ['KMAX'])} if os.environ.get('KMAX') else {}))
print(dst, len(saida), 'quadros', dur, 'ms', os.path.getsize(dst), 'bytes; área que se mexe (%) mín/méd/máx', min(mexe), round(sum(mexe) / len(mexe), 1), max(mexe), flush=True)

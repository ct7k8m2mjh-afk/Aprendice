"""Mascote do Aprendice: refaz as imagens da nova cara (imagens/adulto-*.png) a partir dos originais do gerador.

    python3 nova_cara.py retrato        retrato: recorte pela cor do fundo
    python3 nova_cara.py expressoes     folha de expressões: recorte, um arquivo por busto, olho sem branco
    python3 nova_cara.py corpo          corpo inteiro: retoques pontuais sobre o recorte que já está em imagens/

O corpo inteiro foi recortado com o recorte automático (rembg) e limpo com limpa() de cores.py, como as poses
da versão filhote; aqui ficam só os retoques pontuais que vieram depois, cada um conferido ampliado. Eles já
estão aplicados no arquivo de imagens/; não é preciso rodar "corpo" de novo.

Precisa de: numpy, scipy, scikit-image, pillow.
"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from cores import rgb2oklab, oklab2rgb, salva
from recorte_por_cor import recorta, bustos
from retoque_olho import tira_branco

AQUI = os.path.dirname(os.path.abspath(__file__))
ORIG = os.path.join(AQUI, '..', 'originais')
IMG = os.path.join(AQUI, '..', 'imagens')

# caixa em volta de cada olho que o gerador desenhou com branco (coordenadas do arquivo de cada expressão)
OLHOS = {1: [(160, 175, 255, 270)], 2: [(140, 170, 240, 260)], 4: [(205, 185, 310, 285)]}
# onde o recorte do corpo inteiro fica dentro do original (x, y)
CORPO_EM = (51, 12)


def le(caminho, modo):
    return np.asarray(Image.open(caminho).convert(modo)).astype(float)/255


def retrato():
    arr = recorta(le(os.path.join(ORIG, 'adulto-retrato.png'), 'RGB'))
    ys, xs = np.nonzero(arr[..., 3] > 0.02)
    arr = arr[max(ys.min()-3, 0):ys.max()+4, max(xs.min()-3, 0):xs.max()+4]
    salva(arr, os.path.join(IMG, 'adulto-retrato.png'))
    print('retrato', arr.shape)


def expressoes():
    arr = recorta(le(os.path.join(ORIG, 'adulto-expressoes.png'), 'RGB'))
    for i, peca in enumerate(bustos(arr), 1):
        rgb = peca[..., :3].copy()
        for caixa in OLHOS.get(i, []):
            tira_branco(rgb, caixa, relata=True)
        peca = np.dstack([rgb, peca[..., 3]])
        salva(peca, os.path.join(IMG, f'adulto-exp-{i}.png'))
        print('expressão', i, peca.shape)


def corpo():
    caminho = os.path.join(IMG, 'adulto-corpo.png')
    arr = le(caminho, 'RGBA')
    orig = le(os.path.join(ORIG, 'adulto-corpo.png'), 'RGB')
    ox, oy = CORPO_EM
    rgb, a = arr[..., :3].copy(), arr[..., 3].copy()
    H, W = a.shape
    yy, xx = np.mgrid[0:H, 0:W]

    def lch(v):
        lab = rgb2oklab(v)
        return lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360

    # 1. olho da frente: o gerador desenhou um globo creme em volta da íris. Um retoque anterior pintou o creme
    #    de verde; aqui o contorno marrom do globo e a sobra escura embaixo da íris viram dobra verde-escura,
    #    com a cor das outras dobras da pálpebra (a luminosidade de cada pixel fica)
    L, C, h = lch(rgb)
    globo = ((xx - 554)/39.0)**2 + ((yy - 209)/35.0)**2 < 1
    iris = np.hypot(xx - 563, yy - 210.5) < 19.5
    palpebra = (np.hypot(xx - 560, yy - 212) < 46) & ~globo & (L < 0.45) & (h > 120) & (h < 150)
    Cd, hd = np.median(C[palpebra]), np.radians(np.median(h[palpebra]))
    troca = globo & ~iris & ((h < 105) | (C < 0.07)) & (L < 0.62)
    lab = rgb2oklab(rgb)
    forca = np.clip(ndi.gaussian_filter(troca.astype(float), 0.6)*1.6, 0, 1)[..., None] * (globo & ~iris)[..., None]
    alvo = np.stack([lab[..., 0], Cd*np.cos(hd)*np.ones_like(L), Cd*np.sin(hd)*np.ones_like(L)], -1)
    rgb = oklab2rgb(lab*(1 - forca) + alvo*forca)
    print('corpo: contorno do globo do olho,', int(troca.sum()), 'pixels')

    # 2. olho de trás: o recorte automático passou do contorno e a limpeza da borda espalhou o marrom por cima da
    #    íris. Nessa caixa o recorte passa a ser o recorte pela cor do fundo, emendado com o resto numa faixa de 6 px
    x0, y0, x1, y1 = 684, 94, 742, 156
    cor = recorta(orig)[oy:oy+H, ox:ox+W]
    w = np.clip(np.minimum(np.minimum(xx - x0, x1 - 1 - xx), np.minimum(yy - y0, y1 - 1 - yy))/6.0, 0, 1)
    pa, pc = a*(1 - w), cor[..., 3]*w
    rgb = np.where((w > 0)[..., None], (rgb*pa[..., None] + cor[..., :3]*pc[..., None])/np.maximum(pa + pc, 1e-6)[..., None], rgb)
    rgb = np.where(((w > 0) & (pa + pc < 1e-6))[..., None], cor[..., :3], rgb)
    a = pa + pc
    print('corpo: olho de trás refeito pelo recorte por cor')

    # 3. cauda: fio claro de fundo entre duas voltas, colado ao vão. Fecha com a cor da pele ao lado, mais escura
    x0, y0, x1, y1 = 232, 832, 266, 886
    L, C, h = lch(rgb[y0:y1, x0:x1])
    fio = (C < 0.07) & (L > 0.55) & (a[y0:y1, x0:x1] > 0.05)
    fio = ndi.binary_dilation(fio, iterations=1) & (C < 0.10) & (L > 0.5) & (a[y0:y1, x0:x1] > 0.05)
    if fio.any():
        iy, ix = ndi.distance_transform_edt(fio, return_distances=False, return_indices=True)
        sub = rgb[y0:y1, x0:x1]
        lab = rgb2oklab(sub[iy, ix])
        lab[..., 0] *= 0.82
        sub[fio] = oklab2rgb(lab)[fio]
    print('corpo: fio claro da cauda,', int(fio.sum()), 'pixels')
    salva(np.dstack([rgb, a]), caminho)


if __name__ == '__main__':
    for nome in sys.argv[1:] or ['retrato', 'expressoes', 'corpo']:
        {'retrato': retrato, 'expressoes': expressoes, 'corpo': corpo}[nome]()

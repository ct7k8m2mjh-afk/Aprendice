"""Mascote do Aprendice: refaz as imagens da nova cara (imagens/adulto-*.png) a partir dos originais do gerador.

    python3 nova_cara.py retrato        retrato: recorte pela cor do fundo e três retoques pontuais
    python3 nova_cara.py expressoes     folha de expressões: recorte, um arquivo por busto, olhos sem branco
    python3 nova_cara.py corpo          corpo inteiro: retoques pontuais sobre o recorte guardado em originais/

Sem argumento, refaz as três. Cada função parte sempre do original, então pode ser rodada de novo à vontade.

O corpo inteiro parte de originais/adulto-corpo-recortado.png: o original do gerador recortado com o recorte
automático (rembg), limpo com limpa() de cores.py, como as poses da versão filhote, e com o globo creme do olho
da frente pintado de verde. Esses três passos foram feitos antes deste programa existir e não estão aqui;
ficam aqui os retoques pontuais que vieram depois, cada um conferido ampliado em fundo claro e escuro.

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

# RETRATO (coordenadas do original, que são as do recorte antes das 3 linhas acrescentadas em cima)
# onde o fundo entra em cunha entre os espinhos do papo
ENTALHES_RETRATO = [(600, 840, 780, 1024)]
# duas cunhas marrom-acinzentadas que o gerador deixou entre a íris e a pálpebra
CUNHAS_OLHO = [(478, 410, 522, 452), (585, 480, 618, 540)]

# FOLHA DE EXPRESSÕES
# cunhas de fundo entre os espinhos do papo do 3º busto (coordenadas da folha; 5º número = limite de croma)
ENTALHES_FOLHA = [(338, 852, 374, 897, 0.06)]
# olhos que o gerador desenhou com branco: (caixa no arquivo de cada expressão, alcance). O olho do lado de lá
# do rosto aparece de perfil, com o branco numa lasca fina mais afastada do âmbar: por isso o alcance maior
OLHOS = {1: [((160, 175, 255, 270), 2), ((325, 170, 370, 225), 4)],
         2: [((140, 170, 240, 260), 2), ((285, 135, 330, 180), 4)],
         4: [((205, 185, 310, 285), 2)]}

# CORPO INTEIRO: onde o recorte fica dentro do original (x, y)
CORPO_EM = (51, 12)


def le(caminho, modo):
    return np.asarray(Image.open(caminho).convert(modo)).astype(float)/255


def lch(v):
    lab = rgb2oklab(v)
    return lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360


def retrato():
    arr = recorta(le(os.path.join(ORIG, 'adulto-retrato.png'), 'RGB'), entalhes=ENTALHES_RETRATO)
    ys, xs = np.nonzero(arr[..., 3] > 0.02)
    x0, y0 = max(xs.min()-3, 0), max(ys.min()-3, 0)
    assert (x0, y0) == (0, 0), 'as caixas abaixo estão nas coordenadas do original'
    arr = arr[y0:ys.max()+4, x0:xs.max()+4]
    rgb, a = arr[..., :3].copy(), arr[..., 3].copy()
    H, W = a.shape
    yy, xx = np.mgrid[0:H, 0:W]

    # 1. olho: as duas cunhas marrom-acinzentadas entre a íris e a pálpebra viram dobra verde, com a cor das
    #    dobras vizinhas (a luminosidade e a textura de cada pixel ficam)
    L, C, h = lch(rgb)
    cunha = np.zeros((H, W), bool)
    for cx0, cy0, cx1, cy1 in CUNHAS_OLHO:
        cunha |= (xx >= cx0) & (xx < cx1) & (yy >= cy0) & (yy < cy1) & (C < 0.065) & (h < 118)
    cunha = ndi.binary_opening(cunha, iterations=1)
    rot, n = ndi.label(cunha)
    cunha = np.isin(rot, 1 + np.flatnonzero(ndi.sum(cunha, rot, range(1, n+1)) > 40))
    viz = ndi.binary_dilation(cunha, iterations=7) & ~cunha & (h > 118) & (h < 150) & (C > 0.07)
    Cd, hd = 0.9*np.median(C[viz]), np.radians(np.median(h[viz]))
    lab = rgb2oklab(rgb)
    forca = np.clip(ndi.gaussian_filter(cunha.astype(float), 1.0)*1.6, 0, 1)[..., None]
    alvo = np.stack([lab[..., 0]*0.97, np.full_like(L, Cd*np.cos(hd)), np.full_like(L, Cd*np.sin(hd))], -1)
    rgb = oklab2rgb(lab*(1 - forca) + alvo*forca)
    print('retrato: cunhas do olho,', int(cunha.sum()), 'pixels')

    # 2. ponta do capacete: o gerador encostou a ponta na borda de cima da imagem. As duas primeiras linhas
    #    esmaecem e entram 3 linhas vazias em cima, para a ponta não terminar em corte seco
    a[0] *= 1/3
    a[1] *= 2/3
    arr = np.concatenate([np.zeros((3, W, 4)), np.dstack([rgb, a])])
    salva(arr, os.path.join(IMG, 'adulto-retrato.png'))
    print('retrato', arr.shape)


def expressoes():
    arr = recorta(le(os.path.join(ORIG, 'adulto-expressoes.png'), 'RGB'), entalhes=ENTALHES_FOLHA)
    pecas = bustos(arr)
    # os quatro saem com a mesma altura (a do mais curto, contada do topo): lado a lado na mesma altura,
    # ficam na mesma escala em que o gerador os desenhou
    alt = min(p.shape[0] for p in pecas)
    for i, peca in enumerate(pecas, 1):
        peca = peca[:alt]
        rgb = peca[..., :3].copy()
        for caixa, alcance in OLHOS.get(i, []):
            tira_branco(rgb, caixa, alcance=alcance, relata=True)
        peca = np.dstack([rgb, peca[..., 3]])
        salva(peca, os.path.join(IMG, f'adulto-exp-{i}.png'))
        print('expressão', i, peca.shape)


def corpo():
    arr = le(os.path.join(ORIG, 'adulto-corpo-recortado.png'), 'RGBA')
    orig = le(os.path.join(ORIG, 'adulto-corpo.png'), 'RGB')
    ox, oy = CORPO_EM
    rgb, a = arr[..., :3].copy(), arr[..., 3].copy()
    H, W = a.shape
    yy, xx = np.mgrid[0:H, 0:W]

    # 1. olho da frente: o gerador desenhou um globo creme em volta da íris, e esse creme já vem pintado de verde
    #    na base. Aqui o contorno marrom do globo e a sobra escura embaixo da íris viram dobra verde-escura,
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

    # 2. olho de trás: o recorte automático passou do contorno e comeu um pedaço do olho. Nessa caixa o recorte
    #    passa a ser o recorte pela cor do fundo, emendado com o resto numa faixa de 6 px. Na borda, em vez da
    #    cor do pixel sólido de dentro (que ali é o contorno marrom do olho e engrossaria o traço), cada pixel
    #    fica com a cor do original descontado o fundo que estava misturado nele
    x0, y0, x1, y1 = 684, 94, 742, 156
    cor = recorta(orig)[oy:oy+H, ox:ox+W]
    o = orig[oy:oy+H, ox:ox+W]
    iy, ix = ndi.distance_transform_edt(cor[..., 3] > 0, return_distances=False, return_indices=True)
    fundo = o[iy, ix]                                          # o fundo logo ao lado, com o halo claro dele
    ac = cor[..., 3:]
    limpo = np.clip((o - (1 - ac)*fundo)/np.maximum(ac, 0.3), 0, 1)
    cor_rgb = np.where((ac > 0.3) & (ac < 1), limpo, cor[..., :3])
    w = np.clip(np.minimum(np.minimum(xx - x0, x1 - 1 - xx), np.minimum(yy - y0, y1 - 1 - yy))/6.0, 0, 1)
    pa, pc = a*(1 - w), cor[..., 3]*w
    rgb = np.where((w > 0)[..., None], (rgb*pa[..., None] + cor_rgb*pc[..., None])/np.maximum(pa + pc, 1e-6)[..., None], rgb)
    rgb = np.where(((w > 0) & (pa + pc < 1e-6))[..., None], cor_rgb, rgb)
    a = pa + pc
    print('corpo: olho de trás refeito pelo recorte por cor')

    # 3. cauda: fios claros de fundo entre as voltas da espiral, colados ao vão. Fecham com a cor da pele ao
    #    lado, mais escura
    x0, y0, x1, y1 = 232, 832, 280, 894
    L, C, h = lch(rgb[y0:y1, x0:x1])
    fio = (C < 0.07) & (L > 0.55) & (a[y0:y1, x0:x1] > 0.05)
    fio = ndi.binary_dilation(fio, iterations=1) & (C < 0.10) & (L > 0.5) & (a[y0:y1, x0:x1] > 0.05)
    if fio.any():
        iy, ix = ndi.distance_transform_edt(fio, return_distances=False, return_indices=True)
        sub = rgb[y0:y1, x0:x1]
        lab = rgb2oklab(sub[iy, ix])
        lab[..., 0] *= 0.82
        sub[fio] = oklab2rgb(lab)[fio]
    print('corpo: fios claros da cauda,', int(fio.sum()), 'pixels')
    salva(np.dstack([rgb, a]), os.path.join(IMG, 'adulto-corpo.png'))
    print('corpo', a.shape)


if __name__ == '__main__':
    for nome in sys.argv[1:] or ['retrato', 'expressoes', 'corpo']:
        {'retrato': retrato, 'expressoes': expressoes, 'corpo': corpo}[nome]()

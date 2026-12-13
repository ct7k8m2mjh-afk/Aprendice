"""Mascote do Aprendice: refaz as imagens da nova cara (imagens/adulto-*.png) a partir dos originais do gerador.

    python3 nova_cara.py retrato        retrato: recorte pela cor do fundo e três retoques (cunhas do olho,
                                        franja branca do contorno, ponta do capacete)
    python3 nova_cara.py expressoes     folha de expressões: recorte, um arquivo por busto, olhos sem branco,
                                        duas manchas claras apagadas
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
from retoque_olho import fecha_palpebra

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
ENTALHES_FOLHA = [(338, 824, 400, 897, 0.06)]
# olhos que o gerador desenhou com branco: (caixa no arquivo de cada expressão, alcance). O olho do lado de lá
# do rosto aparece de perfil, com o branco numa lasca fina mais afastada do âmbar: por isso o alcance maior
OLHOS = {1: [((160, 175, 255, 270), 2), ((325, 170, 370, 225), 4)],
         2: [((140, 170, 240, 260), 2), ((285, 135, 330, 180), 4)],
         4: [((205, 185, 310, 285), 2)]}

# manchas claras que não são do animal: (caixa no arquivo da expressão, luminosidade mínima, croma máximo,
# faixa de matiz ou None). Explicando: calombos rosa-claros no canto da boca, que lembram dentes.
# Comemorando: brilho branco na fenda do olho fechado de trás
CLAROS = {1: [((318, 319, 337, 326), 0.50, 0.09, (0, 60))],
          3: [((354, 114, 362, 117), 0.40, 0.06, None)]}

# CORPO INTEIRO: onde o recorte fica dentro do original (x, y)
CORPO_EM = (51, 12)
# onde a limpeza do recorte automático borrou o desenho por dentro (contas do capacete e das cristas, beirada
# da mão sobre o lápis): ali a cor volta a ser a do original. A caixa do olho de trás fica de fora
BORRADO = [(0, 0, 941, 172), (240, 630, 270, 670)]
OLHO_DE_TRAS = (684, 94, 742, 156)
# peças cinza sobre o fundo cinza (ponta do grafite, base do anel de metal): o recorte automático deixou a
# beirada em degraus; nessas caixas o recorte é refeito pela luminosidade do original
CINZAS = [(903, 660, 941, 686), (56, 712, 152, 728)]
# pontinhos de brilho sobre os vincos da espiral da cauda
PONTOS_DA_CAUDA = [(322, 796, 331, 805), (310, 818, 319, 827), (335, 811, 344, 820), (276, 850, 285, 859)]


def le(caminho, modo):
    return np.asarray(Image.open(caminho).convert(modo)).astype(float)/255


def lch(v):
    lab = rgb2oklab(v)
    return lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360


def tapa(rgb, claro):
    """Os pixels da máscara `claro` recebem a cor do vizinho mais próximo fora dela (média de 3 x 3), com a
    passagem suave. rgb é alterada no lugar."""
    zona = ndi.binary_dilation(claro, iterations=1)
    iy, ix = ndi.distance_transform_edt(zona, return_distances=False, return_indices=True)
    fora = (~zona).astype(float)
    conta = np.maximum(ndi.uniform_filter(fora, 3), 1e-6)
    liso = np.stack([ndi.uniform_filter(rgb[..., k]*fora, 3)/conta for k in range(3)], -1)
    peso = np.clip(ndi.gaussian_filter(claro.astype(float), 0.7)*2, 0, 1)[..., None]
    rgb[...] = rgb + peso*(liso[iy, ix] - rgb)


def apaga_claro(rgb, caixa, Lmin, Cmax, matiz=None):
    """Dentro da caixa, o que é mais claro que Lmin e tem menos cor que Cmax (e matiz na faixa, se dada) recebe
    a cor da vizinhança. Devolve quantos pixels mudaram."""
    x0, y0, x1, y1 = caixa
    sub = rgb[y0:y1, x0:x1]
    L, C, h = lch(sub)
    claro = (L > Lmin) & (C < Cmax)
    if matiz is not None:
        claro &= (h > matiz[0]) & (h < matiz[1])
    if claro.any():
        tapa(sub, claro)
    return int(claro.sum())


def tira_franja(rgb, alfa, largura=6, fundo=2, onde=None):
    """Na faixa de `largura` px junto do contorno, o que é quase branco (luz de recorte do gerador) e os pixels
    de passagem em volta recebem a cor da própria peça: a do pixel mais próximo fora da franja, lida `fundo` px
    mais para dentro. Cada pixel troca na medida em que tem menos cor que a peça; o que já tem a cor dela
    (contas e espinhos creme) fica. onde = máscara que limita o retoque a uma parte da imagem.
    Devolve a imagem nova e quantos pixels mudaram."""
    L, C, _ = lch(rgb)
    H, W = alfa.shape
    dist = ndi.distance_transform_edt(alfa > 0.02)
    branco = (C < 0.045) & (L > 0.84) & (dist > 0) & (dist <= largura + 1)
    if onde is not None:
        branco &= onde
    zona = ndi.binary_dilation(branco, iterations=2) & (alfa > 0.02)
    fonte = (alfa > 0.5) & ~zona
    longe, (iy, ix) = ndi.distance_transform_edt(~fonte, return_indices=True)
    zona &= longe <= largura + 3                                     # branco largo não é franja: fica
    yy, xx = np.mgrid[0:H, 0:W]
    dy, dx = iy - yy, ix - xx
    d = np.maximum(np.hypot(dy, dx), 1e-6)
    sy = np.clip(np.rint(iy + fundo*dy/d).astype(int), 0, H-1)
    sx = np.clip(np.rint(ix + fundo*dx/d).astype(int), 0, W-1)
    cai = fonte[sy, sx]
    sy, sx = np.where(cai, sy, iy), np.where(cai, sx, ix)
    liso = np.stack([ndi.uniform_filter(rgb[..., k], 3) for k in range(3)], -1)
    # a cor lida muda de um pixel para o vizinho (cada um lê de um ponto); a média dentro da franja tira o xadrez
    z = zona.astype(float)
    conta = np.maximum(ndi.uniform_filter(z, 3), 1e-6)
    alvo = np.stack([ndi.uniform_filter(liso[sy, sx][..., k]*z, 3)/conta for k in range(3)], -1)
    Ca = lch(alvo)[1]
    falta = np.clip(1.5*(1 - (C - 0.02)/np.maximum(Ca - 0.02, 1e-3)), 0, 1)*z      # quanto falta de cor ao pixel
    falta = np.minimum(ndi.uniform_filter(falta, 3)/conta, 1)*z
    return rgb + falta[..., None]*(alvo - rgb), int((falta > 0.5).sum())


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
    # na ponta da cunha o marrom se mistura com o amarelo das escamas e sobra um resto bege: ele vai junto
    nas_caixas = np.zeros((H, W), bool)
    for cx0, cy0, cx1, cy1 in CUNHAS_OLHO:
        nas_caixas[cy0:cy1, cx0:cx1] = True
    cunha |= ndi.binary_dilation(cunha, iterations=4, mask=nas_caixas & (C < 0.095) & (h < 112))
    viz = ndi.binary_dilation(cunha, iterations=7) & ~cunha & (h > 118) & (h < 150) & (C > 0.07)
    Cd, hd = 0.9*np.median(C[viz]), np.radians(np.median(h[viz]))
    lab = rgb2oklab(rgb)
    forca = np.clip(ndi.gaussian_filter(cunha.astype(float), 1.0)*1.6, 0, 1)[..., None]
    alvo = np.stack([lab[..., 0]*0.97, np.full_like(L, Cd*np.cos(hd)), np.full_like(L, Cd*np.sin(hd))], -1)
    rgb = oklab2rgb(lab*(1 - forca) + alvo*forca)
    print('retrato: cunhas do olho,', int(cunha.sum()), 'pixels')

    # 2. franja branca do contorno: o gerador pôs uma luz de recorte quase branca, de 3 a 4 px, na beirada do
    #    capacete, dos espinhos das costas e do focinho. Em fundo escuro ela vira um fio branco em volta do
    #    personagem. Ela recebe a cor da própria peça, lida 2 px mais para dentro
    rgb, n = tira_franja(rgb, a)
    print('retrato: franja branca do contorno,', n, 'pixels')

    # 3. ponta do capacete: o gerador encostou a ponta na borda de cima da imagem. As duas primeiras linhas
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
            fecha_palpebra(rgb, caixa, solido=peca[..., 3] > 0.5, alcance=alcance, relata=True)
        for caixa, Lmin, Cmax, matiz in CLAROS.get(i, []):
            print('   mancha clara em', caixa, apaga_claro(rgb, caixa, Lmin, Cmax, matiz), 'pixels')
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
    o = orig[oy:oy+H, ox:ox+W]

    # 0. por dentro do personagem (a mais de 3 px do contorno), a limpeza do recorte automático borrou algumas
    #    contas do capacete e das cristas e a beirada da mão sobre o lápis: ali a cor volta a ser a do original
    dentro = ndi.distance_transform_edt(a > 0.99) > 3
    volta = np.zeros((H, W), bool)
    for x0, y0, x1, y1 in BORRADO:
        volta[y0:y1, x0:x1] = True
    x0, y0, x1, y1 = OLHO_DE_TRAS
    volta[y0:y1, x0:x1] = False
    volta &= dentro
    mudou = int((volta & (np.abs(rgb - o).max(-1) > 8/255)).sum())
    rgb[volta] = o[volta]
    print('corpo: cor do original devolvida a', mudou, 'pixels borrados')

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
    x0, y0, x1, y1 = OLHO_DE_TRAS
    cor = recorta(orig)[oy:oy+H, ox:ox+W]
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

    # 4. cauda: pontinhos de brilho sobre os vincos escuros da espiral
    #    (claros e encostados no vinco; o resto da pele clara das caixas fica)
    n = 0
    for x0, y0, x1, y1 in PONTOS_DA_CAUDA:
        sub = rgb[y0:y1, x0:x1]
        L = lch(sub)[0]
        claro = L > 0.64
        ponto = ndi.binary_propagation(claro & ndi.binary_dilation(L < 0.40, iterations=2), mask=claro)
        if ponto.any():
            tapa(sub, ponto)
        n += int(ponto.sum())
    print('corpo: pontinhos claros da espiral,', n, 'pixels')

    # 5. olho de trás: fio creme de 1 px no contorno (luz de recorte do gerador), que aparece em fundo escuro
    no_olho = np.zeros((H, W), bool)
    x0, y0, x1, y1 = OLHO_DE_TRAS
    no_olho[y0:y1, x0:x1 + 12] = True
    rgb, n = tira_franja(rgb, a, onde=no_olho)
    print('corpo: franja clara do olho de trás,', n, 'pixels')

    # 6. ponta do grafite e base do anel de metal: peças cinza sobre fundo cinza, que o recorte automático
    #    deixou com a beirada em degraus. Nessas caixas, o que não tem cor é recortado pela luminosidade do
    #    original: fundo (e o halo claro dele) transparente, peça opaca, e na faixa de 3 px entre os dois o
    #    recorte acompanha a luminosidade. A cor da faixa é a do original descontado o fundo misturado
    Lo, Co, _ = lch(o)
    for x0, y0, x1, y1 in CINZAS:
        cx = (slice(y0, y1), slice(x0, x1))
        L, C = Lo[cx], Co[cx]
        sem_cor = C < 0.04
        fundo = (L > 0.775) & (C < 0.015)
        rot, n = ndi.label(fundo)
        liga = np.unique(rot[a[cx] < 0.02])                          # só o fundo ligado ao que já é transparente
        fundo = np.isin(rot, liga[liga > 0])
        faixa = ndi.binary_dilation(fundo, iterations=3) & ~fundo & sem_cor
        novo_a = np.where(fundo, 0.0, np.where(faixa, np.clip((0.79 - L)/0.17, 0, 1), 1.0))
        cinza = np.median(o[cx][fundo], axis=0)
        limpo = np.clip((o[cx] - (1 - novo_a[..., None])*cinza)/np.maximum(novo_a[..., None], 0.3), 0, 1)
        muda = sem_cor & (fundo | faixa | (a[cx] < 0.99))
        a[cx] = np.where(muda, novo_a, a[cx])
        rgb[cx] = np.where((muda & ~fundo)[..., None], np.where((novo_a < 1)[..., None], limpo, o[cx]), rgb[cx])
        print('corpo: recorte pela luminosidade em', (x0, y0, x1, y1), int(muda.sum()), 'pixels')
    salva(np.dstack([rgb, a]), os.path.join(IMG, 'adulto-corpo.png'))
    print('corpo', a.shape)


if __name__ == '__main__':
    for nome in sys.argv[1:] or ['retrato', 'expressoes', 'corpo']:
        {'retrato': retrato, 'expressoes': expressoes, 'corpo': corpo}[nome]()

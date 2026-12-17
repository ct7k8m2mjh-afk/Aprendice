"""Mascote do Aprendice: refaz as imagens da nova cara (imagens/adulto-*.png) a partir dos originais do gerador.

    python3 nova_cara.py retrato        retrato: recorte pela cor do fundo e dois retoques (cunhas do olho e
                                        luz de recorte quase branca do contorno, cortada fora)
    python3 nova_cara.py expressoes     folha de expressões: recorte, um arquivo por busto, olhos sem branco,
                                        calombos claros no fundo da boca do Explicando e um brilho branco no
                                        olho fechado do Comemorando apagados
    python3 nova_cara.py corpo          corpo inteiro: retoques pontuais sobre o recorte guardado em originais/
                                        (contas do capacete, globo do olho, olho de trás recortado de novo pela
                                        cor do fundo, cauda, fio do olho de trás, grafite e anel do lápis, dois
                                        pixels isolados mais transparentes que os vizinhos)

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
from cores import rgb2oklab, oklab2rgb, salva, _disco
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
# espinhos das costas: no fundo do vão entre dois espinhos sobrou fundo cinza opaco
VAOS_DAS_COSTAS = [(0, 360, 330, 730)]
# íris do olho do retrato (centro x, centro y, raio do âmbar). O aro escuro fica logo por fora do âmbar
IRIS_RETRATO = (554.6, 467.5, 47.4)
# ponta do focinho: a beirada é um arco de contas creme, quase brancas, que o corte confundiria com a franja
POUPA_NO_CONTORNO = [(834, 380, 872, 424)]

# FOLHA DE EXPRESSÕES
# cunhas de fundo entre os espinhos do papo do 3º busto (coordenadas da folha; 5º número = limite de croma)
ENTALHES_FOLHA = [(338, 824, 400, 897, 0.06)]
# olhos que o gerador desenhou com branco: (caixa no arquivo de cada expressão, alcance). O olho do lado de lá
# do rosto aparece de perfil, com o branco numa lasca fina mais afastada do âmbar: por isso o alcance maior
OLHOS = {1: [((160, 175, 255, 270), 2), ((325, 170, 370, 225), 4)],
         2: [((140, 170, 240, 260), 2), ((285, 135, 330, 180), 4)],
         4: [((205, 185, 310, 285), 2)]}

# Explicando: dois calombos claros no canto da boca, atrás da ponta da língua, que lembram dentes.
# (caixa dos calombos, caixas de onde se lê o fundo escuro da boca: acima deles e à direita deles)
CALOMBOS_DA_BOCA = {1: ((322, 315, 338, 325), [(324, 304, 338, 315), (336, 304, 342, 324)])}
# manchas claras que não são do animal: (caixa no arquivo da expressão, luminosidade mínima, croma máximo,
# faixa de matiz ou None). Comemorando: brilho branco na fenda do olho fechado de trás
CLAROS = {3: [((354, 114, 362, 117), 0.40, 0.06, None)]}

# CORPO INTEIRO: onde o recorte fica dentro do original (x, y)
CORPO_EM = (51, 12)
# onde a limpeza do recorte automático borrou o desenho por dentro (contas do capacete e das cristas, beirada
# da mão sobre o lápis): ali a cor volta a ser a do original. A caixa do olho de trás fica de fora
BORRADO = [(0, 0, 941, 172), (240, 630, 270, 670)]
OLHO_DE_TRAS = (684, 94, 742, 156)
# trecho do contorno do olho de trás com um fio creme por fora do traço marrom
FIO_DO_OLHO_DE_TRAS = (702, 112, 728, 138)
# peças cinza sobre o fundo cinza (ponta do grafite, base do anel de metal): o recorte automático deixou a
# beirada em degraus; nessas caixas o recorte é refeito pela luminosidade do original. O 5º item diz com que
# tom da peça a beirada é comparada: o mais escuro por perto (grafite: a beirada é escura e o brilho fica no
# meio) ou o do pixel de dentro mais próximo (metal: tons claros e escuros chegam até a beirada)
CINZAS = [(903, 660, 941, 692, 'escuro'), (56, 712, 152, 728, 'vizinho')]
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


def escurece_fundo_da_boca(rgb, caixa, fontes, sigma=2.5, folga=0.03):
    """Dentro da caixa, o que é mais claro que o fundo escuro da boca, sem ser língua (mais cor, brilhos claros)
    nem lábio (amarelo), recebe a cor do fundo escuro. O fundo é lido nas caixas `fontes` (só os pixels
    escuros delas) e estendido até a caixa por média com peso de distância, sem emenda.
    rgb é alterada no lugar. Devolve quantos pixels mudaram."""
    x0, y0, x1, y1 = caixa
    m = 12
    X0, Y0 = x0 - m, y0 - m
    sub = rgb[Y0:y1 + m, X0:x1 + m]
    L, C, h = lch(sub)
    fonte = np.zeros(L.shape, bool)
    for fx0, fy0, fx1, fy1 in fontes:
        fonte[fy0-Y0:fy1-Y0, fx0-X0:fx1-X0] = True
    fonte &= (L < 0.45) & (C < 0.105) & (h < 45)
    peso = np.maximum(ndi.gaussian_filter(fonte.astype(float), sigma, truncate=6), 1e-9)
    fundo = np.stack([ndi.gaussian_filter(sub[..., k]*fonte, sigma, truncate=6)/peso for k in range(3)], -1)
    na_caixa = np.zeros(L.shape, bool)
    na_caixa[y0-Y0:y1-Y0, x0-X0:x1-X0] = True
    pode = na_caixa & (C < 0.095) & (h < 60) & (L < 0.70)
    calombo = pode & (L > lch(fundo)[0] + folga)
    calombo = ndi.binary_dilation(calombo, iterations=1) & pode
    forca = np.clip(ndi.gaussian_filter(calombo.astype(float), 0.6)*2, 0, 1)*pode
    sub[...] = sub + forca[..., None]*(fundo - sub)
    return int(calombo.sum())


def corta_franja(rgb, alfa, largura=5, onde=None, vaos=(), poupa=(), raio=8, sigma=0.8):
    """Tira a luz de recorte do gerador: uma faixa quase branca, de 2 a 4 px, por fora das contas e dos espinhos
    da beirada, que em fundo escuro vira um fio branco em volta do personagem. A faixa é cortada (fica
    transparente); nada é pintado por cima.

    Franja = o que é quase branco, está a até `largura` px do contorno e se liga a ele por pixels quase brancos
    (um brilho no meio de uma conta não se liga ao contorno e fica). Em cada ponto do contorno mede-se a
    profundidade da franja, e a profundidade típica dali é a mediana das medidas dos pontos do contorno a até
    `raio` px. O que sai:
      - o quase branco ligado ao contorno, inteiro;
      - o creme claro e sem cor (a franja que escapou do critério de quase branco), até a profundidade típica,
        para a linha de corte não ficar em dentinhos;
      - o que tem cor (ponta de escama, conta bege) não sai.
    vaos = caixas onde sobrou fundo cinza opaco no vão entre dois espinhos: ali o cinza sem cor a até `largura`
    px do contorno também sai, e com ele o cinza ligado a esse, até o dobro da distância (o fundo do vão).
    poupa = caixas onde a beirada é feita de contas creme, quase brancas, que o critério confunde com a
    franja: ali nada é cortado, e a profundidade do corte cai a zero aos poucos nos 12 px em volta da caixa.
    onde = máscara que limita o corte.

    Na beirada nova (as duas fileiras de pixels de fora), os pixels de passagem (peça misturada com o branco)
    e o quase branco ligado ao contorno que não foi cortado ficam com a cor da peça, lida 2 px para dentro, na
    medida em que têm menos cor que ela e são mais claros. Devolve a cor, o recorte e quantos pixels saíram."""
    from scipy.spatial import cKDTree
    L, C, _ = lch(rgb)
    H, W = alfa.shape
    opaco = alfa > 0.02
    # o lado em que o personagem sai da imagem é corte reto, não contorno
    p = np.pad(opaco, 1, constant_values=False)
    for lado, fatia in ((opaco[0], (0, slice(None))), (opaco[-1], (-1, slice(None))),
                        (opaco[:, 0], (slice(None), 0)), (opaco[:, -1], (slice(None), -1))):
        if lado.mean() > 0.03:
            p[fatia] = True
    dist, (qy, qx) = ndi.distance_transform_edt(p, return_indices=True)
    dist, qy, qx = dist[1:-1, 1:-1], qy[1:-1, 1:-1], qx[1:-1, 1:-1]      # (qy, qx) = pixel de fora mais próximo
    faixa = opaco & (dist <= largura)
    # quanto do corte vale em cada lugar: 1 em geral, 0 nas caixas poupadas, em rampa de 12 px em volta delas
    vale = np.ones((H, W))
    if len(poupa):
        fora = np.ones((H, W), bool)
        for x0, y0, x1, y1 in poupa:
            fora[y0:y1, x0:x1] = False
        vale = np.clip(ndi.distance_transform_edt(fora)/12.0, 0, 1)
    branco = (((C < 0.05) & (L > 0.82)) | ((C < 0.03) & (L > 0.72))) & faixa & (vale > 0)
    palido = (C < 0.07) & (L > 0.70) & faixa & (vale > 0)
    if onde is not None:
        branco &= onde
        palido &= onde
    franja = ndi.binary_propagation(branco & (dist <= 1.5), mask=branco)
    # profundidade da franja em cada ponto do contorno e a profundidade típica (mediana ao longo do contorno)
    Hp, Wp = p.shape
    prof = np.zeros(Hp*Wp)
    np.maximum.at(prof, (qy*Wp + qx)[franja], dist[franja])
    prof = prof.reshape(Hp, Wp)
    by, bx = np.nonzero(~p & ndi.binary_dilation(p))
    arvore = cKDTree(np.c_[by, bx])
    tipica = np.zeros((Hp, Wp))
    pb = prof[by, bx]
    tipica[by, bx] = [np.median(pb[v]) for v in arvore.query_ball_point(np.c_[by, bx], raio)]
    t = tipica[qy, qx]*vale
    corte = (franja & (dist <= largura*vale)) | (palido & (dist <= t + 0.01))
    for x0, y0, x1, y1 in vaos:
        c = (slice(y0, y1), slice(x0, x1))
        cinza = (L[c] > 0.72) & (L[c] < 0.88) & opaco[c]
        raso = cinza & (C[c] < 0.035) & (dist[c] <= largura - 0.5)
        # no fundo do vão o cinza vai mais fundo que a franja: sai o que se liga ao cinza da beirada
        fundo = cinza & (C[c] < 0.031) & (dist[c] <= 2*largura)
        corte[c] |= ndi.binary_propagation(raso | (fundo & (dist[c] <= largura + 0.5)), mask=raso | fundo)
    if onde is not None:
        corte &= onde
    corpo = opaco & ~corte
    perto = ndi.binary_dilation(corte, iterations=3)
    liso = ndi.gaussian_filter(np.pad(corpo, 6, mode='edge').astype(float), 1.0)[6:-6, 6:-6] > 0.5
    corpo = np.where(perto, liso & opaco, corpo)                    # tira o degrau de 1 px da linha de corte
    rot, n = ndi.label(corpo)
    corpo = np.isin(rot, 1 + np.flatnonzero(ndi.sum(corpo, rot, range(1, n+1)) > 30))   # ciscos soltos
    # furos: o fundo de um vão, depois de cortado, às vezes fica separado de fora por uma ponte de 1 ou 2 px
    # (o halo claro do fundo, que o alisamento acima fechou) e vira um furo fechado no meio da peça. A ponte
    # clara sai e o vão fica aberto até o fundo; o furo que não tiver ponte clara é fechado com a cor da peça
    def furos(m):
        f = ndi.binary_fill_holes(m) & ~m
        rot, n = ndi.label(f)
        return np.isin(rot, 1 + np.flatnonzero(ndi.sum(f, rot, range(1, n+1)) <= 40)) & perto
    furo = furos(corpo)
    tapado = np.zeros((H, W), bool)
    if furo.any():
        ponte = ndi.binary_dilation(furo, iterations=3) & corpo & (dist <= 4.5) & (C < 0.08) & (L > 0.6)
        corpo &= ~ponte
        tapado = furos(corpo)
        corpo |= tapado
        perto |= ndi.binary_dilation(ponte | tapado, iterations=3)
    g = ndi.gaussian_filter(np.pad(corpo, 3, mode='edge').astype(float), sigma)[3:-3, 3:-3]
    novo = np.where(perto, np.minimum(alfa, np.clip((g - 0.25)/0.75, 0, 1)), alfa)
    novo[novo < 0.012] = 0
    firme = ndi.binary_erosion(corpo & ~tapado, iterations=2)
    iy, ix = ndi.distance_transform_edt(~firme, return_distances=False, return_indices=True)
    ref = rgb[iy, ix]
    Lr, Cr, _ = lch(ref)
    falta = np.clip(1 - (C - 0.03)/np.maximum(Cr - 0.03, 1e-3), 0, 1)*(L > Lr)
    resto = franja & ~corte          # quase branco ligado ao contorno que ficou além da profundidade do corte
    peso = np.where(tapado, 1.0, falta*((perto | resto) & ~firme & (novo > 0)))[..., None]
    return rgb + peso*(ref - rgb), novo, int((corte & (alfa > 0.5)).sum())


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
    #    dobras vizinhas (a luminosidade e a textura de cada pixel ficam). O aro escuro da íris encosta nas
    #    cunhas e também tem pouca cor; ele fica de fora: o que está a até 2 px do âmbar, e dali até 4 px o
    #    que é bem escuro (o traço do aro) e se liga a ele. A cunha tem, mais para fora, uma faixa marrom um
    #    pouco mais clara e um segundo traço escuro, que é a beirada dela: esses entram na cunha
    L, C, h = lch(rgb)
    ix0, iy0, ir = IRIS_RETRATO
    r = np.hypot(xx - ix0, yy - iy0)
    aro = ndi.binary_propagation(r < ir + 2, mask=(r < ir + 2) | ((r < ir + 4) & (L < 0.37)))
    cunha = np.zeros((H, W), bool)
    for cx0, cy0, cx1, cy1 in CUNHAS_OLHO:
        cunha |= (xx >= cx0) & (xx < cx1) & (yy >= cy0) & (yy < cy1) & (C < 0.065) & (h < 118) & ~aro
    cunha = ndi.binary_opening(cunha, iterations=1)
    rot, n = ndi.label(cunha)
    cunha = np.isin(rot, 1 + np.flatnonzero(ndi.sum(cunha, rot, range(1, n+1)) > 40))
    # na ponta da cunha o marrom se mistura com o amarelo das escamas e sobra um resto bege, claro: ele vai junto
    nas_caixas = np.zeros((H, W), bool)
    for cx0, cy0, cx1, cy1 in CUNHAS_OLHO:
        nas_caixas[cy0:cy1, cx0:cx1] = True
    cunha |= ndi.binary_dilation(cunha, iterations=4, mask=nas_caixas & (C < 0.095) & (h < 112) & (L > 0.5) & ~aro)
    viz = ndi.binary_dilation(cunha, iterations=7) & ~cunha & (h > 118) & (h < 150) & (C > 0.07)
    Cd, hd = 0.9*np.median(C[viz]), np.radians(np.median(h[viz]))
    lab = rgb2oklab(rgb)
    forca = (np.clip(ndi.gaussian_filter(cunha.astype(float), 1.0)*1.6, 0, 1)*~aro)[..., None]
    alvo = np.stack([lab[..., 0]*0.97, np.full_like(L, Cd*np.cos(hd)), np.full_like(L, Cd*np.sin(hd))], -1)
    rgb = oklab2rgb(lab*(1 - forca) + alvo*forca)
    print('retrato: cunhas do olho,', int(cunha.sum()), 'pixels; aro da íris alterado em',
          int((aro & (forca[..., 0] > 0)).sum()))

    # 2. luz de recorte do contorno: o gerador pôs uma faixa quase branca, de 2 a 4 px, por fora das contas do
    #    capacete, dos espinhos das costas e do focinho. Em fundo escuro ela vira um fio branco em volta do
    #    personagem. A faixa é cortada; as sobras de fundo cinza no vão entre os espinhos das costas saem junto.
    #    Na ponta do focinho nada é cortado. A luz de recorte era também o que encostava na borda de cima da
    #    imagem: sem ela, a ponta do capacete termina dentro da imagem
    rgb, a, n = corta_franja(rgb, a, vaos=VAOS_DAS_COSTAS, poupa=POUPA_NO_CONTORNO)
    print('retrato: luz de recorte do contorno cortada,', n, 'pixels; linhas vazias em cima:',
          int(np.argmax((a > 0.02).any(1))))

    # 3. entram 3 linhas vazias em cima, a mesma folga que o recorte deixa nos outros lados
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
        if i in CALOMBOS_DA_BOCA:
            caixa, fontes = CALOMBOS_DA_BOCA[i]
            print('   calombos do canto da boca em', caixa, escurece_fundo_da_boca(rgb, caixa, fontes), 'pixels')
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

    # 5. olho de trás: fio creme de 1 px por fora do contorno marrom do olho (luz de recorte do gerador), que
    #    aparece em fundo escuro. O fio é cortado e o contorno passa a ser o traço marrom
    no_fio = np.zeros((H, W), bool)
    x0, y0, x1, y1 = FIO_DO_OLHO_DE_TRAS
    no_fio[y0:y1, x0:x1] = True
    rgb, a, n = corta_franja(rgb, a, onde=no_fio)
    print('corpo: fio claro do contorno do olho de trás cortado,', n, 'pixels')

    # 6. ponta do grafite e base do anel de metal: peças cinza sobre fundo cinza, que o recorte automático
    #    deixou com a beirada em degraus. Nessas caixas, o que não tem cor é recortado pela luminosidade do
    #    original: o fundo (mais claro que a peça, com um halo ainda mais claro junto dela) fica transparente e
    #    a peça, opaca. Só as duas fileiras de pixels junto do fundo podem ficar meio transparentes: cada uma na
    #    medida em que está entre o claro do halo ao lado e o escuro da peça logo atrás dela. Um pixel mais claro
    #    que o vizinho de fora não é mistura com o fundo, é brilho da peça, e fica opaco
    Lo, Co, _ = lch(o)
    for x0, y0, x1, y1, tom in CINZAS:
        cx = (slice(y0, y1), slice(x0, x1))
        L, C = Lo[cx], Co[cx]
        h, w = L.shape
        sem_cor = C < 0.04
        fundo = (L > 0.775) & (C < 0.015)
        rot, n = ndi.label(fundo)
        liga = np.unique(rot[a[cx] < 0.02])                          # só o fundo ligado ao que já é transparente
        fundo = np.isin(rot, liga[liga > 0])
        fundo = ndi.median_filter(fundo.astype(np.uint8), 3, mode='nearest') > 0     # sem dentes de 1 px
        dist, (fy, fx) = ndi.distance_transform_edt(~fundo, return_indices=True)     # (fy, fx) = fundo mais próximo
        dentro = dist > 2.5
        iy, ix = ndi.distance_transform_edt(~dentro, return_distances=False, return_indices=True)
        L_peca = L[iy, ix]                                           # a peça logo atrás de cada pixel
        if tom == 'escuro':
            L_peca = np.minimum(L_peca, ndi.grey_erosion(np.where(dentro, L, 9.0), size=7))
        L_halo = ndi.grey_dilation(np.where(fundo, L, 0.0), size=5)  # o claro do fundo ao lado
        yy2, xx2 = np.mgrid[0:h, 0:w]
        d = np.maximum(dist, 1e-6)
        vy = np.clip(np.rint(yy2 + (fy - yy2)/d).astype(int), 0, h-1)
        vx = np.clip(np.rint(xx2 + (fx - xx2)/d).astype(int), 0, w-1)
        mistura = np.clip((L_halo - L)/np.maximum(L_halo - L_peca, 0.05), 0, 1)
        mistura = np.where(L[vy, vx] < L - 0.03, 1.0, mistura)       # brilho da peça, não mistura
        borda = ~fundo & ~dentro
        novo_a = np.where(fundo, 0.0, np.where(borda, mistura, 1.0))
        novo_a = np.where(borda & (dist > 1.5), np.maximum(novo_a, novo_a[vy, vx]), novo_a)   # nunca menos que o de fora
        muda = sem_cor & (fundo | borda | (a[cx] < 0.99))
        a[cx] = np.where(muda, novo_a, a[cx])
        atras = rgb2oklab(o[cx][iy, ix])                             # na borda, a cor da peça logo atrás,
        atras[..., 0] = L_peca                                       # no tom com que a beirada foi comparada
        cor = np.where((novo_a < 0.999)[..., None], oklab2rgb(atras), o[cx])
        rgb[cx] = np.where((muda & ~fundo)[..., None], cor, rgb[cx])
        print('corpo: recorte pela luminosidade em', (x0, y0, x1, y1), int(muda.sum()), 'pixels')

    # 7. pixels isolados que o recorte automático deixou bem mais transparentes que os oito vizinhos, junto da
    #    beirada (um numa conta do capacete, a 3 px do contorno, que em fundo escuro virava um ponto azulado;
    #    outro na borda de cima do lápis): cada um fica com a opacidade do vizinho menos opaco
    em_volta = np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]], bool)
    menor = ndi.minimum_filter(a, footprint=em_volta, mode='nearest')
    furo = (a < menor - 0.12) & (menor > 0.68)
    a = np.where(furo, menor, a)
    print('corpo: pixels isolados mais transparentes que os vizinhos,', int(furo.sum()))
    salva(np.dstack([rgb, a]), os.path.join(IMG, 'adulto-corpo.png'))
    print('corpo', a.shape)


if __name__ == '__main__':
    for nome in sys.argv[1:] or ['retrato', 'expressoes', 'corpo']:
        {'retrato': retrato, 'expressoes': expressoes, 'corpo': corpo}[nome]()

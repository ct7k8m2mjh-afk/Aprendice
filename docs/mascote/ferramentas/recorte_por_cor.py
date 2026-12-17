"""Mascote do Aprendice: recorte de um busto pela cor do fundo.

O recorte automático (rembg) falha nos bustos cortados pela borda da imagem (come o pescoço e a boca).
Como o fundo do gerador é um cinza liso e neutro, aqui o recorte sai da cor: é fundo o que é cinza sem cor
nenhuma, tem a luminosidade do fundo e está ligado à borda da imagem. Todo o resto é personagem.
Usado no retrato e nas expressões da nova cara (imagens/adulto-*.png).

Medidas que definem o critério (retrato da nova cara): o cinza do fundo tem croma abaixo de 0,005 em 99% dos
pixels e um halo claro de até +0,03 de luminosidade junto ao personagem. As partes claras do personagem que
encostam no fundo (espinhos creme do papo, contas da borda do capacete, brilho das escamas do focinho) têm
croma mediano de 0,035 a 0,067. Por isso o critério é estreito na cor e folgado na luminosidade.

Uso (na pasta docs/mascote/ferramentas):
    python3 recorte_por_cor.py ../originais/adulto-retrato.png ../imagens/adulto-retrato.png
    python3 recorte_por_cor.py --folha ../originais/adulto-expressoes.png ../imagens/adulto-exp-
        (uma folha com vários bustos: grava adulto-exp-1.png, -2, ... na ordem de leitura)

Precisa de: numpy, scipy, pillow.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.spatial import ConvexHull
from cores import rgb2oklab, salva, _disco

MARGEM = 8          # moldura de trabalho, para as operações de vizinhança não estragarem a borda da imagem


def modelo_fundo(lab):
    """Luminosidade do fundo em cada pixel (superfície de 2º grau, pois o cinza tem um degradê suave) e a cor (a, b) dele."""
    L = lab[..., 0]
    C = np.hypot(lab[..., 1], lab[..., 2])
    H, W = L.shape
    yy, xx = np.mgrid[0:H, 0:W]
    u = xx/W - .5
    v = yy/H - .5
    A = np.stack([np.ones_like(u), u, v, u*u, v*v, u*v], -1)
    cand = C < 0.02
    borda = np.zeros((H, W), bool)
    borda[:6] = borda[-6:] = True
    borda[:, :6] = borda[:, -6:] = True
    L0 = np.median(L[cand & borda])
    cand &= np.abs(L - L0) < 0.12
    for _ in range(4):
        coef, *_ = np.linalg.lstsq(A[cand], L[cand], rcond=None)
        Lf = A @ coef
        cand = (C < 0.02) & (np.abs(L - Lf) < 0.03)
    ab = np.array([np.median(lab[..., 1][cand]), np.median(lab[..., 2][cand])])
    return Lf, ab


def _moldura(m, lados_abertos):
    """Põe a moldura de trabalho: repete a borda onde o personagem continua para fora da imagem, vazio onde não."""
    p = MARGEM
    q = np.pad(m, p, mode='edge')
    cima, baixo, esq, dir_ = lados_abertos
    if not cima:
        q[:p] = False
    if not baixo:
        q[-p:] = False
    if not esq:
        q[:, :p] = False
    if not dir_:
        q[:, -p:] = False
    return q


def sobras_de_fundo(croma, dL, corpo, L, matiz):
    """O fundo que escapou do critério principal e ficou opaco: o cinza de um vão fechado pequeno (entre duas
    patas, dentro da espiral da cauda), a cunha de fundo entre dois cones da crista e o halo claro do fundo
    colado a eles. Tudo isso é claro e sem cor nenhuma, como o fundo. O que separa a sobra de uma peça cinza do
    personagem (o anel de metal do lápis, o brilho do grafite, o brilho do olho) é a vizinhança: a sobra está
    cercada de pele ou de lápis, que têm cor; o brilho do metal está cercado de metal, sem cor.

    Medido nas quatro folhas de corpo e movimento: nas peças cinza o croma mediano da vizinhança fica abaixo
    de 0,025; nas sobras, de 0,035 para cima. Um brilho de conta do capacete também tem vizinhança com cor,
    mas é bem mais claro que o fundo (0,14 ou mais de luminosidade acima dele) e pequeno.

    Sai cada mancha clara e sem cor (croma abaixo de 0,02), cercada de cor (croma mediano de 0,035 para cima
    nos 3 px em volta), a partir de 2 pixels quando encosta no contorno (o pontinho branco entre dois cones da
    crista ou dois espinhos do papo) e de 4 pixels quando é fechada, em dois casos:
      - é até 0,13 mais clara que o fundo e encosta no contorno ou, quando é fechada, tem 12 pixels ou mais
        (o cinza do fundo e o halo dele);
      - está cercada de pele verde e escura (matiz acima de 105 graus, luminosidade abaixo de 0,75), seja
        qual for o tamanho e o brilho dela: é o fio branco do halo no vão entre as voltas da cauda. Os brilhos
        das contas têm em volta o bege claro da conta e não entram.
    Sai também o que é quase sem cor (croma abaixo de 0,03) e está a até 3 px do que saiu (o halo). As manchas
    sem cor que não saem ficam protegidas desse avanço. Devolve a máscara do que sai."""
    H, W = corpo.shape
    neutro = (croma < 0.02) & (dL > -0.06) & corpo
    rot, n = ndi.label(neutro)
    sai = np.zeros((H, W), bool)
    fica = np.zeros((H, W), bool)
    for i, sl in enumerate(ndi.find_objects(rot), 1):
        y0, x0 = max(sl[0].start - 4, 0), max(sl[1].start - 4, 0)
        c = (slice(y0, sl[0].stop + 4), slice(x0, sl[1].stop + 4))
        m = rot[c] == i
        area = int(m.sum())
        if area < 2:
            continue
        anel = ndi.binary_dilation(m, iterations=3) & ~m
        toca = bool((anel & ~corpo[c]).any())
        if area < 4 and not toca:
            continue
        v = anel & corpo[c]
        tem_cor = v.any() and np.median(croma[c][v]) >= 0.035
        do_fundo = np.median(dL[c][m]) < 0.13 and (toca or area >= 12)
        na_pele = tem_cor and np.median(matiz[c][v]) > 105 and np.median(L[c][v]) < 0.75
        if tem_cor and (do_fundo or na_pele):
            sai[c] |= m
        else:
            fica[c] |= m
    if sai.any():
        halo = (croma < 0.03) & (dL > -0.06) & corpo & ~fica
        sai = ndi.binary_dilation(sai, iterations=3, mask=halo | sai)
    return sai


def recorta(rgb, tolC=0.012, tolL=0.05, fecha=2, sigma=0.8, entalhes=(), vaos=0, sobras=False, convexos=()):
    """rgb = imagem (altura, largura, 3) de 0 a 1, sobre o cinza liso do gerador. Devolve RGBA de 0 a 1.
    vaos = no corpo inteiro, o fundo aparece também em vãos fechados (entre a barriga, as patas e o lápis),
    sem ligação com a borda da imagem: com vaos > 0, o cinza do fundo que forma uma área de pelo menos `vaos`
    pixels também é fundo. Um brilho cinza pequeno dentro do corpo continua sendo corpo.
    sobras = com True, sai também o fundo que escapou desse critério (ver sobras_de_fundo).
    convexos = caixas (x0, y0, x1, y1) onde a peça é convexa e cinza como o fundo (a ponta do lápis: o brilho
    do grafite tem a cor do fundo e o recorte o come em mordidas). Dentro de cada caixa, a peça passa a ser o
    menor contorno convexo em volta do que foi reconhecido como peça.
    entalhes = caixas (x0, y0, x1, y1) onde o fundo entra em cunha entre duas pontas do personagem (espinhos do
    papo): ali o halo claro do fundo ganha um pouco de cor das pontas vizinhas, escapa do critério e sobra como
    mancha clara. Dentro dessas caixas, o que é quase sem cor (croma abaixo de 0,03, ou do 5º número da caixa,
    quando as pontas vizinhas têm cor forte) e está a até 10 px do fundo também vira fundo, com o mesmo contorno
    macio do resto."""
    H, W = rgb.shape[:2]
    lab = rgb2oklab(rgb)
    Lf, ab = modelo_fundo(lab)
    croma = np.hypot(lab[..., 1] - ab[0], lab[..., 2] - ab[1])
    eh = (croma < tolC) & (np.abs(lab[..., 0] - Lf) < tolL)
    # fundo = cinza ligado à borda da imagem (um brilho cinza dentro do corpo não é fundo)
    rot, n = ndi.label(eh)
    toca = np.unique(np.concatenate([rot[0], rot[-1], rot[:, 0], rot[:, -1]]))
    toca = toca[toca > 0]
    if vaos:
        toca = np.union1d(toca, 1 + np.flatnonzero(ndi.sum(eh, rot, range(1, n+1)) >= vaos))
    corpo = ~np.isin(rot, toca)
    cortado = np.zeros((H, W), bool)
    if sobras:
        cortado = sobras_de_fundo(croma, lab[..., 0] - Lf, corpo, lab[..., 0],
                                  np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360)
        corpo &= ~cortado
    for x0, y0, x1, y1 in convexos:
        ys, xs = np.nonzero(corpo[y0:y1, x0:x1])
        if len(ys) < 3:
            continue
        casco = ConvexHull(np.c_[xs, ys])
        tela = Image.new('L', (x1 - x0, y1 - y0), 0)
        ImageDraw.Draw(tela).polygon([tuple(q) for q in casco.points[casco.vertices]], fill=1, outline=1)
        corpo[y0:y1, x0:x1] |= np.asarray(tela, bool)
    rot, n = ndi.label(corpo)
    if n > 1:                                             # ciscos soltos
        tam = ndi.sum(corpo, rot, range(1, n+1))
        corpo = np.isin(rot, 1 + np.flatnonzero(tam > 0.01*tam.max()))
    # lados em que o personagem sai da imagem (ali a borda é corte reto, não contorno)
    abertos = [corpo[0].mean() > 0.03, corpo[-1].mean() > 0.03, corpo[:, 0].mean() > 0.03, corpo[:, -1].mean() > 0.03]
    p = MARGEM
    cheio = _moldura(corpo, abertos)
    # mordidas pequenas na borda (um brilho cinza colado ao fundo) são fechadas
    cheio |= ndi.binary_closing(cheio, structure=_disco(fecha)) & ~np.pad(cortado, p)   # a sobra cortada não volta
    # contorno macio: o desfoque tira o serrilhado e a escala põe o meio da rampa 0,25 px para dentro,
    # porque o pixel misto da borda (personagem + fundo) conta como personagem no critério acima
    g = ndi.gaussian_filter(cheio.astype(float), sigma)[p:-p, p:-p]
    alfa = np.clip((g - 0.25)/0.75, 0, 1)
    alfa[alfa < 0.012] = 0
    # a faixa da borda recebe a cor do pixel sólido logo ali dentro, para não sobrar o cinza do fundo misturado
    solido = ndi.binary_erosion(_moldura(corpo, abertos), iterations=2)[p:-p, p:-p]
    iy, ix = ndi.distance_transform_edt(~solido, return_distances=False, return_indices=True)
    cor = np.where(solido[..., None], rgb, rgb[iy, ix])
    dL = lab[..., 0] - Lf
    for x0, y0, x1, y1, *lim in entalhes:
        c = (slice(y0, y1), slice(x0, x1))
        fundo = ~corpo[c]
        quase = (croma[c] < (lim[0] if lim else 0.03)) & (dL[c] > -0.04) & (dL[c] < 0.12)
        cunha = ndi.binary_dilation(fundo, iterations=10, mask=quase | fundo) & ~fundo
        rot, n = ndi.label(cunha)
        if n:                                             # pontinhos soltos na beirada não são cunha
            tam = ndi.sum(cunha, rot, range(1, n+1))
            cunha = np.isin(rot, 1 + np.flatnonzero(tam >= 6))
        if not cunha.any():
            continue
        g = ndi.gaussian_filter((~(fundo | cunha)).astype(float), sigma)
        perto = ndi.binary_dilation(cunha, iterations=3)
        alfa[c] = np.where(perto, np.minimum(alfa[c], np.clip((g - 0.25)/0.75, 0, 1)), alfa[c])
        firme = ndi.binary_erosion(~(fundo | cunha), iterations=2)
        iy, ix = ndi.distance_transform_edt(~firme, return_distances=False, return_indices=True)
        cor[c] = np.where((perto & ~firme)[..., None], rgb[c][iy, ix], cor[c])
    alfa[alfa < 0.012] = 0
    return np.dstack([cor, alfa])


def bustos(arr, folga=3):
    """Separa os bustos de uma folha já recortada, na ordem de leitura. A base de cada um é cortada reta
    logo acima de onde o gerador começa a desmanchar o corpo no fundo."""
    a = arr[..., 3]
    lab = rgb2oklab(arr[..., :3])
    croma = np.hypot(lab[..., 1], lab[..., 2])
    rot, n = ndi.label(a > 0.5)
    tam = ndi.sum(a > 0.5, rot, range(1, n+1))
    pecas = []
    for i in np.flatnonzero(tam > 0.2*tam.max()):
        sl = ndi.find_objects(rot)[i]
        m = rot[sl] == i+1
        larg = m.sum(1)
        # a névoa da base: linhas em que o corpo perde cor (fica acinzentado) ou em que a largura despenca
        cor_linha = np.array([croma[sl][y][m[y]].mean() if m[y].any() else 0 for y in range(m.shape[0])])
        ref_cor = np.median(cor_linha[-160:-60])
        ref_larg = larg[-160:-60].max()
        boas = np.flatnonzero((cor_linha > 0.93*ref_cor) & (larg > 0.9*ref_larg))
        base = boas.max() - 14           # medido: a cor começa a desbotar uns 10 px antes de o critério acima notar
        y0, x0 = sl[0].start, sl[1].start
        peca = arr[max(y0-folga, 0):y0+base, max(x0-folga, 0):sl[1].stop+folga].copy()
        outro = rot[max(y0-folga, 0):y0+base, max(x0-folga, 0):sl[1].stop+folga]
        peca[..., 3] *= (outro == i+1) | (outro == 0)        # nada do busto vizinho
        pecas.append((y0, x0, peca))
    linhas = sorted(pecas, key=lambda t: t[0])
    meio = len(linhas)//2
    ordem = sorted(linhas[:meio], key=lambda t: t[1]) + sorted(linhas[meio:], key=lambda t: t[1])
    return [t[2] for t in ordem]


if __name__ == '__main__':
    args = sys.argv[1:]
    folha = args[0] == '--folha'
    if folha:
        args = args[1:]
    entrada, saida = args[:2]
    arr = recorta(np.asarray(Image.open(entrada).convert('RGB')).astype(float)/255)
    if folha:
        for i, peca in enumerate(bustos(arr)):
            salva(peca, f'{saida}{i+1}.png')
            print('salvo em', f'{saida}{i+1}.png', peca.shape)
    else:
        ys, xs = np.nonzero(arr[..., 3] > 0.02)
        arr = arr[max(ys.min()-3, 0):ys.max()+4, max(xs.min()-3, 0):xs.max()+4]
        salva(arr, saida)
        print('salvo em', saida, arr.shape)

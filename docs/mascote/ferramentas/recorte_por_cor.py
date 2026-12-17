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
from PIL import Image
from scipy import ndimage as ndi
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


def recorta(rgb, tolC=0.012, tolL=0.05, fecha=2, sigma=0.8, entalhes=(), vaos=0):
    """rgb = imagem (altura, largura, 3) de 0 a 1, sobre o cinza liso do gerador. Devolve RGBA de 0 a 1.
    vaos = no corpo inteiro, o fundo aparece também em vãos fechados (entre a barriga, as patas e o lápis),
    sem ligação com a borda da imagem: com vaos > 0, o cinza do fundo que forma uma área de pelo menos `vaos`
    pixels também é fundo. Um brilho cinza pequeno dentro do corpo continua sendo corpo.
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
    rot, n = ndi.label(corpo)
    if n > 1:                                             # ciscos soltos
        tam = ndi.sum(corpo, rot, range(1, n+1))
        corpo = np.isin(rot, 1 + np.flatnonzero(tam > 0.01*tam.max()))
    # lados em que o personagem sai da imagem (ali a borda é corte reto, não contorno)
    abertos = [corpo[0].mean() > 0.03, corpo[-1].mean() > 0.03, corpo[:, 0].mean() > 0.03, corpo[:, -1].mean() > 0.03]
    p = MARGEM
    cheio = _moldura(corpo, abertos)
    # mordidas pequenas na borda (um brilho cinza colado ao fundo) são fechadas
    cheio |= ndi.binary_closing(cheio, structure=_disco(fecha))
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

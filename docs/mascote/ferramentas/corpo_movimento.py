"""Mascote do Aprendice: refaz as imagens de corpo e movimento (imagens/adulto-andando.png, adulto-andar-*.png,
adulto-bote-*.png, adulto-vista-*.png) a partir dos originais do gerador.

    python3 corpo_movimento.py corpo     corpo padrão (de lado, andando no lápis): recorte pela cor do fundo e um
                                         retoque (a quarta mancha creme, pequena, que o gerador pôs junto do ombro)
    python3 corpo_movimento.py andar     folha da caminhada: recorte e um arquivo por tempo do passo
    python3 corpo_movimento.py bote      folha do bote da língua: recorte e um arquivo por tempo
    python3 corpo_movimento.py vistas    folha das quatro vistas: recorte, um arquivo por vista e o mesmo retoque
                                         na vista de lado (um risco creme depois das três manchas)

Sem argumento, refaz tudo. Cada função parte sempre do original, então pode ser rodada de novo à vontade.

Nas folhas de movimento (andar e bote), os quatro arquivos saem do mesmo tamanho e com o lápis no mesmo lugar
(a ponta do grafite e o eixo do lápis são a âncora): trocados um pelo outro no mesmo lugar da tela, o lápis fica
parado e só o camaleão se mexe. As vistas saem cada uma no seu tamanho, todas na escala da folha.

Precisa de: numpy, scipy, pillow.
"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from cores import rgb2oklab, salva
from recorte_por_cor import recorta

AQUI = os.path.dirname(os.path.abspath(__file__))
ORIG = os.path.join(AQUI, '..', 'originais')
IMG = os.path.join(AQUI, '..', 'imagens')
FOLGA = 6
# área mínima (px) de um vão fechado de fundo: entre a barriga, as patas e o lápis
VAO = 300

# corpo padrão: onde o fundo entra em cunha entre os espinhos da barriga e do papo (caixa no original)
ENTALHES_CORPO = [(640, 540, 1300, 680)]
# corpo padrão: a quarta mancha creme (caixa no original). O personagem tem três
QUARTA_MANCHA = (946, 370, 1008, 426)
# vista de lado: o mesmo defeito, um risco creme depois das três manchas (caixa na folha das vistas)
RISCO_DA_VISTA = (512, 178, 555, 207)


def le(nome):
    return np.asarray(Image.open(os.path.join(ORIG, nome)).convert('RGB')).astype(float)/255


def lch(v):
    lab = rgb2oklab(v)
    return lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360


def apara(arr, folga=FOLGA):
    ys, xs = np.nonzero(arr[..., 3] > 0.02)
    y0, x0 = max(ys.min() - folga, 0), max(xs.min() - folga, 0)
    return arr[y0:ys.max() + folga + 1, x0:xs.max() + folga + 1], (x0, y0)


def tira_mancha(rgb, caixa, desloca=46):
    """A mancha creme dentro da caixa recebe a pele que está `desloca` px acima dela (a mesma faixa do flanco,
    com as escamas e a luz dela), com a emenda esfumada. Creme = menos cor e matiz mais amarelo que a pele
    verde em volta. rgb é alterada no lugar. Devolve quantos pixels eram creme."""
    x0, y0, x1, y1 = caixa
    L, C, h = lch(rgb[y0:y1, x0:x1])
    creme = ndi.binary_closing((C < 0.115) & (h < 121), iterations=2)
    rot, n = ndi.label(creme)
    if n == 0:
        return 0
    creme = rot == 1 + int(np.argmax(ndi.sum(creme, rot, range(1, n + 1))))
    zona = ndi.binary_dilation(creme, iterations=4)
    peso = np.clip(ndi.gaussian_filter(zona.astype(float), 1.5)*1.5, 0, 1)[..., None]
    fonte = rgb[y0 - desloca:y1 - desloca, x0:x1]
    rgb[y0:y1, x0:x1] = rgb[y0:y1, x0:x1]*(1 - peso) + fonte*peso
    return int(creme.sum())


def corpo():
    rgb = le('adulto-corpo-andando.png')
    n = tira_mancha(rgb, QUARTA_MANCHA)
    print('corpo: quarta mancha creme tirada,', n, 'pixels')
    arr, canto = apara(recorta(rgb, vaos=VAO, entalhes=ENTALHES_CORPO))
    salva(arr, os.path.join(IMG, 'adulto-andando.png'))
    print('corpo', arr.shape, 'canto no original', canto)


def pecas(arr):
    """Os desenhos de uma folha já recortada, na ordem de leitura: lista de (máscara, caixa)."""
    solido = arr[..., 3] > 0.5
    rot, n = ndi.label(solido)
    tam = ndi.sum(solido, rot, range(1, n + 1))
    ids = 1 + np.flatnonzero(tam > 0.2*tam.max())
    caixas = ndi.find_objects(rot)
    itens = [(caixas[i - 1][0].start, caixas[i - 1][1].start, i) for i in ids]
    linhas = sorted(itens)
    meio = len(linhas)//2
    ordem = sorted(linhas[:meio], key=lambda t: t[1]) + sorted(linhas[meio:], key=lambda t: t[1])
    # cada pixel meio transparente da borda pertence ao desenho mais próximo
    perto = ndi.distance_transform_edt(~np.isin(rot, ids), return_distances=False, return_indices=True)
    dono = rot[perto[0], perto[1]]
    return [(dono == i) & (arr[..., 3] > 0) for _, _, i in ordem]


def folha_de_movimento(original, prefixo):
    arr = recorta(le(original), vaos=VAO)
    L, C, h = lch(arr[..., :3])
    amarelo = (C > 0.12) & (h > 80) & (h < 100) & (L > 0.72)
    quadros = []
    for m in pecas(arr):
        ys, xs = np.nonzero(m)
        # âncora: o eixo do lápis (altura mediana do amarelo) e a ponta do grafite (o pixel mais à direita
        # do desenho na altura do lápis)
        ly = np.nonzero(m & amarelo)[0]
        eixo = int(round(np.median(ly)))
        ponta = int(xs[np.abs(ys - eixo) <= 10].max())
        quadros.append((m, eixo, ponta, xs.min() - ponta, xs.max() - ponta, ys.min() - eixo, ys.max() - eixo))
    esq = min(q[3] for q in quadros) - FOLGA
    dir_ = max(q[4] for q in quadros) + FOLGA
    cima = min(q[5] for q in quadros) - FOLGA
    baixo = max(q[6] for q in quadros) + FOLGA
    H, W = arr.shape[:2]
    for i, (m, eixo, ponta, *_) in enumerate(quadros, 1):
        quadro = np.zeros((baixo - cima + 1, dir_ - esq + 1, 4))
        y0, x0 = eixo + cima, ponta + esq
        sy0, sx0, sy1, sx1 = max(y0, 0), max(x0, 0), min(eixo + baixo + 1, H), min(ponta + dir_ + 1, W)
        peca = arr[sy0:sy1, sx0:sx1].copy()
        peca[..., 3] *= m[sy0:sy1, sx0:sx1]
        quadro[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = peca
        salva(quadro, os.path.join(IMG, f'{prefixo}-{i}.png'))
        print(f'{prefixo}-{i}', quadro.shape, 'eixo do lápis na linha', -cima, 'ponta do grafite na coluna', -esq)


def andar():
    folha_de_movimento('adulto-folha-andar.png', 'adulto-andar')


def bote():
    folha_de_movimento('adulto-folha-bote.png', 'adulto-bote')


def vistas():
    rgb = le('adulto-folha-vistas.png')
    print('vistas: risco creme da vista de lado tirado,', tira_mancha(rgb, RISCO_DA_VISTA, desloca=24), 'pixels')
    arr = recorta(rgb, vaos=VAO)
    for i, m in enumerate(pecas(arr), 1):
        peca = arr.copy()
        peca[..., 3] *= m
        peca, _ = apara(peca)
        salva(peca, os.path.join(IMG, f'adulto-vista-{i}.png'))
        print(f'adulto-vista-{i}', peca.shape)


if __name__ == '__main__':
    for nome in sys.argv[1:] or ['corpo', 'andar', 'bote', 'vistas']:
        {'corpo': corpo, 'andar': andar, 'bote': bote, 'vistas': vistas}[nome]()

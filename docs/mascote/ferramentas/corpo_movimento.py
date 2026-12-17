"""Mascote do Aprendice: refaz as imagens de corpo e movimento (imagens/adulto-andando.png, adulto-andar-*.png,
adulto-bote-*.png, adulto-vista-*.png) a partir dos originais do gerador.

    python3 corpo_movimento.py corpo     corpo padrão (de lado, andando no lápis): recorte pela cor do fundo e três
                                         retoques (a quarta mancha creme, pequena, que o gerador pôs junto do ombro,
                                         um resto de fio branco no centro da espiral da cauda e um cone da crista
                                         que saiu cinza e recebe o creme dos vizinhos)
    python3 corpo_movimento.py andar     folha da caminhada: recorte, um arquivo por tempo do passo e o fio branco
                                         entre as voltas da cauda pintado com a cor da pele
    python3 corpo_movimento.py bote      folha do bote da língua: recorte, um arquivo por tempo e quatro retoques (a
                                         quarta mancha creme de cada quadro, a faixa clara da boca do quadro 2, o
                                         fio branco da cauda do quadro 4 e o das patas que se encostam nos quadros
                                         1, 2 e 3)
    python3 corpo_movimento.py vistas    folha das quatro vistas: recorte, um arquivo por vista e dois retoques (um
                                         risco creme depois das três manchas da vista de lado e o fio branco da
                                         cauda da vista de trás)

Sem argumento, refaz tudo. Cada função parte sempre do original, então pode ser rodada de novo à vontade.

Nas folhas de movimento (andar e bote), os quatro arquivos saem do mesmo tamanho e alinhados pelo lápis: a âncora
é a ponta do grafite e o eixo do lápis (o meio entre a borda de cima e a de baixo). Trocados um pelo outro no
mesmo lugar da tela, a ponta fica na mesma coluna (1 px de diferença) e o meio do lápis, tomado no lápis inteiro,
na mesma linha (menos de 1 px). Na caminhada o lápis está reto nos quatro quadros (menos de 0,3 px de inclinação);
no bote o gerador o desenhou um pouco inclinado, para o mesmo lado nos quatro (de 2 a 4 px de uma ponta à outra do
trecho pintado, a maior no quarto). De um quadro para outro, a altura do lápis difere até 0,6 px na caminhada e
até cerca de 2 px no bote. O comprimento também é o que o gerador desenhou e não é igual em todos: do lado da borracha ele muda de posição (até 15 px na caminhada; cerca de 85 px no quarto quadro do bote).
As vistas saem cada uma no seu tamanho, todas na escala da folha.

Precisa de: numpy, scipy, pillow.
"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from cores import rgb2oklab, oklab2rgb, salva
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
# corpo padrão: um cone da crista que o gerador desenhou cinza, sem o creme dos outros (caixa no original)
CONE_CINZA = (458, 424, 476, 438)
# vista de lado: o mesmo defeito, um risco creme depois das três manchas (caixa na folha das vistas)
RISCO_DA_VISTA = (512, 178, 555, 207)
# bote: os quatro quadros saíram com quatro manchas (pequena, grande, grande, média). Sai a pequena, a primeira
# (caixas na folha do bote, um quadro cada)
QUARTA_MANCHA_DO_BOTE = [(232, 188, 265, 219), (1009, 196, 1042, 227), (264, 708, 298, 740), (1105, 720, 1133, 751)]
# bote, quadro 2: uma faixa clara e sem cor entre o lábio de cima e a língua, que se lê como dentes
FAIXA_DA_BOCA = (1390, 244, 1426, 258)
# fio branco do halo do fundo que sobra onde duas voltas da cauda se encostam (caixas em cada folha): na
# caminhada, a espiral dos quadros 1, 2 e 4 e a beirada da cauda onde ela cruza o lápis no quadro 1; no bote,
# a espiral do quadro 4 (a caixa começa abaixo do anel de metal, que é cinza de verdade)
FIOS_DA_CAMINHADA = [(140, 410, 190, 460), (112, 386, 121, 410), (775, 222, 835, 282), (795, 697, 855, 757)]
FIOS_DO_BOTE = [(955, 884, 1035, 945)]
# bote, quadros 1, 2 e 3: o mesmo fio onde duas patas se encostam, da ponta do vão entre elas até o lápis
# (o quinto item marca que a cor vem só da pele, não do lápis)
FIOS_DAS_PATAS_DO_BOTE = [(410, 316, 422, 332, 'pele'), (1023, 280, 1035, 292, 'pele'), (1009, 320, 1019, 332, 'pele'),
                          (251, 802, 262, 812, 'pele'), (240, 834, 250, 844, 'pele')]
# o mesmo fio no centro da espiral do corpo padrão (ali misturado com a pele: resto oliva, menos claro) e da
# vista de trás (caixa na folha das vistas)
FIO_DO_CORPO = (113, 630, 130, 642)
FIO_DA_VISTA_DE_TRAS = (368, 952, 388, 974)


def le(nome):
    return np.asarray(Image.open(os.path.join(ORIG, nome)).convert('RGB')).astype(float)/255


def lch(v):
    lab = rgb2oklab(v)
    return lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360


def apara(arr, folga=FOLGA):
    ys, xs = np.nonzero(arr[..., 3] > 0.02)
    y0, x0 = max(ys.min() - folga, 0), max(xs.min() - folga, 0)
    return arr[y0:ys.max() + folga + 1, x0:xs.max() + folga + 1], (x0, y0)


def mancha_creme(sub):
    """A mancha creme de um recorte da imagem: menos cor e matiz mais amarelo que a pele verde em volta.
    Devolve a máscara da maior mancha (ou None)."""
    L, C, h = lch(sub)
    creme = ndi.binary_closing((C < 0.115) & (h < 121), iterations=2)
    rot, n = ndi.label(creme)
    if n == 0:
        return None
    return rot == 1 + int(np.argmax(ndi.sum(creme, rot, range(1, n + 1))))


def tira_mancha(rgb, caixa, desloca=46):
    """Tira a mancha creme que está dentro da caixa, copiando por cima a pele que está `desloca` px acima dela
    (a mesma faixa do flanco, com as escamas e a luz dela), com a emenda esfumada. Serve quando há, logo acima,
    um trecho da mesma faixa do tamanho da mancha. rgb é alterada no lugar. Devolve quantos pixels eram creme."""
    x0, y0, x1, y1 = caixa
    sub = rgb[y0:y1, x0:x1]
    creme = mancha_creme(sub)
    if creme is None:
        return 0
    zona = ndi.binary_dilation(creme, iterations=4)
    peso = np.clip(ndi.gaussian_filter(zona.astype(float), 1.5)*1.5, 0, 1)[..., None]
    rgb[y0:y1, x0:x1] = sub*(1 - peso) + rgb[y0 - desloca:y1 - desloca, x0:x1]*peso
    return int(creme.sum())


def tinge_mancha(rgb, caixa, borda=16):
    """Tira a mancha creme que está dentro da caixa sem copiar nada por cima. Serve quando a pele vizinha tem
    dobras ou muda de faixa, e uma cópia deixaria emenda. rgb é alterada no lugar. Devolve quantos pixels
    eram creme.

    Como: cada pixel da mancha fica com o desenho fino das escamas que já tinha (a diferença entre o pixel e
    a mediana dos 5 x 5 em volta dele, que guarda o relevo e não guarda a borda da mancha) e ganha, como cor
    de fundo, a cor da pele em volta da mancha esfumada para dentro dela (se a mancha está na divisa de duas
    faixas, a divisa continua por baixo). Nada muda a mais de uns 6 px da mancha."""
    x0, y0, x1, y1 = caixa
    creme = mancha_creme(rgb[y0:y1, x0:x1])
    if creme is None:
        return 0
    jan = rgb[y0 - borda:y1 + borda, x0 - borda:x1 + borda]
    creme = np.pad(creme, borda)
    lab = rgb2oklab(jan)
    pele = (~ndi.binary_dilation(creme, iterations=6)).astype(float)
    peso = np.maximum(ndi.gaussian_filter(pele, 6), 1e-6)
    fundo = np.dstack([ndi.gaussian_filter(lab[..., k]*pele, 6)/peso for k in range(3)])
    fino = lab - np.dstack([ndi.median_filter(lab[..., k], size=5) for k in range(3)])
    zona = ndi.binary_dilation(creme, iterations=4)
    w = np.clip(ndi.gaussian_filter(zona.astype(float), 1.5)*1.5, 0, 1)[..., None]
    jan[...] = np.clip(oklab2rgb(lab*(1 - w) + (fundo + fino)*w), 0, 1)
    return int(creme.sum())


def tapa_claro(rgb, caixa, Lmin=0.62, Cmax=0.05):
    """Dentro da caixa, o que é claro e quase sem cor recebe a cor do vizinho mais próximo que não é, alisada
    para não ficar em blocos. rgb é alterada no lugar. Devolve quantos pixels mudaram."""
    x0, y0, x1, y1 = caixa
    sub = rgb[y0:y1, x0:x1]
    L, C, _ = lch(sub)
    claro = ndi.binary_dilation((L > Lmin) & (C < Cmax), iterations=1)
    if claro.any():
        iy, ix = ndi.distance_transform_edt(claro, return_distances=False, return_indices=True)
        cheio = ndi.gaussian_filter(sub[iy, ix], (1, 1, 0))
        peso = np.clip(ndi.gaussian_filter(claro.astype(float), 0.7)*1.6, 0, 1)[..., None]
        sub[...] = sub*(1 - peso) + cheio*peso
    return int(claro.sum())


def tapa_fio(arr, caixa, Lmin=0.6, Cmax=0.07, so_pele=False):
    """Depois do recorte: dentro da caixa, o que ficou no desenho e é claro e quase sem cor (o fio branco do
    halo do fundo, onde duas voltas da cauda se encostam e não há vão para abrir) recebe a cor da pele mais
    próxima. A sombra escura entre as voltas não serve de fonte, para o fio não virar risco preto; com
    so_pele, o lápis também não (só o verde da pele, matiz acima de 100 graus), para o fio que desce até o
    lápis não ganhar um dente amarelo. Só a cor muda; a transparência fica como o recorte deixou. arr (RGBA)
    é alterada no lugar. Devolve quantos pixels eram fio."""
    x0, y0, x1, y1 = caixa
    sub = arr[y0:y1, x0:x1]
    L, C, h = lch(sub[..., :3])
    dentro = sub[..., 3] > 0
    fio = dentro & (C < Cmax) & (L > Lmin)
    if not fio.any():
        return 0
    zona = ndi.binary_dilation(fio, iterations=1) & dentro
    fonte = (sub[..., 3] > 0.5) & ~zona & (L > 0.4)
    if so_pele:
        fonte &= (h > 100) & (C > 0.05)
        zona &= ~((h < 100) & (C > 0.09))              # a tinta do lápis não é pintada
    iy, ix = ndi.distance_transform_edt(~fonte, return_distances=False, return_indices=True)
    peso = np.clip(ndi.gaussian_filter(zona.astype(float), 0.7)*1.6, 0, 1)[..., None]
    sub[..., :3] = sub[..., :3]*(1 - peso) + sub[..., :3][iy, ix]*peso
    return int(fio.sum())


def tinge_cone(arr, caixa, Cmax=0.04, volta=14):
    """Depois do recorte: um cone da crista que saiu cinza recebe o creme dos cones vizinhos. Dentro da caixa,
    o que ficou no desenho e é claro e quase sem cor ganha o matiz e o croma medianos dos pixels creme que
    estão a até `volta` px da caixa. A luz e a sombra do cone (a luminosidade) e a transparência não mudam.
    arr (RGBA) é alterada no lugar. Devolve quantos pixels eram cinza."""
    x0, y0, x1, y1 = caixa
    viz = arr[y0 - volta:y1 + volta, x0 - volta:x1 + volta]
    L, C, h = lch(viz[..., :3])
    creme = (viz[..., 3] > 0.5) & (C > 0.045) & (C < 0.1) & (h > 60) & (h < 100) & (L > 0.6)
    if not creme.any():
        return 0
    lab = rgb2oklab(viz[..., :3])
    alvo = np.array([np.median(lab[..., 1][creme]), np.median(lab[..., 2][creme])])
    cinza = (viz[..., 3] > 0) & (C < Cmax) & (L > 0.55)
    cinza[:volta] = cinza[-volta:] = False
    cinza[:, :volta] = cinza[:, -volta:] = False
    if not cinza.any():
        return 0
    peso = np.clip(ndi.gaussian_filter(cinza.astype(float), 0.7)*1.6, 0, 1)*(C < 0.06)
    lab[..., 1:] += (alvo - lab[..., 1:])*peso[..., None]
    viz[..., :3] = np.clip(oklab2rgb(lab), 0, 1)
    return int(cinza.sum())


def pontas_do_lapis(arr):
    """A caixa da ponta do lápis (o grafite e um pouco da madeira) de cada desenho de uma folha já recortada.
    A ponta é o pixel mais à direita do desenho na altura do lápis; o grafite é o cinza-escuro sem cor que
    vem dali para a esquerda."""
    L, C, h = lch(arr[..., :3])
    amarelo = (C > 0.12) & (h > 80) & (h < 100) & (L > 0.72)
    escuro = (C < 0.04) & (L < 0.62)
    caixas = []
    for m in pecas(arr):
        ys, xs = np.nonzero(m)
        ly = np.nonzero(m & amarelo)[0]
        if len(ly) < 50:
            continue
        eixo = int(round(np.median(ly)))
        perto = np.abs(ys - eixo) <= 12
        ponta = int(xs[perto].max())
        meio = int(round(np.median(ys[perto & (xs >= ponta - 2)])))
        x = ponta
        while x > ponta - 120 and (m & escuro)[meio - 2:meio + 3, x - 4:x + 1].any():
            x -= 1
        x0 = x - max(6, (ponta - x)//4)
        col = m[:, x0]
        ya = yb = meio
        while ya > 0 and col[ya - 1]:
            ya -= 1
        while yb < len(col) - 1 and col[yb + 1]:
            yb += 1
        caixas.append((x0, ya - 2, ponta + 4, yb + 3))
    return caixas


def recorta_folha(rgb, **mais):
    """O recorte das folhas de corpo e movimento: pela cor do fundo, com os vãos fechados, as sobras de fundo
    e a ponta do lápis inteira. São duas passadas: a primeira acha onde está a ponta do lápis de cada desenho."""
    pontas = pontas_do_lapis(recorta(rgb, vaos=VAO, sobras=True, **mais))
    print('   pontas do lápis em', pontas)
    return recorta(rgb, vaos=VAO, sobras=True, convexos=pontas, **mais)


def corpo():
    rgb = le('adulto-corpo-andando.png')
    n = tira_mancha(rgb, QUARTA_MANCHA)
    print('corpo: quarta mancha creme tirada,', n, 'pixels')
    arr = recorta_folha(rgb, entalhes=ENTALHES_CORPO)
    print('   resto do fio branco no centro da espiral da cauda tapado,', tapa_fio(arr, FIO_DO_CORPO, Lmin=0.5, Cmax=0.09), 'pixels')
    print('   cone cinza da crista tingido de creme,', tinge_cone(arr, CONE_CINZA), 'pixels')
    arr, canto = apara(arr)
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


def eixo_do_lapis(lapis):
    """A linha do meio do lápis de um desenho. lapis = os pixels do desenho com cor de lápis (amarelo e laranja).
    O lápis é uma barra deitada e comprida: as linhas dele são as que têm mais desses pixels. As bordas de cima
    e de baixo ficam onde a contagem cruza a metade do máximo (com fração de pixel); o eixo é o meio das duas.
    A pele amarelada da cauda tem cor parecida, mas ocupa poucas colunas e não chega à metade."""
    perfil = lapis.sum(1).astype(float)
    meio = 0.5*perfil.max()
    lin = np.flatnonzero(perfil > meio)
    a, b = lin.min(), lin.max()
    topo = a - 1 + (meio - perfil[a - 1])/(perfil[a] - perfil[a - 1])
    base = b + 1 - (meio - perfil[b + 1])/(perfil[b] - perfil[b + 1])
    return (topo + base)/2


def folha_de_movimento(original, prefixo, retoque=None, fios=()):
    rgb = le(original)
    if retoque:
        retoque(rgb)
    arr = recorta_folha(rgb)
    if fios:
        n = [tapa_fio(arr, caixa[:4], so_pele=len(caixa) > 4) for caixa in fios]
        print('   fio branco entre as voltas da cauda e entre as patas tapado,', n, 'pixels')
    L, C, h = lch(arr[..., :3])
    cor_de_lapis = (C > 0.10) & (h > 55) & (h < 97)
    quadros = []
    for m in pecas(arr):
        ys, xs = np.nonzero(m)
        # âncora: o eixo do lápis (o meio entre a borda de cima e a de baixo da madeira pintada) e a ponta do
        # grafite (o pixel mais à direita do desenho na altura do lápis)
        eixo = int(round(eixo_do_lapis(m & cor_de_lapis)))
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
    folha_de_movimento('adulto-folha-andar.png', 'adulto-andar', fios=FIOS_DA_CAMINHADA)


def bote():
    def retoque(rgb):
        n = [tinge_mancha(rgb, caixa) for caixa in QUARTA_MANCHA_DO_BOTE]
        print('bote: quarta mancha creme tirada dos quatro quadros,', n, 'pixels')
        print('bote: faixa clara entre o lábio e a língua do quadro 2,', tapa_claro(rgb, FAIXA_DA_BOCA), 'pixels')
    folha_de_movimento('adulto-folha-bote.png', 'adulto-bote', retoque, fios=FIOS_DO_BOTE + FIOS_DAS_PATAS_DO_BOTE)


def vistas():
    rgb = le('adulto-folha-vistas.png')
    print('vistas: risco creme da vista de lado tirado,', tinge_mancha(rgb, RISCO_DA_VISTA), 'pixels')
    arr = recorta_folha(rgb)
    print('   fio branco no centro da espiral da vista de trás tapado,', tapa_fio(arr, FIO_DA_VISTA_DE_TRAS), 'pixels')
    for i, m in enumerate(pecas(arr), 1):
        peca = arr.copy()
        peca[..., 3] *= m
        peca, _ = apara(peca)
        salva(peca, os.path.join(IMG, f'adulto-vista-{i}.png'))
        print(f'adulto-vista-{i}', peca.shape)


if __name__ == '__main__':
    for nome in sys.argv[1:] or ['corpo', 'andar', 'bote', 'vistas']:
        {'corpo': corpo, 'andar': andar, 'bote': bote, 'vistas': vistas}[nome]()

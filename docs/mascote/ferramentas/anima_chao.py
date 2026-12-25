"""Mascote do Aprendice: o camaleão no chão, sem lápis, parado e andando, com fundo transparente.

Uso (na pasta docs/mascote/ferramentas):
    python3 anima_chao.py            # refaz ../imagens/adulto-chao.png e tudo em ../animacao/

Entrada (em ../originais): a imagem adulto-chao.png e os vídeos chao-andar.mp4 e chao-parado.mp4, do gerador,
com o personagem sobre fundo azul liso (o azul é a cor mais longe do verde dele).

O que o programa faz, sem nenhum ajuste à mão:
  1. Fundo. A câmera é fixa, então o azul sem personagem e sem sombra é estimado uma vez por vídeo: cada linha
     tem a sua cor, com uma curva suave para os lados. Os pontos mais escuros que esse modelo (a sombra) saem
     da conta e o ajuste se repete.
  2. Recorte. Mede-se em cada ponto quanto de azul sobra sobre o vermelho e o verde, dividido pelo azul: no fundo
     isso fica entre 0,40 e 0,60, com sombra ou sem; no personagem é zero ou negativo. A transparência da borda
     sai dessa medida, e a cor da borda vem da pele vizinha de dentro (sem fio azul). Dois casos à parte: furo
     pequeno e escuro fechado dentro do corpo (a pupila reflete o azul) é corpo; e faixa larga de borrão de
     movimento é mistura de pele com fundo, com a transparência tirada de quanto a cor andou do fundo até a pele
     (pele escura, na sombra, não é borrão: fica inteira). Na faixa larga que sobra o azul é limitado: das
     patas para baixo a 80% do verde, a cor da garra (sem isso a garra borrada sairia lilás); na crista a 95%,
     porque as contas creme têm mais azul que a garra e com 80% saíam amareladas. Na imagem parada, que não
     tem borrão, vale o limite da crista no corpo todo. Na sombra funda, junto da sola, a medida de azul não
     vale: ali é chão o ponto escuro que tem a cor do chão escurecido. Só na faixa do chão o fundo "atrás" de
     um ponto é lido também dos pontos de chão colados nele (a sombra de contato é mais escura que a de alguns
     pontos adiante); fora do chão não, porque a pupila também tem ponto escuro e azulado, e com essa leitura
     ela furava. Pontos soltos de "corpo" no meio da sombra voltam a ser chão.
  3. Sombra. O que o chão escurece em relação ao modelo vira uma sombra preta, transparente, sob o corpo, junto
     ao chão; ela continua por baixo da beirada dos pés e o véu muito fraco some aos poucos. Onde não há corpo
     vale o escuro do próprio ponto, e não o dos vizinhos (um véu de borrão sobre fundo claro não ganha sombra).
     A sombra é alisada só com os pontos em que ela se conhece (fora do corpo e na beirada dele): o miolo do
     corpo não entra na média, senão clareava a sombra entre as garras borradas.
  4. Laço parado. O vídeo abre e fecha quase no mesmo quadro. Nos últimos quadros cada ponto é levado, aos
     poucos, ao lugar que tem no primeiro quadro (fluxo óptico), e só depois a diferença de cor que sobra é
     diluída. Somar a diferença sem alinhar antes duplica o desenho.
  5. Laço andando. O programa acha os dois quadros mais parecidos com um passo inteiro entre eles. O chão é a
     âncora: mede, quadro a quadro, quanto os pés encostados andam para trás no vídeo e desloca cada quadro para
     que eles andem sempre a mesma distância (o corpo não tem velocidade constante no vídeo; se a âncora fosse o
     corpo, os pés patinariam). Na vertical nada se mexe: o chão do vídeo é fixo. Nos últimos quadros o desenho
     é levado, aos poucos, à pose do passo anterior, seguindo o movimento de cada ponto. Onde as duas poses não
     casam (uma pata que ainda desce, a pinça que abre diferente), a emenda espera o quadro em que elas casam.
  6. Saída. Os dois laços no mesmo quadro (mesmo tamanho, mesmo chão), em WebM (1120 px de largura) e em
     WebP (800 px) com transparência; parado.png, o primeiro quadro do laço parado, para quem pede menos
     movimento; uma prévia de cada laço em MP4 sobre o papel do site, uma prévia dele atravessando o chão (o
     laço andando, deslocado a cada quadro) e medidas.json. Ponto quase transparente recebe a cor dos vizinhos
     mais opacos (a cor que sobra nele depois da redução de tamanho é ruído, e no vídeo mancharia os vizinhos),
     e ponto meio transparente nenhum fica mais azul que vermelho ou verde.

Precisa de: numpy, scipy, scikit-image, pillow e do ffmpeg instalado. Leva cerca de 13 minutos.
"""
import json
import os
import subprocess
import sys

import numpy as np
from numpy.polynomial import legendre
from PIL import Image
from scipy import ndimage as ndi
from skimage.registration import optical_flow_tvl1

AQUI = os.path.dirname(os.path.abspath(__file__))
ORIG = os.path.join(AQUI, '..', 'originais')
IMG = os.path.join(AQUI, '..', 'imagens')
SAIDA = os.path.join(AQUI, '..', 'animacao')

LUMA = np.array([0.299, 0.587, 0.114], np.float32)
PAPEL = (245, 240, 230)          # o papel das pranchas e do site (#F5F0E6)
FPS = 24
LARGURA = 1120                   # largura dos laços em WebM, em pixels (o vídeo do gerador tem 1920)
LARGURA_WEBP = 800               # o WebP pesa muito mais por quadro; fica menor
FUNDE_ANDAR = 8                  # quadros finais do passo levados, aos poucos, à pose do passo anterior
FUNDE_PARADO = 10                # quadros finais do laço parado levados, aos poucos, ao primeiro quadro
DETALHE_PARADO = 3               # desses, os últimos em que entra também o desenho fino do primeiro quadro
CRUZ = ndi.generate_binary_structure(2, 1)


# ---------------------------------------------------------------- leitura

def le_video(caminho):
    """Todos os quadros do vídeo, (n, altura, largura, 3) uint8."""
    medida = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                             'stream=width,height', '-of', 'csv=p=0', caminho],
                            capture_output=True, text=True, check=True).stdout.strip().split(',')
    larg, alt = int(medida[0]), int(medida[1])
    bruto = subprocess.run(['ffmpeg', '-v', 'error', '-i', caminho, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                           capture_output=True, check=True).stdout
    return np.frombuffer(bruto, np.uint8).reshape(-1, alt, larg, 3)


def chave(a):
    """Quanto de azul sobra sobre o vermelho e o verde, dividido pelo azul. Fundo: 0,40 a 0,60. Personagem: <= 0."""
    a = a.astype(np.float32)
    return (a[..., 2] - np.maximum(a[..., 0], a[..., 1])) / np.maximum(a[..., 2], 1.0)


# ---------------------------------------------------------------- fundo

def modelo_do_fundo(q, passo=4, graus=5, voltas=5, avisa=None):
    """O azul sem personagem e sem sombra, (altura, largura, 3) float32, a partir de quadros de câmera fixa.

    Cada linha y tem a sua cor r(y) e uma curva para os lados, a(y)·u + b(y)·u², com u de -1 a 1 na largura;
    a(y) e b(y) são polinômios de grau baixo em y. Usa só os pontos que são fundo em todos os quadros da amostra;
    a cada volta saem os pontos mais de 2,5% mais escuros que o modelo (sombra) e o ajuste é refeito."""
    amostra = q[::passo]
    _, alt, larg, _ = amostra.shape
    sempre = np.ones((alt, larg), bool)
    for quadro in amostra:
        sempre &= chave(quadro) > 0.38
    mediana = np.median(amostra, axis=0).astype(np.float32)
    u = ((np.arange(larg) - larg / 2) / (larg / 2)).astype(np.float32)
    v = ((np.arange(alt) - alt / 2) / (alt / 2)).astype(np.float32)
    base = legendre.legvander(v, graus - 1).astype(np.float32)
    linhas = np.arange(alt)
    usa = sempre.copy()
    fundo = np.zeros_like(mediana)
    luz = mediana @ LUMA
    for volta in range(voltas):
        conta = usa.sum(1)
        cheias = conta >= 40
        ys, xs = np.where(usa[::2, ::3])
        ys, xs = ys * 2, xs * 3
        lados = np.concatenate([base[ys] * u[xs, None], base[ys] * (u[xs, None] ** 2)], axis=1)
        for c in range(3):
            canal = mediana[..., c]
            r = (canal * usa).sum(1) / np.maximum(conta, 1)
            curva = 0.0
            for _ in range(3):
                r = np.interp(linhas, linhas[cheias], r[cheias]).astype(np.float32)
                coef, *_ = np.linalg.lstsq(lados, canal[ys, xs] - r[ys], rcond=None)
                a, b = base @ coef[:graus], base @ coef[graus:]
                curva = a[:, None] * u[None, :] + b[:, None] * (u[None, :] ** 2)
                r = ((canal - curva) * usa).sum(1) / np.maximum(conta, 1)
            r = np.interp(linhas, linhas[cheias], r[cheias]).astype(np.float32)
            fundo[..., c] = r[:, None] + curva
        razao = luz / np.maximum(fundo @ LUMA, 1.0)
        usa = sempre & (razao > 0.975)
        if avisa:
            avisa('    fundo, volta %d: %d pontos; claro/escuro em relação ao modelo (1%%, 50%%, 99%%): %.3f %.3f %.3f'
                  % ((volta + 1, int(usa.sum())) + tuple(np.percentile(razao[usa], [1, 50, 99]))))
    return fundo


# ---------------------------------------------------------------- recorte

def furos_do_corpo(alfa, escuro, e):
    """Furos pequenos e escuros fechados dentro do corpo: a pupila reflete o azul e a medida a toma por fundo.
    Fundo de verdade visto por um vão é azul claro, não escuro."""
    cheio = alfa >= 0.98
    furos = ndi.binary_fill_holes(cheio) & ~cheio
    marca, n = ndi.label(furos)
    if not n:
        return furos
    ids = np.arange(1, n + 1)
    pequeno = ndi.sum(furos, marca, ids) <= 60 * e * e
    sem_luz = ndi.mean(escuro, marca, ids) < 0.5
    return np.isin(marca, ids[pequeno & sem_luz])


def borrao(a, alfa, medida, escuro, atras, e, baixo, alto):
    """Borrão de movimento: faixa larga de pontos que não são pele certa nem fundo puro.

    Ali o ponto é mistura de pele com fundo, e a medida de azul não vê a mistura (pele amarelada + azul dá
    cinza). A transparência sai de quanto a cor do ponto andou na linha que vai do fundo (`atras`) até a pele
    vizinha; só vale onde a cor fica mesmo perto dessa linha, numa mancha inteira, e onde o ponto tem pelo menos
    o azul que a mistura teria (pele escura, na sombra, tem menos: é pele inteira). Devolve o alfa corrigido, a
    cor da pele para esses pontos, onde eles estão e a faixa larga inteira."""
    alt, larg = alfa.shape

    def azul(cor):
        return cor[..., 2] - np.maximum(cor[..., 0], cor[..., 1])

    # pele certa: inteira e bem longe do azul; em ponto escuro a medida (uma divisão) não vale, vale a diferença
    certo = (alfa >= 0.999) & ((medida < -0.35) | ((a @ LUMA < 70.0) & (azul(a) < -5.0)))
    duvida = (alfa > 0) & ~certo
    marca, n = ndi.label(duvida | (alfa <= 0))
    aberta = np.zeros(n + 1, bool)
    aberta[np.unique(marca[alfa <= 0])] = True                   # encosta no fundo...
    azulado = duvida & (medida > 0.10) & (escuro > 0.3)          # ...ou tem azul à vista (o da pupila é escuro)
    aberta[np.flatnonzero(np.bincount(marca[azulado], minlength=n + 1) >= 3)] = True
    aberta[0] = False
    duvida &= aberta[marca]
    miolo = ndi.binary_erosion(duvida, CRUZ, iterations=max(1, round(2 * e)))      # borda comum, fina, não entra
    larga = ndi.binary_dilation(miolo, CRUZ, iterations=max(1, round(4 * e))) & duvida
    mistura = np.zeros_like(larga)
    frente = np.zeros_like(a)
    if not larga.any():
        return alfa, frente, mistura, larga
    ys, xs = np.where(larga)
    m = int(round(40 * e))
    s = (slice(max(ys.min() - m, 0), min(ys.max() + m + 1, alt)), slice(max(xs.min() - m, 0), min(xs.max() + m + 1, larg)))
    a_, c, lg, atras = a[s], certo[s].astype(np.float32), larga[s].astype(np.float32), atras[s]
    ponto = a_ - atras
    lg_s = np.maximum(ndi.gaussian_filter(lg, 1.5 * e), 1e-3)
    cores = []
    for sigma in (4.0 * e, 12.0 * e):                            # a pele ao lado e a pele do membro inteiro
        w = ndi.gaussian_filter(c, sigma)
        cor = np.dstack([ndi.gaussian_filter(a_[..., k] * c, sigma) for k in range(3)]) / np.maximum(w, 1e-4)[..., None]
        _, (iy, ix) = ndi.distance_transform_edt(w < 0.02, return_indices=True)
        cores.append(cor[iy, ix])                                # longe de qualquer pele, a mais próxima

    melhor = None
    for cor in cores:
        d = cor - atras
        n2 = (d * d).sum(2)
        al = np.clip((ponto * d).sum(2) / np.maximum(n2, 1.0), 0.0, 1.0)
        erro = np.sqrt(((ponto - al[..., None] * d) ** 2).sum(2))
        erro = ndi.gaussian_filter(erro * lg, 1.5 * e) / lg_s
        erro = np.where(n2 > 70.0 ** 2, erro, 1e6)              # frente e fundo quase iguais: não dá para medir
        falta = al * azul(cor) + (1 - al) * azul(atras) - azul(a_)       # azul que a mistura teria e o ponto não tem
        falta = ndi.gaussian_filter(falta * lg, 1.5 * e) / lg_s
        if melhor is None:
            melhor = [erro, al, cor, falta]
        else:
            troca = erro < melhor[0]
            melhor = [np.where(troca, erro, melhor[0]), np.where(troca, al, melhor[1]),
                      np.where(troca[..., None], cor, melhor[2]), np.where(troca, falta, melhor[3])]
    erro, al, cor, falta = melhor
    al = np.clip((al - baixo) / (alto - baixo), 0.0, 1.0)
    marca, n = ndi.label(larga[s])
    boa = np.concatenate([[False], ndi.median(erro, marca, np.arange(1, n + 1)) < 25.0])[marca]
    vale = larga[s] & boa & (erro < 40.0) & (falta < 12.0) & (al < alfa[s])
    alfa = alfa.copy()
    alfa[s] = np.where(vale, al, alfa[s])
    mistura[s] = vale
    frente[s] = cor
    return alfa, frente, mistura, larga


def recorta(quadro, fundo, y_sombra, y_patas, baixo=0.08, alto=0.92):
    """Personagem e sombra de contato de um quadro, RGBA float32 (0..255) com a cor já multiplicada pelo alfa.

    y_sombra: linha a partir da qual o chão pode ter sombra (acima dela o fundo é parede, não chão).
    y_patas: linha que separa a crista (em cima) das patas, mãos e garras (embaixo), para o limite de azul; fora
    da imagem, vale em todo o corpo o limite da crista."""
    a = quadro.astype(np.float32)
    alt = a.shape[0]
    e = alt / 1080.0                                             # as medidas em pixels valem para 1080 linhas
    sobra = a[..., 2] - np.maximum(a[..., 0], a[..., 1])
    sobra_fundo = fundo[..., 2] - np.maximum(fundo[..., 0], fundo[..., 1])
    medida = sobra / np.maximum(a[..., 2], 1.0)
    puro = medida > 0.40                                         # fundo, com sombra ou sem
    # sombra funda: no chão, junto da sola, o azul quase some e a medida não vale. Ali é sombra o ponto escuro
    # que tem a cor do chão escurecido (fica a menos de 8 níveis dela); pele escura e borda de pata não têm
    luz = a @ LUMA
    chao = (np.arange(alt) >= y_sombra)[:, None]
    quanto_chao = (a * fundo).sum(2) / np.maximum((fundo * fundo).sum(2), 1.0)
    desvio = np.sqrt(((a - quanto_chao[..., None] * fundo) ** 2).sum(2))
    puro |= chao & (luz < 60.0) & (desvio < 8.0)
    # quanto o fundo está escurecido em cada ponto; nas bordas e atrás do personagem, a média do fundo vizinho.
    # Junto do fundo vale a média de bem perto, se for mais escura: debaixo da sola a sombra muda em poucos pixels.
    # Isso só na faixa do chão: a pupila também tem ponto escuro e azulado, e com essa média ela furava
    escuro = np.clip(luz / np.maximum(fundo @ LUMA, 1.0), 0.0, 1.3)
    peso = ndi.binary_erosion(puro, iterations=max(1, round(2 * e))).astype(np.float32)
    perto = ndi.gaussian_filter(peso, 5.0 * e)
    vizinho = np.where(perto > 1e-3, ndi.gaussian_filter(escuro * peso, 5.0 * e) / np.maximum(perto, 1e-3), 1.0)
    limpo = (puro & chao).astype(np.float32)
    junto = ndi.gaussian_filter(limpo, 1.5 * e)
    colado = ndi.gaussian_filter(escuro * limpo, 1.5 * e) / np.maximum(junto, 1e-4)
    vizinho = np.where(chao & (junto > 1e-3), np.minimum(vizinho, colado), vizinho)
    local = np.where(peso > 0, escuro, vizinho)
    alfa = 1.0 - sobra / np.maximum(local * sobra_fundo, 1.0)
    alfa = np.clip((alfa - baixo) / (alto - baixo), 0.0, 1.0)
    alfa[puro] = 0.0
    tapa = furos_do_corpo(alfa, escuro, e)
    alfa[tapa] = 1.0
    alfa, pele, mistura, larga = borrao(a, alfa, medida, escuro, local[..., None] * fundo, e, baixo, alto)
    # pontos soltos de "corpo" no meio da sombra funda são ruído do vídeo, não corpo: voltam a ser chão
    marca, n = ndi.label(alfa > 0)
    if n > 1:
        solto = np.concatenate([[False], np.bincount(marca.ravel(), minlength=n + 1)[1:] < 30 * e * e])[marca]
        alfa[solto] = 0.0
        mistura &= ~solto
        larga &= ~solto
    # cor da frente na borda: tira a parte do fundo, limita o azul e, onde há pele cheia ao lado, usa a cor dela
    cor = a.copy()
    borda = (alfa > 0) & (alfa < 1)
    ab = alfa[borda][:, None]
    cor[borda] = np.clip((a[borda] - (1 - ab) * (local[..., None] * fundo)[borda]) / np.maximum(ab, 0.05), 0, 255)
    teto = np.maximum(cor[..., 0], cor[..., 1])
    cor[..., 2] = np.where((borda | tapa) & (cor[..., 2] > teto), teto, cor[..., 2])
    miolo = ndi.binary_erosion(alfa >= 0.999, iterations=1)
    cheio = miolo.astype(np.float32)
    quanto = ndi.gaussian_filter(cheio, 1.6 * e)
    troca = (~miolo) & (alfa > 0) & (quanto > 0.02)
    for c in range(3):
        cor[..., c] = np.where(troca, ndi.gaussian_filter(cor[..., c] * cheio, 1.6 * e) / np.maximum(quanto, 1e-3),
                               cor[..., c])
    cor[mistura] = pele[mistura]
    # na faixa larga que sobra o azul é limitado. Das patas para baixo não passa de 80% do verde, que é a cor
    # da garra: borrada ou na beirada, sobre o azul, ela ficaria lilás. Acima (a crista da cabeça e das costas)
    # o limite é 95% do verde: as contas creme da crista têm de 85% a 100%, e com 80% saíam amareladas (com
    # 95% as mais brancas ainda perdem uns poucos níveis de azul, o que não se vê; sem limite nenhum voltavam
    # pontas lilás nos cones das costas). A passagem de um limite para o outro é suave, em 3% da altura, entre
    # a crista e os espinhos do papo; nessa altura o limite só alcança a ponta clara do lábio de baixo
    das_patas = np.clip((np.arange(alt) - y_patas) / (0.03 * alt) + 0.5, 0.0, 1.0)[:, None].astype(np.float32)
    teto_azul = (0.8 + 0.15 * (1.0 - das_patas)) * cor[..., 1]
    cor[..., 2] = np.where(larga, np.minimum(cor[..., 2], teto_azul), cor[..., 2])
    # sombra de contato: só no chão, só as manchas que têm um miolo forte (o resto é textura do fundo). Debaixo
    # da beirada do corpo vale a sombra do chão encostado (a média dos vizinhos clarearia o contato)
    # (onde não há corpo nenhum vale o escuro do próprio ponto, mesmo que a medida de azul não o dê por fundo puro:
    # um véu de borrão sobre fundo claro não pode herdar a sombra dos vizinhos)
    proprio = np.where(puro, 1.0, np.clip(1.0 - alfa / 0.25, 0.0, 1.0))
    bruta = np.clip(1.0 - (proprio * escuro + (1 - proprio) * vizinho), 0.0, 1.0)
    longe, (iy, ix) = ndi.distance_transform_edt(~puro, return_indices=True)
    bruta = np.where((~puro) & (longe <= 3.0 * e), np.maximum(bruta, bruta[iy, ix]), bruta)
    # alisa só com os pontos em que a sombra se conhece (fora do corpo e na beirada dele): o miolo do corpo, onde
    # ela não existe, não pode clarear a sombra dos pontos meio transparentes encostados nele
    sabe = ((alfa < 0.999) | (longe <= 3.0 * e)).astype(np.float32)
    quanto_sabe = ndi.gaussian_filter(sabe, 1.5 * e)
    sombra = np.where(quanto_sabe > 0.05, ndi.gaussian_filter(bruta * sabe, 1.5 * e) / np.maximum(quanto_sabe, 0.05), 0.0)
    sombra *= np.clip((np.arange(alt) - y_sombra) / (20.0 * e), 0.0, 1.0)[:, None].astype(np.float32)
    sombra = np.clip((sombra - 0.03) / 0.97, 0.0, 1.0)
    rotulo, n = ndi.label(sombra > 0)
    if n:
        forte = ndi.maximum(sombra, rotulo, index=np.arange(1, n + 1))
        sombra *= np.concatenate([[0.0], (forte >= 0.18).astype(np.float32)])[rotulo]
    t = np.clip(sombra / 0.10, 0.0, 1.0)
    sombra = sombra * t * t * (3 - 2 * t)                        # o véu muito fraco some aos poucos, sem degrau
    total = alfa + (1 - alfa) * sombra
    return np.dstack([cor * alfa[..., None], total * 255.0]).astype(np.float32), alfa


def linha_dos_pes(q):
    """A linha mais baixa que o corpo alcança em todos os quadros."""
    return max(int(np.where((chave(quadro) < 0.0).any(1))[0].max()) for quadro in q[::3])


def recorta_video(nome, avisa):
    """Todos os quadros recortados: cor multiplicada pelo alfa, (n, alt, larg, 4) uint8, e o alfa só do corpo."""
    q = le_video(os.path.join(ORIG, 'chao-%s.mp4' % nome))
    avisa('  %s: %d quadros de %d x %d' % (nome, q.shape[0], q.shape[2], q.shape[1]))
    fundo = modelo_do_fundo(q, avisa=avisa)
    pes = linha_dos_pes(q)
    y_sombra = pes - round(0.072 * q.shape[1])
    y_patas = pes - round(0.24 * q.shape[1])
    avisa('    linha dos pés: %d; sombra a partir da linha %d; patas a partir da linha %d' % (pes, y_sombra, y_patas))
    cor = np.zeros(q.shape[:3] + (4,), np.uint8)
    corpo = np.zeros(q.shape[:3], np.uint8)
    for i, quadro in enumerate(q):
        rgba, alfa = recorta(quadro, fundo, y_sombra, y_patas)
        cor[i] = np.clip(rgba + 0.5, 0, 255).astype(np.uint8)
        corpo[i] = np.clip(alfa * 255 + 0.5, 0, 255).astype(np.uint8)
    return cor, corpo


# ---------------------------------------------------------------- laço

def centro(corpo):
    """Centro de massa do corpo em cada quadro (x, y)."""
    n, alt, larg = corpo.shape
    xs, ys = np.arange(larg, dtype=np.float64), np.arange(alt, dtype=np.float64)
    saida = np.zeros((n, 2))
    for i in range(n):
        m = corpo[i].astype(np.float64)
        saida[i] = (m.sum(0) * xs).sum() / m.sum(), (m.sum(1) * ys).sum() / m.sum()
    return saida


def acha_passo(cor, c, minimo=40):
    """Os dois quadros mais parecidos com pelo menos `minimo` quadros entre eles, depois de alinhar para os
    lados pelo centro do corpo (na vertical não: o chão é fixo): é um passo inteiro, as quatro patas voltam ao
    mesmo lugar. Devolve (i, j, diferença)."""
    pequeno = cor[:, ::4, ::4].astype(np.float32)
    n = len(pequeno)
    melhor = None
    for i in range(FUNDE_ANDAR, n - minimo):                   # antes de i têm de existir os quadros da fusão
        for j in range(i + minimo, n):
            dx = (c[j, 0] - c[i, 0]) / 4
            outro = ndi.shift(pequeno[j], (0, -dx, 0), order=1, mode='constant')
            d = float(np.abs(pequeno[i] - outro).mean())
            if melhor is None or d < melhor[2]:
                melhor = (i, j, d)
    return melhor


def janela(quadro, caixa, tamanho):
    """Recorte de `caixa` (x0, y0, x1, y1, com fração de pixel) reduzido para `tamanho`, canal a canal.
    O que cai fora do quadro é transparente."""
    alt, larg = quadro.shape[:2]
    cima, esq = max(160, int(np.ceil(-caixa[1])) + 16), max(160, int(np.ceil(-caixa[0])) + 16)
    baixo, dir_ = max(160, int(np.ceil(caixa[3] - alt)) + 16), max(160, int(np.ceil(caixa[2] - larg)) + 16)
    cheio = np.pad(quadro, ((cima, baixo), (esq, dir_), (0, 0))).astype(np.float32)
    caixa = (caixa[0] + esq, caixa[1] + cima, caixa[2] + esq, caixa[3] + cima)
    canais = [Image.fromarray(cheio[..., c]).resize(tamanho, Image.LANCZOS, box=caixa) for c in range(4)]
    return np.clip(np.dstack([np.asarray(c) for c in canais]), 0, 255)


def claro(pm):
    """Luminosidade do quadro sobre branco, de 0 a 1 (o contorno do corpo fica bem marcado)."""
    return ((pm[..., :3] @ LUMA) + 255.0 * (1 - pm[..., 3] / 255.0)) / 255.0


def puxa(pm, vy, vx):
    """O quadro com cada ponto buscado em (y + vy, x + vx)."""
    yy, xx = np.mgrid[0:pm.shape[0], 0:pm.shape[1]].astype(np.float32)
    return np.dstack([ndi.map_coordinates(pm[..., c], [yy + vy, xx + vx], order=3, mode='constant')
                      for c in range(4)])


def fluxo(a, b):
    """Para onde foi, em `b`, cada ponto de `a` (vy, vx): puxa(b, vy, vx) fica igual a `a`."""
    return optical_flow_tvl1(claro(a), claro(b), attachment=30, tightness=0.3, num_warp=10, num_iter=20)


def para_fora(v, u, dentro, e):
    """Fora do contorno o fundo é liso e o fluxo não diz nada: ali vale o do ponto mais próximo do corpo.
    Sem isso, o que está logo fora do contorno de um quadro busca um pedaço do corpo do outro (uma casca)."""
    longe, (iy, ix) = ndi.distance_transform_edt(~dentro, return_indices=True)
    p = np.clip(2.0 - longe / (22.0 * e), 0.0, 1.0)             # inteiro até 22 px do corpo, zero a 44 px
    v2 = p * v[iy, ix] + (1 - p) * v
    u2 = p * u[iy, ix] + (1 - p) * u
    return (np.where(dentro, v2, ndi.gaussian_filter(v2, 2.4 * e)),
            np.where(dentro, u2, ndi.gaussian_filter(u2, 2.4 * e)))


def manchas(mapa, limite, area):
    """Onde `mapa` passa de `limite` em manchas de pelo menos `area` pontos (manchinhas não contam)."""
    marca, n = ndi.label(mapa > limite)
    if not n:
        return np.zeros(mapa.shape, np.float32)
    tamanho = ndi.sum(np.ones(mapa.shape), marca, np.arange(1, n + 1))
    return np.isin(marca, 1 + np.flatnonzero(tamanho >= area)).astype(np.float32)


def emenda(atuais, anteriores, e):
    """Os últimos quadros do passo (`atuais`) levados, aos poucos, à pose dos mesmos quadros um passo antes.

    Para cada par, mede para onde cada ponto do quadro atual foi no anterior (fluxo óptico) e leva os dois
    desenhos ao ponto intermediário antes de misturar; misturar sem isso deixa cauda e patas duplicadas.
    Onde as duas poses não casam nem depois de alinhadas, a mistura rasgaria o desenho: na cor (a pata que num
    passo já pousou e no outro ainda desce) ou no contorno (o vão da pinça que abre num passo e no outro não).
    Ali a emenda espera, com passagem suave em volta, e o caminho até a pose do passo anterior é dividido
    igualmente entre os quadros em que as poses casam naquele ponto: todos os quadros, no corpo quase inteiro;
    só os últimos, onde elas demoram a casar. `e` é o tamanho do desenho em relação ao vídeo (as medidas em
    pixels valem para o vídeo). Devolve os quadros e, de cada um, quantos pontos ficaram fora da emenda."""
    fluxos, fora = [], []
    lado = 2 * int(round(38 * e)) + 1
    for a, b in zip(atuais, anteriores):
        v, u = para_fora(*fluxo(a, b), a[..., 3] > 128, e)
        levado = puxa(b, v, u)                                  # b levado até a: deve dar a
        cor = manchas(ndi.gaussian_filter(np.abs(claro(levado) - claro(a)), 3.2 * e), 0.08, 250 * e * e)
        contorno = manchas(ndi.gaussian_filter(np.abs(levado[..., 3] - a[..., 3]) / 255.0, 1.6 * e), 0.35, 20 * e * e)
        ruim = ndi.maximum_filter(np.maximum(cor, contorno), lado)                 # com folga em volta
        fora.append(np.clip(1.5 * ndi.gaussian_filter(ruim, 12.5 * e), 0.0, 1.0))
        fluxos.append((v, u))
    for k in range(len(fora) - 2, -1, -1):                     # o que não casa num quadro não casa nos de antes
        fora[k] = np.maximum(fora[k], fora[k + 1])
    casa = np.cumsum([1 - f for f in fora], axis=0)            # em quantos quadros, até cada um, as poses casam ali
    saida = []
    for k, (a, b, (v, u)) in enumerate(zip(atuais, anteriores, fluxos)):
        peso = casa[k] / (casa[-1] + 1.0)                      # onde casam sempre: 1/9, 2/9, ... 8/9
        p = peso[..., None]
        meio = (1 - p) * puxa(a, -peso * v, -peso * u) + p * puxa(b, (1 - peso) * v, (1 - peso) * u)
        saida.append(np.clip(meio, 0, 255))
    return saida, [int((f > 0.5).sum()) for f in fora]


def fecha_parado(parado, e):
    """O laço parado: recebe os quadros do vídeo (o último quase repete o primeiro) e devolve todos menos o
    último, com os FUNDE_PARADO finais levados ao primeiro quadro.

    O vídeo não fecha exatamente: do último para o primeiro quadro o desenho sai do lugar (até uns 2 pixels) e
    muda um pouco de cor. Primeiro o lugar: cada ponto anda, aos poucos, o caminho que falta (fluxo óptico).
    Depois a cor: o que sobra de diferença, já alinhado, entra aos poucos; a parte suave em todos os quadros,
    o desenho fino só nos DETALHE_PARADO últimos, quando a cabeça e a cauda já voltaram ao lugar (antes disso
    ele cairia sobre o desenho errado). `e` é o tamanho do desenho em relação ao vídeo. Devolve os quadros e o
    tamanho do desencontro, em pixels."""
    n = len(parado) - 1
    v, u = fluxo(parado[0], parado[n])
    resto = parado[0] - puxa(parado[n], v, u)
    suave = np.dstack([ndi.gaussian_filter(resto[..., c], 4.7 * e) for c in range(4)])
    saida = list(parado[:n])
    for k in range(1, FUNDE_PARADO + 1):
        t = n - FUNDE_PARADO + k - 1
        peso = k / (FUNDE_PARADO + 1.0)
        fino = max(0, k - (FUNDE_PARADO - DETALHE_PARADO)) / (DETALHE_PARADO + 1.0)
        saida[t] = np.clip(puxa(parado[t], peso * v, peso * u) + peso * suave + fino * (resto - suave), 0, 255)
    corpo = parado[0][..., 3] > 128
    return saida, float(np.median(np.hypot(v, u)[corpo])), float(np.hypot(v, u)[corpo].max())


# ---------------------------------------------------------------- chão

def pes_no_chao(corpo, pes, zona=58, minimo=25):
    """Trechos de colunas em que o corpo chega perto do chão num quadro: (x0, x1, linha do chão do trecho).
    As patas do fundo pisam mais alto na imagem que as de perto; cada trecho tem a sua linha."""
    m = corpo > 127
    topo = pes - zona
    sub = m[topo:pes + 4]
    tem = sub.any(0)
    baixo = np.where(tem, topo + sub.shape[0] - 1 - np.argmax(sub[::-1], axis=0), -1)
    marca, n = ndi.label(ndi.binary_closing(tem, iterations=2))
    saida = []
    for k in range(1, n + 1):
        xs = np.flatnonzero((marca == k) & tem)
        if len(xs) >= minimo:
            saida.append((int(xs[0]), int(xs[-1]) + 1, int(np.percentile(baixo[xs], 95))))
    return saida


def passo_dos_pes(cor, corpo, pes, t, limite=(-18, 8), alto=18):
    """De cada pé perto do chão no quadro t: (quanto andou até o quadro t + 1, em pixels com fração; largura;
    erro do casamento). Compara a faixa de baixo do pé (desenho e contorno) deslocada para os lados."""
    saida = []
    for x0, x1, linha in pes_no_chao(corpo[t], pes):
        x0, x1 = max(x0 - 3, 0), min(x1 + 3, corpo.shape[2])
        if x0 + limite[0] < 0 or x1 + limite[1] > corpo.shape[2]:
            continue
        s = slice(linha - alto, linha + 4)
        la, ma = cor[t, s].astype(np.float32)[..., :3] @ LUMA, corpo[t, s].astype(np.float32) / 255.0
        lb, mb = cor[t + 1, s].astype(np.float32)[..., :3] @ LUMA, corpo[t + 1, s].astype(np.float32) / 255.0
        ref, peso = la[:, x0:x1], ma[:, x0:x1]
        erros = np.array([(((ref - lb[:, x0 + d:x1 + d]) ** 2).sum()
                           + 0.25 * 255.0 ** 2 * ((peso - mb[:, x0 + d:x1 + d]) ** 2).sum()) / max(peso.sum(), 1.0)
                          for d in range(limite[0], limite[1] + 1)])
        m = int(erros.argmin())
        fracao = 0.0
        if 0 < m < len(erros) - 1:                             # o mínimo entre dois pixels, por parábola
            antes, aqui, depois = erros[m - 1], erros[m], erros[m + 1]
            fracao = 0.5 * (antes - depois) / max(antes - 2 * aqui + depois, 1e-6)
        saida.append((limite[0] + m + fracao, x1 - x0, float(np.sqrt(erros[m]))))
    return saida


def velocidade_do_chao(cor, corpo, pes, t0, t1):
    """Quanto o chão anda no vídeo de cada quadro t0..t1-1 para o seguinte (pixels; negativo = para trás).

    O chão é liso e não dá para medir nele; mede-se nos pés encostados, que andam junto com ele. Pé no ar ou
    pousando casa mal (erro alto) e fica de fora; entre os que sobram vale a mediana, com peso para os pés
    mais largos e de melhor casamento. A medida é levemente alisada no tempo (o corpo não dá trancos)."""
    bruto = np.full(t1 - t0, np.nan)
    for t in range(t0, t1):
        bons = [p for p in passo_dos_pes(cor, corpo, pes, t) if p[2] <= 50.0]
        if not bons:
            continue
        d = np.array([p[0] for p in bons])
        w = np.array([p[1] / max(p[2], 5.0) ** 2 for p in bons])
        ordem = np.argsort(d)
        soma = np.cumsum(w[ordem])
        bruto[t - t0] = d[ordem][np.searchsorted(soma, soma[-1] / 2.0)]
    falta = ~np.isfinite(bruto)
    if falta.all():
        return np.zeros(len(bruto))
    bruto[falta] = np.interp(np.flatnonzero(falta), np.flatnonzero(~falta), bruto[~falta])
    return np.convolve(np.pad(bruto, 1, mode='edge'), [0.25, 0.5, 0.25], mode='valid')


# ---------------------------------------------------------------- saída

def reta(pm):
    """De cor multiplicada pelo alfa (float) para RGBA comum, uint8.

    Em ponto quase transparente a cor que sai da divisão pelo alfa é ruído (qualquer resto da redução de tamanho
    vira uma cor forte), e no vídeo esse ruído contamina a cor dos pontos vizinhos. Ali vale a cor dos vizinhos
    mais opacos; e ponto meio transparente nenhum fica mais azul que vermelho ou verde (o personagem não tem
    essa cor, e a sombra é preta)."""
    alfa = pm[..., 3:4]
    cor = pm[..., :3] * 255.0 / np.maximum(alfa, 1e-3)
    perto = [ndi.gaussian_filter(pm[..., c], 1.5) for c in range(4)]
    vizinha = np.dstack(perto[:3]) * 255.0 / np.maximum(perto[3], 1e-3)[..., None]
    conta = np.clip(alfa / 48.0, 0.0, 1.0)
    cor = np.clip(conta * cor + (1 - conta) * vizinha, 0.0, 255.0)
    cor[..., 2] = np.where(alfa[..., 0] < 254.5, np.minimum(cor[..., 2], np.maximum(cor[..., 0], cor[..., 1])), cor[..., 2])
    cor = np.where(alfa >= 0.5, cor, 0)                                # alfa que arredonda para 0: sem cor
    return np.clip(np.dstack([cor, alfa]) + 0.5, 0, 255).astype(np.uint8)


def sobre(pm, cor):
    """O quadro (cor multiplicada pelo alfa) sobre uma cor lisa, RGB uint8."""
    return np.clip(pm[..., :3] + np.array(cor, np.float32) * (1 - pm[..., 3:4] / 255.0) + 0.5, 0, 255).astype(np.uint8)


def grava_webm(quadros, caminho):
    alt, larg = quadros[0].shape[:2]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '%dx%d' % (larg, alt),
                    '-framerate', str(FPS), '-i', '-', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '22',
                    '-b:v', '0', '-auto-alt-ref', '0', '-threads', '1', '-an',
                    '-fflags', '+bitexact', caminho],      # sem identificador aleatório: o arquivo sai sempre igual
                   input=b''.join(q.tobytes() for q in quadros), check=True)


def grava_webp(quadros, caminho):
    imagens = [Image.fromarray(q) for q in quadros]
    tempos = [42 if k % 3 else 41 for k in range(len(imagens))]          # 41 + 42 + 42 ms = 3 quadros a 24 por segundo
    imagens[0].save(caminho, save_all=True, append_images=imagens[1:], duration=tempos, loop=0, quality=82,
                    method=4, alpha_quality=100)


def reduz(pm, tamanho):
    """O quadro (cor multiplicada pelo alfa, float) em outro tamanho."""
    canais = [Image.fromarray(pm[..., c].astype(np.float32)).resize(tamanho, Image.LANCZOS) for c in range(4)]
    return np.clip(np.dstack([np.asarray(c) for c in canais]), 0, 255)


def grava_mp4(quadros, caminho, tamanho):
    """Grava os quadros (RGB uint8, um de cada vez: podem vir de um gerador) em MP4; `tamanho` = (largura, altura)."""
    ffmpeg = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % tamanho,
                               '-framerate', str(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17',
                               '-preset', 'slow', '-threads', '1', '-movflags', '+faststart', '-an', caminho],
                              stdin=subprocess.PIPE)
    for q in quadros:
        ffmpeg.stdin.write(q.tobytes())
    ffmpeg.stdin.close()
    if ffmpeg.wait():
        raise RuntimeError('o ffmpeg não conseguiu gravar ' + caminho)


def atravessa(quadros, por_quadro, voltas=4, tela=(1920, 540), margem=40):
    """O laço andando numa tela larga, cada quadro `por_quadro` pixels (do laço) à frente do anterior: o camaleão
    atravessa o chão, e dá para ver que as patas apoiadas não patinam. Ele aparece no maior tamanho em que o
    caminho inteiro cabe na tela, com `margem` pixels (do laço) de cada lado. Entrega um quadro de cada vez."""
    alt, larg = quadros[0].shape[:2]
    n = voltas * len(quadros)
    caminho = larg + por_quadro * (n - 1)                            # do começo do primeiro quadro ao fim do último
    fator = min(tela[0] / (caminho + 2.0 * margem), tela[1] / float(alt))
    larg_t, alt_t = tela[0] / fator, tela[1] / fator                 # a tela, medida em pixels do laço
    x0 = (larg_t - caminho) / 2.0
    y0 = (alt_t - alt) / 2.0
    for f in range(n):
        x = x0 + por_quadro * f
        yield janela(quadros[f % len(quadros)], (-x, -y0, larg_t - x, alt_t - y0), tela)


# ---------------------------------------------------------------- imagem parada

def imagem_no_chao(avisa):
    """O padrão do corpo sem lápis: a imagem do gerador recortada, com a sombra de contato."""
    a = np.asarray(Image.open(os.path.join(ORIG, 'adulto-chao.png')).convert('RGB'))
    fundo = modelo_do_fundo(a[None], passo=1, avisa=avisa)
    pes = linha_dos_pes(a[None])
    # a imagem não tem borrão de movimento: nela vale no corpo todo o limite de azul da crista (a linha das patas
    # fica fora da imagem), e a garra da mão erguida sai com o creme do gerador
    pm, alfa = recorta(a, fundo, pes - round(0.072 * a.shape[0]), 2 * a.shape[0])
    ys, xs = np.where(pm[..., 3] > 2)
    m = 24
    x0, x1 = max(xs.min() - m, 0), min(xs.max() + m + 1, a.shape[1])
    y0, y1 = max(ys.min() - m, 0), min(ys.max() + m + 1, a.shape[0])
    saida = reta(pm[y0:y1, x0:x1])
    Image.fromarray(saida).save(os.path.join(IMG, 'adulto-chao.png'), optimize=True)
    avisa('  adulto-chao.png: %d x %d; corpo de %d x %d' % (saida.shape[1], saida.shape[0],
          np.ptp(np.where((alfa > 0.5).any(0))[0]) + 1, np.ptp(np.where((alfa > 0.5).any(1))[0]) + 1))


# ---------------------------------------------------------------- tudo

def principal():
    def avisa(*t):
        print(*t, flush=True)

    os.makedirs(SAIDA, exist_ok=True)
    os.makedirs(IMG, exist_ok=True)
    avisa('Imagem no chão')
    imagem_no_chao(avisa)

    avisa('Recorte dos vídeos')
    cor_p, corpo_p = recorta_video('parado', avisa)
    cor_a, corpo_a = recorta_video('andar', avisa)
    alt, larg = cor_p.shape[1:3]

    avisa('Passo da caminhada')
    c_a = centro(corpo_a)
    i, j, d = acha_passo(cor_a, c_a)
    passo = j - i
    andou = c_a[j, 0] - c_a[i, 0]                              # o que o corpo andou no vídeo durante o passo
    pes = max(int(np.where((corpo_a[t] > 127).any(1))[0].max()) for t in range(i, j))
    chao = velocidade_do_chao(cor_a, corpo_a, pes, i - FUNDE_ANDAR, j)
    velocidade = (andou - chao[FUNDE_ANDAR:].sum()) / passo    # do corpo em relação ao chão, por quadro
    lugar = np.concatenate([[0.0], np.cumsum(chao)])           # onde está o chão em cada quadro, desde i - FUNDE_ANDAR
    avisa('  quadros %d e %d (passo de %d quadros, %.2f s); diferença %.2f' % (i + 1, j + 1, passo, passo / FPS, d))
    avisa('  no vídeo, durante o passo, o corpo andou %.1f px e o chão %.1f px: %.3f px por quadro de um em relação'
          ' ao outro; de quadro para quadro o chão anda de %.2f a %.2f px'
          % (andou, chao[FUNDE_ANDAR:].sum(), velocidade, chao[FUNDE_ANDAR:].max(), chao[FUNDE_ANDAR:].min()))

    def onde(t):
        """Deslocamento, para os lados, do quadro t do vídeo andando: o chão passa a andar sempre `velocidade`
        para trás, e o quadro j (fim do passo) cai em cima do quadro i (o começo)."""
        return andou - (lugar[t - i + FUNDE_ANDAR] - lugar[FUNDE_ANDAR]) - velocidade * (t - i)

    fora_da_reta = np.array([onde(t) - andou * (j - t) / passo for t in range(i, j + 1)])
    avisa('  em relação a um deslocamento em linha reta, o corpo fica de %.1f px atrás a %.1f px à frente'
          % (-fora_da_reta.min(), fora_da_reta.max()))

    # quadro comum aos dois laços: tudo o que aparece (corpo e sombra), com folga, em tamanho par
    x0, y0, x1, y1 = larg, alt, 0, 0
    for quadros, desloca in ((cor_p, lambda t: 0.0), (cor_a[i - FUNDE_ANDAR:j], lambda t: onde(t + i - FUNDE_ANDAR))):
        for t, quadro in enumerate(quadros):
            ys, xs = np.where(quadro[..., 3] > 2)
            dx = desloca(t)
            x0, x1 = min(x0, xs.min() + dx), max(x1, xs.max() + dx)
            y0, y1 = min(y0, ys.min()), max(y1, ys.max())
    folga = 20
    x0, y0 = int(np.floor(x0 - folga)), int(np.floor(y0 - folga))
    larg_q = int(np.ceil((x1 + folga - x0) / 12.0)) * 12       # múltiplo de 12: reduz para 2/3 e fica par
    alt_q = int(np.ceil((y1 + folga - y0) / 12.0)) * 12
    x0 = max(0, min(x0 - (larg_q - int(np.ceil(x1 + folga - x0))) // 2, larg - larg_q))
    escala = LARGURA / larg_q
    tamanho = (LARGURA, int(round(alt_q * escala / 2)) * 2)
    avisa('  quadro comum: %d x %d a partir de (%d, %d) no vídeo; laços em %d x %d' % (larg_q, alt_q, x0, y0, *tamanho))

    def tira(quadro, dx=0.0):
        return janela(quadro, (x0 - dx, y0, x0 - dx + larg_q, y0 + alt_q), tamanho)

    avisa('Laço parado')
    n = len(cor_p) - 1                                         # o último quadro quase repete o primeiro
    parado = [tira(cor_p[t]) for t in range(n + 1)]
    vizinhos = np.median([np.abs(parado[t + 1] - parado[t]).mean() for t in range(0, n, 7)])
    avisa('  diferença entre o primeiro e o último quadro do vídeo: %.2f (entre vizinhos: %.2f)'
          % (np.abs(parado[0] - parado[n]).mean(), vizinhos))
    parado, meio, maior = fecha_parado(parado, escala)
    avisa('  do último para o primeiro quadro o desenho sai do lugar %.2f px (mediana no corpo; no máximo %.2f);'
          ' depois do fecho, do último quadro do laço para o primeiro: %.2f' % (meio, maior, np.abs(parado[0] - parado[-1]).mean()))

    avisa('Laço andando')
    andar = [tira(cor_a[t], onde(t)) for t in range(i, j)]
    antes = [tira(cor_a[t - passo], onde(t - passo)) for t in range(j - FUNDE_ANDAR, j)]
    andar[-FUNDE_ANDAR:], fora = emenda(andar[-FUNDE_ANDAR:], antes, escala)
    avisa('  emenda nos últimos %d quadros; pontos que ficaram fora dela, quadro a quadro: %s'
          % (FUNDE_ANDAR, ', '.join(str(f) for f in fora)))
    por_quadro = velocidade * escala
    avisa('  para os pés não patinarem, o laço deve avançar %.2f px por quadro (%.0f px por passo, %.0f%% da largura'
          ' do quadro)' % (por_quadro, por_quadro * passo, 100 * por_quadro * passo / LARGURA))

    guarda = os.environ.get('MASCOTE_QUADROS')                 # pasta opcional: os dois laços sem compressão, para o
    if guarda:                                                 # suaviza.py (cor multiplicada pelo alfa, 0 a 255)
        os.makedirs(guarda, exist_ok=True)
        np.save(os.path.join(guarda, 'parado.npy'), np.asarray(parado, np.float32))
        np.save(os.path.join(guarda, 'andar.npy'), np.asarray(andar, np.float32))
    menor = (LARGURA_WEBP, int(round(tamanho[1] * LARGURA_WEBP / tamanho[0] / 2)) * 2)
    medidas = dict(quadros_por_segundo=FPS, largura=tamanho[0], altura=tamanho[1], largura_webp=menor[0],
                   altura_webp=menor[1], linha_dos_pes=round((pes - y0) * escala, 1), escala_do_video=round(escala, 4))
    for nome, quadros, extra in (('parado', parado, {}),
                                 ('andar', andar, dict(quadros_do_video=[i + 1, j],
                                                       avanco_por_quadro_px=round(por_quadro, 3),
                                                       avanco_por_passo_px=round(por_quadro * passo, 1)))):
        grava_webm([reta(q) for q in quadros], os.path.join(SAIDA, nome + '.webm'))
        grava_webp([reta(reduz(q, menor)) for q in quadros], os.path.join(SAIDA, nome + '.webp'))
        voltas = 2 if nome == 'parado' else 4
        grava_mp4((sobre(q, PAPEL) for _ in range(voltas) for q in quadros), os.path.join(SAIDA, 'previa-%s.mp4' % nome),
                  tamanho)
        medidas[nome] = dict(quadros=len(quadros), segundos=round(len(quadros) / FPS, 3), **extra)
        avisa('  %s: %d quadros, %.2f s' % (nome, len(quadros), len(quadros) / FPS))
        for fim in ('.webm', '.webp'):
            avisa('    %s%s: %.0f KB' % (nome, fim, os.path.getsize(os.path.join(SAIDA, nome + fim)) / 1024))
    Image.fromarray(reta(parado[0])).save(os.path.join(SAIDA, 'parado.png'), optimize=True)
    avisa('  parado.png: o primeiro quadro do laço parado, %d x %d' % tamanho)
    tela, passos = (1920, 540), 4
    grava_mp4((sobre(q, PAPEL) for q in atravessa(andar, por_quadro, passos, tela)),
              os.path.join(SAIDA, 'previa-atravessando.mp4'), tela)
    avisa('  previa-atravessando.mp4: %d passos, %d quadros, %.2f s, %d x %d'
          % (passos, passos * len(andar), passos * len(andar) / FPS, *tela))
    with open(os.path.join(SAIDA, 'medidas.json'), 'w', encoding='utf-8') as f:
        json.dump(medidas, f, ensure_ascii=False, indent=1)
        f.write('\n')
    return 0


if __name__ == '__main__':
    sys.exit(principal())

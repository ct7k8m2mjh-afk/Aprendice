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
     sai dessa medida, e a cor da borda vem da pele vizinha de dentro (sem fio azul).
  3. Sombra. O que o chão escurece em relação ao modelo vira uma sombra preta, transparente, só junto aos pés.
  4. Laço. Parado: o vídeo abre e fecha no mesmo quadro; a pequena diferença que sobra é diluída nos últimos
     quadros. Andando: o programa acha os dois quadros mais parecidos com um passo inteiro entre eles, tira o
     deslocamento que o corpo ganhou no caminho (ele anda sem sair do lugar) e, nos últimos quadros, leva o
     desenho aos poucos à pose do passo anterior, seguindo o movimento de cada ponto (fluxo óptico). Onde as
     duas poses não casam (uma pata que ainda desce), a emenda espera o quadro em que elas casam.
  5. Saída. Os dois laços no mesmo quadro (mesmo tamanho, mesmo chão), em WebM (1120 px de largura) e em
     WebP (800 px) com transparência, uma prévia em MP4 sobre o papel do site e medidas.json.

Precisa de: numpy, scipy, scikit-image, pillow e do ffmpeg instalado. Leva cerca de 7 minutos.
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
FUNDE_PARADO = 10                # quadros finais do laço parado em que a diferença do fecho é diluída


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

def recorta(quadro, fundo, y_sombra, baixo=0.08, alto=0.92):
    """Personagem e sombra de contato de um quadro, RGBA float32 (0..255) com a cor já multiplicada pelo alfa.

    y_sombra: linha a partir da qual o chão pode ter sombra (acima dela o fundo é parede, não chão)."""
    a = quadro.astype(np.float32)
    alt = a.shape[0]
    e = alt / 1080.0                                             # as medidas em pixels valem para 1080 linhas
    sobra = a[..., 2] - np.maximum(a[..., 0], a[..., 1])
    sobra_fundo = fundo[..., 2] - np.maximum(fundo[..., 0], fundo[..., 1])
    puro = sobra / np.maximum(a[..., 2], 1.0) > 0.40             # fundo, com sombra ou sem
    # sombra funda: no chão, junto da sola, o azul quase some; ponto escuro que não puxa para o verde nem para
    # o vermelho é sombra, não corpo (a medida de azul não vale em ponto quase preto)
    luz = a @ LUMA
    chao = (np.arange(alt) >= y_sombra)[:, None]
    puro |= chao & (luz < 60.0) & (sobra >= -3.0)
    # quanto o fundo está escurecido em cada ponto; nas bordas e atrás do personagem, a média do fundo vizinho
    escuro = np.clip(luz / np.maximum(fundo @ LUMA, 1.0), 0.0, 1.3)
    peso = ndi.binary_erosion(puro, iterations=max(1, round(2 * e))).astype(np.float32)
    perto = ndi.gaussian_filter(peso, 5.0 * e)
    vizinho = np.where(perto > 1e-3, ndi.gaussian_filter(escuro * peso, 5.0 * e) / np.maximum(perto, 1e-3), 1.0)
    local = np.where(peso > 0, escuro, vizinho)
    alfa = 1.0 - sobra / np.maximum(local * sobra_fundo, 1.0)
    alfa = np.clip((alfa - baixo) / (alto - baixo), 0.0, 1.0)
    alfa[puro] = 0.0
    # cor da frente na borda: tira a parte do fundo, limita o azul e, onde há pele cheia ao lado, usa a cor dela
    cor = a.copy()
    borda = (alfa > 0) & (alfa < 1)
    ab = alfa[borda][:, None]
    cor[borda] = np.clip((a[borda] - (1 - ab) * (local[..., None] * fundo)[borda]) / np.maximum(ab, 0.05), 0, 255)
    teto = np.maximum(cor[..., 0], cor[..., 1])
    cor[..., 2] = np.where(borda & (cor[..., 2] > teto), teto, cor[..., 2])
    miolo = ndi.binary_erosion(alfa >= 0.999, iterations=1)
    cheio = miolo.astype(np.float32)
    quanto = ndi.gaussian_filter(cheio, 1.6 * e)
    troca = (~miolo) & (alfa > 0) & (quanto > 0.02)
    for c in range(3):
        cor[..., c] = np.where(troca, ndi.gaussian_filter(cor[..., c] * cheio, 1.6 * e) / np.maximum(quanto, 1e-3),
                               cor[..., c])
    # sombra de contato: só no chão, só as manchas que têm um miolo forte (o resto é textura do fundo)
    sombra = ndi.gaussian_filter(np.clip(1.0 - np.where(puro, escuro, vizinho), 0.0, 1.0), 1.5 * e)
    sombra *= np.clip((np.arange(alt) - y_sombra) / (20.0 * e), 0.0, 1.0)[:, None].astype(np.float32)
    sombra = np.clip((sombra - 0.03) / 0.97, 0.0, 1.0)
    rotulo, n = ndi.label(sombra > 0)
    if n:
        forte = ndi.maximum(sombra, rotulo, index=np.arange(1, n + 1))
        sombra *= np.concatenate([[0.0], (forte >= 0.18).astype(np.float32)])[rotulo]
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
    avisa('    linha dos pés: %d; sombra a partir da linha %d' % (pes, y_sombra))
    cor = np.zeros(q.shape[:3] + (4,), np.uint8)
    corpo = np.zeros(q.shape[:3], np.uint8)
    for i, quadro in enumerate(q):
        rgba, alfa = recorta(quadro, fundo, y_sombra)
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
    """Os dois quadros mais parecidos com pelo menos `minimo` quadros entre eles, depois de alinhar pelo centro
    do corpo: é um passo inteiro (as quatro patas voltam ao mesmo lugar). Devolve (i, j, diferença)."""
    pequeno = cor[:, ::4, ::4].astype(np.float32)
    n = len(pequeno)
    melhor = None
    for i in range(FUNDE_ANDAR, n - minimo):                   # antes de i têm de existir os quadros da fusão
        for j in range(i + minimo, n):
            dx, dy = (c[j] - c[i]) / 4
            outro = ndi.shift(pequeno[j], (-dy, -dx, 0), order=1, mode='constant')
            d = float(np.abs(pequeno[i] - outro).mean())
            if melhor is None or d < melhor[2]:
                melhor = (i, j, d)
    return melhor


def janela(quadro, caixa, tamanho):
    """Recorte de `caixa` (x0, y0, x1, y1, com fração de pixel) reduzido para `tamanho`, canal a canal.
    O que cai fora do quadro é transparente."""
    m = 160
    cheio = np.pad(quadro, ((m, m), (m, m), (0, 0))).astype(np.float32)
    caixa = tuple(v + m for v in caixa)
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


def emenda(atuais, anteriores):
    """Os últimos quadros do passo (`atuais`) levados, aos poucos, à pose dos mesmos quadros um passo antes.

    Para cada par, mede para onde cada ponto do quadro atual foi no anterior (fluxo óptico) e leva os dois
    desenhos ao ponto intermediário antes de misturar; misturar sem isso deixa cauda e patas duplicadas.
    Onde as duas poses não casam nem depois de alinhadas (a pata que num passo já pousou e no outro ainda
    desce), a mistura rasgaria o desenho: ali fica o quadro atual, e a emenda só entra a partir do quadro em
    que as poses casam. Devolve os quadros e, de cada um, quantos pontos ficaram fora da emenda."""
    fluxos, fora = [], []
    for a, b in zip(atuais, anteriores):
        v, u = optical_flow_tvl1(claro(a), claro(b), attachment=30, tightness=0.3, num_warp=10, num_iter=20)
        erro = ndi.gaussian_filter(np.abs(claro(puxa(b, v, u)) - claro(a)), 2.0)   # b levado até a: deve dar a
        marca, quantas = ndi.label(erro > 0.08)
        area = ndi.sum(np.ones(erro.shape), marca, np.arange(1, quantas + 1)) if quantas else np.zeros(0)
        grande = np.isin(marca, 1 + np.flatnonzero(area >= 100)).astype(np.float32)   # manchinhas não contam
        fora.append(np.clip(1.5 * ndi.gaussian_filter(ndi.maximum_filter(grande, 49), 8.0), 0.0, 1.0))   # com folga
        fluxos.append((v, u))
    for k in range(len(fora) - 2, -1, -1):                     # o que não casa num quadro não casa nos de antes
        fora[k] = np.maximum(fora[k], fora[k + 1])
    saida = []
    for k, (a, b, (v, u)) in enumerate(zip(atuais, anteriores, fluxos)):
        peso = (k + 1) / (len(atuais) + 1.0)
        meio = (1 - peso) * puxa(a, -peso * v, -peso * u) + peso * puxa(b, (1 - peso) * v, (1 - peso) * u)
        saida.append(np.clip(a + (1 - fora[k])[..., None] * (meio - a), 0, 255))
    return saida, [int((f > 0.5).sum()) for f in fora]


def avanco_dos_pes(corpo, pes, i, j):
    """Quantos pixels por quadro o pé apoiado escorrega para trás no vídeo (mediana ao longo do passo)."""
    faixa = slice(pes - 14, pes + 3)
    passos = []
    for t in range(i, j):
        a = corpo[t, faixa].astype(np.float32).sum(0)
        b = corpo[t + 1, faixa].astype(np.float32).sum(0)
        if a.sum() < 255 * 40 or b.sum() < 255 * 40:
            continue
        erros = [(np.abs(a[30:-30] - np.roll(b, -d)[30:-30]).sum(), d) for d in range(-30, 11)]
        passos.append(min(erros)[1])
    return float(np.median(passos)) if passos else 0.0


# ---------------------------------------------------------------- saída

def reta(pm):
    """De cor multiplicada pelo alfa (float) para RGBA comum, uint8."""
    alfa = pm[..., 3:4]
    cor = np.where(alfa > 0, pm[..., :3] * 255.0 / np.maximum(alfa, 1e-3), 0)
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


def grava_mp4(quadros, caminho):
    alt, larg = quadros[0].shape[:2]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (larg, alt),
                    '-framerate', str(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17',
                    '-preset', 'slow', '-threads', '1', '-movflags', '+faststart', '-an', caminho],
                   input=b''.join(q.tobytes() for q in quadros), check=True)


# ---------------------------------------------------------------- imagem parada

def imagem_no_chao(avisa):
    """O padrão do corpo sem lápis: a imagem do gerador recortada, com a sombra de contato."""
    a = np.asarray(Image.open(os.path.join(ORIG, 'adulto-chao.png')).convert('RGB'))
    fundo = modelo_do_fundo(a[None], passo=1, avisa=avisa)
    pes = linha_dos_pes(a[None])
    pm, alfa = recorta(a, fundo, pes - round(0.072 * a.shape[0]))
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
    avisa('Imagem no chão')
    imagem_no_chao(avisa)

    avisa('Recorte dos vídeos')
    cor_p, corpo_p = recorta_video('parado', avisa)
    cor_a, corpo_a = recorta_video('andar', avisa)
    alt, larg = cor_p.shape[1:3]

    avisa('Passo da caminhada')
    c_a = centro(corpo_a)
    i, j, d = acha_passo(cor_a, c_a)
    desvio = c_a[j] - c_a[i]                                   # o que o corpo andou no vídeo durante o passo
    avisa('  quadros %d e %d (passo de %d quadros, %.2f s); diferença %.2f; corpo andou %.1f px para a frente e %.1f para baixo'
          % (i + 1, j + 1, j - i, (j - i) / FPS, d, desvio[0], desvio[1]))

    def onde(t):
        """Deslocamento do quadro t do vídeo andando para ficar onde o corpo está no quadro j (fim do passo)."""
        return desvio * (j - t) / (j - i)

    # quadro comum aos dois laços: tudo o que aparece (corpo e sombra), com folga, em tamanho par
    x0, y0, x1, y1 = larg, alt, 0, 0
    for quadros, desloca in ((cor_p, lambda t: (0.0, 0.0)), (cor_a[i - FUNDE_ANDAR:j], lambda t: onde(t + i - FUNDE_ANDAR))):
        for t, quadro in enumerate(quadros):
            ys, xs = np.where(quadro[..., 3] > 2)
            dx, dy = desloca(t)
            x0, x1 = min(x0, xs.min() + dx), max(x1, xs.max() + dx)
            y0, y1 = min(y0, ys.min() + dy), max(y1, ys.max() + dy)
    folga = 20
    x0, y0 = int(np.floor(x0 - folga)), int(np.floor(y0 - folga))
    larg_q = int(np.ceil((x1 + folga - x0) / 12.0)) * 12       # múltiplo de 12: reduz para 2/3 e fica par
    alt_q = int(np.ceil((y1 + folga - y0) / 12.0)) * 12
    x0 = max(0, min(x0 - (larg_q - int(np.ceil(x1 + folga - x0))) // 2, larg - larg_q))
    escala = LARGURA / larg_q
    tamanho = (LARGURA, int(round(alt_q * escala / 2)) * 2)
    avisa('  quadro comum: %d x %d a partir de (%d, %d) no vídeo; laços em %d x %d' % (larg_q, alt_q, x0, y0, *tamanho))

    def tira(quadro, dx=0.0, dy=0.0):
        return janela(quadro, (x0 - dx, y0 - dy, x0 - dx + larg_q, y0 - dy + alt_q), tamanho)

    avisa('Laço parado')
    n = len(cor_p) - 1                                         # o último quadro repete o primeiro
    parado = [tira(cor_p[t]) for t in range(n + 1)]
    fecho = parado[0] - parado[n]
    avisa('  diferença entre o primeiro e o último quadro do vídeo: %.2f (entre vizinhos: %.2f)'
          % (np.abs(fecho).mean(), np.median([np.abs(parado[t + 1] - parado[t]).mean() for t in range(0, n, 7)])))
    for k in range(1, FUNDE_PARADO + 1):
        t = n - FUNDE_PARADO + k - 1
        parado[t] = np.clip(parado[t] + fecho * (k / (FUNDE_PARADO + 1.0)), 0, 255)
    parado = parado[:n]

    avisa('Laço andando')
    passo = j - i
    andar = [tira(cor_a[t], *onde(t)) for t in range(i, j)]
    antes = [tira(cor_a[t - passo], *onde(t - passo)) for t in range(j - FUNDE_ANDAR, j)]
    andar[-FUNDE_ANDAR:], fora = emenda(andar[-FUNDE_ANDAR:], antes)
    avisa('  emenda nos últimos %d quadros; pontos que ficaram fora dela, quadro a quadro: %s'
          % (FUNDE_ANDAR, ', '.join(str(f) for f in fora)))
    pes = max(int(np.where((corpo_a[t] > 127).any(1))[0].max()) for t in range(i, j))
    escorrega = avanco_dos_pes(corpo_a, pes, i, j)
    por_quadro = (desvio[0] / (j - i) - escorrega) * escala
    avisa('  pé apoiado escorrega %.1f px por quadro no vídeo; para os pés não patinarem, o laço deve avançar'
          ' %.2f px por quadro (%.0f px por passo, %.0f%% da largura do quadro)'
          % (escorrega, por_quadro, por_quadro * (j - i), 100 * por_quadro * (j - i) / LARGURA))

    menor = (LARGURA_WEBP, int(round(tamanho[1] * LARGURA_WEBP / tamanho[0] / 2)) * 2)
    medidas = dict(quadros_por_segundo=FPS, largura=tamanho[0], altura=tamanho[1], largura_webp=menor[0],
                   altura_webp=menor[1], linha_dos_pes=round((pes - y0) * escala, 1), escala_do_video=round(escala, 4))
    for nome, quadros, extra in (('parado', parado, {}),
                                 ('andar', andar, dict(quadros_do_video=[i + 1, j],
                                                       avanco_por_quadro_px=round(por_quadro, 2),
                                                       avanco_por_passo_px=round(por_quadro * (j - i), 1)))):
        grava_webm([reta(q) for q in quadros], os.path.join(SAIDA, nome + '.webm'))
        grava_webp([reta(reduz(q, menor)) for q in quadros], os.path.join(SAIDA, nome + '.webp'))
        voltas = 2 if nome == 'parado' else 4
        grava_mp4([sobre(q, PAPEL) for q in quadros] * voltas, os.path.join(SAIDA, 'previa-%s.mp4' % nome))
        medidas[nome] = dict(quadros=len(quadros), segundos=round(len(quadros) / FPS, 3), **extra)
        avisa('  %s: %d quadros, %.2f s' % (nome, len(quadros), len(quadros) / FPS))
        for fim in ('.webm', '.webp'):
            avisa('    %s%s: %.0f KB' % (nome, fim, os.path.getsize(os.path.join(SAIDA, nome + fim)) / 1024))
    with open(os.path.join(SAIDA, 'medidas.json'), 'w', encoding='utf-8') as f:
        json.dump(medidas, f, ensure_ascii=False, indent=1)
        f.write('\n')
    return 0


if __name__ == '__main__':
    sys.exit(principal())

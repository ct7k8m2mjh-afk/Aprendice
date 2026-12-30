"""Mascote do Aprendice: os dois laços a 60 quadros por segundo (eram 24) e os arquivos do laboratório.

Uso (na pasta docs/mascote/ferramentas):
    MASCOTE_QUADROS=/uma/pasta python3 anima_chao.py     # guarda os laços sem compressão nessa pasta
    MASCOTE_QUADROS=/uma/pasta python3 suaviza.py        # lê dali e grava tudo
    python3 suaviza.py                                   # sem a pasta: parte dos WebM de ../animacao (um pouco pior)

O que o programa faz:
  1. Quadros novos. Entre cada dois quadros vizinhos do laço (e entre o último e o primeiro) nascem quadros novos:
     de 24 para 60 por segundo, um em cada cinco quadros da saída é original e os outros ficam a 0,2, 0,4, 0,6 ou
     0,8 do caminho entre dois originais. Mede-se para onde cada ponto do desenho vai de um quadro para o outro
     (fluxo óptico, nos dois sentidos). O contorno do quadro novo vem do desenho levado para a frente por essa
     medida; a cor, de cada vizinho puxado até o meio, valendo mais o lado em que a medida fecha. Onde nada disso
     é de confiança (o vão que uma pata abre ao sair de cima de outra, a sombra mole do chão), vale a mistura
     simples dos dois vizinhos. Não se usa modelo treinado nem serviço de fora.
  2. Conferência. Para saber quanto o quadro inventado erra, o programa refaz cada quadro ímpar do laço original a
     partir dos dois vizinhos dele (um teste mais duro que o uso real: o movimento ali é o dobro) e compara com o
     quadro verdadeiro, lado a lado com a simples mistura dos dois vizinhos.
  3. Onde fica o olho. Em cada quadro o programa acha o centro da torre do olho de cá (seguindo a pele em volta
     dela, que anda com a cabeça e não gira com o olho) e a boca, e guarda as posições. A torre é recortada do
     primeiro quadro e guardada como imagem: é com ela que o motor do navegador desenha o olho, girando, piscando
     e seguindo o cursor por cima do vídeo; a língua sai da posição da boca.
  4. Arquivos.
       ../animacao/parado-60.webm e andar-60.webm    laços a 60 quadros por segundo, fundo transparente (VP9)
       ../animacao/previa-suave.mp4                  antes (em cima) e depois (embaixo), andando sobre o papel creme
       ../laboratorio/midia/parado.webm|mp4, andar.webm|mp4
            os mesmos laços "empilhados": em cima a cor (multiplicada pela transparência), embaixo a transparência
            em tons de cinza. É um vídeo comum, que todo navegador toca; quem junta as duas metades é o motor.
       ../laboratorio/midia/parado.png               o primeiro quadro, para antes de o vídeo carregar
       ../laboratorio/midia/olho.png                 a torre do olho de cá (128 x 128), do primeiro quadro
       ../laboratorio/midia/passagem.png             mapa da troca de um laço para o outro (ver grava_passagem)
       ../laboratorio/midia/dados.json               medidas, posição do olho e da boca quadro a quadro

Precisa de: numpy, opencv (cv2) e do ffmpeg instalado.
"""
import json
import os
import subprocess
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
ANIM = os.path.join(AQUI, '..', 'animacao')
MIDIA = os.path.join(AQUI, '..', 'laboratorio', 'midia')
FPS = 24                 # dos laços de ../animacao
SAIDA = 60               # dos laços novos: o ritmo das telas comuns (60 Hz) e metade exata das de 120 Hz
PAPEL = (245, 240, 230)
RAIO_DA_TORRE = 2.72     # raio da torre do olho, em raios de íris (medido no primeiro quadro)


def avisa(*t):
    print(*t, flush=True)


# ---------- leitura ----------
def carrega(nome):
    """O laço como float32, cor multiplicada pelo alfa, 0 a 255: (quadros, altura, largura, 4)."""
    pasta = os.environ.get('MASCOTE_QUADROS')
    if pasta and os.path.exists(os.path.join(pasta, nome + '.npy')):
        return np.load(os.path.join(pasta, nome + '.npy')).astype(np.float32), 'sem compressão'
    with open(os.path.join(ANIM, 'medidas.json'), encoding='utf-8') as f:
        m = json.load(f)
    bruto = subprocess.run(['ffmpeg', '-v', 'error', '-c:v', 'libvpx-vp9', '-i', os.path.join(ANIM, nome + '.webm'),
                            '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True, check=True).stdout
    q = np.frombuffer(bruto, np.uint8).reshape(-1, m['altura'], m['largura'], 4).astype(np.float32)
    q[..., :3] *= q[..., 3:4] / 255.0
    return q, 'do WebM'


# ---------- quadro do meio ----------
_DIS = None


def _dis():
    global _DIS
    if _DIS is None:
        d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        d.setFinestScale(0)                      # mede até o tamanho cheio (o padrão para um nível antes)
        d.setPatchSize(8)
        d.setPatchStride(3)
        d.setGradientDescentIterations(24)
        d.setVariationalRefinementIterations(8)
        d.setVariationalRefinementAlpha(18.0)
        d.setUseSpatialPropagation(True)
        _DIS = d
    return _DIS


def guia(pm):
    """Imagem de um canal em que o fluxo é medido: o quadro sobre cinza médio, com o contorno bem marcado."""
    pm = pm.astype(np.float32)
    a = pm[..., 3] / 255.0
    luz = 0.299 * pm[..., 0] + 0.587 * pm[..., 1] + 0.114 * pm[..., 2] + 128.0 * (1 - a)
    return np.clip(luz + 0.5, 0, 255).astype(np.uint8)


def fluxo(ga, gb, inicio=None):
    return _dis().calc(ga, gb, inicio)


_GRADE = {}


def grade(forma):
    if forma not in _GRADE:
        y, x = np.mgrid[0:forma[0], 0:forma[1]].astype(np.float32)
        _GRADE[forma] = (x, y)
    return _GRADE[forma]


def puxa(img, x, y, fino=False):
    """A imagem (ou o fluxo) lida nos pontos (x, y). `fino` usa uma leitura mais nítida (bicúbica), para o desenho."""
    return cv2.remap(img, x, y, cv2.INTER_CUBIC if fino else cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)


def estende(f, alfa):
    """O fluxo só vale onde há desenho (o fundo é liso e a medida ali é qualquer uma). Fora do desenho cada ponto
    recebe o fluxo do ponto de desenho mais próximo: assim a beirada de uma pata leva o fundo vizinho com ela."""
    fora = (alfa < 24).astype(np.uint8)
    _, rot = cv2.distanceTransformWithLabels(fora, cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(fora == 0)
    if not len(ys):
        return f
    tab = np.zeros((rot.max() + 1, 2), np.float32)
    tab[rot[ys, xs]] = f[ys, xs]
    return tab[rot]


def empurra(img, f, parte):
    """Leva cada ponto do desenho para a frente, `parte` do caminho do fluxo, e soma o que chega em cada lugar
    (cada ponto se reparte pelos 4 vizinhos de chegada). Volta o quadro montado e quanto chegou em cada ponto."""
    alt, larg = img.shape[:2]
    ys, xs = np.nonzero(img[..., 3] > 0.5)
    x = xs + parte * f[ys, xs, 0]
    y = ys + parte * f[ys, xs, 1]
    x0, y0 = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    ax, ay = (x - x0).astype(np.float32), (y - y0).astype(np.float32)
    v = img[ys, xs]
    soma = np.zeros((alt * larg, 4), np.float32)
    peso = np.zeros(alt * larg, np.float32)
    for dx, dy, w in ((0, 0, (1 - ax) * (1 - ay)), (1, 0, ax * (1 - ay)), (0, 1, (1 - ax) * ay), (1, 1, ax * ay)):
        xi, yi = x0 + dx, y0 + dy
        ok = (xi >= 0) & (xi < larg) & (yi >= 0) & (yi < alt)
        idx = yi[ok] * larg + xi[ok]
        peso += np.bincount(idx, w[ok], alt * larg).astype(np.float32)
        for c in range(4):
            soma[:, c] += np.bincount(idx, w[ok] * v[ok, c], alt * larg).astype(np.float32)
    peso = peso.reshape(alt, larg)
    soma = soma.reshape(alt, larg, 4)
    # onde chegou mais de um ponto (o desenho encolheu ali, ou duas partes se cruzaram), tira a média
    return soma / np.maximum(peso, 1.0)[..., None], peso


def meio(A, B, t=0.5, fab=None, fba=None):
    """O quadro entre A e B, na fração t do caminho. A e B: cor multiplicada pelo alfa, float32."""
    ga, gb = guia(A), guia(B)
    if fab is None:
        fab = estende(alisa_fluxo(fluxo(ga, gb)), A[..., 3])
    if fba is None:
        fba = estende(alisa_fluxo(fluxo(gb, ga)), B[..., 3])
    gx, gy = grade(ga.shape)

    def origem(f, parte):
        # o ponto p do quadro de origem que chega em (x, y) depois de andar `parte` do fluxo: p = (x, y) - parte * f(p)
        px, py = gx - parte * f[..., 0], gy - parte * f[..., 1]
        for _ in range(3):
            fx, fy = puxa(f[..., 0], px, py), puxa(f[..., 1], px, py)
            px, py = gx - parte * fx, gy - parte * fy
        return px, py

    ax, ay = origem(fab, t)
    bx, by = origem(fba, 1 - t)
    Aw, Bw = np.clip(puxa(A, ax, ay, fino=True), 0, 255), np.clip(puxa(B, bx, by, fino=True), 0, 255)

    def fecha(f, g, px, py):
        # ida e volta: de p vai-se por f e volta-se por g; o que sobra é o erro da medida naquele ponto
        fx, fy = puxa(f[..., 0], px, py), puxa(f[..., 1], px, py)
        qx, qy = px + fx, py + fy
        return np.hypot(fx + puxa(g[..., 0], qx, qy), fy + puxa(g[..., 1], qx, qy))

    ea, eb = fecha(fab, fba, ax, ay), fecha(fba, fab, bx, by)
    # peso de cada lado: quanto a medida fecha ali e quanto de desenho ele traz (entre um lado que mostra a pata e
    # outro que mostra um vão, vale a pata; o contorno, mais abaixo, tira o que sobrar para fora)
    # (o vizinho mais perto no tempo vale bem mais, ao cubo: misturar meio a meio dois desenhos quase iguais apaga o
    # grão das escamas, e o quadro inventado sairia mais mole que os originais)
    wa = (1 - t) ** 3 * np.exp(-(ea / 1.5) ** 2) * (Aw[..., 3] / 255.0 + 0.04) + 1e-5
    wb = t ** 3 * np.exp(-(eb / 1.5) ** 2) * (Bw[..., 3] / 255.0 + 0.04) + 1e-5
    w = wa / (wa + wb)
    # onde os dois lados não mostram a mesma coisa (uma pata passando na frente de outra), misturá-los daria um véu
    # meio transparente: ali vale inteiro o vizinho mais perto no tempo
    perto = 1.0 if t < 0.5 else 0.0
    racha = np.clip((np.abs(Aw - Bw).max(axis=-1) - 18.0) / 42.0, 0.0, 1.0)
    racha = cv2.GaussianBlur(racha * racha * (3 - 2 * racha), (0, 0), 1.0)
    w = (w * (1 - racha) + perto * racha)[..., None]
    puxado = Aw * w + Bw * (1 - w)

    # O contorno vem dos pontos empurrados para a frente: só o desenho anda, o fundo liso não entra na conta, e por
    # isso uma pata rápida sobre o fundo sai inteira (puxando, o fundo ao lado dela trazia pedaços soltos).
    Ea, pa = empurra(A, fab, t)
    Eb, pb = empurra(B, fba, 1 - t)
    racha_e = np.clip((np.abs(Ea - Eb).max(axis=-1) - 18.0) / 42.0, 0.0, 1.0)
    racha_e = cv2.GaussianBlur(racha_e * racha_e * (3 - 2 * racha_e), (0, 0), 1.0)
    we = ((1 - t) * (1 - racha_e) + perto * racha_e)[..., None]
    empurrado = we * Ea + (1 - we) * Eb
    alfa_e = empurrado[..., 3]
    teto = cv2.dilate(alfa_e, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    corta = np.minimum(1.0, teto / np.maximum(puxado[..., 3], 1e-3))[..., None]
    sai = puxado * corta                                        # nada fora do contorno empurrado
    falta = np.clip((alfa_e - sai[..., 3]) / 64.0, 0.0, 1.0)     # buraco: o contorno diz que há desenho e o puxado não tem
    falta = cv2.GaussianBlur(falta, (0, 0), 1.0)[..., None]
    sai = sai * (1 - falta) + empurrado * falta
    # fresta que não existe: onde os dois vizinhos são desenho cheio, o quadro do meio também é. O que faltar ali
    # (o vão que uma pata deixa ao passar na frente de outra) recebe o desenho do vizinho mais perto no tempo.
    piso = np.minimum(A[..., 3], B[..., 3])
    fresta = np.clip((piso - sai[..., 3]) / 48.0, 0.0, 1.0)
    fresta = cv2.GaussianBlur(fresta, (0, 0), 0.8)[..., None]
    simples = (1 - t) * A + t * B
    vizinho = A if t < 0.5 else B                                # o original mais perto no tempo, sem mexer
    sai = sai * (1 - fresta) + vizinho * fresta
    # risco fino e claro colado numa pata (o vão que ela abre ao sair de cima de outra parte): se fechar o contorno
    # com um disco pequeno tapa o risco e um dos dois vizinhos tem desenho ali, vale o vizinho mais perto
    disco = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    fechado = cv2.morphologyEx(sai[..., 3], cv2.MORPH_CLOSE, disco)
    risco = np.clip((fechado - sai[..., 3]) / 40.0, 0.0, 1.0) * (np.maximum(A[..., 3], B[..., 3]) > 200)
    risco = cv2.GaussianBlur(risco.astype(np.float32), (0, 0), 0.8)[..., None]
    sai = sai * (1 - risco) + vizinho * risco
    # sombra no chão: é mole e quase não anda, e nela não há desenho para a medida se apoiar. Onde os dois vizinhos
    # são só sombra (preto transparente), vale a mistura simples, que para a sombra é a resposta certa.
    so_sombra = ((A[..., :3].max(axis=-1) < 40) & (B[..., :3].max(axis=-1) < 40)).astype(np.float32)
    so_sombra = cv2.GaussianBlur(cv2.erode(so_sombra, np.ones((3, 3), np.uint8)), (0, 0), 1.2)[..., None]
    sai = sai * (1 - so_sombra) + simples * so_sombra
    sai = np.clip(sai, 0, 255)
    # nitidez igual à dos vizinhos: mede-se o grão fino (o que sobra quando se tira a imagem borrada) dentro do corpo,
    # no quadro novo e nos dois originais, e o grão do quadro novo é reforçado até a medida dos originais
    def grao(img):
        return img[..., :3] - cv2.GaussianBlur(img[..., :3], (0, 0), 1.0)
    corpo = cv2.erode((np.minimum(np.minimum(A[..., 3], B[..., 3]), sai[..., 3]) > 250).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    if corpo.sum() > 1000:
        gs = grao(sai)
        tem = float(np.abs(gs[corpo]).mean())
        quer = (1 - t) * float(np.abs(grao(A)[corpo]).mean()) + t * float(np.abs(grao(B)[corpo]).mean())
        ganho = float(np.clip(quer / max(tem, 1e-3), 1.0, 1.8))
        miolo = cv2.GaussianBlur(cv2.erode((sai[..., 3] > 250).astype(np.float32), np.ones((5, 5), np.uint8)), (0, 0), 1.0)[..., None]
        sai[..., :3] = np.clip(sai[..., :3] + (ganho - 1.0) * gs * miolo, 0, 255)
        sai[..., :3] = np.minimum(sai[..., :3], sai[..., 3:4])
    return sai, fab, fba


def alisa_fluxo(f):
    """Tira do fluxo os pontos soltos que destoam dos vizinhos (mediana de 5 x 5 em cada direção)."""
    return np.dstack([cv2.medianBlur(f[..., 0], 5), cv2.medianBlur(f[..., 1], 5)])


def reamostra(q, nome):
    """O laço a SAIDA quadros por segundo (o último quadro liga no primeiro). De 24 para 60, o quadro j da saída
    fica em 0,4 * j do laço original: um em cada cinco é um quadro original; os outros nascem entre dois vizinhos,
    a 0,2, 0,4, 0,6 ou 0,8 do caminho. Devolve cor multiplicada pelo alfa, uint8."""
    n = len(q)
    total = n * SAIDA // FPS
    sai = np.empty((total,) + q.shape[1:], np.uint8)
    par, fab, fba = -1, None, None
    for j in range(total):
        k, resto = divmod(j * FPS, SAIDA)
        if resto == 0:
            quadro = q[k]
        else:
            if k != par:
                par, fab, fba = k, None, None
            quadro, fab, fba = meio(q[k], q[(k + 1) % n], resto / SAIDA, fab, fba)
        sai[j] = np.clip(quadro + 0.5, 0, 255).astype(np.uint8)
        if j % 50 == 0:
            avisa('  %s: quadro %d de %d' % (nome, j, total))
    return sai


def confere(q, nome, passo=1):
    """Refaz cada quadro ímpar a partir dos dois vizinhos e mede o erro (só onde há desenho), em níveis de 0 a 255."""
    n = len(q)
    erros, simples = [], []
    pior = (0, -1)
    for k in range(1, n - 1, 2 * passo):
        novo = meio(q[k - 1], q[k + 1])[0]
        mistura = 0.5 * (q[k - 1] + q[k + 1])
        onde = (q[k][..., 3] > 8) | (novo[..., 3] > 8) | (mistura[..., 3] > 8)
        e = np.abs(novo - q[k])[onde].mean()
        s = np.abs(mistura - q[k])[onde].mean()
        erros.append(e)
        simples.append(s)
        if e > pior[0]:
            pior = (e, k)
    avisa('  %s: erro médio do quadro refeito %.2f (mistura simples: %.2f); pior quadro: %d, com %.2f'
          % (nome, np.mean(erros), np.mean(simples), pior[1], pior[0]))
    return dict(erro_medio=round(float(np.mean(erros)), 2), erro_da_mistura_simples=round(float(np.mean(simples)), 2),
                pior_quadro=int(pior[1]), erro_do_pior=round(float(pior[0]), 2))


# ---------- cor ----------
_M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566],
                [0.0883024619, 0.2817188376, 0.6299787005]], np.float32)
_M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099],
                [0.0259040371, 0.7827717662, -0.8086757660]], np.float32)


def lch(rgb):
    """sRGB (0 a 1) para luminosidade, croma e matiz (graus) no espaço OKLCH."""
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4).astype(np.float32)
    lab = np.cbrt(lin @ _M1.T) @ _M2.T
    return lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360


def reta(pm):
    """Cor multiplicada pelo alfa para RGBA comum, uint8; ponto quase transparente fica sem cor."""
    pm = pm.astype(np.float32)
    a = pm[..., 3:4]
    cor = np.where(a >= 0.5, pm[..., :3] * 255.0 / np.maximum(a, 1e-3), 0)
    return np.clip(np.dstack([cor, a]) + 0.5, 0, 255).astype(np.uint8)


# ---------- onde ficam o olho e a boca ----------
def acha_olhos(pm):
    """No primeiro quadro: centro e raio da íris de cada olho (o de cá é o maior). Íris = âmbar; pupila = preto no meio."""
    pm = pm.astype(np.float32)
    a = pm[..., 3] / 255.0
    rgb = np.clip(pm[..., :3] / np.maximum(pm[..., 3:4], 1.0), 0, 1)
    L, C, h = lch(rgb)
    ambar = ((h > 48) & (h < 92) & (C > 0.07) & (a > 0.9) & (L > 0.4) & (L < 0.85)).astype(np.uint8)
    escuro = ((L < 0.22) & (a > 0.9)).astype(np.uint8)
    n, rot, st, cen = cv2.connectedComponentsWithStats(cv2.morphologyEx(ambar, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))
    olhos = []
    for i in np.argsort(-st[1:, cv2.CC_STAT_AREA])[:6] + 1:
        x, y, w, hh, area = st[i]
        if area < 40 or cen[i][1] > 0.6 * pm.shape[0]:
            continue                                            # garra e mão também são amareladas: ficam embaixo
        if escuro[y:y + hh, x:x + w].mean() < 0.08:
            continue                                            # olho tem pupila
        olhos.append(dict(x=float(cen[i][0]), y=float(cen[i][1]), r=float(0.25 * (w + hh))))
    return olhos[:2]


def segue(q, centro, meia, busca=26):
    """Segue um pedaço do desenho (janela de lado 2*meia em volta de `centro`, no quadro 0) pelo laço inteiro."""
    g = [guia(f) for f in q]
    cx, cy = centro
    x0, y0 = int(round(cx - meia)), int(round(cy - meia))
    molde = g[0][y0:y0 + 2 * meia, x0:x0 + 2 * meia]
    pos = []
    px, py = float(x0), float(y0)
    for f in g:
        ax, ay = int(round(px)) - busca, int(round(py)) - busca
        ax, ay = max(ax, 0), max(ay, 0)
        area = f[ay:ay + 2 * meia + 2 * busca, ax:ax + 2 * meia + 2 * busca]
        r = cv2.matchTemplate(area, molde, cv2.TM_CCOEFF_NORMED)
        _, val, _, (mx, my) = cv2.minMaxLoc(r)
        # ajuste fino, abaixo de um ponto: parábola pelos vizinhos do pico
        dx = dy = 0.0
        if 0 < mx < r.shape[1] - 1 and 0 < my < r.shape[0] - 1:
            ex = r[my, mx - 1] - 2 * r[my, mx] + r[my, mx + 1]
            ey = r[my - 1, mx] - 2 * r[my, mx] + r[my + 1, mx]
            dx = 0.5 * (r[my, mx - 1] - r[my, mx + 1]) / ex if ex < 0 else 0.0
            dy = 0.5 * (r[my - 1, mx] - r[my + 1, mx]) / ey if ey < 0 else 0.0
        px, py = ax + mx + dx, ay + my + dy
        pos.append((px + meia + (cx - x0 - meia), py + meia + (cy - y0 - meia), float(val)))
    pos = np.array(pos, np.float32)
    # o laço é fechado: alisa em roda, com uma janela curta, para o olho não tremer com o ruído da medida
    nucleo = np.array([1, 4, 6, 4, 1], np.float32) / 16
    for c in (0, 1):
        v = np.concatenate([pos[-2:, c], pos[:, c], pos[:2, c]])
        pos[:, c] = np.convolve(v, nucleo, mode='valid')
    return pos


def segue_orbita(q, centro, dentro, fora, busca=22):
    """Segue a órbita do olho de cá pelo laço: só o anel de pele em volta da torre (entre os raios `dentro` e
    `fora`), que anda com a cabeça e não gira com o olho. Devolve, por quadro, onde está o centro da torre."""
    g = [guia(f).astype(np.float32) for f in q]
    cx, cy = centro
    x0, y0 = int(round(cx)) - fora, int(round(cy)) - fora
    lado = 2 * fora + 1
    molde = g[0][y0:y0 + lado, x0:x0 + lado]
    yy, xx = np.mgrid[0:lado, 0:lado]
    d = np.hypot(xx - (cx - x0), yy - (cy - y0))
    anel = ((d >= dentro) & (d <= fora)).astype(np.float32)
    pos = []
    px, py = float(x0), float(y0)
    for f in g:
        ax, ay = max(int(round(px)) - busca, 0), max(int(round(py)) - busca, 0)
        area = f[ay:ay + lado + 2 * busca, ax:ax + lado + 2 * busca]
        r = cv2.matchTemplate(area, molde, cv2.TM_SQDIFF, mask=anel)
        val, _, (mx, my), _ = cv2.minMaxLoc(r)
        dx = dy = 0.0
        if 0 < mx < r.shape[1] - 1 and 0 < my < r.shape[0] - 1:    # ajuste fino: parábola pelos vizinhos do mínimo
            ex = r[my, mx - 1] - 2 * r[my, mx] + r[my, mx + 1]
            ey = r[my - 1, mx] - 2 * r[my, mx] + r[my + 1, mx]
            dx = 0.5 * (r[my, mx - 1] - r[my, mx + 1]) / ex if ex > 0 else 0.0
            dy = 0.5 * (r[my - 1, mx] - r[my + 1, mx]) / ey if ey > 0 else 0.0
        px, py = ax + mx + dx, ay + my + dy
        pos.append((px + (cx - x0), py + (cy - y0), float(np.sqrt(val / anel.sum()))))   # 3º: diferença média, 0 a 255
    pos = np.array(pos, np.float32)
    nucleo = np.array([1, 4, 6, 4, 1], np.float32) / 16            # o laço é fechado: alisa em roda
    for c in (0, 1):
        v = np.concatenate([pos[-2:, c], pos[:, c], pos[:2, c]])
        pos[:, c] = np.convolve(v, nucleo, mode='valid')
    return pos


def grava_olho(pm, centro, caminho, meio_lado=64):
    """A torre do olho de cá, recortada do primeiro quadro do laço parado (olho aberto, olhando em frente): é dela
    que o motor desenha o olho, girando, piscando e seguindo o cursor."""
    cx, cy = int(round(centro[0])), int(round(centro[1]))
    M = np.float32([[1, 0, meio_lado - centro[0]], [0, 1, meio_lado - centro[1]]])
    rec = cv2.warpAffine(reta(pm), M, (2 * meio_lado, 2 * meio_lado), flags=cv2.INTER_CUBIC)
    cv2.imwrite(caminho, cv2.cvtColor(rec, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_PNG_COMPRESSION, 9])


def acha_boca(pm):
    """Centro da parte rosada da boca aberta, no primeiro quadro (de onde a língua sai)."""
    pm = pm.astype(np.float32)
    a = pm[..., 3] / 255.0
    rgb = np.clip(pm[..., :3] / np.maximum(pm[..., 3:4], 1.0), 0, 1)
    L, C, h = lch(rgb)
    rosa = (((h < 40) | (h > 340)) & (C > 0.05) & (a > 0.9) & (L > 0.3)).astype(np.uint8)
    rosa[:, :pm.shape[1] // 2] = 0                               # a boca fica na metade da frente
    n, rot, st, cen = cv2.connectedComponentsWithStats(cv2.morphologyEx(rosa, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    if n < 2:
        return None
    i = int(np.argmax(st[1:, cv2.CC_STAT_AREA])) + 1
    x, y, w, hh, area = st[i]
    return dict(x=float(cen[i][0]), y=float(cen[i][1]), frente=float(x + w), largura=float(w), altura=float(hh))


def grava_passagem(parado, andar, caminho, reduz=4, alcance=40.0):
    """De um laço para o outro: para onde vai cada ponto do primeiro quadro do laço parado até o primeiro quadro
    do laço andando (as poses são quase iguais; a perna e a cauda mudam alguns pontos). O motor usa esse mapa
    para a troca de laço ser um deslize curto do desenho, e não uma imagem dupla. Fica numa imagem pequena:
    vermelho = quanto anda para os lados, verde = quanto sobe ou desce, de -alcance a +alcance px."""
    P, A = parado.astype(np.float32), andar.astype(np.float32)
    f = estende(alisa_fluxo(fluxo(guia(P), guia(A))), P[..., 3])
    f = cv2.GaussianBlur(f, (0, 0), 3.0)
    f = cv2.resize(f, (P.shape[1] // reduz, P.shape[0] // reduz), interpolation=cv2.INTER_AREA)
    cod = np.clip(f / (2 * alcance) + 0.5, 0, 1)
    img = np.dstack([np.full(cod.shape[:2], 0.5, np.float32), cod[..., 1], cod[..., 0]])       # B, G, R
    cv2.imwrite(caminho, np.clip(img * 255 + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    return float(np.abs(f).max())


def pele_media(pm):
    """Luminosidade, croma e matiz medianos da pele verde (o motor troca a cor a partir deles)."""
    pm = pm.astype(np.float32)
    a = pm[..., 3] / 255.0
    rgb = np.clip(pm[..., :3] / np.maximum(pm[..., 3:4], 1.0), 0, 1)
    L, C, h = lch(rgb)
    pele = (h > 98) & (h < 150) & (C > 0.06) & (a > 0.95)
    return dict(L=round(float(np.median(L[pele])), 4), C=round(float(np.median(C[pele])), 4), h=round(float(np.median(h[pele])), 2))


# ---------- gravação ----------
def grava_webm_alfa(q, caminho, fps):
    alt, larg = q[0].shape[:2]
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '%dx%d' % (larg, alt),
                          '-framerate', str(fps), '-i', '-', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '24',
                          '-b:v', '0', '-auto-alt-ref', '0', '-threads', '1', '-an', '-fflags', '+bitexact', caminho],
                         stdin=subprocess.PIPE)
    for f in q:
        p.stdin.write(reta(f).tobytes())
    p.stdin.close()
    if p.wait():
        raise RuntimeError('o ffmpeg não gravou ' + caminho)


def empilha(pm):
    """Em cima a cor multiplicada pelo alfa; embaixo o alfa em cinza. RGB uint8, com o dobro da altura."""
    cor = np.clip(pm[..., :3] + 0.5, 0, 255).astype(np.uint8)
    a = np.clip(pm[..., 3] + 0.5, 0, 255).astype(np.uint8)
    return np.vstack([cor, np.dstack([a, a, a])])


def grava_empilhado(q, base, fps):
    alt, larg = q[0].shape[:2]
    comum = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (larg, 2 * alt),
             '-framerate', str(fps), '-i', '-']
    cores = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
             '-vf', 'scale=out_color_matrix=bt709:out_range=tv']
    saidas = [(base + '.webm', ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '30', '-b:v', '0', '-g', '60',
                                '-threads', '1', '-an', '-fflags', '+bitexact']),
              (base + '.mp4', ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-crf', '21', '-preset', 'slow',
                               '-g', '60', '-threads', '1', '-movflags', '+faststart', '-an', '-fflags', '+bitexact'])]
    for caminho, codec in saidas:
        p = subprocess.Popen(comum + cores + codec + [caminho], stdin=subprocess.PIPE)
        for f in q:
            p.stdin.write(empilha(f).tobytes())
        p.stdin.close()
        if p.wait():
            raise RuntimeError('o ffmpeg não gravou ' + caminho)


def sobre(pm, cor=PAPEL):
    pm = pm.astype(np.float32)
    return np.clip(pm[..., :3] + np.array(cor, np.float32) * (1 - pm[..., 3:4] / 255.0) + 0.5, 0, 255).astype(np.uint8)


def grava_comparacao(antes, depois, por_quadro, caminho):
    """Em cima o laço de antes (24 quadros por segundo, como aparece numa tela de 60: o desenho e o lugar só mudam
    a cada 2 ou 3 quadros da tela); embaixo o laço novo (60). Os dois andando sobre o papel, na mesma velocidade."""
    alt, larg = depois[0].shape[:2]
    tela_l, tela_a, esc = 1120, 340, 0.5
    pl, pa = int(larg * esc), int(alt * esc)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (tela_l, 2 * tela_a),
                          '-framerate', str(SAIDA), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
                          '-preset', 'slow', '-threads', '1', '-movflags', '+faststart', '-an', '-fflags', '+bitexact', caminho],
                         stdin=subprocess.PIPE)
    n = len(depois)
    for j in range(3 * n):
        faixas = []
        for qual in (0, 1):
            if qual == 0:
                k = (j * FPS) // SAIDA
                f, andou = antes[k % len(antes)], k * por_quadro
            else:
                f, andou = depois[j % n], j * por_quadro * FPS / SAIDA
            f = cv2.resize(f.astype(np.float32), (pl, pa), interpolation=cv2.INTER_AREA)
            x = (andou * esc) % (tela_l + pl) - pl
            M = np.float32([[1, 0, x], [0, 1, tela_a - pa - 22]])
            tela = cv2.warpAffine(f, M, (tela_l, tela_a), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
            faixas.append(sobre(tela))
        p.stdin.write(np.vstack(faixas).tobytes())
    p.stdin.close()
    if p.wait():
        raise RuntimeError('o ffmpeg não gravou ' + caminho)


def principal():
    os.makedirs(MIDIA, exist_ok=True)
    with open(os.path.join(ANIM, 'medidas.json'), encoding='utf-8') as f:
        medidas = json.load(f)
    por_quadro = medidas['andar']['avanco_por_quadro_px']
    dados = dict(quadros_por_segundo=SAIDA, largura=medidas['largura'], altura=medidas['altura'],
                 linha_dos_pes=medidas['linha_dos_pes'], avanco_por_quadro_px=round(por_quadro * FPS / SAIDA, 4))
    lacos = {}
    for nome in ('parado', 'andar'):
        q, de_onde = carrega(nome)
        avisa('%s: %d quadros, lidos %s' % (nome, len(q), de_onde))
        dados[nome] = dict(origem=de_onde, conferencia=confere(q, nome))
        lacos[nome] = (q, reamostra(q, nome))
    for nome, (antes, q) in lacos.items():
        avisa('Medidas e arquivos de', nome)
        olhos = acha_olhos(q[0])
        boca = acha_boca(q[0])
        if not olhos or boca is None:
            raise RuntimeError('não achei o olho ou a boca no primeiro quadro de ' + nome)
        if nome == 'parado':
            dados['pele'] = pele_media(q[0])
        o = olhos[0]
        raio = RAIO_DA_TORRE * o['r']
        torre = segue_orbita(q, (o['x'], o['y']), dentro=int(round(raio + 3)), fora=int(round(raio + 30)))
        if nome == 'parado':
            grava_olho(q[0], (o['x'], o['y']), os.path.join(MIDIA, 'olho.png'))
        focinho = segue(q, (boca['frente'] - 0.3 * boca['largura'], boca['y'] - 0.9 * boca['altura']), meia=34)
        dados[nome].update(quadros=len(q), segundos=round(len(q) / SAIDA, 4), raio_da_iris=round(o['r'], 2),
                           raio_da_torre=round(raio, 2),
                           olho=[[round(float(x), 2), round(float(y), 2)] for x, y, _ in torre],
                           olho_maior_diferenca=round(float(torre[:, 2].max()), 2),
                           boca=[[round(float(x - focinho[0][0] + boca['x']), 2), round(float(y - focinho[0][1] + boca['y']), 2)]
                                 for x, y, _ in focinho],
                           boca_certeza_minima=round(float(focinho[:, 2].min()), 3))
        if len(olhos) > 1:
            dados[nome]['olho_de_la_no_quadro_0'] = [round(olhos[1]['x'], 2), round(olhos[1]['y'], 2), round(olhos[1]['r'], 2)]
        grava_webm_alfa(q, os.path.join(ANIM, '%s-%d.webm' % (nome, SAIDA)), SAIDA)
        grava_empilhado(q, os.path.join(MIDIA, nome), SAIDA)
        for fim, pasta in (('-%d.webm' % SAIDA, ANIM), ('.webm', MIDIA), ('.mp4', MIDIA)):
            avisa('  %s%s: %.0f KB' % (nome, fim, os.path.getsize(os.path.join(pasta, nome + fim)) / 1024))
    cv2.imwrite(os.path.join(MIDIA, 'parado.png'), cv2.cvtColor(reta(lacos['parado'][1][0]), cv2.COLOR_RGBA2BGRA),
                [cv2.IMWRITE_PNG_COMPRESSION, 9])
    dados['passagem_maior_deslize_px'] = round(grava_passagem(lacos['parado'][1][0], lacos['andar'][1][0],
                                                              os.path.join(MIDIA, 'passagem.png')), 1)
    grava_comparacao(lacos['andar'][0], lacos['andar'][1], por_quadro, os.path.join(ANIM, 'previa-suave.mp4'))
    with open(os.path.join(MIDIA, 'dados.json'), 'w', encoding='utf-8') as f:
        json.dump(dados, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    avisa('dados.json: %.0f KB' % (os.path.getsize(os.path.join(MIDIA, 'dados.json')) / 1024))
    return 0


if __name__ == '__main__':
    sys.exit(principal())

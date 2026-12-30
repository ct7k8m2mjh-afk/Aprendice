#!/usr/bin/env python3
"""
A marionete do mascote: o que o motor do navegador precisa para mexer partes do corpo por cima do vídeo.

O mascote é um vídeo. Para ele acenar, falar, rir ou inclinar a cabeça sem gerar vídeo novo, o motor entorta
partes do desenho em volta de pontos de giro (ombro, pulso, pescoço, base da cauda, canto da boca). Este programa
mede no próprio vídeo onde ficam essas partes e grava:

  ../laboratorio/midia/boneco.png   as três regiões da marionete, uma em cada canal de cor
                                    vermelho = quanto cada ponto acompanha a cabeça (1 na cabeça, 0 no corpo,
                                               esfumado no pescoço para a pele esticar em vez de rasgar)
                                    verde    = território do braço erguido
                                    azul     = território da cauda
  ../laboratorio/midia/dados.json   (acrescenta) em cada laço, `cabeca`: para cada quadro, a posição da cabeça
                                    em relação ao primeiro quadro do laço parado (giro, tamanho e deslocamento);
                                    e `boneco`: pontos de giro e as curvas dos lábios

Uso:  python3 boneco.py [--previa pasta]     (com --previa grava imagens de conferência na pasta)

Tudo é medido no primeiro quadro do laço parado, em px do quadro (1120 x 592). A cabeça gira como peça rígida
nos dois laços (o tamanho muda menos de 2% e o erro do ajuste fica abaixo de 1 px), então basta um giro e um
deslocamento por quadro para saber onde está cada ponto do rosto.
"""
import json
import os
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
MIDIA = os.path.join(AQUI, '..', 'laboratorio', 'midia')
L, A = 1120, 592

# ---------- medidas feitas no primeiro quadro do laço parado ----------
PIVO_DA_CABECA = (820.0, 238.0)       # o ponto que menos sai do lugar quando a cabeça balança sozinha no vídeo
CANTO_DA_BOCA = (839.0, 269.0)        # onde a abertura da boca começa
SORRISO = (792.0, 263.0)              # o canto do sorriso (a dobra amarela da bochecha)
SOBRANCELHA = (858.0, 150.0)          # o meio da fileira de contas por cima do olho
OMBRO = (800.0, 393.0)                # onde o braço erguido sai de baixo do papo
PULSO = (903.0, 432.0)
BASE_DA_CAUDA = (425.0, 332.0)
CARACOL = (149.0, 414.0)              # o centro do caracol da ponta da cauda

# a costura entre a cabeça e o corpo, de baixo para cima, e depois a borda de trás do capacete
COSTURA = [(800, 380), (785, 345), (775, 305), (768, 262), (762, 215), (764, 180), (770, 158), (780, 138),
           (795, 105), (808, 75), (822, 40), (838, 12)]
# o vão entre o papo e o braço, da direita para a esquerda (por onde passa o limite de baixo da cabeça)
VAO_DO_PAPO = [(1125, 372), (1000, 372), (960, 372), (930, 378), (900, 384), (880, 386), (860, 386), (840, 387),
               (820, 386), (802, 384)]
# território do braço: do vão para baixo, com folga de uns 15 px por baixo do braço e da mão e sempre longe da
# sombra do chão, que começa perto de y = 500 debaixo do corpo (um fio dela subia junto quando o braço erguia).
# Em cima, o limite é o do papo: o que é cabeça nunca é braço (o programa de desenho tira a cabeça desta região),
# e as pontas da franja ficam com a cabeça
BRACO = VAO_DO_PAPO[::-1] + [(1125, 488), (905, 488), (880, 474), (790, 470), (790, 420), (793, 400)]
# território da cauda: tudo à esquerda do corpo, por cima da coxa de trás e antes da sombra do chão
CAUDA = [(432, 240), (432, 372), (415, 376), (400, 378), (380, 381), (360, 386), (340, 394), (320, 404), (300, 420),
         (288, 440), (285, 470), (40, 470), (40, 240)]


def avisa(*t):
    print(*t, flush=True)


def quadros(nome):
    """Os quadros de um laço, lidos do vídeo do laboratório: (cor sem a transparência, transparência 0..1)."""
    cam = os.path.join(MIDIA, nome + '.mp4')
    v = cv2.VideoCapture(cam)
    saida = []
    while True:
        ok, q = v.read()
        if not ok:
            break
        cor = q[:A].astype(np.float32)
        alfa = q[A:2 * A, :, 1].astype(np.float32) / 255.0
        alfa = np.clip((alfa - 0.02) / 0.96, 0, 1)
        saida.append((cor, alfa))
    v.release()
    if not saida:
        raise RuntimeError('não li nenhum quadro de ' + cam)
    return saida


def cinza(cor, alfa):
    """O quadro sobre fundo cinza médio, em tons de cinza (a cor do vídeo já vem multiplicada pela transparência)."""
    comp = cor + 128.0 * (1 - alfa[..., None])
    return cv2.cvtColor(np.clip(comp, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)


def alisa_em_roda(v, janela=5):
    """Média móvel num laço fechado (o último quadro emenda no primeiro)."""
    n = len(v)
    k = janela // 2
    return np.array([np.mean([v[(i + j) % n] for j in range(-k, k + 1)], axis=0) for i in range(n)])


def segue_cabeca(lacos):
    """Para cada quadro dos dois laços: a transformação que leva um ponto da cabeça do primeiro quadro do laço
    parado até onde ele está naquele quadro. Devolve por quadro [a, b, tx, ty]: x' = a·x − b·y + tx, y' = b·x + a·y + ty."""
    cor0, alfa0 = lacos['parado'][0]
    g0 = cinza(cor0, alfa0)
    masc = np.zeros(g0.shape, np.uint8)
    cv2.fillPoly(masc, [np.array([[850, 12], [775, 150], [772, 300], [800, 352], [870, 350], [960, 335], [1010, 300],
                                  [1015, 200], [930, 120]], np.int32)], 255)
    cv2.circle(masc, (859, 212), 48, 0, -1)       # as torres dos olhos giram por conta própria: ficam de fora
    cv2.circle(masc, (990, 232), 30, 0, -1)
    masc[alfa0 < 0.9] = 0
    sift = cv2.SIFT_create(nfeatures=3000, contrastThreshold=0.01)
    k0, d0 = sift.detectAndCompute(g0, masc)
    casa = cv2.BFMatcher()
    saida, conf = {}, {}
    for nome, qs in lacos.items():
        linhas, erros, pontos, escalas = [], [], [], []
        for cor, alfa in qs:
            g = cinza(cor, alfa)
            onde = np.zeros(g.shape, np.uint8)
            onde[0:420, 700:L] = 255
            onde[alfa < 0.9] = 0
            k1, d1 = sift.detectAndCompute(g, onde)
            pares = casa.knnMatch(d0, d1, k=2)
            bons = [m for m, n in pares if m.distance < 0.72 * n.distance]
            a = np.float32([k0[m.queryIdx].pt for m in bons])
            b = np.float32([k1[m.trainIdx].pt for m in bons])
            M, dentro = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=1.5,
                                                    maxIters=5000, confidence=0.999)
            dentro = dentro.ravel().astype(bool)
            res = np.hypot(*((a[dentro] @ M[:, :2].T + M[:, 2]) - b[dentro]).T)
            linhas.append([M[0, 0], M[1, 0], M[0, 2], M[1, 2]])
            erros.append(float(res.mean()))
            pontos.append(int(dentro.sum()))
            escalas.append(float(np.hypot(M[0, 0], M[1, 0])))
        lin = alisa_em_roda(np.array(linhas))
        saida[nome] = lin
        graus = np.degrees(np.arctan2(lin[:, 1], lin[:, 0]))
        conf[nome] = dict(giro_graus=[round(float(graus.min()), 2), round(float(graus.max()), 2)],
                          tamanho=[round(min(escalas), 4), round(max(escalas), 4)],
                          erro_medio_px=round(float(np.mean(erros)), 2), erro_maior_px=round(float(np.max(erros)), 2),
                          menos_pontos=min(pontos))
        avisa(f'cabeça no laço {nome}: giro de {graus.min():.2f} a {graus.max():.2f} graus, tamanho de {min(escalas):.4f} a '
              f'{max(escalas):.4f}, erro médio {np.mean(erros):.2f} px (maior {np.max(erros):.2f}), pelo menos {min(pontos)} pontos')
    return saida, conf


def curvas_dos_labios(cor, alfa):
    """As linhas do lábio de cima e do lábio de baixo, medidas no interior rosado da boca aberta.
    Devolve o eixo da boca (do canto até a ponta da frente) e, ao longo dele, a distância de cada lábio ao eixo."""
    rgb = np.clip(cor / np.maximum(alfa[..., None], 1e-3), 0, 255).astype(np.uint8)
    lab = cv2.cvtColor(rgb, cv2.COLOR_BGR2LAB).astype(np.float32)
    claro, a = lab[..., 0] * 100 / 255, lab[..., 1] - 128
    reg = np.zeros(alfa.shape, bool)
    reg[255:345, 820:975] = True
    dentro = (reg & (alfa > 0.9) & ((a > 2) | ((claro < 38) & (a > -12)))).astype(np.uint8)
    dentro = cv2.morphologyEx(dentro, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, rot, st, _ = cv2.connectedComponentsWithStats(dentro, 8)
    if n < 2:
        raise RuntimeError('não achei o interior da boca')
    dentro = (rot == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)
    dentro = cv2.morphologyEx(dentro, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
    ys, xs = np.nonzero(dentro)
    canto = np.array(CANTO_DA_BOCA)
    j = int(np.argmax(xs))
    frente = np.array([xs[j], ys[xs == xs[j]].mean()])
    comp = float(np.linalg.norm(frente - canto))
    eixo = (frente - canto) / comp
    nor = np.array([-eixo[1], eixo[0]])
    pts = np.stack([xs, ys], 1) - canto
    u, v = pts @ eixo, pts @ nor
    us = np.arange(1, int(comp) + 1)
    cima = np.array([v[(u >= k - 0.5) & (u < k + 0.5)].min() - 0.5 for k in us])
    baixo = np.array([v[(u >= k - 0.5) & (u < k + 0.5)].max() + 0.5 for k in us])
    t = us / comp
    cc, cb = np.polyfit(t, cima, 5), np.polyfit(t, baixo, 5)
    erro = max(np.abs(np.polyval(cc, t) - cima).max(), np.abs(np.polyval(cb, t) - baixo).max())
    avisa(f'boca: eixo a {np.degrees(np.arctan2(eixo[1], eixo[0])):.2f} graus, {comp:.1f} px de comprimento, abertura maior '
          f'{(baixo - cima).max():.1f} px, erro maior do ajuste {erro:.2f} px')
    return dict(canto=[float(canto[0]), float(canto[1])], graus=round(float(np.degrees(np.arctan2(eixo[1], eixo[0]))), 3),
                comprimento=round(comp, 2), labio_de_cima=[round(float(c), 4) for c in cc],
                labio_de_baixo=[round(float(c), 4) for c in cb], abertura_maior=round(float((baixo - cima).max()), 1),
                erro_do_ajuste_px=round(float(erro), 2)), dentro


def esfuma(masc, largura):
    """1 dentro da região, caindo até 0 a `largura` px para fora dela."""
    longe = cv2.distanceTransform((masc == 0).astype(np.uint8), cv2.DIST_L2, 5)
    t = np.clip(1 - longe / largura, 0, 1)
    return t * t * (3 - 2 * t)


def pinta_regioes():
    """As três regiões da marionete (cabeça, braço, cauda), cada uma de 0 a 1."""
    forma = (A, L)
    cab = np.zeros(forma, np.uint8)
    # acima do corpo, atrás do capacete, só existe fundo: ali a região tem folga para a cabeça girar para trás
    costura = [p for p in COSTURA if p[1] >= 138]
    pol = costura + [(768, 118), (760, 95), (756, 60), (756, -6), (1125, -6)] + VAO_DO_PAPO
    cv2.fillPoly(cab, [np.array(pol, np.int32)], 1)
    # do lado do corpo a pele estica num trecho largo (o pescoço); do lado do braço o limite é estreito
    yy = np.arange(A, dtype=np.float32)[:, None] * np.ones((1, L), np.float32)
    t = np.clip((yy - 335) / 30, 0, 1)
    lado_do_corpo = 1 - t * t * (3 - 2 * t)
    cabeca = np.maximum(esfuma(cab, 6), esfuma(cab, 56) * lado_do_corpo)
    braco = np.zeros(forma, np.uint8)
    cv2.fillPoly(braco, [np.array(BRACO, np.int32)], 1)
    cauda = np.zeros(forma, np.uint8)
    cv2.fillPoly(cauda, [np.array(CAUDA, np.int32)], 1)
    return cabeca, esfuma(braco, 5), esfuma(cauda, 5)


def principal():
    previa = sys.argv[sys.argv.index('--previa') + 1] if '--previa' in sys.argv else None
    lacos = {nome: quadros(nome) for nome in ('parado', 'andar')}
    cam = os.path.join(MIDIA, 'dados.json')
    dados = json.load(open(cam, encoding='utf-8'))
    for nome in lacos:
        if len(lacos[nome]) != dados[nome]['quadros']:
            raise RuntimeError(f'{nome}: o vídeo tem {len(lacos[nome])} quadros e dados.json diz {dados[nome]["quadros"]}')

    cabecas, conf = segue_cabeca(lacos)
    for nome, lin in cabecas.items():
        dados[nome]['cabeca'] = [[round(float(a), 5), round(float(b), 5), round(float(tx), 2), round(float(ty), 2)] for a, b, tx, ty in lin]
        # confere com o olho já medido: o olho do primeiro quadro, levado pela cabeça, tem de cair no olho do quadro
        e0 = np.array(dados['parado']['olho'][0])
        dif = [np.hypot(a * e0[0] - b * e0[1] + tx - ox, b * e0[0] + a * e0[1] + ty - oy)
               for (a, b, tx, ty), (ox, oy) in zip(lin, dados[nome]['olho'])]
        conf[nome]['olho_previsto_contra_medido_px'] = round(float(np.max(dif)), 2)
        avisa(f'  {nome}: o olho previsto pela cabeça fica a no máximo {np.max(dif):.2f} px do olho medido')

    cor0, alfa0 = lacos['parado'][0]
    boca, dentro = curvas_dos_labios(cor0, alfa0)
    dados['boneco'] = dict(
        medido_em='primeiro quadro do laço parado, px do quadro',
        pivo_da_cabeca=list(PIVO_DA_CABECA), sorriso=list(SORRISO), sobrancelha=list(SOBRANCELHA),
        ombro=list(OMBRO), pulso=list(PULSO), base_da_cauda=list(BASE_DA_CAUDA), caracol=list(CARACOL),
        boca=boca, conferencia_da_cabeca=conf)
    json.dump(dados, open(cam, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    avisa('gravei', cam)

    cabeca, braco, cauda = pinta_regioes()
    mapa = np.dstack([cauda, braco, cabeca])                       # OpenCV grava na ordem azul, verde, vermelho
    cv2.imwrite(os.path.join(MIDIA, 'boneco.png'), np.round(mapa * 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    avisa('gravei', os.path.join(MIDIA, 'boneco.png'), os.path.getsize(os.path.join(MIDIA, 'boneco.png')), 'bytes')

    if previa:
        os.makedirs(previa, exist_ok=True)
        fundo = np.clip(cor0 + np.array([240, 246, 250]) * (1 - alfa0[..., None]), 0, 255)
        tinta = fundo.copy()
        for regiao, cor in ((cabeca, (60, 60, 255)), (braco, (60, 220, 60)), (cauda, (255, 120, 40))):
            tinta = tinta * (1 - 0.5 * regiao[..., None]) + np.array(cor) * 0.5 * regiao[..., None]
        tinta[dentro] = tinta[dentro] * 0.4 + np.array([255, 0, 255]) * 0.6
        for nome, p in (('pivô', PIVO_DA_CABECA), ('boca', CANTO_DA_BOCA), ('sorriso', SORRISO), ('ombro', OMBRO),
                        ('pulso', PULSO), ('cauda', BASE_DA_CAUDA), ('caracol', CARACOL), ('sobrancelha', SOBRANCELHA)):
            cv2.circle(tinta, (int(p[0]), int(p[1])), 4, (255, 255, 255), -1)
            cv2.circle(tinta, (int(p[0]), int(p[1])), 4, (0, 0, 0), 1)
        cv2.imwrite(os.path.join(previa, 'boneco_regioes.jpg'), tinta.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
        avisa('prévia em', os.path.join(previa, 'boneco_regioes.jpg'))


if __name__ == '__main__':
    principal()

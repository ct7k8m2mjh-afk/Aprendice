#!/usr/bin/env python3
"""3ª passada do número da questão no print (22/12/2026): provas em que o número do print não é o `n` da questão (a numeração
recomeça na língua ou na matéria) ou está desenhado de um jeito que a leitura não pega. Aqui o desenho do cabeçalho de cada
prova é achado pela imagem, sem ler o número.

    python3 app/scripts/numero-print/modelos.py app saida.json          (só mede)
    python3 app/scripts/numero-print/modelos.py app --junta saida.json  (põe no mapa numero-print.json)

UERJ: "QUESTÃO" e o número grande embaixo, num bloco à esquerda do texto (tampa). UNICENTRO: número branco em quadradinho preto
(tampa). UFT: "QUESTÃO 23" com traço duplo até a margem. UERR: faixa com seta ou etiqueta cinza. UNIRG: caixa cinza "Q. 21" com
traço. PUC-Rio: número sozinho na primeira linha (cortes). CMMG: "QUÍMICA - QUESTÕES DE 31 A 40" (corte) e "38." (tampa). FMJ: etiqueta verde (corte).
Depois de juntar, rodar `bordas.py`.
"""
import glob
import json
import os
import re
import sys

import numpy as np
from PIL import Image


def faixas(on):
    ps = np.flatnonzero(on)
    if not len(ps):
        return []
    q = np.flatnonzero(np.diff(ps) > 1)
    return list(zip(np.r_[ps[0], ps[q + 1]].tolist(), (np.r_[ps[q], ps[-1]] + 1).tolist()))


def corte(im, y):
    alt, larg = im.shape[:2]
    return {'cw': round(y / larg, 5), 'ch': round(y / alt, 5)}


def tampa(im, x0, y0, x1, y1):
    alt, larg = im.shape[:2]
    return {'m': [round(max(0, x0) / larg, 5), round(max(0, y0) / alt, 5), round(min(larg, x1) / larg, 5), round(min(alt, y1) / alt, 5)]}


def uerj(im):
    larg = im.shape[1]
    g = im.min(2) < 205
    for frac in (.118, .11, .103, .096, .09, .085, .08, .074, .068, .06, .052, .047):
        lim = int(1000 * frac) if larg > 600 else int(larg * frac)
        t = g[:3200, :lim]
        fx = faixas(t.any(1))
        for (a0, a1), (b0, b1) in zip(fx, fx[1:]):
            if not (5 <= a1 - a0 <= 25 and 36 <= b1 - b0 <= 90 and b0 - a1 <= 22):
                continue
            c = t[a0:b1].any(0)
            xs = np.flatnonzero(c)
            if xs[0] > 40:
                continue
            vaos = [x for x in range(46, lim - 3) if not c[x:x + 4].any()]
            x1 = vaos[0] if vaos else int(xs[-1])
            if not vaos and x1 >= lim - 1:
                break
            if np.flatnonzero(t[a0:a1].any(0))[-1] - xs[0] < 28:
                continue
            return tampa(im, int(xs[0]) - 2, a0 - 2, x1 + 1, b1 + 2)
    return None


def unicentro(im):
    """quadradinho preto (uns 24 px) na beira esquerda, com o número em branco"""
    esc = im[:, :40].max(2) < 110
    for x in range(1, 14):
        for y0, y1 in faixas(esc[:, x]):      # o lado esquerdo do quadradinho é cheio de cima a baixo
            if not 17 <= y1 - y0 <= 34:
                continue
            xs = np.flatnonzero(esc[y0 + 1])
            xs = xs[xs >= x]
            dir_ = x + len(xs) - 1 if len(xs) and xs[-1] - x == len(xs) - 1 else -1      # e o de cima também
            if 14 <= dir_ - x <= 34 and esc[y0:y1, x:dir_ + 1].mean() > .5:
                return tampa(im, x - 3, y0 - 3, dir_ + 4, y1 + 3)
    return None


def uft(im):
    """"QUESTÃO 23" e, até a margem, um traço colorido"""
    larg = im.shape[1]
    t = im.min(2) < 200
    fx = [f for f in faixas(t[:120].any(1)) if f[1] - f[0] >= 8]
    if len(fx) < 2:
        return None
    y0, y1 = fx[0]
    dir_ = t[y0:y1, int(larg * .3):int(larg * .85)]
    linhas = np.flatnonzero(dir_.mean(1) > .95)
    # à direita só há o traço; à esquerda, a palavra
    if not (y1 - y0 <= 24 and 1 <= len(linhas) <= 9 and dir_.any(1).sum() <= 10 and t[y0:y1, :int(larg * .22)].mean() > .08):
        return None
    return corte(im, (y1 + fx[1][0]) // 2)


def uerr(im):
    """faixa do cabeçalho: caixinha preta com seta (2023 a 2025) ou etiqueta cinza (2026)"""
    larg = im.shape[1]
    esc = im[:90].max(2) < 60
    for x in range(0, 45):
        c = faixas(esc[:, x])
        c = [f for f in c if 20 <= f[1] - f[0] <= 40]
        if c and esc[c[0][0]:c[0][1], x:x + 8].mean() > .85:
            return corte(im, c[0][1] + 1)
    cinza = (np.abs(im[:90, :, 0] - im[:90, :, 2]) < 12) & (im[:90].mean(2) > 85) & (im[:90].mean(2) < 150)
    lin = faixas(cinza[:, int(larg * .12):int(larg * .45)].mean(1) > .45)
    if lin and 14 <= lin[-1][1] - lin[0][0] <= 40:
        return corte(im, lin[-1][1] + 3)
    return None


def unirg(im):
    """caixa cinza com "Q. 21" e um traço até a margem"""
    cinza = (np.abs(im[:140] - 192).max(2) < 14)
    lin = faixas(cinza[:, 10:90].mean(1) > .35)
    for i in range(1, len(lin)):
        if lin[i][0] - lin[i - 1][1] > 6:      # cinza de figura, mais embaixo
            lin = lin[:i]
            break
    if lin and 40 <= lin[-1][1] - lin[0][0] <= 75:
        return corte(im, lin[-1][1] + 5)
    return None


def pucrio(im):
    """número sozinho na primeira linha"""
    t = im.min(2) < 150
    fx = [f for f in faixas(t[:80].any(1)) if f[1] - f[0] >= 7]
    if len(fx) < 1:
        return None
    y0, y1 = fx[0]
    xs = np.flatnonzero(t[y0:y1].any(0))
    if xs[-1] > 45 or xs[0] > 14 or y1 - y0 > 24 or xs[-1] - xs[0] < 4:
        return None
    prox = [f for f in faixas(t[y1:y1 + 60].any(1))]
    folga = prox[0][0] if prox else 6
    return corte(im, y1 + min(6, max(1, folga // 2 + 1)))


def cmmg(im):
    """linha da matéria ("QUÍMICA - QUESTÕES DE 31 A 40") e, na linha de baixo, "38." colado no texto"""
    larg = im.shape[1]
    t = im.min(2) < 150
    fx = [f for f in faixas(t[:200].any(1)) if f[1] - f[0] >= 9]
    if len(fx) < 3:
        return None
    (a0, a1), (b0, b1) = fx[0], fx[1]
    xs = np.flatnonzero(t[a0:a1].any(0))
    if xs[0] > 14 or xs[-1] > larg * .7 or b0 - a1 < 10:
        return None
    # o número: do começo da linha até o ponto (mancha baixa, no pé da linha)
    base = t[b0:b1]
    pe_ = b1 - b0
    ponto = None
    for x0, x1 in faixas(base[:, :60].any(0)):
        ys = np.flatnonzero(base[:, x0:x1].any(1))
        if x0 > 12 and x1 - x0 <= 5 and ys[-1] - ys[0] <= 5 and ys[0] > pe_ * .4:
            ponto = x1
            break
    if ponto is None:
        return None
    r = corte(im, (a1 + b0) // 2)
    r.update(tampa(im, 0, b0 - 2, ponto + 1, b1 + 1))
    return r


def fmj(im):
    """etiqueta verde "QUESTÃO 21": o corte passa embaixo dela (a tampa deixava uma ponta verde)"""
    verde = (im[:80, :170, 1] - im[:80, :170, 0] > 50) & (im[:80, :170, 1] - im[:80, :170, 2] > 25)
    lin = [f for f in faixas(verde.sum(1) > 70) if f[1] - f[0] >= 14]
    if not lin or lin[0][0] > 30:
        return None
    y = lin[0][1]
    abaixo = faixas((im[y + 1:y + 60].min(2) < 200).any(1))
    return corte(im, y + 1 + min(4, (abaixo[0][0] if abaixo else 8) // 2))


# etiqueta com desenho: só com a tampa ela ficava vazia, ou com uma ponta à mostra; aqui o corte toma o lugar da tampa
REFAZ = ('fmj-', 'uerr-')
MODELOS = [('fmj-', fmj), ('uerj-', uerj), ('unicentro-', unicentro), ('uft-', uft), ('uerr-', uerr), ('unirg-', unirg), ('pucrio-', pucrio), ('cmmg-', cmmg)]


def main():
    app = sys.argv[1]
    base = os.path.join(app, 'conteudo-fonte')
    destino = os.path.join(base, 'provas', 'numero-print.json')
    with open(destino, encoding='utf-8') as f:
        bruto = f.read()
    mapa = json.loads(bruto)
    if sys.argv[2] == '--junta':
        for parte in sys.argv[3:]:
            with open(parte, encoding='utf-8') as f:
                for k, v in json.load(f).items():
                    atual = mapa.setdefault(k, {})
                    if 'cw' in v and 'm' not in v:
                        atual.pop('m', None), atual.pop('f', None)
                    atual.update(v)
        mapa = {k: mapa[k] for k in sorted(mapa)}
        with open(destino, 'w', encoding='utf-8') as f:
            f.write(json.dumps(mapa, ensure_ascii=False, separators=(',', ':')) + ('\n' if bruto.endswith('\n') else ''))
        print(len(mapa), 'prints no mapa')
        return
    achados, falta = {}, {}
    for pre, fn in MODELOS:
        for arq in sorted(glob.glob(os.path.join(base, 'provas', pre + '*', 'q', '*.webp'))):
            k = os.path.relpath(arq, base)
            if re.search('m|cw', ' '.join(mapa.get(k, {}))) and not (pre in REFAZ and 'm' in mapa[k]):
                continue
            with Image.open(arq) as f:
                im = np.asarray(f.convert('RGB')).astype(np.int16)
            r = fn(im)
            if r:
                achados[k] = r
            else:
                falta.setdefault(k.split('/')[1], []).append(k.split('/')[-1][:-5])
        print(pre, sum(k.startswith('provas/' + pre) for k in achados), 'com número achado;', sum(len(v) for k, v in falta.items() if k.startswith(pre)), 'sem', flush=True)
    with open(sys.argv[2], 'w', encoding='utf-8') as f:
        json.dump(achados, f)
    print(json.dumps(falta))


if __name__ == '__main__':
    main()

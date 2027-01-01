#!/usr/bin/env python3
"""Acha na beira do print os traços da página da prova que não são da questão e põe no mapa o que esconder.

    python3 app/scripts/numero-print/bordas.py app 0/4 parte0.json      (0/4 a 3/4; dá para rodar duas partes ao mesmo tempo)
    python3 app/scripts/numero-print/bordas.py app --junta parte0.json parte1.json ...
    python3 app/scripts/numero-print/bordas.py app --junta      (só aplica o acertos.json, prints conferidos a olho)

- topo: traço que ficou embaixo do cabeçalho com o número -> o corte (`cw`, `ch`) desce até passar dele; onde havia só a
  tampa do número (`m`), o corte toma o lugar dela;
- pé: traço que separava esta questão da seguinte, ou o começo do cabeçalho da seguinte -> `pw`, `ph`;
- lados: traço vertical entre as colunas da página -> `e` (esquerda) e `d` (direita), em fração da largura; quando
  o traço não vai de cima a baixo, [largura, começo, fim], os dois últimos em fração da altura.

Só conta traço fino e solto no branco. Moldura, tabela e figura da questão ficam (o traço delas encosta no conteúdo).
Rodar depois de `cabecalho.py --junta`, quando entrar prova nova, e conferir com `confere_escondido.py`. O site esconde o pedaço (`ImgPrint`); a imagem não muda.
"""
import glob
import json
import os
import re
import sys

import numpy as np
from PIL import Image


def corrida(linha):
    """maior trecho seguido de tinta na linha, em fração da largura (falha de até 2 px não quebra)"""
    ps = np.flatnonzero(linha)
    if not len(ps):
        return 0.0
    quebras = np.flatnonzero(np.diff(ps) > 3)
    ini, fim = np.r_[ps[0], ps[quebras + 1]], np.r_[ps[quebras], ps[-1]]
    return float((fim - ini + 1).max()) / len(linha)


def bandas(tinta, limite):
    """[(início, fim)] das faixas seguidas com tinta; faixas separadas por até 3 linhas brancas são uma só (traço duplo)"""
    saida = []
    for y in np.flatnonzero(tinta > limite):
        if saida and y - saida[-1][1] <= 4:
            saida[-1][1] = int(y)
        else:
            saida.append([int(y), int(y)])
    return saida


def emoldura(t, y, desce):
    """a linha em `y` é o lado de uma moldura? Do lado que fica, dois traços verticais nascem perto das pontas dela (a
    moldura de canto redondo começa uns pontos depois)"""
    alt, larg = t.shape
    a, b = (y + 12, y + 34) if desce else (y - 34, y - 12)
    if a < 0 or b > alt:
        return False
    xs = np.flatnonzero(t[a:b].mean(0) > .9)
    linha = t[max(0, y - 9):y + 3] if desce else t[max(0, y - 3):y + 9]
    for e in xs[xs < .3 * larg]:
        for d in xs[xs > .55 * larg]:
            meio = linha[:, e + 14:d - 14].any(0)
            if len(meio) > 80 and meio.mean() > .93:
                return True
    return False


def topo(t, sem_caixa, inteiro, claro, y0, uel=False):
    """linha em que o corte do topo deve parar, ou None. `t`: sem o número; `sem_caixa`: sem o número e sem a caixinha em
    volta dele; `inteiro`: o print como é; `claro`: idem, com o traço claro (para reconhecer moldura)"""
    achado = None
    # o lado de baixo da caixinha do número, que o corte antigo deixou (só na UEL: nas outras provas é o alto de um quadro)
    n = t[y0:y0 + 8].sum(1)
    risco = [y for y in range(6) if n[y] >= .07 * t.shape[1] and corrida(t[y0 + y]) * t.shape[1] > .97 * n[y]]
    if uel and risco and risco[-1] - risco[0] <= 2 and n[risco[-1] + 1] < .3 * n[risco[-1]]:
        y0 = achado = y0 + risco[-1] + 1
    for _ in range(3):
        b = bandas(sem_caixa[y0:y0 + 150].mean(1), .004)
        if not b or b[0][0] > 60:
            break
        a, z = b[0]
        cheio = z - a <= 13 and max(corrida(r) for r in inteiro[y0 + a:y0 + z + 1]) >= .7
        # enfeite do cabeçalho que não vai de lado a lado (ENEM 2022 a 2024, UEMA): só barra, nenhuma letra
        faixa = [(corrida(r), int(q.sum())) for r, q in zip(inteiro[y0 + a:y0 + z + 1], sem_caixa[y0 + a:y0 + z + 1])]
        enfeite = z - a <= 26 and sum(q for c, q in faixa if c < .28) <= .08 * sum(q for c, q in faixa)
        if not (cheio or enfeite):
            break
        c = bandas(t[y0 + a:y0 + 150].mean(1), .004)      # a caixinha do número pode descer mais que o traço
        z2 = a + c[0][1]
        z = z2 if z2 - z <= 14 else z
        resto = [x for x in b if x[0] > z]
        folga = resto[0][0] - z if resto else 9
        if folga < 3 or emoldura(claro, y0 + z + 2, True):
            break
        y0 = achado = y0 + z + min(3, folga - 1)
    return achado


def pe(t, claro, y0):
    """linha em que a questão acaba, ou None"""
    alt = len(t)
    fim = alt
    for _ in range(3):
        ini = max(y0, fim - 90)
        b = bandas(t[ini:fim].mean(1), .004)
        if len(b) < 2:
            break
        a, z = b[-1]
        c = max(corrida(r) for r in t[ini + a:ini + z + 1])
        folga = fim - ini - 1 - z
        cheio = c >= .6 and z - a <= 9 and folga <= 26
        # começo do cabeçalho da questão seguinte, ou risco curto que nasce na margem (UERJ 2023)
        margem = np.flatnonzero(t[ini + a:ini + z + 1].any(0))[0] <= .02 * t.shape[1]
        pedaco = fim == alt and c >= .08 and z - a <= 6 and folga <= (8 if margem else 3)
        if not (cheio or pedaco) or a - b[-2][1] < 6 or emoldura(claro, ini + a, False):
            break
        fim = ini + a
    return fim - 2 if fim < alt else None      # 2 px de folga: reduzido na tela, o traço ainda aparecia fraquinho


# nestas, o traço da beira é o lado do quadro em que vem a questão (IME) ou o texto (UDESC, UERJ): fica
QUADRO = re.compile(r'/(ime|udesc|uerj)-')


def faixas_de(on):
    """[(início, fim)] das linhas seguidas marcadas (fim exclusivo)"""
    ps = np.flatnonzero(on)
    if not len(ps):
        return []
    q = np.flatnonzero(np.diff(ps) > 1)
    return list(zip(np.r_[ps[0], ps[q + 1]].tolist(), (np.r_[ps[q], ps[-1]] + 1).tolist()))


def lado(t):
    """(colunas a esconder a partir da beira esquerda, linha em que o traço começa, linha em que acaba), ou None. O print de
    duas partes pode ter o traço só numa delas e, na outra, a letra da alternativa no mesmo lugar: cobre-se só a altura dele"""
    n = t[:, :70].sum(0)
    alt = len(t)
    forte = np.flatnonzero(n[:60] >= max(110, .2 * alt))
    forte = np.array([x for x in forte if corrida(t[:, x]) * alt >= .9 * n[x]])      # um traço só, não letras em coluna
    if not len(forte):
        return None
    a = b = int(forte[0])
    meio = t[60:alt - 40, :70].sum(0)
    while b + 1 < 70 and meio[b + 1] > 1:
        b += 1
    if b - a > 14 or b + 6 >= 70 or (a and n[:a].max() > .05 * alt):
        return None
    # de dentro, só pode encostar nele o traço que separa as questões (no alto, no pé e, no print de duas partes, um no meio);
    # mais que isso é tabela ou moldura
    toca = faixas_de(t[:, b + 1])
    meio = [f for f in toca if 60 < f[0] < alt - 40]
    if len(meio) > 1 or any(z - y > 5 or max(corrida(r) for r in t[y:z]) < .6 for y, z in meio) or sum(z - y for y, z in toca) > 18:
        return None
    ps = np.flatnonzero(t[:, a:b + 1].any(1))
    trechos = np.split(ps, np.flatnonzero(np.diff(ps) > 3) + 1)
    grupos = [[]]
    for x in trechos:      # o traço partido em pedaços compridos conta como um só; letra no meio separa
        if len(x) >= 60:
            grupos[-1].extend(x.tolist())
        else:
            grupos.append([])
    linha = max(grupos, key=len)
    if not linha:
        return None
    # as duas pontas encostam em linha deitada: é o lado de um quadro da questão, não o risco da página
    ponta = lambda y: max(corrida(r[a:]) for r in t[max(0, y - 6):y + 7]) > .5
    if linha[0] > 8 and linha[-1] < alt - 9 and ponta(linha[0]) and ponta(linha[-1]):
        return None
    return b + 2, linha[0], linha[-1] + 1


def folha(t, y0, fim):
    """número da página da prova sozinho no meio do pé (PUC Minas): linha em que a questão acaba, ou None"""
    larg = t.shape[1]
    ini = max(y0, fim - 120)
    b = bandas(t[ini:fim].any(1), .5)
    if len(b) < 2:
        return None
    a, z = b[-1]
    xs = np.flatnonzero(t[ini + a:ini + z + 1].any(0))
    if 8 <= z - a <= 20 and xs[-1] - xs[0] <= .035 * larg and abs((xs[0] + xs[-1]) / 2 - larg / 2) < .06 * larg and a - b[-2][1] >= 10:
        return ini + a
    return None


def mede(arq, v):
    """campos novos do mapa para este print (ou None quando nada muda)"""
    with Image.open(arq) as f:
        im = np.asarray(f.convert('RGB')).astype(np.int16)
    alt, larg = im.shape[:2]
    papel = np.median(im[::5, ::5].reshape(-1, 3), axis=0).astype(np.int16)
    if papel.min() < 235 and (im[::5, ::5].min(2) > 250).mean() > .1:      # quase todo o print é uma caixa de cor (PUC-SP)
        papel = np.array([255, 255, 255], np.int16)
    if alt < 120 or larg < 300 or papel.min() < 235:
        return None
    dif = np.abs(im - papel).max(2)
    t, claro = dif > 40, dif > 26
    del im, dif
    novo, inteiro = {}, t
    # traços verticais primeiro: fora deles, o que atravessa a página em cima e embaixo aparece solto
    e, d = (None, None) if QUADRO.search(arq) else (lado(t), lado(t[:, ::-1]))
    if e and d and max(corrida(r) for r in t[:40]) > .7 and max(corrida(r) for r in t[-40:]) > .7:
        return None      # moldura em volta da questão inteira: é da prova, fica
    t = t.copy()
    if e:
        t[e[1]:e[2], :e[0]] = False
    if d:
        t[d[1]:d[2], larg - d[0]:] = False
    sem_caixa = t
    if 'm' in v:
        x0, y0, x1, y1 = v['m']
        t[max(0, int(y0 * alt) - 1):int(y1 * alt) + 2, max(0, int(x0 * larg) - 1):int(x1 * larg) + 2] = False
        sem_caixa = t.copy()
        sem_caixa[max(0, int(y0 * alt) - 16):int(y1 * alt) + 16, max(0, int(x0 * larg) - 40):int(x1 * larg) + 60] = False
    y = int(round(v.get('cw', 0) * larg))
    corte = topo(t, sem_caixa, inteiro, claro, y, '/uel-' in arq)
    if not corte and 'm' in v and '/enem-2020' in arq:      # "enem2020enem2020" até a margem, ao lado do número
        b = bandas(t[:90].mean(1), .004)
        if len(b) > 1 and b[0][0] <= 6 and b[0][1] - b[0][0] <= 22 and b[1][0] - b[0][1] >= 3:
            corte = b[0][1] + 2
    if corte:
        novo['cw'], novo['ch'], y = round(corte / larg, 5), round(corte / alt, 5), corte
    fim = pe(t, claro, y)
    if '/pucminas-' in arq:
        fim = folha(t, y, fim or alt) or fim
    if fim:
        novo['pw'], novo['ph'] = round((alt - fim) / larg, 5), round((alt - fim) / alt, 5)
    if (fim or alt) - y >= 90 and papel.min() >= 250:
        for nome, c in (('e', e), ('d', d)):
            if c:
                l, y0, y1 = c
                inteiro_ = y0 <= y + 8 and y1 >= (fim or alt) - 8
                novo[nome] = round(l / larg, 5) if inteiro_ else [round(l / larg, 5), round(max(0, y0 - 1) / alt, 5), round(min(alt, y1 + 1) / alt, 5)]
    return novo or None


def main():
    base = os.path.join(sys.argv[1], 'conteudo-fonte')
    destino = os.path.join(base, 'provas', 'numero-print.json')
    with open(destino, encoding='utf-8') as f:
        bruto = f.read()
    mapa = json.loads(bruto)
    if sys.argv[2] != '--junta':
        a, b = map(int, sys.argv[2].split('/'))
        achados = {}
        for arq in sorted(glob.glob(os.path.join(base, 'provas', '*', 'q', '*.webp')))[a::b]:
            k = os.path.relpath(arq, base)
            r = mede(arq, mapa.get(k, {}))
            if r:
                achados[k] = r
        with open(sys.argv[3], 'w', encoding='utf-8') as f:
            json.dump(achados, f)
        print(len(achados), 'print(s) com traço na beira')
        return
    if sys.argv[3:]:      # sem partes (`--junta` sozinho): só aplica o acertos.json
        for v in mapa.values():
            for c in ('pw', 'ph', 'e', 'd'):
                v.pop(c, None)
    for parte in sys.argv[3:]:
        with open(parte, encoding='utf-8') as f:
            for k, v in json.load(f).items():
                atual = mapa.setdefault(k, {})
                atual.update(v)
                if 'cw' in v and 'm' in atual and atual['m'][3] <= v['ch']:      # o corte já leva o número inteiro embora
                    atual.pop('m', None), atual.pop('f', None)
    # prints conferidos a olho: o valor final deles vence o programa (null = nada a esconder)
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'acertos.json'), encoding='utf-8') as f:
        mapa.update(json.load(f))
    mapa = {k: mapa[k] for k in sorted(mapa) if mapa[k]}
    with open(destino, 'w', encoding='utf-8') as f:
        f.write(json.dumps(mapa, ensure_ascii=False, separators=(',', ':')) + ('\n' if bruto.endswith('\n') else ''))
    print(len(mapa), 'prints no mapa;', {c: sum(c in v for v in mapa.values()) for c in ('cw', 'm', 'pw', 'e', 'd')})


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Tira a moldura da página e o fim de página que sobraram no print.

    python3 app/scripts/numero-print/moldura.py app --acha moldura.json      (2 minutos; lê o mapa atual)
    python3 app/scripts/numero-print/emendas.py app --junta moldura.json     (põe no mapa os valores conferidos)

Rodar depois do emendas.py e do meio.py. Três casos, cada um só nas provas em que foi visto (22/12/2026):
- MOLDURA: cada coluna da folha vem dentro de um quadro; o print traz pedaços dele, abertos nas emendas. Saem os riscos em pé
  perto da beira e os deitados que se ligam a eles. Quadro da questão, tabela e figura ficam: estão mais para dentro.
- RISCO: folha sem quadro, com um risco de ponta a ponta no alto ou no pé, que caiu no meio do print.
- PE: o risco do pé da página, com o vazio, a figurinha, o logotipo ou o número da folha depois dele: o print acaba na última
  linha do texto. PE_TEXTO: idem, com o título da matéria seguinte depois do risco (lista feita à mão).
Tampa fina: só o risco. O que encosta no risco e segue para dentro é texto ou desenho e não é tampado.
"""
import glob
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np

from emendas import MAPA, corridas, tampado

MOLDURA = ('ufrr-', 'unemat-', 'unitins-2023-2', 'unitins-2024-2', 'unitins-2025-', 'unitins-2026-', 'pucrio-2024-g2', 'fatec-2025-1')
RISCO = ('cmmg-2021-2', 'cmmg-2022-1', 'cmmg-2025-1', 'pucpr-', 'unitins-2022-1-med', 'unitins-2023-1-c2')
PE = MOLDURA + RISCO + ('acafe-2022-', 'cmmg-2023-1', 'enem-2020', 'enem-2022', 'enem-2023', 'enem-2025', 'pucminas-2021-2', 'pucsp-2026', 'uerj-2024-1',
                        'ufpr-2022', 'ufsm-', 'ufu-', 'unespar-', 'unifor-2026-2', 'unimontes-', 'puccampinas-', 'ueg-medicina-2026-1')
# título da matéria seguinte, logotipo ou aviso depois do último risco: corta no último risco acima da altura dada (fração do print)
PE_TEXTO = {
    'puccampinas-2021': {29: 1}, 'puccampinas-2024': {29: 1}, 'puccampinas-2025': {24: 1}, 'puccampinas-2026': {34: 1},
    'puccampinas-2027': {21: 1, 28: 1, 34: 1, 42: 1, 46: 1}, 'ufu-2026': {20: 1, 30: 1, 45: 1}, 'unespar-2025': {41: 1},
    'cmmg-2025-1': {8: .96}, 'cmmg-2022-1': {55: 1}, 'acafe-2022-verao': {27: 1}, 'ueg-medicina-2026-1': {15: 1},
    'unitins-2025-1': {10: .972}, 'pucpr-2024-2': {34: 1}, 'unemat-2022-2': {17: .64},
}
# o começo claro da questão seguinte (balão, quadro cinza) no pé: o print acaba na última linha escura
CLARO = ('unitins-2023-2', 'unitins-2026-2')


# figura, tabela ou quadro com borda perto da beira: o que NÃO é moldura da página. (o quê, de, até): m = em pé para dentro da
# beira, M = qualquer em pé, d = deitado, p = fim do print; alturas em fração do print. Visto um a um em 22/12/2026.
FICA = {
    'ufrr-2021': {70: ('Md', .44, .61), 71: ('Md', .44, .61), 27: ('m', .3, .5), 60: ('md', 0, 1), 66: ('Md', 0, 1), 68: ('Md', 0, 1)},
    'ufrr-2022': {60: ('m', 0, 1)},
    'ufrr-2023': {12: ('d', 0, 1), 21: ('mdp', .4, 1), 24: ('m', .4, .7), 34: ('md', .438, .8), 39: ('md', .3, .6)},
    'ufrr-2025': {15: ('Md', 0, 1)},
    'unemat-2023': {5: ('d', .1, .4), 7: ('m', 0, 1)},
    'unemat-2024-1': {11: ('m', 0, 1), 14: ('d', 0, 1)},
    'unemat-2025-1': {9: ('m', 0, 1), 15: ('md', .18, .31)},
    'unemat-2026-1': {15: ('M', .2, .45), 8: ('d', 0, 1), 22: ('m', 0, 1)},
    'unitins-2023-1-c2': {11: ('dp', 0, 1)},
    'unitins-2023-2': {9: ('Md', 0, 1), 49: ('Md', 0, 1)},
    'unitins-2024-2': {22: ('Md', .2, .61)},
    'unitins-2025-1': {28: ('d', 0, 1)},
    'unitins-2025-2': {48: ('d', 0, 1), 12: ('m', 0, 1), 15: ('d', .185, .27), 23: ('d', 0, 1)},
    'unitins-2026-1-c2': {28: ('dp', 0, 1)},
    'unitins-2026-1': {14: ('m', 0, 1), 34: ('m', 0, 1), 35: ('m', 0, 1)},
    'unitins-2026-2': {22: ('d', 0, 1), 49: ('Md', 0, .6), 50: ('Md', 0, .6)},
    'cmmg-2021-2': {7: ('d', .18, .46)},
    'pucpr-2025-1': {28: ('d', .05, 1)}, 'pucpr-2026-1': {25: ('d', .05, 1)}, 'pucpr-2026-2': {51: ('d', .05, 1)},
    'ueg-medicina-2026-1': {22: ('p', 0, 1)}, 'ufsm-2026': {93: ('p', 0, 1)}, 'enem-2020': {113: ('p', 0, 1)}, 'puccampinas-2022': {23: ('p', 0, 1)},
    'fatec-2025-1': {28: ('Md', 0, 1)}, 'pucrio-2024-g2': {32: ('Md', 0, 1), 40: ('m', 0, 1)},
}


def riscos_deitados(t, minimo):
    """(y0, y1, x0, x1) dos riscos finos com pelo menos `minimo` da largura"""
    h, w = t.shape
    out = []
    for a, b in corridas(t.sum(1) > minimo * w, 1, 1):
        if b - a + 1 > 9:
            continue
        tr = max(corridas(t[a:b + 1].any(0), 1, 4), key=lambda c: c[1] - c[0])
        if tr[1] - tr[0] >= minimo * w:
            out.append((a, b, tr[0], tr[1]))
    return out


def riscos_em_pe(z, lim, minimo):
    """(x0, x1, a, b) dos riscos finos em pé no lado esquerdo de z"""
    out = []
    x = 0
    while x < lim:
        achou = [c for c in corridas(z[:, x], minimo, 3)]
        for a, b in achou:
            g = 1
            while g < 10 and z[a:b + 1, x + g].mean() > .5:
                g += 1
            if g <= 8 and not any(o[0] <= x <= o[1] + 1 and min(o[3], b) - max(o[2], a) > .5 * (b - a) for o in out):
                out.append((x, x + g - 1, a, b))
        x += 1
    return out


def texto(t, a, b):
    """linhas de tinta com altura de letra entre a e b; toco de risco em pé (quadro cortado) não conta"""
    w = t.shape[1]
    return [c for c in corridas(t[a:b].any(1), 2, 2) if c[1] - c[0] > .008 * w and t[a + c[0]:a + c[1] + 1].any(0).sum() > .018 * w]


def rente(o, t):
    """encolhe a folga da tampa do lado em que há letra encostada no risco"""
    p, a, q, b, lado, por = (int(v) if not isinstance(v, str) else v for v in o)
    h, w = t.shape
    a, b, p, q = max(0, a), min(h, b), max(0, p), min(w, q)
    z = (t if lado == 'e' else t[:, ::-1])[a:b, p:q]
    if por == 'deitado':
        tinta, cheio = z.any(1), np.flatnonzero(z.mean(1) > .6)
        if len(cheio):
            cima, baixo = np.flatnonzero(tinta[:cheio[0]]), np.flatnonzero(tinta[cheio[-1] + 1:])
            # a emenda entre as duas folhas (dois riscos com um cisco no meio) só encolhe para fora
            b = a + cheio[-1] + 1 + (baixo[0] if len(baixo) else len(tinta) - cheio[-1] - 1)
            a = a + (cima[-1] + 1 if len(cima) else 0)
    elif por == 'moldura':
        tinta, cheio = z.any(0), np.flatnonzero(z.mean(0) > .5)
        if len(cheio):
            dentro = np.flatnonzero(tinta[cheio[-1] + 1:])
            q = p + cheio[-1] + 1 + (dentro[0] if len(dentro) else len(tinta) - cheio[-1] - 1)
    # meio ponto de folga: na tela o print encolhe e a beira do risco espalha
    return [int(p), max(0, float(a) - .5), float(q) + .5, float(b) + .5, lado, por] if por in ('deitado', 'moldura') else [int(p), int(a), int(q), int(b), lado, por]


def fica(prova, n, o, h, w):
    """esta tampa está em cima de figura, tabela ou quadro da questão?"""
    q = FICA.get(prova, {}).get(n)
    if not q or not q[1] <= (o[1] + o[3]) / 2 / h <= q[2]:
        return False
    if o[5] == 'moldura':
        return 'M' in q[0] or ('m' in q[0] and o[0] > .02 * w)
    return o[5][0] in q[0]


def um(arg):
    k, base = arg
    prova, n = k.split('/')[1], int(k.split('/')[-1][:3])
    im, y0, y1 = tampado(k, base)
    h, w = im.shape
    if y1 - y0 < 80:
        return None
    t = im < min(232, int(np.median(im)) - 12)
    t[:y0] = False
    t[y1:] = False
    ret = []
    topo = None
    # Unitins 2024/2: a caixinha do número, vazia, no alto do print
    if prova == 'unitins-2024-2':
        caixa = [c for c in riscos_deitados(t[:y0 + int(.14 * w)], .2) if c[3] - c[2] < .5 * w and c[2] < .03 * w]
        if caixa and len(texto(t, y0, caixa[-1][1])) <= 1:
            topo = caixa[-1][1] + 4
            t[:topo] = False
            y0 = topo
    if prova.startswith(MOLDURA):
        lim = int(.115 * w)
        pes = {'e': riscos_em_pe(t, lim, max(26, int(.05 * w))), 'd': riscos_em_pe(t[:, ::-1], lim, max(26, int(.05 * w)))}
        dei = riscos_deitados(t, .16)
        for lado in 'ed':
            z = t if lado == 'e' else t[:, ::-1]
            for x0, x1, a, b in pes[lado]:
                # moldura: comprida, ou ligada a um risco deitado que vai até perto da outra beira
                liga = any(min(abs(c[0] - a), abs(c[1] - b)) < 10 for c in dei if c[3] - c[2] > .55 * w)
                if b - a < (.05 if liga else .16) * w and not (a - y0 < 8 or y1 - b < 8):
                    continue
                # tabela: riscos deitados saindo do meio do risco
                m = z[a + 8:max(a + 9, b - 8), x1 + 1:]
                sai = sum(1 for c in riscos_deitados(m, .1) if c[2] < 6 and m[c[0]:c[1] + 1, c[2]:c[3]].mean() > .9)      # linha cheia: letra não conta
                if sai:
                    continue
                ret.append([max(0, x0 - 2), max(y0, a - 3), x1 + 3, min(y1, b + 4), lado, 'moldura'])
        # na emenda o texto encosta no risco: vale o risco de ponta a ponta com texto de um lado e vazio do outro (sublinhado e
        # linha de figura têm coisa dos dois lados)
        colado = []
        dentro, vao = slice(int(.05 * w), int(.95 * w)), max(12, int(.02 * w))
        for a, b, p, q in riscos_deitados(t, .86):
            cima, baixo = t[max(y0, a - vao):max(0, a - 1), dentro].any(), t[b + 2:b + vao, dentro].any()
            if cima != baixo:
                colado.append((a, b, p, q))
        dei = [c for c in dei if not any(c[0] <= d[1] and c[1] >= d[0] for d in colado)] + colado
        for a, b, p, q in dei:
            viz = np.r_[t[max(0, a - 3):a, p:q], t[b + 1:b + 4, p:q]]
            if len(viz) and viz.mean() > .03 and (a, b, p, q) not in colado:
                continue
            # as pontas chegam à beira ou a um risco em pé da moldura
            ex = lambda v, lado: v <= .03 * w or any(o[5] == 'moldura' and o[4] == lado and abs(o[0] + 2 - v) < 12 for o in ret)
            pontas = ex(p, 'e') + ex(w - 1 - q, 'd')
            if pontas < 2 and not (pontas and q - p > .8 * w):
                continue
            ret.append([max(0, p - 2), a - 2, min(w, q + 3), b + 3, 'e', 'deitado'])
    elif prova.startswith(RISCO):
        for a, b, p, q in riscos_deitados(t, .62):
            viz = np.r_[t[max(0, a - 3):a, p:q], t[b + 1:b + 4, p:q]]
            if q - p < .93 * w or (len(viz) and a - y0 > 4 and viz.mean() > .03):
                continue
            # quadro de instrução ou caixa cinza: tem lado, ou fundo que não é o do papel
            lado = lambda x: any(z.size and z.any(1).mean() > .3 for z in (t[max(0, a - 48):max(0, a - 2), max(0, x - 6):x + 7], t[b + 3:b + 49, max(0, x - 6):x + 7]))
            fundo = lambda y: abs(int(np.median(im[y:y + 4, p + 9:q - 9])) - int(np.median(im))) > 6 if 0 <= y < h - 4 else False
            if lado(p) or lado(q) or fundo(b + 6) or fundo(a - 10):
                continue
            ret.append([max(0, p - 2), max(0, a - 2), min(w, q + 3), b + 3, 'e', 'deitado'])
    ret = [o for o in ret if not fica(prova, n, o, h, w)]
    # toco do quadro que sobrou na mesma beira
    for lado in 'ed':
        fs = [o for o in ret if o[5] == 'moldura' and o[4] == lado and o[2] < .035 * w]
        if fs:
            x = max(o[2] for o in fs)
            z = (t if lado == 'e' else t[:, ::-1])[:, :x + 3].copy()
            for o in ret:
                if o[4] == lado or o[5] == 'deitado':
                    z[int(o[1]):int(o[3])] = False
            for a, b in corridas(z.any(1), 2, 2):
                # só colado na ponta do risco ou no alto do print: longe disso é letra fina ("i", "l") de linha sem margem
                if min([a - y0] + [min(abs(a - o[3]), abs(o[1] - b)) for o in fs]) > 14:
                    continue
                if not z[a:b + 1, x:].any() and not fica(prova, n, [0, a, x, b, lado, 'moldura'], h, w):
                    ret.append([0, max(0, a - 1), x, b + 2, lado, 'moldura'])
    # as duas metades da folha: o pé de uma coluna, um cisco e o alto da outra saem numa tampa só
    dd = sorted((o for o in ret if o[5] == 'deitado'), key=lambda o: o[1])
    for c, d in zip(dd, dd[1:]):
        if 0 < d[1] - c[3] < .07 * w and t[c[3]:d[1]].sum() < .0012 * w * w and not texto(t, c[3], d[1]):
            d[0], d[1], d[2] = 0, c[1], w
            ret.remove(c)
    # o fim do print
    if prova.startswith(PE) or n in PE_TEXTO.get(prova, ()):
        s = t.copy()
        for p, a, q, b, lado, _ in ret:
            if lado == 'd':
                p, q = w - q, w - p
            s[int(a):int(b), int(p):int(q)] = False
        dei = riscos_deitados(t, .4)
        # para saber se ainda vem texto depois do risco, os outros riscos deitados não contam
        so = s.copy()
        for a, b, p, q in riscos_deitados(t, .2):
            so[a - 1:b + 2, p:q + 1] = False
        corte = None
        for a, b, p, q in dei:
            depois = texto(so, b + 3, y1)
            if n in PE_TEXTO.get(prova, ()):
                corte = a if y0 + .5 * (y1 - y0) < a < PE_TEXTO[prova][n] * h else corte
                continue
            if prova.startswith('enem-') and depois:   # quadradinhos do canto da folha
                x = np.flatnonzero(s[b + 3:y1].any(0))
                if x[-1] - x[0] < .06 * w and (x[0] < .06 * w or x[-1] > .94 * w):
                    depois = []
            if not depois:
                corte = min(corte or a, a)
        if prova == 'unifor-2026-2':                   # o logotipo do alto da folha seguinte: sozinho na beira, mais alto que uma linha
            for a, b in corridas(so[:, :int(.13 * w)].any(1), int(.035 * w), 2):
                if y1 - a < .3 * w and so[a:b + 1, int(.13 * w):].sum() == 0:
                    corte = a
        if corte is None and prova.startswith(CLARO):
            escuro = np.flatnonzero((s & (im < 120)).sum(1) >= 2)
            claro = np.flatnonzero(t.any(1))
            if len(escuro) and claro[-1] - escuro[-1] > .02 * w:
                corte = min(int(escuro[-1]) + 3 + max(8, int(.014 * w)), int(next(y for y in claro if y > escuro[-1] + 3 and not (s[y] & (im[y] < 150)).any())))
        if corte is not None:
            m = s[:max(y0 + 1, corte - 1)].copy()
            for a, b, p, q in riscos_deitados(t, .3) if prova.startswith(MOLDURA) or prova == 'unifor-2026-2' else dei:      # outros riscos soltos no fim, um atrás do outro
                if b < corte:
                    m[a - 1:b + 2] = False
            tinta = np.flatnonzero(m.sum(1) >= 2)
            if len(tinta):
                fim = min(corte - 1, int(tinta[-1]) + 1 + max(8, int(.014 * w)))
                if y1 - fim > .012 * w and not fica(prova, n, [0, fim, w, h, 'e', 'pe'], h, w):
                    ret = [r for r in ret if r[1] < fim - 2] + [[0, fim, w, h, 'e', 'pe']]
    if topo:
        ret = [r for r in ret if r[3] > topo] + [[0, 0, w, topo, 'e', 'topo']]
    if not ret:
        return None
    ret = [rente(o, t) for o in ret]
    out = []
    for p, a, q, b, lado, por in ret:
        if lado == 'd':
            p, q = w - q, w - p
        out.append([[round(max(0, p) / w, 5), round(max(0, a) / h, 5), round(min(w, q) / w, 5), round(min(h, b) / h, 5)], por])
    return k, out


def main():
    base = os.path.join(sys.argv[1], 'conteudo-fonte')
    with open(sys.argv[4] if len(sys.argv) > 4 else os.path.join(base, 'provas', 'numero-print.json'), encoding='utf-8') as f:
        MAPA.update(json.load(f))
    ks = [os.path.relpath(f, base) for f in sorted(glob.glob(os.path.join(base, 'provas', '*', 'q', '*.webp')))]
    ks = [k for k in ks if k.split('/')[1].startswith(PE) or k.split('/')[1] in PE_TEXTO]
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) - 1)) as ex:
        r = dict(x for x in ex.map(um, [(k, base) for k in ks], chunksize=40) if x)
    with open(sys.argv[3], 'w', encoding='utf-8') as f:
        json.dump(r, f)
    print(len(ks), 'olhados;', len(r), 'com moldura, risco ou fim de página')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Tira o que ainda sobra da página da prova nos lados do print, depois do bordas.py: o risco entre as colunas que o bordas.py não
pegou (print montado de duas partes, risco fino) e o pedaço das letras da coluna vizinha.

    python3 app/scripts/numero-print/sobras.py app --acha sobras.json        (1 minuto; lê o mapa atual)
    python3 app/scripts/numero-print/sobras.py app --junta sobras.json       (põe no mapa os valores conferidos)

Só mexe em `e`/`d` (faixa coberta nos lados, em fração: largura, ou [largura, começo, fim]). Regras:
- risco: tinta reta e fina numa coluna a menos de 5% da beira, com branco logo depois dela, cujas pontas não viram para dentro
  (se viram, é lado de quadro, tabela ou figura da questão, e fica);
- vizinha: letras encostadas na beira do print (cortadas pelo recorte), separadas do texto por uma faixa toda branca;
- nada do lado de dentro do risco pode ficar sob a tampa. O que estiver do lado de fora dele é da coluna vizinha.
FORA: provas em que o texto ou a questão vem num quadro que chega à beira. Conferir as folhas antes de juntar (22/12/2026).
"""
import glob
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

FORA = ('ime-', 'uerj-', 'udesc-', 'unirg-', 'uva-', 'upe-ssa3-', 'pucsp-', 'pucminas-', 'fatec-', 'uft-', 'unifesp-', 'fuvest-', 'uel-2025')
MAPA = {}


def corridas(b, minimo=1, buraco=2):
    p = np.flatnonzero(b)
    if not len(p):
        return []
    return [(int(g[0]), int(g[-1])) for g in np.split(p, np.flatnonzero(np.diff(p) > buraco) + 1) if g[-1] - g[0] + 1 >= minimo]


def lado(t, y0, y1, antes):
    """t: tinta com a beira em x = 0. Devolve (largura em px, começo, fim, motivo) ou None"""
    alt, larg = t.shape
    lim = int(.05 * larg)
    # risco deitado (muita tinta e poucas trocas de cor na linha): não conta
    deitada = (t.sum(1) > .3 * larg) & (np.abs(np.diff(t.astype(np.int8), axis=1)).sum(1) < 14)
    z = t[:, :lim + 40] & ~deitada[:, None]
    achado = []
    soma = z[y0:y1, :lim].sum(0)
    for x in np.flatnonzero(soma >= max(60, .12 * (y1 - y0))):
        x = int(x)
        for a, b in corridas(z[y0:y1, x], max(60, .12 * (y1 - y0))):
            a, b = a + y0, b + y0
            faixa = z[a:b + 1]
            g = 1
            while faixa[:, x + g].mean() > .8 and g < 6:
                g += 1
            if g > 5 or faixa[:, x + g + 1:x + g + 4].any(1).mean() > .03:
                continue
            dentro = t[:, x + g:x + g + 25]
            if any(dentro[max(0, p - 3):p + 4].any(0).mean() > .9 for p in (a, b)):
                continue
            achado.append((x, x + g, a, b))
    if achado:
        x = max(f[1] for f in achado) + 1
        a, b = min(f[2] for f in achado), max(f[3] for f in achado)
        if antes:
            x, a, b = max(x, antes[0]), min(a, antes[1]), max(b, antes[2])
        a, b = max(0, a - 3), min(alt, b + 4)
        # do lado de dentro do último risco, nada; nos pedaços sem risco, a faixa toda tem de estar branca
        com = np.zeros(alt, bool)
        for f in achado:
            com[max(0, f[2] - 3):f[3] + 4] = True
        if antes:
            com[antes[1]:antes[2] + 1] = True
        # risco mais para fora que o outro (ou já coberto antes): dele até x, fora os outros riscos, só branco
        resto = z.copy()
        for f in achado:
            resto[max(0, f[2] - 3):f[3] + 4, max(0, f[0] - 1):f[1] + 1] = False
        trechos = [(f[1] + 1, f[2], f[3]) for f in achado] + ([antes] if antes else [])
        invade = any(resto[p:q + 1, c:x].any(1).mean() > .01 for c, p, q in trechos if c < x)
        if invade or z[a:b][~com[a:b]][:, :x].any():
            # sem unir: só o maior
            f = max(achado, key=lambda f: f[3] - f[2])
            if antes:
                return None
            return f[1] + 1, max(0, f[2] - 3), min(alt, f[3] + 4), 'risco'
        return x, a, b, 'risco'
    if antes:
        return None
    # letras da coluna vizinha: tinta na beira e, antes do texto, uma faixa toda branca
    col = z[y0:y1].any(0)
    if not col[0] or z[y0:y1, 0].sum() < 6:
        return None
    vazio = [c for c in corridas(~col[:lim + 40], 6, 1) if c[0] < lim]
    if not vazio:
        return None
    x = vazio[0][0] + 2
    if len(corridas(z[y0:y1, 0], 1, 6)) < 3:
        return None
    return x, 0, alt, 'vizinha'


def um(f):
    k = f.split('conteudo-fonte/')[1]
    if k.split('/')[1].startswith(FORA):
        return None
    v = MAPA.get(k) or {}
    im = np.asarray(Image.open(f).convert('L')).astype(int)
    t = im < 200
    alt, larg = t.shape
    y0, y1 = round(v.get('cw', 0) * larg), alt - round(v.get('pw', 0) * larg)
    if y1 - y0 < 80:
        return None
    novo = {}
    for n in 'ed':
        c = v.get(n)
        antes = None
        if c is not None:
            c = c if isinstance(c, list) else [c, 0, 1]
            antes = (int(np.ceil(c[0] * larg)), int(c[1] * alt), int(np.ceil(c[2] * alt)))
        z = (t if n == 'e' else t[:, ::-1]).copy()
        if antes:
            z[antes[1]:antes[2], :antes[0]] = False
        r = lado(z, y0, y1, antes)
        if r:
            x, a, b, por = r
            inteiro = a <= y0 + 4 and b >= y1 - 4
            novo[n] = [round(x / larg, 5) if inteiro else [round(x / larg, 5), round(a / alt, 5), round(b / alt, 5)], por]
    return (k, novo) if novo else None


def main():
    base = os.path.join(sys.argv[1], 'conteudo-fonte')
    mapa = os.path.join(base, 'provas', 'numero-print.json')
    with open(mapa, encoding='utf-8') as f:
        MAPA.update(json.load(f))
    if sys.argv[2] == '--acha':
        fs = sorted(glob.glob(os.path.join(base, 'provas', '*', 'q', '*.webp')))
        with ProcessPoolExecutor(4) as ex:
            r = dict(x for x in ex.map(um, fs, chunksize=60) if x)
        # o risco da página cai no mesmo lugar em muitos prints da prova; o que aparece em 1 a 3 é moldura de figura
        prova = lambda k: k.split('/')[1]
        larg = lambda x: x[0][0] if isinstance(x[0], list) else x[0]
        lugar = [(prova(k), n, larg(x)) for k, v in r.items() for n, x in v.items()]
        r = {k: {n: x for n, x in v.items() if sum(p == prova(k) and l == n and abs(w - larg(x)) < .006 for p, l, w in lugar) >= 4} for k, v in r.items()}
        r = {k: v for k, v in r.items() if v}
        with open(sys.argv[3], 'w', encoding='utf-8') as f:
            json.dump(r, f)
        print(len(r), 'prints com sobra nos lados')
        return
    n = 0
    for arq in sys.argv[3:]:
        with open(arq, encoding='utf-8') as f:
            for k, novo in json.load(f).items():
                MAPA.setdefault(k, {}).update({c: x[0] for c, x in novo.items()})
                n += 1
    with open(mapa, 'w', encoding='utf-8') as f:
        json.dump(MAPA, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    print(n, 'prints mudados;', len(MAPA), 'no mapa')


if __name__ == '__main__':
    main()

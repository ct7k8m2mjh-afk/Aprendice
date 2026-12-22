#!/usr/bin/env python3
"""CMMG: a linha da matéria no topo do print ("BIOLOGIA - QUESTÕES DE 16 A 30") sai com um corte.

    python3 app/scripts/numero-print/materia.py app            (acha pela leitura e põe `cw`/`ch` no mapa; 1 minuto)

Rodar depois do meio.py. Logo abaixo da linha, o print montado de dois pedaços às vezes traz a tampa de uma caixa de instrução:
ela fica quando a caixa continua no pedaço de baixo (os lados descem nas mesmas pontas) e sai quando está solta ou repetida.
"""
import glob
import json
import os
import re
import sys

import numpy as np
from PIL import Image


def corridas(b):
    p = np.flatnonzero(b)
    return [(int(g[0]), int(g[-1])) for g in np.split(p, np.flatnonzero(np.diff(p) > 1) + 1)] if len(p) else []


def corte(arq):
    import pytesseract
    im = Image.open(arq).convert('L')
    a = np.asarray(im).astype(int)
    h, w = a.shape
    t = a < 170
    ls = corridas(t[:320].any(1))
    letra = [x for x in ls if x[1] - x[0] >= 8]
    if not letra:
        return None
    y0, y1 = letra[0]
    c = im.crop((0, max(0, y0 - 6), w, y1 + 7))
    s = pytesseract.image_to_string(c.resize((c.width * 2, c.height * 2)), lang='por', config='--psm 7').strip()
    if not re.search(r'QUEST[ÕOÔ]ES\s+DE\s+\d+\s*A?\s*\d+$', s) or len(s) > 70:
        return None
    y = y1 + 1
    dep = [x for x in ls if x[0] > y1]
    for n, x in enumerate(dep[:3]):
        topo = t[x[0]:x[0] + 3].any(0)
        if x[1] - x[0] > 16 or topo.mean() < .7 or n + 1 >= len(dep):
            break
        xs = np.flatnonzero(topo)
        z = t[dep[n + 1][0]:dep[n + 1][0] + 8]
        lados = all(z[:, max(0, p - 4):p + 5].any(1).mean() > .8 for p in (xs[0], xs[-1]))
        if lados and z[:4].any(0).mean() < .7:
            break
        y = x[1] + 1
    prox = [x[0] for x in ls if x[0] >= y]
    return (max(y + 1, prox[0] - 8), w, h) if prox else None


def main():
    base = os.path.join(sys.argv[1], 'conteudo-fonte')
    destino = os.path.join(base, 'provas', 'numero-print.json')
    with open(destino, encoding='utf-8') as f:
        bruto = f.read()
    mapa = json.loads(bruto)
    n = 0
    for arq in sorted(glob.glob(os.path.join(base, 'provas', 'cmmg-*', 'q', '*.webp'))):
        k = os.path.relpath(arq, base)
        if 'cw' in mapa.get(k, {}):
            continue
        r = corte(arq)
        if r:
            y, w, h = r
            v = mapa.setdefault(k, {})
            v['cw'], v['ch'] = round(y / w, 5), round(y / h, 5)
            n += 1
    with open(destino, 'w', encoding='utf-8') as f:
        json.dump(mapa, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
        f.write('\n' if bruto.endswith('\n') else '')
    print(n, 'prints com a linha da matéria cortada')


if __name__ == '__main__':
    main()

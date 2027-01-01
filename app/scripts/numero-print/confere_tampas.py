#!/usr/bin/env python3
"""Mede, sem ler, se uma tampa do mapa cobre mais do que devia. Meio minuto, todos os prints; lista os casos para olhar um a um.

    python3 app/scripts/numero-print/confere_tampas.py app

- PALAVRA: a tampa do número tem um pedaço de tinta a mais que as tampas das outras questões da mesma prova: costuma ser a primeira
  palavra do enunciado. O leitor de texto não acusa palavra curta ("No", "A", "O"), e 18 enunciados foram ao ar sem ela (22/12/2026).
- TINTA: a tampa extra (`x`) esconde tinta que não é risco reto: letra, rótulo de eixo, desenho.
- LADO: a beira da tampa do lado (`e`, `d`) passa no meio de uma letra (desde 01/01/2027: uma comeu o fim de três linhas do enunciado
  da URCA 2024-2 nº 86, outra o "D)" e o "E)" da Unitins 2022-1 nº 9, e a ferramenta não avisava). Só vê letra: figura cortada no lado, só olhando.
Completa o confere_escondido.py, que lê o que some; não substitui olhar as folhas: linha de tabela, de fração e de figura é
risco reto, e só se vê olhando.
"""
import collections
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage

from emendas import corridas


def um(arg):
    k, v, base = arg
    im = np.asarray(Image.open(os.path.join(base, k)).convert('L')).astype(int)
    h, w = im.shape
    r = {}
    if 'm' in v:
        a, b, c, d = v['m']
        z = im[int(b * h):int(np.ceil(d * h)), int(a * w):int(np.ceil(c * w))]
        if z.size > 50:
            t = abs(z - np.median(z)) > 70
            t = t[t.mean(1) <= .6]
            ls = corridas(t.any(1), 6, 1)
            if ls:
                p, q = max(ls, key=lambda x: x[1] - x[0])
                alt = q - p + 1
                t = t[p:q + 1]
                gs = corridas(t.any(0), 1, max(3, int(.42 * alt)))
                r['m'] = sum(t[:, x:y + 1].any(1).sum() > .5 * alt for x, y in gs)
    y0, y1 = int(v.get('cw', 0) * w), h - int(v.get('pw', 0) * w)
    t = im < min(200, int(np.median(im)) - 30)
    for lado in 'ed':
        if lado in v:
            l, a, b = v[lado] if isinstance(v[lado], list) else (v[lado], 0, 1)
            beira = int(np.ceil(l * w)) if lado == 'e' else w - int(np.ceil(l * w))
            z = im[max(y0, int(a * h)):min(y1, int(np.ceil(b * h)))] < 165
            if not z.size:
                continue
            # letra com um pedaço de cada lado da beira da tampa (o lado de fora é a coluna vizinha: palavra inteira lá é sobra mesmo)
            n = sum(5 <= s[0].stop - s[0].start <= 45 and s[1].stop - s[1].start <= 60 and s[1].start < beira - 1 and s[1].stop > beira + 1
                    for s in ndimage.find_objects(ndimage.label(z, np.ones((3, 3)))[0]))
            if n:
                r[lado] = n
    for j, (a, b, c, d) in enumerate(v.get('x', [])):
        z = t[max(y0, int(b * h)):min(y1, int(np.ceil(d * h))), max(0, int(a * w)):int(np.ceil(c * w))].copy()
        if not z.size:
            continue
        em_pe = z.shape[0] >= z.shape[1]
        for i in np.flatnonzero(z.mean(0 if em_pe else 1) > .4):
            if em_pe:
                z[:, max(0, i - 1):i + 2] = False
            else:
                z[max(0, i - 1):i + 2] = False
        if z.sum() > 14:
            r[f'x{j}'] = int(z.sum())
    return k, r


def main():
    base = os.path.join(sys.argv[1], 'conteudo-fonte')
    with open(os.path.join(base, 'provas', 'numero-print.json'), encoding='utf-8') as f:
        mapa = json.load(f)
    # os prints do protótipo só existem no site convertido (app/public/conteudo)
    site = os.path.join(sys.argv[1], 'public', 'conteudo')
    ks = [(k, v, b) for k, v in mapa.items() if set(v) & set('mxed') for b in (base, site) if os.path.exists(os.path.join(b, k))]
    ks = list({k: (k, v, b) for k, v, b in reversed(ks)}.values())
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) - 1)) as ex:
        r = dict(ex.map(um, ks, chunksize=100))
    comum = collections.defaultdict(collections.Counter)
    for k, x in r.items():
        if 'm' in x:
            comum[k.split('/')[1]][x['m']] += 1
    n = collections.Counter()
    for k, x in sorted(r.items()):
        normal = comum[k.split('/')[1]].most_common(1)[0][0] if 'm' in x else 0
        if x.get('m', 0) > normal:
            n['palavra'] += 1
            print('PALAVRA', k, x['m'], 'pedaços; o comum na prova é', normal)
        for c in x:
            if c in 'ed':
                n['lado'] += 1
                print('LADO', k, c, x[c], 'letras partidas')
            elif c != 'm':
                n['tinta'] += 1
                print('TINTA', k, c, x[c], 'pontos')
    print(len(r), 'prints medidos;', dict(n))


if __name__ == '__main__':
    main()

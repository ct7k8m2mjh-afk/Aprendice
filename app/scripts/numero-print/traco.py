#!/usr/bin/env python3
"""Tira do topo do print o traço colorido que sobra do cabeçalho (Einstein e UEA) depois do corte do número.

    python3 app/scripts/numero-print/traco.py app [--grava]

Rodar depois de `cabecalho.py --junta`, quando entrar prova nova dessas bancas. Só mexe onde há um traço fino de lado a lado
logo no começo do que ficou, com pelo menos 3 linhas em branco embaixo; moldura e figura da questão não têm esse branco.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

BANCAS = ('einstein', 'uea')


def corte_sem_traco(im, y0):
    """linha do print em que o corte deve parar, ou None quando não há traço"""
    faixa = im[y0:y0 + 60]
    tinta = (np.abs(faixa - 255).sum(2) > 45).mean(1)
    i = 0
    while i < min(9, len(tinta)) and tinta[i] < .02:
        i += 1
    if i >= len(tinta) or tinta[i:i + 3].max() < .7:
        return None
    ult = i
    for j in range(i, min(len(tinta), i + 16)):
        if tinta[j] > .02:
            ult = j
        elif j - ult > 3:
            break
    if ult - i > 12 or (tinta[ult + 1:ult + 4] > .002).any():
        return None
    return y0 + ult + 2


def main():
    app = sys.argv[1]
    arq = os.path.join(app, 'conteudo-fonte', 'provas', 'numero-print.json')
    with open(arq, encoding='utf-8') as f:
        bruto = f.read()
    mapa, n = json.loads(bruto), 0
    for k, v in mapa.items():
        if 'cw' not in v or not k.startswith('provas/') or not k.split('/')[1].startswith(BANCAS):
            continue
        with Image.open(os.path.join(app, 'conteudo-fonte', k)) as f:
            im = np.asarray(f.convert('RGB')).astype(int)
        alt, larg = im.shape[:2]
        y = corte_sem_traco(im, int(round(v['cw'] * larg)))
        if y:
            v['cw'], v['ch'], n = round(y / larg, 5), round(y / alt, 5), n + 1
    print(n, 'traço(s)')
    if '--grava' in sys.argv and n:
        with open(arq, 'w', encoding='utf-8') as f:
            f.write(json.dumps(mapa, ensure_ascii=False, separators=(',', ':')) + ('\n' if bruto.endswith('\n') else ''))


if __name__ == '__main__':
    main()

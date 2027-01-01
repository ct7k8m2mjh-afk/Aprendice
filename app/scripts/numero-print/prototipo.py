#!/usr/bin/env python3
"""Número da questão nos prints do PROTÓTIPO (questões sem o campo `print`): no meio, depois do texto de apoio, e no alto.

    python3 app/scripts/numero-print/prototipo.py app --acha proto.json     (só lê; precisa do site convertido em app/public/conteudo)
    python3 app/scripts/numero-print/prototipo.py app --junta proto.json    (põe no mapa; não mexe em quem já está lá)

O meio.py só lê os prints das provas completas, então estes ficaram de fora das varreduras de 22/12/2026 (achado em 31/12/2026: por
`Pbe4a169`, "11" no meio do print). Cada coleção antiga tem um desenho de cabeçalho, e cada desenho tem o seu jeito de achar:
  objetivo   número preto grande e um traço fino embaixo, de margem a margem (Curso Objetivo)
  etiqueta   quadrado laranja, "QUESTÃO 05" e um traço (São Camilo 2017 a 2019)
  linha      "27." em negrito no começo da linha do enunciado (São Camilo 2014 a 2024, Química): a tampa cobre só o número
  enem       "QUESTÃO 173" com o enfeite, no alto: corte
Número com o enunciado logo abaixo do alto do print vira corte (`cw`/`ch`); no meio, tampa (`m`), e o traço, outra tampa (`x`), para a
marca-d'água não ganhar um buraco. Conferir todos a olho antes de juntar.
"""
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage

MATERIAS = ('bio', 'qui', 'mat', 'por')
CONT = ''


def caixas(z, x=0, y=0):
    lb, _ = ndimage.label(z, np.ones((3, 3)))
    return [(s[1].start + x, s[0].start + y, s[1].stop + x, s[0].stop + y) for s in ndimage.find_objects(lb)]


def une(cs):
    return [min(c[0] for c in cs), min(c[1] for c in cs), max(c[2] for c in cs), max(c[3] for c in cs)]


def tracos(a, limiar=215, minimo=.5):
    """linhas deitadas de ponta a ponta: [y0, y1, x0, x1]"""
    H, W = a.shape
    gr = []
    for y in range(H - 2):
        b = np.flatnonzero(np.diff(np.concatenate([[0], (a[y] < limiar).astype(int), [0]])))
        if not len(b):
            continue
        le = b[1::2] - b[0::2]
        i = le.argmax()
        if le[i] <= minimo * W:
            continue
        x0, x1 = int(b[0::2][i]), int(b[1::2][i])
        if gr and y - gr[-1][1] <= 1:
            gr[-1][1] = y
            gr[-1][2:] = [min(gr[-1][2], x0), max(gr[-1][3], x1)]
        else:
            gr.append([y, y, x0, x1])
    return [g for g in gr if g[1] - g[0] <= 6]


def objetivo(a):
    """número preto encostado no traço, sozinho na linha"""
    H, W = a.shape
    for y0, y1, x0, x1 in tracos(a):
        t = max(0, y0 - round(.13 * W))
        cs = [c for c in caixas(a[t:y0 - 1, :min(W, x0 + round(.35 * W))] < 110, 0, t)
              if c[3] >= y0 - round(.02 * W) - 2 and .05 * W < c[3] - c[1] < .075 * W and c[0] < x0 + .2 * W and c[2] - c[0] < 1.6 * (c[3] - c[1])]
        if not cs:
            continue
        n = une(cs)
        if n[0] > x0 + .05 * W or (a[n[1]:y0 - 1, n[2] + 4:] < 110).sum() > 40:
            continue
        return n, [x0, y0, x1, y1 + 1]
    return None


def etiqueta(rgb):
    """quadrado laranja e o traço vinho que sai dele"""
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    W = rgb.shape[1]
    q = [c for c in caixas((r > 190) & (g > 110) & (g < 175) & (b < 110)) if .03 * W < c[2] - c[0] < .09 * W and c[3] - c[1] > .03 * W and c[0] < .1 * W]
    if len(q) != 1:
        return None
    x0, y0, x1, y1 = q[0]
    vinho = (r[y1 - 4:y1 + 6] - b[y1 - 4:y1 + 6]) > 25
    ft = np.flatnonzero(vinho.mean(1) > .5)
    ponta = np.flatnonzero(vinho[ft].any(0))
    return [x0, y0, int(ponta[-1]) + 1, int(max(y1, y1 - 4 + ft[-1])) + 1] if len(ft) else None


def linha(p, n, W):
    """"27." no começo da linha (leitura com o Tesseract, caixa acertada pela tinta)"""
    import csv
    import io
    import subprocess
    t = subprocess.run(['tesseract', p, '-', '-l', 'por', '--psm', '6', 'tsv'], capture_output=True, text=True, env={**os.environ, 'OMP_THREAD_LIMIT': '1'}).stdout
    for r in csv.DictReader(io.StringIO(t), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r['word_num'] == '1' and re.fullmatch(r'0?' + n + r'\.', (r['text'] or '').strip()) and int(r['left']) < .03 * W:
            return [int(r['left']), int(r['top']), int(r['left']) + int(r['width']), int(r['top']) + int(r['height'])]
    return None


def acha(q):
    k, n, esc = q
    im = Image.open(os.path.join(CONT, k)).convert('RGB')
    W, H = im.size
    rgb, a = np.asarray(im), np.asarray(im.convert('L')).astype(int)
    fr = lambda c: [round(c[0] / W, 5), round(c[1] / H, 5), round(c[2] / W, 5), round(c[3] / H, 5)]
    corte = lambda y: {'ch': round(y / H, 5), 'cw': round(y / W, 5)}
    o = objetivo(a)
    if o:
        num, tr = o
        alto = a[:max(0, num[1] - 4)].copy()
        for l in tracos(alto):  # só o traço que fecha a questão anterior em cima do número: também é o alto do print
            alto[l[0]:l[1] + 1] = 255
        if not (alto[:, 4:W - 4] < 140).any():
            return k, 'objetivo', corte(tr[3] + 2)
        return k, 'objetivo', {'m': fr([num[0] - 3, num[1] - 3, num[2] + 3, tr[3] + 1]), 'x': [fr([tr[0] - 2, tr[1] - 1, tr[2] + 2, tr[3] + 1])]}
    e = etiqueta(rgb) if esc == 'São Camilo' else None
    if e:
        return k, 'etiqueta', {'m': fr([e[0] - 2, e[1] - 2, e[2] + 2, e[3] + 2])}
    if esc == 'ENEM':
        # o cabeçalho acaba no primeiro branco de verdade depois de "QUESTÃO n" (o risco da caixa, no lado, não conta)
        lim = round(.03 * W)
        ys = np.flatnonzero((a[:round(.14 * W), lim:] < 232).any(1))
        for i, y in enumerate(ys[:-1]):
            if ys[i + 1] - y >= .009 * W and y > .02 * W:
                pe = np.flatnonzero((a[int(y) + 4:, :lim] < 190).mean(0) > .8)
                return k, 'enem', {**corte(int(y) + 3), **({'e': round((int(pe[-1]) + 4) / W, 5)} if len(pe) else {})}
    if n and (c := linha(os.path.join(CONT, k), n, W)):
        z = a[c[1] - 2:c[3] + 2, :c[2] + 2] < 140
        b = une(caixas(z, 0, c[1] - 2))
        return k, 'linha', {'m': fr([max(0, b[0] - 2), b[1] - 2, b[2] + 2, b[3] + 2])}
    return None


def main():
    global CONT
    app, acao, arq = sys.argv[1:4]
    CONT = os.path.join(app, 'public', 'conteudo')
    f = os.path.join(app, 'conteudo-fonte', 'provas', 'numero-print.json')
    with open(f, encoding='utf-8') as h:
        mapa = json.load(h)
    if acao == '--acha':
        fila = []
        for m in MATERIAS:
            with open(os.path.join(CONT, m, 'banco.json'), encoding='utf-8') as h:
                for q in json.load(h):
                    k = f"{m}/prints/{q['id']}.webp"
                    if not q.get('print') and k not in mapa and os.path.exists(os.path.join(CONT, k)):
                        fila.append((k, re.sub(r'\D', '', str(q.get('n') or '')).lstrip('0'), q.get('escola')))
        with ProcessPoolExecutor(4) as ex:
            r = list(ex.map(acha, fila, chunksize=4))
        sai = {x[0]: {'tipo': x[1], **x[2]} for x in r if x}
        with open(arq, 'w', encoding='utf-8') as h:
            json.dump(sai, h, ensure_ascii=False, indent=1)
        print(len(fila), 'prints do protótipo fora do mapa;', len(sai), 'com número:', {t: sum(v['tipo'] == t for v in sai.values()) for t in ('objetivo', 'etiqueta', 'enem', 'linha')})
        print('sem número:', ' '.join(k for (k, _, _), x in zip(fila, r) if not x))
    else:
        with open(arq, encoding='utf-8') as h:
            novos = {k: {a: b for a, b in v.items() if a != 'tipo'} for k, v in json.load(h).items()}
        for k, v in novos.items():
            mapa.setdefault(k, v)
        with open(f, 'w', encoding='utf-8') as h:
            json.dump(mapa, h, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
        print(len(mapa), 'prints no mapa')


if __name__ == '__main__':
    main()

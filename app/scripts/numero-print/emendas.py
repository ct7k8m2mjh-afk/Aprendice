#!/usr/bin/env python3
"""Tira o que sobrou da página da prova no MEIO do print: print montado de dois pedaços (fim de uma coluna + começo da outra)
trazia o risco entre as colunas de um lado só, o risco deitado do pé da página entre os pedaços e as letras da coluna vizinha.

    python3 app/scripts/numero-print/emendas.py app --acha emendas.json      (4 minutos; lê o mapa atual)
    python3 app/scripts/numero-print/emendas.py app --junta emendas.json     (põe no mapa os valores conferidos)

Escreve o campo `x` do mapa: lista de tampas [x0, y0, x1, y1], em fração do print. Regras:
- risco em pé: fino e reto, a menos de 8% da beira, sem outro risco ligado às pontas do lado de dentro (senão é quadro da questão);
  do risco para fora, o que houver é da coluna vizinha e sai junto;
- risco deitado (só nas provas de DEITADO): fino, solto, quase da largura toda, sem risco em pé dos dois lados (senão é quadro);
- depois do último risco só o rodapé da página ("14 / 27", "Vestibular UEL 2021"), ou nada: vira corte do pé (`pw`/`ph`);
- letra vizinha: tinta encostada na beira, em 3 lugares ou mais, com uma faixa branca entre ela e o texto.
Nada do texto pode ficar sob a tampa: ela só entra onde, fora o risco, está branco. Conferir as folhas antes de juntar.
"""
import glob
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

# provas de duas colunas com sobra de verdade (vistas uma a uma em 22/12/2026); nas outras, o risco do lado é de figura ou quadro
DEITADO = ('uel-', 'ufam-psc3-', 'uft-', 'urca-', 'unirg-', 'uerr-', 'unioeste-', 'ufjf-pism3-')
EM_PE = DEITADO + ('cederj-', 'emescam-', 'enem-2023', 'enem-2024', 'enem-2025', 'unicamp-2020', 'unicamp-indigena-2021', 'uece-')
MAPA = {}


def corridas(b, minimo=1, buraco=2):
    p = np.flatnonzero(b)
    if not len(p):
        return []
    return [(int(g[0]), int(g[-1])) for g in np.split(p, np.flatnonzero(np.diff(p) > buraco) + 1) if g[-1] - g[0] + 1 >= minimo]


def tampado(k, base):
    """print em cinza, com o que já some hoje pintado de branco; devolve também o começo e o fim do que aparece"""
    im = np.asarray(Image.open(os.path.join(base, k)).convert('L')).copy()
    h, w = im.shape
    v = MAPA.get(k) or {}
    ret = ([v['m']] if 'm' in v else []) + v.get('x', [])
    for x0, a, x1, b in ret:
        im[int(a * h):int(np.ceil(b * h)), int(x0 * w):int(np.ceil(x1 * w))] = 255
    for n in 'ed':
        if n in v:
            c = v[n] if isinstance(v[n], list) else [v[n], 0, 1]
            q, s = int(np.ceil(c[0] * w)), slice(int(c[1] * h), int(np.ceil(c[2] * h)))
            if n == 'e':
                im[s, :q] = 255
            else:
                im[s, w - q:] = 255
    return im, round(v.get('cw', 0) * w), h - round(v.get('pw', 0) * w)


def deitados(t):
    """riscos deitados quase da largura toda: (y0, y1, x0, x1)"""
    h, w = t.shape
    out = []
    cheia = t.sum(1) > .62 * w
    for a, b in corridas(cheia, 1, 1):
        if b - a + 1 > 7:
            continue
        lin = t[a:b + 1].any(0)
        tr = max(corridas(lin, 1, 3), key=lambda c: c[1] - c[0])
        if tr[1] - tr[0] < .62 * w:
            continue
        out.append((a, b, tr[0], tr[1]))
    return out


def em_pe(z, lim, minimo):
    """riscos em pé no lado esquerdo de z: (x0, x1, a, b)"""
    out = []
    for x in np.flatnonzero(z[:, :lim].sum(0) >= minimo):
        x = int(x)
        for a, b in corridas(z[:, x], minimo, 3):
            if x and z[a:b + 1, x - 1].mean() > .6:
                continue                        # já contado na coluna de fora
            g = 1
            while g < 9 and z[a:b + 1, x + g].mean() > .6:
                g += 1
            if g <= 7:
                out.append((x, x + g - 1, a, b))
    return out


RODAPE = re.compile(r'^\W*(\d{1,2}\W{1,3}\d{2}|\d{1,3}|(\W*\d{0,2}\W*)?vestibular\s+uel\s*\d{0,4}(\W*\d{0,2}\W*)?|rascunho)\W*$', re.I)


def rodape(im, t, a, y1, prova):
    """o que vem logo depois do risco: (fim do rodapé da página, se houver; se ainda vem texto da questão depois dele)"""
    w = t.shape[1]
    lin = [c for c in corridas(t[a:y1].any(1), 2, 3) if c[1] - c[0] > .006 * w]
    if not lin:
        return None, False
    if not prova.startswith('uel-'):
        return None, True
    import pytesseract
    fim = None
    for i, c in enumerate(lin[:3]):
        if c[0] - (lin[i - 1][1] if i else 0) > .06 * w:
            break
        z = Image.fromarray(im[max(0, a + c[0] - 6):a + c[1] + 7]).convert('L')
        k = 3 if w < 800 else 2
        txt = pytesseract.image_to_string(z.resize((z.width * k, z.height * k)), lang='por', config='--psm 7').strip()
        if not RODAPE.match(txt):
            break
        fim = a + c[1] + 4
    if fim is not None and not any(a + c[0] > fim for c in lin):
        return fim, False
    return fim, True


def um(arg):
    k, base = arg
    prova = k.split('/')[1]
    im, y0, y1 = tampado(k, base)
    h, w = im.shape
    if y1 - y0 < 80:
        return None
    t = im < min(228, int(np.median(im)) - 14)
    t[:y0] = False
    t[y1:] = False
    lim, minimo = int(.08 * w), max(24, int(.028 * w))
    dei = deitados(t) if prova.startswith(DEITADO) else []
    # linhas de tabela: mesmas pontas, perto uma da outra
    dei = [c for c in dei if not any(o is not c and abs(o[2] - c[2]) < 5 and abs(o[3] - c[3]) < 5 and abs(o[0] - c[0]) < .3 * w for o in dei)]
    sem = t.copy()
    for a, b, _, _ in dei:
        sem[max(0, a - 1):b + 2] = False
    pe = {'e': em_pe(sem, lim, minimo), 'd': em_pe(sem[:, ::-1], lim, minimo)}
    ret = []
    # quadro: risco em pé dos dois lados nas mesmas alturas
    par = lambda f, n: any(min(f[3], o[3]) - max(f[2], o[2]) > .8 * (f[3] - f[2]) for o in pe['d' if n == 'e' else 'e'])
    if prova.startswith(EM_PE):
        for n in 'ed':
            z = t if n == 'e' else t[:, ::-1]
            zs = sem if n == 'e' else sem[:, ::-1]
            for x0, x1, a, b in pe[n]:
                if par((x0, x1, a, b), n):
                    continue
                p, q = max(y0, a - 8), min(y1, b + 9)
                junto = any(min(abs(c[1] - a), abs(c[0] - b)) < .03 * w for c in dei)
                if b - a < (.028 if junto else .1) * w:
                    continue                    # curto e longe do risco deitado: letra, parêntese, eixo
                dentro = zs[p:q, x1 + 2:x1 + 2 + max(6, int(.008 * w))]
                if dentro.any(1).sum() > max(2, .02 * (q - p)):
                    continue                    # texto encostado, ou canto de quadro
                a2, b2 = max(y0, a - 3), min(y1, b + 4)
                ret.append([0, a2, x1 + 3, b2, n, 'risco'])
                zs[a2:b2, :x1 + 3] = False
    # letra da coluna vizinha (na UFPR e na Fatec, o que encosta na beira é numeração de linha e sombra de quadro)
    for n in '' if prova.startswith(('ufpr-', 'fatec-', 'unicamp-', 'ufrr-')) else 'ed':
        zs = sem if n == 'e' else sem[:, ::-1]
        toca = [c for c in corridas(zs[:, 0] | zs[:, 1], 2, 3) if c[1] - c[0] < .045 * w]
        grupos = []
        for c in toca:
            if grupos and c[0] - grupos[-1][-1][1] < .16 * w:
                grupos[-1].append(c)
            else:
                grupos.append([c])
        for g in grupos:
            if len(g) < 3:
                continue
            a2, b2 = max(y0, g[0][0] - int(.012 * w)), min(y1, g[-1][1] + int(.012 * w))
            vazio = [c for c in corridas(~zs[a2:b2, :lim + 30].any(0), max(5, int(.007 * w)), 1) if c[0] < lim]
            if vazio:
                ret.append([0, a2, vazio[0][0] + 2, b2, n, 'vizinha'])
    if prova.startswith(DEITADO):
        for a, b, p, q in dei:
            # pontas ligadas a risco em pé dos dois lados = quadro
            cola = lambda c: c.size and c.any(1).mean() > .9
            lado = lambda x: cola(t[max(0, a - 14):max(0, a - 1), max(0, x - 5):x + 6]) or cola(t[b + 2:b + 15, max(0, x - 5):x + 6])
            if lado(p) and lado(q):
                continue
            viz = np.r_[t[max(0, a - 3):a, p:q], t[b + 1:b + 4, p:q]]
            if viz.mean() > .02:
                continue
            # depois do último risco só o rodapé da página, ou nada: o print acaba na última linha do texto
            baixo, resto = rodape(im, t, b + 3, y1, prova)
            if not resto:
                acima = np.flatnonzero(t[y0:max(y0 + 1, a - 1)].any(1))
                fim = min(a - 1, y0 + int(acima[-1]) + 1 + max(6, int(.012 * w))) if len(acima) else a - 1
                ret.append([0, fim, w, h, 'e', 'pe'])
                break
            ret.append([p - 2, a - 2, q + 3, b + 3, 'e', 'deitado'])
            if baixo:
                ret.append([0, b + 1, w, baixo, 'e', 'rodape'])
    if not ret:
        return None
    out = []
    for p, a, q, b, n, por in ret:
        if n == 'd':
            p, q = w - q, w
        out.append([[round(max(0, p) / w, 5), round(max(0, a) / h, 5), round(min(w, q) / w, 5), round(min(h, b) / h, 5)], por])
    return k, out


def proporcao(arq):
    with Image.open(arq) as f:
        return f.height / f.width


def main():
    base = os.path.join(sys.argv[1], 'conteudo-fonte')
    mapa = os.path.join(base, 'provas', 'numero-print.json')
    with open(mapa, encoding='utf-8') as f:
        bruto = f.read()
    MAPA.update(json.loads(bruto))
    if sys.argv[2] == '--acha':
        ks = [os.path.relpath(f, base) for f in sorted(glob.glob(os.path.join(base, 'provas', '*', 'q', '*.webp')))]
        with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) - 1)) as ex:
            r = dict(x for x in ex.map(um, [(k, base) for k in ks], chunksize=80) if x)
        with open(sys.argv[3], 'w', encoding='utf-8') as f:
            json.dump(r, f)
        print(len(r), 'prints com sobra no meio')
        return
    n = 0
    for arq in sys.argv[3:]:
        with open(arq, encoding='utf-8') as f:
            for k, novo in json.load(f).items():
                v = MAPA.setdefault(k, {})
                x = v.get('x', []) + [r for r, por in novo if por not in ('pe', 'topo') and r not in v.get('x', [])]
                if x:
                    v['x'] = x
                for r, por in novo:
                    if por == 'topo':
                        v['ch'], v['cw'] = r[3], round(r[3] * proporcao(os.path.join(base, k)), 5)
                        if 'm' in v and v['m'][3] <= r[3] + .002:
                            v.pop('m')
                            v.pop('f', None)
                    if por == 'pe':
                        alt = proporcao(os.path.join(base, k))
                        v['ph'], v['pw'] = round(1 - r[1], 5), round((1 - r[1]) * alt, 5)
                n += 1
    with open(mapa, 'w', encoding='utf-8') as f:
        json.dump(MAPA, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
        f.write('\n' if bruto.endswith('\n') else '')
    print(n, 'prints mudados;', len(MAPA), 'no mapa')


if __name__ == '__main__':
    main()

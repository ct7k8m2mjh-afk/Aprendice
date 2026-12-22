#!/usr/bin/env python3
"""Número da questão no MEIO do print, depois do texto de apoio ("Leia o texto… / QUESTÃO 25 / Segundo o texto…").

    python3 app/scripts/numero-print/meio.py app --le parte0.jsonl 0/3        (lê; até 2/3 ao mesmo tempo, OMP_THREAD_LIMIT=1; retoma)
    python3 app/scripts/numero-print/meio.py app --acha meio.json parte*.jsonl
    python3 app/scripts/numero-print/meio.py app --junta meio.json            (põe no mapa os valores conferidos)

Dois jeitos de achar, porque nenhum pega tudo:
1. MODELO: o cabeçalho das outras questões da mesma prova (o que o corte do topo já esconde) é procurado como imagem dentro do
   print. Pega as etiquetas coloridas (Einstein, Famerp, FMABC, Fatec, Santa Casa…), que a leitura não lê.
2. LEITURA (Tesseract, 42% da esquerda): linha que começa por "Questão n" ou pelo número da questão ("16)", "31 -", "20").
A tampa cobre o cabeçalho inteiro quando ele está sozinho na linha (etiqueta, barra e traço junto) e só o número quando o
enunciado continua na mesma linha. Nada fora do cabeçalho pode ficar sob ela. Conferir as folhas antes de juntar.
"""
import collections
import glob
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

MATERIAS = ('bio', 'qui', 'mat', 'por', 'fis', 'geo', 'his', 'fs', 'ing')
# provas em que os prints têm escalas diferentes: cabeçalho de um print e a parte fixa dele (fração da largura)
A_MAO = {'fatec-2023-1': ('provas/fatec-2023-1/q/035.webp', .008, .172), 'fatec-2023-2': ('provas/fatec-2023-2/q/018.webp', .008, .172),
         'fatec-2024-2': ('provas/fatec-2024-2/q/038.webp', .004, .078), 'pucminas-2026-1': ('provas/pucminas-2026-1/q/028.webp', .004, .13)}
RENUMERA = re.compile(r'puccampinas-|uece-.*-f2$|urca-|upe-ssa3-')
MAPA = {}
BASE = ''


def carrega(app):
    global BASE
    BASE = os.path.join(app, 'conteudo-fonte')
    with open(os.path.join(BASE, 'provas', 'numero-print.json'), encoding='utf-8') as f:
        MAPA.update(json.load(f))


def banco(app):
    b = {}
    for m in MATERIAS:
        with open(os.path.join(app, 'public', 'conteudo', m, 'banco.json'), encoding='utf-8') as f:
            for q in json.load(f):
                if q.get('print'):
                    b[q['print']] = int(re.sub(r'\D', '', str(q.get('n') or '')) or 0)
    return b


def corridas(b, minimo=1, buraco=0):
    p = np.flatnonzero(b)
    if not len(p):
        return []
    return [(int(g[0]), int(g[-1])) for g in np.split(p, np.flatnonzero(np.diff(p) > buraco + 1) + 1) if g[-1] - g[0] + 1 >= minimo]


def visto(k):
    """o print como o aluno vê, no tamanho original (o que está cortado fica branco); devolve também y0 e y1"""
    im = Image.open(os.path.join(BASE, k)).convert('RGB')
    w, h = im.size
    v = MAPA.get(k) or {}
    d = ImageDraw.Draw(im)
    if 'm' in v:
        a = v['m']
        d.rectangle([a[0] * w, a[1] * h, a[2] * w, a[3] * h], fill=v.get('f', '#fff'))
    for a in v.get('x', []):
        d.rectangle([a[0] * w, a[1] * h, a[2] * w, a[3] * h], fill='#fff')
    for n in 'ed':
        if n in v:
            c = v[n] if isinstance(v[n], list) else [v[n], 0, 1]
            d.rectangle([0, c[1] * h, c[0] * w, c[2] * h] if n == 'e' else [w - c[0] * w, c[1] * h, w, c[2] * h], fill='#fff')
    y0, y1 = round(v.get('cw', 0) * w), h - round(v.get('pw', 0) * w)
    if y0:
        d.rectangle([0, 0, w, y0 - 1], fill='#fff')
    if y1 < h:
        d.rectangle([0, y1, w, h], fill='#fff')
    return im, y0, y1


def a_ler(app):
    """prints em que o número ainda pode estar à mostra: o texto guardado traz o cabeçalho depois de outra coisa, ou o mapa não
    esconde nada no topo"""
    no_meio = set()
    for f in glob.glob(os.path.join(BASE, 'provas', '*', 'prova.json')):
        with open(f, encoding='utf-8') as h:
            d = json.load(h)
        prova = f.split(os.sep)[-2]
        for q in d['questoes']:
            n = int(re.sub(r'\D', '', str(q.get('n') or '')) or 0)
            t = q.get('texto') or ''
            acha = [x.start() for x in re.finditer(r'(?im)^\W{0,3}quest[ãa]o\s*(?:n[º°o.]*\s*)?0*\d{1,3}\b', t)]
            acha += [x.start() for x in re.finditer(rf'(?m)^\W{{0,2}}0*{n}\s*(?:[.)\-–]|$|\s)', t)]
            if any(len(re.sub(r'\s', '', t[:x])) > 25 for x in acha):
                no_meio.add(f"provas/{prova}/{q.get('print')}")
    out = []
    for k in sorted(banco(app)):
        v = MAPA.get(k) or {}
        if 'm' in v and v['m'][1] > .12:
            continue                             # já coberto no meio
        if k in no_meio or not ('m' in v or v.get('cw', 0) >= .03):
            out.append(k)
    return out


def le(saida, parte, app):
    import pytesseract
    i, n = map(int, parte.split('/'))
    alvo = a_ler(app)[i::n]
    feito = set()
    if os.path.exists(saida):
        with open(saida, encoding='utf-8') as f:
            feito = {json.loads(l)['k'] for l in f}
    with open(saida, 'a', encoding='utf-8') as o:
        for k in alvo:
            if k in feito:
                continue
            im, y0, y1 = visto(k)
            w, h = im.size
            c = im.crop((0, y0, round(w * .42), y1))
            esc = 1.6 if w < 800 else 1.0
            c = c.resize((round(c.width * esc), round(c.height * esc)))
            r = pytesseract.image_to_data(c, lang='por', config='--psm 6', output_type=pytesseract.Output.DICT)
            lin = {}
            for j, t in enumerate(r['text']):
                if t.strip():
                    lin.setdefault((r['block_num'][j], r['par_num'][j], r['line_num'][j]), []).append(
                        [t] + [round(r[c_][j] / esc) + (y0 if c_ == 'top' else 0) for c_ in ('left', 'top', 'width', 'height')] + [round(float(r['conf'][j]))])
            g = [ws[:5] for ws in lin.values() if re.match(r'^\W*\d{1,3}(\W{0,3}$|[.)-][“"A-ZÀ-Ú])', ws[0][0]) or any(re.match(r'(?i)^\W*(quest|q\.|item)', x[0]) for x in ws[:3])]
            o.write(json.dumps({'k': k, 'w': w, 'h': h, 'l': g}, ensure_ascii=False) + '\n')
            o.flush()


def sufixo(o):
    return re.sub(r'[\d\s]|colado', '', ''.join(p[0] for p in o[2]))[-1:]


def da_leitura(d, n, jeito=None):
    """escolhe a linha do cabeçalho: ('Q' ou 'N', palavras do cabeçalho)"""
    arq = int(re.search(r'/(\d+)\D*\.webp$', d['k']).group(1)) if re.search(r'/(\d+)\D*\.webp$', d['k']) else n
    op = []
    for ws in d['l']:
        ts = [w[0] for w in ws]
        achou = False
        for i, t in enumerate(ts[:3]):
            if re.match(r'(?i)^\W*quest([ãaõoáàâ0éêi]{0,3}|ion)\W*$', t) and i + 1 < len(ts):
                j = i + 1
                if re.match(r'(?i)^n[º°o.]*$', ts[j]) and j + 1 < len(ts):
                    j += 1
                m = re.match(r'^\W*0*(\d{1,3})\W*$', ts[j])
                if m and (i == 0 or not re.search(r'[a-zà-ú]{3}', ' '.join(ts[:i]))):
                    if j + 1 < len(ts) and re.match(r'^[-–—]$', ts[j + 1]):
                        j += 1
                    op.append(('Q', int(m.group(1)), ws[i:j + 1]))
                    achou = True
                    break
            m = re.match(r'(?i)^\W*quest[ãa]o0*(\d{1,3})\W*$', t)
            if m:
                op.append(('Q', int(m.group(1)), [ws[i]]))
                achou = True
                break
        colado = re.match(r'^\W{0,2}0*(\d{1,3})([.)-])[“"A-ZÀ-Ú]', ts[0])
        if not achou and colado:
            op.append(('N', int(colado.group(1)), [['colado' + colado.group(2)] + ws[0][1:]]))
        elif not achou and re.match(r'^\W{0,2}0*(\d{1,3})\W{0,3}$', ts[0]):
            traco = len(ts) > 1 and re.match(r'^[-–—]$', ts[1])          # "31 - Sobre": o traço vai junto
            op.append(('N', int(re.sub(r'\D', '', ts[0])), ws[:2 if traco else 1]))
    if jeito is not None:                       # só números com a pontuação da prova ("16)", "31 -", "20."): linha de texto não tem
        op = [o for o in op if o[0] == 'Q' or sufixo(o) == jeito or jeito and sufixo(o)]
    certo = [o for o in op if o[1] in (n, arq)]
    if not certo and RENUMERA.match(d['k'].split('/')[1]):
        certo = [o for o in op if o[0] == 'N' and re.match(r'^\d{1,2}\.$', o[2][0][0]) and o[2][0][1] < .03 * d['w']]
    for grupo in ([o for o in certo if o[0] == 'Q'], [o for o in op if o[0] == 'Q'], [o for o in certo if o[0] == 'N']):
        if grupo:
            # o mesmo número também pode ser numeração de linha ou item: o do cabeçalho é o mais alto na letra e o mais embaixo
            return max(grupo, key=lambda o: (round(max(x[4] for x in o[2]) / 4), o[2][0][2]))
    return None


def cor(im, r):
    """cor do papel em volta da tampa"""
    x0, y0, x1, y1 = r
    h, w = im.shape[:2]
    a = [im[max(0, y0 - 4):max(0, y0 - 1), x0:x1], im[y1 + 1:y1 + 4, x0:x1], im[y0:y1, max(0, x0 - 4):max(0, x0 - 1)], im[y0:y1, x1 + 1:x1 + 4]]
    p = np.concatenate([c.reshape(-1, 3) for c in a if c.size]) if any(c.size for c in a) else np.full((1, 3), 255)
    c = np.median(p, 0)
    return None if c.min() >= 249 else '#%02x%02x%02x' % tuple(int(v) for v in c)


def risco_acima(t, r, w, y0):
    """traço fino e solto logo acima da etiqueta (Einstein, FMJ, PUC Minas): faz parte do cabeçalho"""
    topo = max(y0, r[1] - int(.075 * w))
    lin = t[topo:r[1] - 1].any(1)
    fx = [f for f in np.split(np.flatnonzero(lin), np.flatnonzero(np.diff(np.flatnonzero(lin)) > 1) + 1) if len(f)]
    if not fx:
        return r
    a, b = topo + int(fx[-1][0]), topo + int(fx[-1][-1]) + 1
    xs = np.flatnonzero(t[a:b].any(0))
    cheio = t[a:b].any(0)[xs[0]:xs[-1] + 1].mean() > .97
    # pontas que sobem são o pé de um quadro
    sobe = [t[max(0, a - 12):a - 1, max(0, x - 3):x + 4].any(1).mean() > .8 for x in (xs[0], xs[-1])] if a > 14 else [False]
    if b - a <= max(4, .008 * w) and cheio and xs[-1] - xs[0] > .06 * w and not all(sobe) and a > topo:
        return [min(r[0], int(xs[0])), a - 1, max(r[2], int(xs[-1]) + 1), r[3]]
    return r


def cobre(im, y0, y1, palavras, tipo):
    """retângulo da tampa a partir das palavras do cabeçalho; None se cobriria outra coisa"""
    h, w = im.shape[:2]
    if palavras[0][0].startswith('colado'):     # "09.Assinale": a palavra lida vai só até o ponto
        _, x, y, larg, alt = palavras[0][:5]
        g = im[y:y + alt, x:x + larg].min(2) < 150
        # o ponto é a mancha baixa e pequena; o hífen, a do meio, sem nada em cima nem embaixo
        baixo = lambda c: g[:int(.45 * alt), c[0]:c[1] + 1].sum() == 0
        meio = lambda c: g[:int(.3 * alt), c[0]:c[1] + 1].sum() == 0 and g[int(.8 * alt):, c[0]:c[1] + 1].sum() == 0
        ponto = [c for c in corridas(g.any(0)) if c[0] > 3 and c[1] - c[0] < .5 * alt and (baixo(c) if palavras[0][0][-1] == '.' else meio(c))]
        if palavras[0][0][-1] in '.-' and ponto:
            palavras = [['n.', x, y, ponto[0][1] + 1, alt]]
        else:
            return None
    x0, a = min(p[1] for p in palavras), min(p[2] for p in palavras)
    x1, b = max(p[1] + p[3] for p in palavras), max(p[2] + p[4] for p in palavras)
    papel = np.median(im[max(0, a - int(.4 * w)):b + int(.4 * w)][::3, ::3].reshape(-1, 3), 0)      # faixa larga: a barra cinza não vira papel
    t = np.abs(im - papel).max(2) > 26
    t[:y0] = False
    t[y1:] = False
    j0, j1 = max(y0, a - int(.05 * w)), min(y1, b + int(.05 * w))
    rot, _ = ndimage.label(t[j0:j1], np.ones((3, 3)))
    caixas = ndimage.find_objects(rot)
    toca = lambda c, r: c[1].start < r[2] and c[1].stop > r[0] and c[0].start + j0 < r[3] and c[0].stop + j0 > r[1]
    r = [x0 - 1, a, x1 + 1, b]
    juntou = True
    usados = set()
    while juntou:                               # etiqueta, barra ou caixa em volta das palavras
        juntou = False
        for i, c in enumerate(caixas):
            if i in usados or not toca(c, r):
                continue
            if c[0].stop - c[0].start > (.13 if tipo == 'Q' and (rot[c] == i + 1).mean() > .6 else .075) * w:
                return None
            usados.add(i)
            larga = c[1].stop - c[1].start > (x1 - x0) * 1.6 + 12
            if larga and tipo == 'N':
                return None
            r = [min(r[0], c[1].start), min(r[1], c[0].start + j0), max(r[2], c[1].stop), max(r[3], c[0].stop + j0)]
            juntou = True
    # à direita, na mesma altura: nada, um traço fino, ou o enunciado
    resto = t[r[1]:r[3], r[2]:]
    col = np.flatnonzero(resto.any(0))
    if len(col):
        alt = np.flatnonzero(resto.any(1))
        traco = alt[-1] - alt[0] + 1 <= (.02 * w if tipo == 'Q' else max(7, .012 * w)) and len(col) > .1 * w and resto.any(0)[col[0]:col[-1] + 1].mean() > .97
        if traco:
            r[2] = r[2] + int(col[-1]) + 1
        elif tipo == 'Q' and col[0] > .06 * w and resto.any(0).mean() > .5 and (alt[-1] - alt[0]) < .05 * w and len(np.flatnonzero(np.diff(col) > 2)) < 4:
            r[2] = r[2] + int(col[-1]) + 1      # barra ou enfeite até a margem (ENEM)
        else:
            r[2] = min(r[2] + max(2, int(.004 * w)), r[2] + int(col[0]) - 1)
            r[0] = max(0, r[0] - 2)
            return [r[0], max(0, r[1] - 2), r[2], min(h, r[3] + 2)], 'na linha'
    # traço logo abaixo, de margem a margem, que não é lado de quadro
    for i, c in enumerate(caixas):
        ca, cb = c[0].start + j0, c[0].stop + j0
        if i in usados or not (cb - ca <= 6 and c[1].stop - c[1].start > .3 * w and -2 <= ca - r[3] <= .022 * w):
            continue
        r = [min(r[0], c[1].start), r[1], max(r[2], c[1].stop), cb]
    esq = np.flatnonzero(t[r[1] + 2:r[3] - 2, :r[0]].any(0))
    if len(esq) and tipo == 'Q':
        r[0] = int(esq[0])
    r = risco_acima(t, r, w, y0)
    return [max(0, r[0] - 3), max(0, r[1] - 3), min(w, r[2] + 3), min(h, r[3] + 3)], 'sozinho'


def encaixa(a, r):
    """letra cortada pela beira de cima ou de baixo da tampa: a beira vai para a linha branca mais perto"""
    h, w = a.shape[:2]
    t = a[:, max(0, r[0]):r[2]].min(2) < 170
    corta = lambda y: 0 < y < h and (t[y - 1] & t[y]).any()
    for i, passo in ((3, (0, -1, -2, -3, -4, -5, -6, 1, 2, 3)), (1, (0, 1, 2, 3, 4, 5, 6, -1, -2, -3))):
        if corta(r[i]):
            r[i] = next((r[i] + d for d in passo if not corta(r[i] + d)), r[i])
    return r


def modelos(prova, ks):
    """parte fixa do cabeçalho da prova ("QUESTÃO" e a etiqueta), tirada do que o corte do topo esconde nas outras questões"""
    if prova.startswith(('fuvest-', 'ufu-', 'uel-', 'cmmg-')):       # cabeçalho sem parte fixa: o modelo seria um pedaço de papel em branco
        return []
    margem = .03 if prova.startswith('pucsp-') else .004        # PUC-SP: moldura creme na beira
    cs = []
    for k in ks:
        v = MAPA.get(k) or {}
        if not (v.get('cw', 0) > .024 and 'm' not in v):
            continue
        im = np.asarray(Image.open(os.path.join(BASE, k)).convert('RGB')).astype(np.int16)
        w = im.shape[1]
        c = im[:round(v['cw'] * w), int(margem * w):w - int(margem * w)]
        t = c.min(2) < 225
        lin = np.flatnonzero(t.any(1))
        if not len(lin) or not 9 <= lin[-1] - lin[0] <= .13 * w:
            continue
        cs.append((w, c[lin[0]:lin[-1] + 1], int(margem * w)))
    if len(cs) < 2:
        return []
    # o tamanho mais comum (só o cabeçalho; os outros levaram junto outra coisa)
    alt = float(np.median([c.shape[0] / w for w, c, _ in cs]))
    cs = [x for x in cs if abs(x[1].shape[0] / x[0] - alt) < .012]
    # onde duas questões deixam de ser iguais: começa o número
    def fim(a, b):
        la, lb = a.shape[1], b.shape[1]
        ta = np.flatnonzero((a.min(2) < 225).any(0))
        tb = np.flatnonzero((b.min(2) < 225).any(0))
        n = min(la - ta[0], lb - tb[0], int(.5 * la))
        melhor = 0
        for dy in range(-4, 5):
            ya, yb = max(0, dy), max(0, -dy)
            h = min(a.shape[0] - ya, b.shape[0] - yb)
            d = np.abs(a[ya:ya + h, ta[0]:ta[0] + n] - b[yb:yb + h, tb[0]:tb[0] + n]).max(2).max(0)
            ruim = np.flatnonzero(d > 90)
            melhor = max(melhor, int(ruim[0]) if len(ruim) else n)
        return int(ta[0]), melhor
    ms = []
    if prova in A_MAO:
        k, p, q = A_MAO[prova]
        im = np.asarray(Image.open(os.path.join(BASE, k)).convert('RGB')).astype(np.int16)
        w = im.shape[1]
        c = im[:round(MAPA[k]['cw'] * w)]
        lin = np.flatnonzero((c.min(2) < 225).any(1))
        c = c[lin[0]:lin[-1] + 1]
        return [{'w': w, 'im': c[:, int(p * w):int(q * w)].astype(np.uint8), 'x0': int(p * w), 'xi': 0, 'xf': w, 'h': c.shape[0], 'num': int(q * w), 'solto': True}]
    for i in range(0, min(len(cs), 24), max(1, min(len(cs), 24) // 6)):
        w, a, mg = cs[i]
        r = [fim(a, cs[j][1]) for j in range(len(cs)) if j != i and cs[j][0] == w][:14]
        if not r:
            continue
        x0, larg = r[0][0], int(np.percentile([x[1] for x in r], 60))
        if larg < .045 * w:
            continue
        xs = np.flatnonzero((a.min(2) < 225).any(0))
        ms.append({'w': w, 'im': a[:, x0:x0 + larg].astype(np.uint8), 'x0': x0 + mg, 'xi': int(xs[0]) + mg, 'xf': int(xs[-1]) + 1 + mg, 'h': a.shape[0], 'num': x0 + mg + larg})
        if len(ms) == 3:
            break
    return ms


def uma_prova(arg):
    import cv2
    app, prova, ks, alvo, lidos = arg
    carrega(app)
    mod = modelos(prova, ks)
    out = {}
    for k in alvo:
        im, y0, y1 = visto(k)
        a = np.asarray(im).astype(np.int16)
        h, w = a.shape[:2]
        achado = desenho(prova, a, y0, y1)
        melhor = (0, None)
        if mod and achado is None:
            g8 = np.asarray(im.convert('L'))
            perto = sorted({round(f, 3) for f in (1, w / mod[0]['w'], *(w / mod[0]['w'] * x for x in (.91, .94, .97, 1.03, 1.06, 1.09)))})
            longe = [x / 100 for x in range(52, 205, 4)]                 # print de outra coluna ou de outro recorte
            for escalas, minimo in ((perto, .8), (longe, .86)):
                melhor = (0, None)
                for md in mod:
                    cinza = cv2.cvtColor(md['im'], cv2.COLOR_RGB2GRAY)
                    for esc in escalas:
                        tpl = cv2.resize(cinza, None, fx=esc, fy=esc, interpolation=cv2.INTER_AREA if esc < 1 else cv2.INTER_LINEAR)
                        faixa = g8[y0:, :min(w, int(md['x0'] * esc + tpl.shape[1] + .06 * w))]
                        if tpl.shape[0] >= faixa.shape[0] or tpl.shape[1] >= faixa.shape[1]:
                            continue
                        _, v, _, p = cv2.minMaxLoc(cv2.matchTemplate(faixa, tpl, cv2.TM_CCOEFF_NORMED))
                        if v > melhor[0]:
                            melhor = (v, (p[0], p[1] + y0, esc, md))
                if melhor[0] > minimo:
                    break
                melhor = (0, None)
            if melhor[0] > .8 and melhor[1][1] > y0 + 12:
                px, py, esc, md = melhor[1]
                # da etiqueta ao número e ao traço: tudo o que está na mesma faixa
                ya, yb = max(0, py - 2), min(h, py + int(np.ceil(md['h'] * esc)) + 2)
                t = a.min(2) < 225
                xs = np.flatnonzero(t[ya:yb].any(0))
                x0, x1 = max(0, int(xs[0]) - 2), min(w, int(xs[-1]) + 3)
                # letra à direita do número: o enunciado continua na mesma linha (UFJF); aí vale a leitura, que para no número
                depois = t[ya:yb, px + int((md['num'] - md['x0'] + .07 * md['w']) * esc):]
                if len(corridas(depois.any(0))) <= 8:
                    achado = [risco_acima(t, [x0, ya, x1, yb], w, y0), 'modelo %.2f' % melhor[0]]
        if achado is None and k in lidos:
            tipo, _, palavras = lidos[k]
            r = cobre(a, y0, y1, palavras, tipo)
            achado = [r[0], f'leitura {tipo} {r[1]}'] if r else [None, f'leitura {tipo} sem tampa']
        if achado is None:
            continue
        if achado[0] is None:
            out[k] = [None, None, achado[1]]
            continue
        r = encaixa(a, [int(x) for x in achado[0]])
        out[k] = [[round(r[0] / w, 5), round(r[1] / h, 5), round(r[2] / w, 5), round(r[3] / h, 5)], cor(a, r), achado[1]]
    return out


def desenho(prova, a, y0, y1):
    """provas em que o cabeçalho é só o número dentro de um desenho: UFSM (barra cinza) e UEL (caixinha com traço)"""
    h, w = a.shape[:2]
    if prova.startswith('ufsm-'):
        cinza = (np.abs(a[:, :, 0] - a[:, :, 2]) < 14) & (a.mean(2) > 192) & (a.mean(2) < 224)
        escuro = (np.abs(a[:, :, 0] - a[:, :, 2]) < 14) & (a.mean(2) > 60) & (a.mean(2) < 125)
        cand = []
        for ya, yb in corridas((cinza.mean(1) > .36) & (escuro[:, :int(.12 * w)].sum(1) > .012 * w), 1, 6):
            if ya > y0 + 12 and .02 * w < yb - ya + 1 < .08 * w:
                xs = np.flatnonzero((cinza | escuro)[(ya + yb) // 2])
                cand.append([max(0, int(xs[0]) - 3), max(0, ya - 3), min(w, int(xs[-1]) + 4), min(h, yb + 4)])
        return [cand[0], 'desenho'] if len(cand) == 1 else None
    if prova.startswith('uel-'):
        t = a.min(2) < 200
        # a tampa de cima e a de baixo da caixinha: riscos do mesmo tamanho, um em cima do outro, com os lados fechados
        ris = []
        for y in range(y0, y1):
            for p, q in corridas(t[y, :int(.26 * w)], int(.055 * w), 0):
                if p < .1 * w:
                    ris.append((y, p, q))
        for y, p, q in ris:
            for y2, p2, q2 in ris:
                if .02 * w < y2 - y < .065 * w and abs(p - p2) < 3 and q - p < .2 * w and t[y:y2, max(0, p - 1):p + 3].any(1).mean() > .9 and t[y:y2, q - 2:q + 3].any(1).mean() > .6 and y > y0 + 12 and .005 < t[y + 3:y2 - 2, p + 3:q - 2].mean() < .25:
                    r = [max(0, p - 3), y - 3, min(w, q + 4), y2 + 2]
                    # o traço que sai da caixinha até a margem
                    fraco = a.min(2) < 238
                    for yy in range(y, y2 + 3):
                        for c in corridas(fraco[yy, q:], int(.3 * w), 3):
                            r[2] = max(r[2], min(w, q + c[1] + 4))
                    # a ponta de cima da caixinha anterior ("┌──┐"), logo acima
                    for yy in range(max(y0, y - int(.06 * w)), y - 3):
                        c = corridas(t[yy, :int(.3 * w)], int(.08 * w), 0)
                        if c and t[yy - 3:yy].sum() == 0 and t[yy + 7:y - 2, :].sum() == 0:
                            r[1] = yy - 3
                            r[2] = max(r[2], c[-1][1] + 4)
                            break
                    return [r, 'desenho']
    return None


def filtra(tudo, lidos):
    """o cabeçalho tem o mesmo jeito na prova inteira: número solto no texto ("18 cm", linha 20) não é cabeçalho"""
    por = collections.defaultdict(list)
    for k in tudo:
        por[k.split('/')[1]].append(k)
    for prova, ks in por.items():
        fixo = [k for k in ks if tudo[k][0] and ' N ' not in tudo[k][2]]
        num = [k for k in ks if ' N ' in tudo[k][2]]
        jeito = {k: (tudo[k][2].split(' N ')[1], sufixo(lidos[k])) for k in num if tudo[k][0]}
        if len(fixo) >= 3 or not jeito:
            for k in num:
                tudo[k][2] += ' (duvida: prova de etiqueta)'
            continue
        modo = collections.Counter(jeito.values()).most_common(1)[0][0]
        xs = np.median([tudo[k][0][0] for k in jeito if jeito[k] == modo])
        for k in jeito:
            if jeito[k][0] != modo[0] or bool(jeito[k][1]) != bool(modo[1]) or abs(tudo[k][0][0] - xs) > .02:
                tudo[k][2] += ' (duvida: jeito %s%s)' % jeito[k]
    return tudo


def acha(app, saida, partes):
    b = banco(app)
    lidos, alvo, linhas = {}, set(), {}
    for p in partes:
        with open(p, encoding='utf-8') as f:
            for l in f:
                d = json.loads(l)
                if d['k'] in b:
                    linhas[d['k']] = d           # releitura vale mais que a primeira
    jeitos = collections.defaultdict(collections.Counter)
    for k, d in linhas.items():
        alvo.add(k)
        r = da_leitura(d, b[k])
        if r:
            lidos[k] = r
            if r[0] == 'N':
                jeitos[k.split('/')[1]][sufixo(r)] += 1
    for k, d in linhas.items():
        c = jeitos[k.split('/')[1]]
        # a pontuação da prova: a mais comum; sem pontuação só se quase não houver outra
        com = [x for x in c.most_common() if x[0]]
        j = com[0][0] if com and com[0][1] >= .25 * sum(c.values()) else ''
        if k in lidos and lidos[k][0] == 'N' and bool(sufixo(lidos[k])) != bool(j) or k not in lidos:
            r = da_leitura(d, b[k], j)
            if r:
                lidos[k] = r
            elif k in lidos:
                del lidos[k]
    por = collections.defaultdict(list)
    for k in sorted(b):
        por[k.split('/')[1]].append(k)
    args = [(app, p, ks, [k for k in ks if k in alvo], {k: lidos[k] for k in ks if k in lidos}) for p, ks in por.items() if any(k in alvo for k in ks)]
    tudo = {}
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) - 1)) as ex:
        for r in ex.map(uma_prova, args):
            tudo.update(r)
    tudo = filtra(tudo, lidos)
    with open(saida, 'w', encoding='utf-8') as f:
        json.dump(tudo, f)
    print(len(alvo), 'lidos;', sum(v[0] is not None for v in tudo.values()), 'com tampa;', collections.Counter(re.sub(r'\d\.\d+|jeito.*', '', v[2]) for v in tudo.values()))


def junta(app, arqs):
    mapa = os.path.join(BASE, 'provas', 'numero-print.json')
    with open(mapa, encoding='utf-8') as f:
        bruto = f.read()
    n = 0
    for arq in arqs:
        with open(arq, encoding='utf-8') as f:
            for k, (r, f_, _) in json.load(f).items():
                if r is None:
                    continue
                v = MAPA.setdefault(k, {})
                if 'm' in v:
                    v['x'] = v.get('x', []) + [r]
                else:
                    v['m'] = r
                    v.pop('f', None)
                    if f_:
                        v['f'] = f_
                n += 1
    with open(mapa, 'w', encoding='utf-8') as f:
        json.dump(MAPA, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
        f.write('\n' if bruto.endswith('\n') else '')
    print(n, 'prints mudados;', len(MAPA), 'no mapa')


def main():
    app = sys.argv[1]
    carrega(app)
    if sys.argv[2] == '--le':
        le(sys.argv[3], sys.argv[4], app)
    elif sys.argv[2] == '--acha':
        acha(app, sys.argv[3], sys.argv[4:])
    else:
        junta(app, sys.argv[3:])


if __name__ == '__main__':
    main()

"""2ª passada (22/12/2026) do número da questão no print: acha o CABEÇALHO pela imagem, não só pela leitura do topo inteiro.

A 1ª passada (ocr.py + classifica.py) lia o topo de uma vez e deixava escapar cabeçalho em branco sobre cor ("QUESTÃO 20" da
Famema), número sozinho na linha (Fuvest 2024, PUC-Rio), caixa com o número (UFSM, UEL) e traço colorido ao lado (UFT, ENEM
2025). E, nos cabeçalhos coloridos (Einstein, UEA, Famerp), cobria o número e deixava uma tarja vazia. Aqui o print é separado
em faixas de tinta; a faixa do cabeçalho é lida sozinha, ampliada, normal e com as cores invertidas; se for só o número da
questão, o corte passa no meio do branco logo abaixo dela.

Só entra: "QUESTÃO n" / "Q. n" sozinho na faixa; número sozinho igual ao da questão (n); ou faixa colorida que a 1ª passada
já tinha reconhecido (campo f). Número junto do texto ("7 Atualmente os celulares..."): cobre só o número. Na dúvida, não mexe.

Uso: python3 cabecalho.py <app> <mapa atual.json> <saida.json> [parte i/n]
     python3 cabecalho.py <app> <mapa atual.json> <saida.json> i/n --prototipo   (prints do protótipo)
     python3 cabecalho.py <app> <mapa atual.json> --junta <saida final.json> <parte.json> [<parte.json> ...]"""
import json
import os
import re
import sys

import numpy as np
import pytesseract
from PIL import Image, ImageOps

FORA = ('uerj-',)
RE_Q = re.compile(r'QUEST[ÃAÂÀ4][O0Q]?\W{0,4}(\d{1,3})\b')
ROTULO_COM_TRACO = re.compile(r'provas/(fatec|fmabc)-')
RE_QS = re.compile(r'QUEST[ÃAÂÀ4]O')
RE_QP = re.compile(r'^\W*Q\W{0,2}(\d{1,3})\W*$')
RE_SO = re.compile(r'^\W*0*(\d{1,3})\W*$')


def numeros(app):
    out = {}
    for m in ['bio', 'qui', 'mat', 'por', 'fis', 'his', 'geo', 'ing', 'fs']:
        for q in json.load(open(os.path.join(app, f'public/conteudo/{m}/banco.json'), encoding='utf8')):
            if q.get('n'):
                out[q.get('print') or f"{m}/prints/{q['id']}.webp"] = str(q['n']).lstrip('0')
    return out


def faixas(tinta):
    """[(y0, y1)] das faixas com tinta, de cima para baixo (y1 exclusivo)"""
    linhas = tinta.any(axis=1)
    out, ini = [], None
    for y, v in enumerate(linhas):
        if v and ini is None:
            ini = y
        elif not v and ini is not None:
            out.append((ini, y)); ini = None
    if ini is not None:
        out.append((ini, len(linhas)))
    return out


def le(im, psm=7):
    """lê a imagem ampliada: primeiro normal; quem consome pede a leitura com as cores invertidas só se precisar"""
    if im.width < 3 or im.height < 3:
        return
    k = max(2, min(5, round(70 / max(8, im.height))))
    g = im.convert('L').resize((im.width * k, im.height * k), Image.LANCZOS)
    for x in (g, ImageOps.invert(g)):
        try:
            yield pytesseract.image_to_string(ImageOps.expand(x, 14, 255), lang='por', config=f'--psm {psm}', timeout=15).strip().upper()
        except Exception:
            yield ''


def numero_com_traco(im):
    """Print do Objetivo: só o número, grande, e embaixo um traço de margem a margem (a marca d'água clara não conta).
    Devolve a linha (y) logo depois do traço, ou None."""
    a = np.asarray(im.convert('L')).astype(int)
    h, w = a.shape
    for y in range(8, min(h - 8, 190)):
        if (a[y] < 170).mean() <= .72:
            continue
        f = y
        while f + 1 < h and (a[f + 1] < 170).mean() > .5:
            f += 1
        if f - y > 5:
            return None
        cima = a[:max(1, y - 1)] < 110
        ys = np.where(cima.any(axis=1))[0]
        xs = np.where(cima.sum(axis=0) > 1)[0]
        if len(ys) and len(xs) and ys[-1] - ys[0] >= 10 and xs[-1] < w * .17 and cima[:, int(w * .17):].sum() < 4:
            return min(h, f + 3)
        return None
    return None


def acha(app, p, n, atual):
    im = Image.open(os.path.join(app, 'conteudo-fonte' if p.startswith('provas/') else 'public/conteudo', p)).convert('RGB')
    w, h = im.size
    c = numero_com_traco(im)
    # no print do Objetivo é sempre o número; nas provas pode ser "TEXTO 1" em cima da moldura do texto: só vale se for número
    if c and (not p.startswith('provas/') or '/uel-' in p or any(RE_SO.match(t) for t in le(im.crop((0, 0, int(w * .17), max(6, c - 5)))))):
        return {'cw': round(c / w, 5), 'ch': round(c / h, 5), '_t': 'número com traço'}
    alto = min(h, 190)
    a = np.asarray(im.crop((0, 0, w, alto))).astype(int)
    tinta = a.min(axis=2) < 225
    # moldura da página (linha vertical que desce o print inteiro) não conta como tinta
    fr = tinta.mean(axis=0)
    for x in np.where(fr > .8)[0]:
        if x < w * .06 or x > w * .94:
            tinta[:, x] = False
    # linha de 1 ponto perdida não é faixa
    tinta[tinta.sum(axis=1) < 2] = False
    fs = faixas(tinta)
    if not fs or fs[0][0] > 70:
        return None
    lim = max(60, w * .115)
    i = 0
    # traço ou enfeite fininho em cima do número (Fuvest)
    while i < len(fs) - 1 and i < 2 and fs[i][1] - fs[i][0] <= 8:
        i += 1
    if i + 1 >= len(fs) or fs[i][1] - fs[i][0] > lim:
        fino = True
    else:
        fino = False
    y0, y1 = fs[i]
    # traço que fecha o cabeçalho logo abaixo (UEA, UNIFESP)
    j = i
    while j + 1 < len(fs) - 0 and fs[j + 1][1] - fs[j + 1][0] <= 5 and fs[j + 1][0] - fs[j][1] <= 16 and tinta[fs[j + 1][0]:fs[j + 1][1]].any(axis=0).mean() > .45:
        j += 1
    colorida = bool(atual and 'f' in atual)
    if not fino and j + 1 < len(fs):
        gap0, gap1 = fs[j][1], fs[j + 1][0]
        cols = np.where(tinta[y0:y1].any(axis=0))[0]
        x0, x1 = int(cols[0]), int(cols[-1]) + 1
        # miolo: as colunas com tinta de verdade (sem os traços finos que saem do rótulo); é onde está a palavra
        alt = tinta[y0:y1].sum(axis=0)
        altas = np.where(alt > max(5, (y1 - y0) * .22))[0]
        m0, m1 = (int(altas[0]), int(altas[-1]) + 1) if len(altas) else (x0, x1)
        cheia = float(tinta[y0:y1, x0:x1].mean()) > .55  # tarja: a faixa toda tem fundo de cor
        corta = lambda e, d: im.crop((max(0, e - 2), max(0, y0 - 2), min(w, d + 2), min(h, y1 + 2)))
        ok, lido = False, ''
        # linha comum de texto (larga, sem fundo): nem precisa ler
        if m1 - m0 <= w * .5 or cheia or colorida:
            def leituras():
                yield from le(corta(m0, m1))
                if m1 - m0 > w * .42:
                    yield from le(corta(x0, x0 + max(90, int(w * .4))))
            for t in leituras():
                t = re.sub(r'\s+', ' ', t)
                m = RE_Q.search(t)
                if m:
                    resto = (t[:m.start()] + ' ' + t[m.end():])
                    if not re.search(r'[A-ZÀ-Ú]{4,}', resto) and (not n or m.group(1).lstrip('0') == n or len(re.findall(r'[A-ZÀ-Ú]{3,}', resto)) == 0):
                        ok, lido = True, t; break
                m = RE_QP.match(t) or RE_SO.match(t)
                # número sozinho: o da questão, ou qualquer um quando está numa tarja que atravessa o print (UFSM, 2º dia)
                if m and (n and m.group(1).lstrip('0') == n or cheia and x1 - x0 > w * .8):
                    ok, lido = True, t; break
                # a palavra "Questão" sozinha na faixa (o número, em branco na caixa preta, nem sempre é lido: Fatec, FMABC)
                m = RE_QS.search(t)
                if m and not re.search(r'[A-ZÀ-Ú]{3,}|\d.*[A-ZÀ-Ú]{2,}', t[:m.start()] + ' ' + t[m.end():]):
                    ok, lido = True, t; break
        # ENEM: "QUESTÃO 144" e, até a margem, um enfeite (losangos, traços) no lugar de texto
        if not ok and n and ('/enem-' in p or not p.startswith('provas/')) and m1 - m0 > w * .5 and not cheia:
            for t in le(corta(x0, x0 + int(w * .3))):
                m = re.match(r'^\W*QUEST[ÃAÂÀ4]O\W*(\d{1,3})\b', re.sub(r'\s+', ' ', t))
                if m and m.group(1).lstrip('0') == n:
                    dir_ = ' '.join(le(corta(x0 + int(w * .36), x1)))
                    if not [x for x in re.findall(r'[A-ZÀ-Ú]{3,}', dir_) if len(set(x)) >= 3]:
                        ok, lido = True, t
                    break
        # desenho do cabeçalho que a leitura nem sempre pega: rótulo à esquerda com um traço fino até a margem (Fatec, FMABC;
        # às vezes já vem cortado), pílula no meio de um traço (Unespar) e tarja lisa com o número no canto (UFSM)
        if not ok:
            fim_rot = altas[altas < w * .4]
            r1 = int(fim_rot[-1]) + 1 if len(fim_rot) else w
            resto = alt[r1:x1]
            if ROTULO_COM_TRACO.match(p) and r1 <= w * .3 and x1 > w * .5 and (resto > 0).mean() > .9 and (resto > 8).mean() < .04:
                ok, lido = True, 'rótulo com traço'
            elif '/unespar-' in p and y1 - y0 < lim and x1 < w * .5 and m0 - x0 > w * .03 and x1 - m1 > w * .06 and (alt[x0:m0] > 0).mean() > .9 and (alt[m1:x1] > 0).mean() > .9:
                ok, lido = True, 'pílula com traço'
            elif '/ufsm-' in p and cheia and x1 - x0 > w * .8 and a[y0 + 3:y1 - 3, int(w * .25):int(x1 - 6)].std() < 6:
                ok, lido = True, 'tarja lisa'
        if not ok and colorida:
            # a 1ª passada já leu "QUESTÃO n" aqui: a faixa toda é o cabeçalho quando a tampa cabe nela
            m = atual['m']
            if m[1] * h >= y0 - 6 and m[3] * h <= fs[j][1] + 6 and x1 - x0 >= (m[2] - m[0]) * w * .8:
                ok, lido = True, 'faixa da 1a passada'
        if ok and gap1 - gap0 >= 2:
            c = (gap0 + gap1) // 2
            return {'cw': round(c / w, 5), 'ch': round(c / h, 5), '_t': lido[:40]}
    # número colado no começo do texto: caixinha ou algarismo isolado por um vão, igual ao n da questão
    if atual or not n:
        return None
    y0, y1 = fs[i]
    fim = min(y1, y0 + int(max(30, w * .05)))
    cols = tinta[y0:fim].any(axis=0)
    xs = np.where(cols)[0]
    x0 = int(xs[0]); x = x0; vao = 0; x1 = x0
    while x < min(w, x0 + w * .12):
        if cols[x]:
            x1 = x; vao = 0
        else:
            vao += 1
            if vao >= 5:
                break
        x += 1
    if vao < 5 or x0 > w * .08 or x1 - x0 < 4:
        return None
    bloco = tinta[y0:fim, x0:x1 + 1]
    ys = np.where(bloco.any(axis=1))[0]
    # só a parte do número: do alto até o primeiro vão vertical dentro do bloco
    b1 = int(ys[0])
    while b1 < bloco.shape[0] and bloco[b1].any():
        b1 += 1
    yb0, yb1 = y0 + int(ys[0]), y0 + b1
    if yb1 - yb0 < 6 or yb1 - yb0 > 42:
        return None
    for t in le(im.crop((max(0, x0 - 2), max(0, yb0 - 2), x1 + 3, yb1 + 2)), 8):
        m = RE_SO.match(t)
        if m and m.group(1).lstrip('0') == n:
            return {'m': [round(max(0, x0 - 2) / w, 5), round(max(0, yb0 - 2) / h, 5), round((x1 + 3) / w, 5), round((yb1 + 2) / h, 5)], '_t': t[:40]}
    return None


def main():
    app, atual = sys.argv[1], json.load(open(sys.argv[2]))
    if sys.argv[3] == '--junta':
        for parte in sys.argv[5:]:
            for p, v in json.load(open(parte)).items():
                if p == '_vistos':
                    continue
                atual[p] = {k: x for k, x in v.items() if not k.startswith('_')}
        json.dump(atual, open(sys.argv[4], 'w'), separators=(',', ':'), sort_keys=True)
        print(len(atual)); return
    i, k = (int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '0/1').split('/'))
    ns = numeros(app)
    base = os.path.join(app, 'conteudo-fonte', 'provas')
    alvo = []
    for d in sorted(os.listdir(base)):
        q = os.path.join(base, d, 'q')
        if d.startswith(FORA) or not os.path.isdir(q):
            continue
        for f in sorted(os.listdir(q)):
            p = f'provas/{d}/q/{f}'
            if f.endswith('.webp') and (p not in atual or 'f' in atual[p]):
                alvo.append(p)
    # prints do protótipo (questões sem o campo `print`): public/conteudo/<m>/prints/<id>.webp, já gerados por converte.py
    if '--prototipo' in sys.argv:
        alvo = [p for p in sorted(ns) if not p.startswith('provas/') and p not in atual and os.path.exists(os.path.join(app, 'public/conteudo', p))]
    alvo = alvo[i::k]
    feitos = json.load(open(sys.argv[3])) if os.path.exists(sys.argv[3]) else {}
    vistos = set(feitos.pop('_vistos', []))
    for c, p in enumerate(alvo):
        if p in vistos:
            continue
        n = ns.get(p) or re.sub(r'\D.*$', '', os.path.basename(p)[:-5].lstrip('0'))
        try:
            r = acha(app, p, n, atual.get(p))
        except Exception as e:
            print('erro', p, str(e)[:80], flush=True); r = None
        vistos.add(p)
        if r:
            feitos[p] = r
        if c % 200 == 0:
            json.dump({**feitos, '_vistos': sorted(vistos)}, open(sys.argv[3], 'w')); print(c, len(alvo), len(feitos), flush=True)
    json.dump({**feitos, '_vistos': sorted(vistos)}, open(sys.argv[3], 'w'))
    print('fim', len(alvo), len(feitos), flush=True)


if __name__ == '__main__':
    main()

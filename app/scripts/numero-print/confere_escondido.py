#!/usr/bin/env python3
"""Confere, em TODOS os prints do mapa, o que o site esconde: só pode sumir o número da questão, o cabeçalho e o risco da página.

    python3 app/scripts/numero-print/confere_escondido.py app saida.jsonl 0/4      (0/4 a 3/4 ao mesmo tempo; retoma de onde parou)
    python3 app/scripts/numero-print/confere_escondido.py app tracos.jsonl 0/4 --sem-ler      (só os traços: 2 minutos)
    python3 app/scripts/numero-print/confere_escondido.py app --resumo saida*.jsonl

Precisa do Tesseract com português (`apt-get install -y tesseract-ocr tesseract-ocr-por`; `OMP_THREAD_LIMIT=1`). Medidas:
- texto: as palavras lidas na parte escondida (corte do topo, corte do pé, tampa do número);
- cortada: letra ou desenho que atravessa a linha do corte e fica pela metade na tela;
- lado: tinta sob a tampa do lado que não é o traço (letra, figura), ou traço cujas duas pontas viram para dentro: é lado de
  quadro ou colchete de matriz, não o risco da página;
- aberto: o corte levou o traço de cima (ou de baixo) de um quadro, e os lados dele continuam na tela.
O `--resumo` tira o que é cabeçalho conhecido e lista o resto, para olhar um a um. Rodar sempre que o mapa mudar: conferir por
amostra deixou passar enunciado escondido (22/12/2026).
"""
import collections
import difflib
import glob
import json
import os
import re
import sys
import unicodedata
import zlib

import numpy as np
from PIL import Image


def le(im, psm):
    import pytesseract
    w, h = im.size
    f = Image.new('L', (w + 24, h + 24), 255)
    f.paste(im, (12, 12))
    k = min(2.2, 2200 / w)
    f = f.resize((int(f.width * k), int(f.height * k)), Image.LANCZOS)
    d = pytesseract.image_to_data(f, lang='por', config=f'--psm {psm}', output_type=pytesseract.Output.DICT, timeout=30)
    return ' '.join(t.strip() for t, c in zip(d['text'], d['conf']) if t.strip() and float(c) >= 35)


def corridas(linha, minimo):
    """[(começo, fim)] dos trechos seguidos de tinta com pelo menos `minimo` de largura"""
    ps = np.flatnonzero(linha)
    if len(ps) < minimo:
        return []
    return [(int(g[0]), int(g[-1])) for g in np.split(ps, np.flatnonzero(np.diff(ps) > 3) + 1) if len(g) >= minimo]


def quadro_aberto(t, y, desce):
    """o traço deitado escondido perto da linha do corte é o lado de um quadro (os lados dele continuam na tela) ou a
    primeira linha de uma tabela (a linha seguinte dela tem as mesmas pontas)?"""
    alt, larg = t.shape
    fora = t[max(0, y - 60):y] if desce else t[y:y + 60][::-1]
    tela = t[y:] if desce else t[:y][::-1]
    if len(tela) < 100 or not len(fora):
        return None
    tudo = np.concatenate([fora, tela])
    deitados = [c for r in tela[4:90] for c in corridas(r, int(.12 * larg))]
    for i, linha in enumerate(fora):
        sinal = lambda: [round(x0 / larg, 2), round(x1 / larg, 2), len(fora) - i]      # onde fica o traço: igual em muitos prints da prova = cabeçalho
        for x0, x1 in corridas(linha, int(.12 * larg)):
            if x1 - x0 > .985 * larg:
                if desce and len(fora) > 14:
                    continue
            # os lados descem do traço até a parte que aparece, sem branco no meio (canto redondo: começam uns pontos depois)
            meio = tudo[i + 14:max(i + 34, len(fora) + 8)]
            em_pe = np.flatnonzero(meio.mean(0) > .9)
            if len(em_pe) and np.abs(em_pe - x0).min() <= 24 and np.abs(em_pe - x1).min() <= 24:
                return sinal()
            if len(fora) - i <= 34 and x1 - x0 < .97 * larg and any(abs(a - x0) <= 4 and abs(b - x1) <= 4 for a, b in deitados):
                return sinal()
    return None


def mede(arq, v, ler=True):
    with Image.open(arq) as f:
        cor = f.convert('RGB')
    im = np.asarray(cor).astype(np.int16)
    alt, larg = im.shape[:2]
    papel = np.median(im[::5, ::5].reshape(-1, 3), axis=0)
    t = np.abs(im - papel).max(2) > 60
    cinza = cor.convert('L')
    y0, y1 = int(round(v.get('cw', 0) * larg)), alt - int(round(v.get('pw', 0) * larg))
    r = {}
    if ler and y0 >= 9:
        r['topo'] = le(cinza.crop((0, 0, larg, y0)), 6)
    if ler and alt - y1 >= 9:
        r['pe'] = le(cinza.crop((0, y1, larg, alt)), 6)
    if ler and 'm' in v:
        a, b, c, d = v['m']
        cx = (int(a * larg), max(y0, int(b * alt)), int(np.ceil(c * larg)), int(np.ceil(d * alt)))
        if cx[3] - cx[1] >= 6 and cx[2] - cx[0] >= 6:
            r['tampa'] = le(cinza.crop(cx), 7 if cx[3] - cx[1] < 60 else 6)
    # tampas do meio (`x`): só risco e pedaço da coluna vizinha; larga o bastante para esconder palavra, é lida
    if ler and 'x' in v:
        lido = []
        for a, b, c, d in v['x']:
            cx = (int(a * larg), max(y0, int(b * alt)), int(np.ceil(c * larg)), min(y1, int(np.ceil(d * alt))))
            if cx[3] - cx[1] >= 10 and cx[2] - cx[0] >= 24:
                lido.append(le(cinza.crop(cx), 6))
        if any(lido):
            r['extra'] = ' '.join(lido).strip()
    # o que atravessa a linha do corte (traço de pé, de moldura ou de coluna, não conta)
    for nome, y in (('topo', y0), ('pe', y1)):
        if not 6 < y < alt - 6:
            continue
        passa = t[y - 1] & t[y]
        if 'm' in v:
            a, b, c, d = v['m']
            if b * alt <= y <= d * alt:
                passa[int(a * larg):int(np.ceil(c * larg))] = False
        reto = t[max(0, y - 12):y + 12].mean(0) > .95
        n = int((passa & ~reto).sum())
        if n > 2:
            r['corta_' + nome] = n
    for nome, y in (('topo', y0), ('pe', y1)):
        sinal = quadro_aberto(t, y, nome == 'topo') if 0 < y < alt else None
        if sinal:
            r['aberto_' + nome] = sinal
    for nome in 'ed':
        c = v.get(nome)
        if c is None:
            continue
        l, a, b = (c, 0, 1) if not isinstance(c, list) else c
        l = int(np.ceil(l * larg))
        z = t[max(y0, int(a * alt)):min(y1, int(np.ceil(b * alt)))]
        z = z[:, :l] if nome == 'e' else z[:, larg - l:]
        if not z.size:
            continue
        col = z.mean(0)
        traco = col > .55 * max(col.max(), .01)
        fora = z[:, ~traco]
        # deitado e curto: a ponta do risco que separa as questões
        linhas = np.flatnonzero(fora.any(1))
        grupos = np.split(linhas, np.flatnonzero(np.diff(linhas) > 1) + 1) if len(linhas) else []
        alto = [len(g) for g in grupos if len(g) > 4]
        if alto or len(grupos) > 6:
            r['lado_' + nome] = [len(grupos), max(alto or [0])]
        # as duas pontas do traço viram para dentro: lado de quadro, colchete
        ps = np.flatnonzero(z[:, traco].any(1))
        if len(ps):
            y = max(y0, int(a * alt))
            dentro = t[:, l:l + 9] if nome == 'e' else t[:, larg - l - 9:larg - l]
            col_t = np.flatnonzero(traco)
            # 3 colunas coladas no traço, do lado de dentro, ainda sob a tampa: o gancho do colchete
            gancho = z[:, col_t[-1] + 1:col_t[-1] + 4] if nome == 'e' else z[:, max(0, col_t[0] - 3):col_t[0]]
            pontas = []
            for q in (int(ps[0]), int(ps[-1])):
                g = gancho[max(0, q - 5):q + 6]
                vira = dentro[max(0, y + q - 18):y + q + 19].any() or (g.shape[1] == 3 and g.all(1).any())
                pontas.append(bool(vira) and 2 < y + q < alt - 3)
            if all(pontas):
                r['quadro_' + nome] = 1
    return r


def limpa(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', re.sub(r'\d+', '#', re.sub(r'[^a-z0-9 ]', ' ', s))).strip()


CABECALHO = set("""questao questoes question enem matematica matematicas suas tecnologia tecnologias linguagem linguagens codigo codigos ciencias
ciencia humanas natureza lingua portuguesa portugues inglesa ingles espanhola espanhol estrangeira literatura brasileira biologia quimica fisica
historia geografia filosofia sociologia redacao prova objetiva vestibular valor ponto pontos conhecimentos gerais especificos das para
com que dia caderno azul amarelo rosa cinza""".split())


def do_cabecalho(p):
    """a palavra é do cabeçalho, ou "questão" lida torta ("quesrão", "auEsTÃO", "JESTÃO", "enemaoa")?"""
    if p in CABECALHO or p.startswith(('enem', 'uestao')):
        return True
    return difflib.SequenceMatcher(None, p, 'questao').ratio() >= .5


def main():
    base = os.path.join(sys.argv[1], 'conteudo-fonte')
    if sys.argv[2] == '--resumo':
        from itertools import chain
        with open(os.path.join(base, 'provas', 'numero-print.json'), encoding='utf-8') as f:
            mapa = json.load(f)
        # só a leitura que ainda vale: o mapa pode ter mudado depois dela
        L = [x for x in map(json.loads, chain.from_iterable(open(a, encoding='utf-8') for a in sys.argv[3:])) if mapa.get(x['k']) == x['v']]
        falta = len(mapa) - len({x['k'] for x in L})
        if falta:
            print(falta, 'print(s) sem leitura: rodar de novo antes de confiar no resumo')
        c = collections.Counter()
        prova = lambda k: k.rsplit('/', 2)[0]
        # traço no mesmo lugar em 6 prints ou mais da prova é o desenho do cabeçalho dela: mostra só um deles
        iguais = collections.Counter((prova(x['k']), f, tuple(x['r'][f][:2])) for x in L for f in ('aberto_topo', 'aberto_pe') if f in x['r'])
        mostrou = set()
        for x in L:
            for campo in ('topo', 'pe', 'tampa', 'extra'):
                sobra = [w for w in limpa(x['r'].get(campo, '')).replace('#', ' ').split() if len(w) >= 3 and not do_cabecalho(w)]
                if len(sobra) >= 2 or any(len(w) >= 6 for w in sobra):
                    c['texto'] += 1
                    print('TEXTO', campo, x['k'], '|', x['r'][campo][:160])
            for campo in ('corta_topo', 'corta_pe', 'aberto_topo', 'aberto_pe', 'lado_e', 'lado_d', 'quadro_e', 'quadro_d'):
                if campo in x['r']:
                    if campo.startswith('aberto'):
                        g = (prova(x['k']), campo, tuple(x['r'][campo][:2]))
                        if iguais[g] >= 6:
                            if g not in mostrou:
                                print(campo.upper() + '_IGUAIS', x['k'], x['r'][campo], iguais[g], 'prints')
                            mostrou.add(g)
                            continue
                    c[campo] += 1
                    print(campo.upper(), x['k'], x['r'][campo])
        print(len(L), 'prints conferidos;', dict(c))
        return
    a, b = map(int, sys.argv[3].split('/'))
    with open(os.path.join(base, 'provas', 'numero-print.json'), encoding='utf-8') as f:
        mapa = json.load(f)
    pub = os.path.join(sys.argv[1], 'public', 'conteudo')
    feitos = {}
    if os.path.exists(sys.argv[2]):
        with open(sys.argv[2], encoding='utf-8') as f:
            feitos = {(x['k'], json.dumps(x['v'], sort_keys=True)) for x in map(json.loads, f)}
    with open(sys.argv[2], 'a', encoding='utf-8') as saida:
        # a divisão é pela chave, não pela ordem: print novo no mapa não faz reler os outros
        for k in (k for k in sorted(mapa) if zlib.crc32(k.encode()) % b == a):
            if (k, json.dumps(mapa[k], sort_keys=True)) in feitos:
                continue
            arq = next((p for p in (os.path.join(base, k), os.path.join(pub, k)) if os.path.exists(p)), None)
            try:
                r = mede(arq, mapa[k], '--sem-ler' not in sys.argv) if arq else {'erro': 'sem arquivo'}
            except Exception as e:
                r = {'erro': str(e)[:80]}
            saida.write(json.dumps({'k': k, 'v': mapa[k], 'r': r}, ensure_ascii=False) + '\n')
            saida.flush()


if __name__ == '__main__':
    main()

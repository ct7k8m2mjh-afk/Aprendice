#!/usr/bin/env python3
"""Varredura das citações (dono, 30/12/2026: erro achado se procura em todas): o que a resolução põe entre aspas é igual ao
da prova? Compara cada citação com o texto da prova (prova.json, enunciado, alternativas, transcrição) e, se o tesseract
estiver instalado (`apt-get install -y tesseract-ocr tesseract-ocr-por`), com o que ele lê no print.

Antes: `cd app && python3 scripts/converte.py`.

  python3 ferramentas/super-revisao/citacoes.py <m> <sub|todos> [saida.json]

Não avisa: trecho com menos de 3 palavras, corte marcado com [...] ou …, número de linha e nota de rodapé no meio do texto.
Cada aviso traz a diferença em palavras. Nem todo aviso é erro: reescrita que a questão pede ("ficaria: ...") e fala de
tirinha que o programa não leu são normais. O professor abre o print e decide.
"""
import collections
import difflib
import glob
import io
import json
import os
import re
import subprocess
import shutil
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app')
PUB, FONTE = os.path.join(RAIZ, 'public', 'conteudo'), os.path.join(RAIZ, 'conteudo-fonte')
CORTE = re.compile(r'\[?\(?\s*(?:\.\.\.|…)\s*\)?\]?|\s\|\s|\s/\s|\[[^\]]*\]|_{2,}|\([^)]*\)|\n')


def base(s):
    s = s.replace('\\n', '\n').replace('**', '').replace('~~', '').replace('\u00ad', '').replace('&', ' e ')
    s = ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.combining(c)).lower()
    s = re.sub(r'(\w)[-‐–]\s*\n\s*(\w)', r'\1\2', s)
    return re.sub(r'(?<=[a-z]{3})\d{1,2}\b', '', re.sub(r'[^a-z0-9]+', ' ', s)).strip()


def junto(s):
    return s.replace(' ', '')


def sem_numero(s):
    return re.sub(r'\b\d{1,3}\b ?', '', s)


def citas(x):
    x = re.sub(r'\*\*|~~', '', x)
    o = re.findall(r'“([^“”]{8,600})”', x)
    p = re.sub(r'“[^“”]*”', ' … ', x).split('"')
    fora = p[::2] if len(p) % 2 else p  # aspas simples (P9eda50f6), só fora das aspas duplas
    simples = [z for y in fora for z in re.findall(r"(?:^|(?<=[\s(:;,·/—]))['‘]([^'’‘\n]{8,400})['’](?=[\s.,;:)!?·/—]|$)", y)]
    return o + ([p[k] for k in range(1, len(p), 2) if len(p[k]) >= 8] if len(p) % 2 else []) + simples


def melhor(n, t):
    w, T, onde = n.split(), t.split(), collections.defaultdict(list)
    for k, x in enumerate(T):
        onde[x].append(k)
    c, b = collections.Counter(k - q for q, x in enumerate(w) for k in onde.get(x, [])), (0, '')
    for ini, _ in c.most_common(5):
        for ln in range(len(w) - 1, len(w) + 3):
            s = ' '.join(T[max(0, ini):max(0, ini) + max(ln, 1)])
            b = max(b, (difflib.SequenceMatcher(None, n, s, autojunk=False).ratio(), s))
    return b


def le_print(caminho):
    from PIL import Image
    im = Image.open(caminho).convert('L')
    b, t = io.BytesIO(), ''
    im.resize((im.width * 2, im.height * 2)).save(b, 'PNG')
    for psm in ('4', '11'):
        t += subprocess.run(['tesseract', 'stdin', 'stdout', '-l', 'por+eng', '--psm', psm], input=b.getvalue(),
                            capture_output=True, env={**os.environ, 'OMP_THREAD_LIMIT': '1'}).stdout.decode() + '\n'
    return base(t)


def faltam(r, textos):
    fora = []
    campos = [(f'passos.{i}.{k}', p.get(k) or '') for i, p in enumerate(r.get('passos') or []) for k in ('faz', 'conta', 'porque')]
    campos += [(k, r.get(k) or '') for k in ('resposta', 'armadilha')]
    campos += [(f'erradas.{k}', v or '') for k, v in (r.get('erradas') or {}).items()]
    for campo, x in campos:
        for z in (z for c in citas(x) for z in CORTE.split(c)):
            n = base(z)
            if len(n) < 12 or len(n.split()) < 3:
                continue
            if any(junto(n) in junto(t) or junto(sem_numero(n)) in junto(sem_numero(t)) for t in textos):
                continue
            fora.append((campo, z.strip(), max(melhor(n, t) for t in textos)))
    return fora


def main():
    m, sub = sys.argv[1], sys.argv[2]
    banco = [q for q in json.load(open(f'{PUB}/{m}/banco.json')) if q.get('gab') and not q.get('pendente') and sub in ('todos', q['sub'])]
    prova = {q.get('id'): (q.get('texto') or '') + '\n' + json.dumps(q.get('transcricao') or '', ensure_ascii=False)
             for f in glob.glob(f'{FONTE}/provas/*/prova.json') for q in json.load(open(f))['questoes']}
    res = {}
    for s in {q['sub'] for q in banco}:
        if os.path.exists(f'{PUB}/{m}/res/{s}.json'):
            res.update(json.load(open(f'{PUB}/{m}/res/{s}.json')))
    tem_ocr = shutil.which('tesseract')

    def uma(q):
        r = res.get(q['id'])
        if not r:
            return None
        t = [base(prova.get(q['id'], '') + ' ' + (q.get('enun') or '') + ' ' + json.dumps(q.get('alts') or '', ensure_ascii=False))]
        f = faltam(r, t)
        if f and tem_ocr and q.get('print'):
            t.append(le_print(os.path.join(FONTE, q['print'])))
            f = [x for x in faltam(r, t) if x[2][0] < .97]
        return (q['id'], [{'campo': c, 'citacao': z, 'mais_perto': b[1], 'semelhanca': round(b[0], 2)} for c, z, b in f]) if f else None
    with ThreadPoolExecutor(max(1, (os.cpu_count() or 2) - 1)) as ex:
        out = dict(x for x in ex.map(uma, banco) if x)
    if len(sys.argv) > 3:
        json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
    else:
        for i, v in out.items():
            for a in v:
                print(i, a['campo'], a['semelhanca'], '|', a['citacao'][:140], '| na prova:', a['mais_perto'][:140])
    print(f'{m} {sub}: {len(banco)} questões, {len(out)} com citação para conferir' + ('' if tem_ocr else ' (sem ler os prints: tesseract não instalado)'))


if __name__ == '__main__':
    main()

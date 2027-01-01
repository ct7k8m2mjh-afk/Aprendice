#!/usr/bin/env python3
"""citacoes.py para um LOTE ainda não gravado (SR-3, 30/12/2026): aplica em memória <lote>.final.json (ou, se não houver,
<lote>.correcoes.json) e compara cada citação com o texto da prova e com o que o tesseract lê no print.

  python3 ferramentas/super-revisao/citacoes_lote.py por-P02.3-3

Cada linha: questão, campo, semelhança, citação e o trecho mais perto na prova. Nem todo aviso é erro: abra o print e decida.
Linhas CHECA: avisos do checa.py na resolução já corrigida (sem-motivo e passo-raso têm de zerar)."""
import copy
import json
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [AQUI, os.path.join(AQUI, '..', 'resolucoes')]
import checa  # noqa: E402
import citacoes as C  # noqa: E402
import sr3  # noqa: E402

lote = sys.argv[1]
base = os.path.join(sr3.TRAB, lote)
corr = sr3.ler(base + ('.final.json' if os.path.exists(base + '.final.json') else '.correcoes.json'), [])
raiz = os.path.join(AQUI, '..', '..')


def uma(e):
    r = copy.deepcopy(sr3.res_atual(e))
    for c in corr:
        if c['id'] == e['id'] and not c.get('apagar'):
            pai, ch = sr3.caminho(r, c['campo'])
            if isinstance(pai, list) and ch == len(pai):
                pai.append(c['novo'])
            else:
                pai[ch] = c['novo']
    t = [C.base((e.get('texto_da_prova') or '') + ' ' + json.dumps(e.get('alternativas') or '', ensure_ascii=False))]
    f = C.faltam(r, t)
    if f and e.get('print') and C.shutil.which('tesseract'):
        t.append(C.le_print(os.path.join(raiz, e['print'])))
        f = [x for x in C.faltam(r, t) if x[2][0] < .97]
    q = {'id': e['id'], 'sub': str(e.get('conteudo') or '').split(' ')[0], 'gab': e.get('gabarito_oficial'), 'enun': e.get('texto_da_prova') or '',
         'texto': (e.get('texto_da_prova') or '') + ''.join(f'\n{L}) {t}' for L, t in (e.get('alternativas') if isinstance(e.get('alternativas'), dict) else {}).items()),
         'alts': e.get('alternativas') if isinstance(e.get('alternativas'), dict) else {}, 'dif': e.get('nivel') or 0}
    return e['id'], f, checa.checa(q, r)[0]


with C.ThreadPoolExecutor(max(1, (os.cpu_count() or 2) - 1)) as ex:
    res = list(ex.map(uma, sr3.ler(base + '.json')))
for i, _, avs in res:  # checa.py na resolução já com as correções: sem-motivo, passo-raso, campo-oculto, ordinal...
    for a in avs:
        print(i, 'CHECA', json.dumps(a, ensure_ascii=False)[:300])
for i, f, _ in res:
    for campo, z, b in f:
        print(i, campo, round(b[0], 2), '|', z[:160], '| na prova:', b[1][:160])
print(lote, len(res), 'questões;', sum(1 for _, f, _ in res if f), 'com citação para conferir')

#!/usr/bin/env python3
"""Super revisão SR-2 (23/11/2026): `resposta` no padrão "Alternativa X — ..." (skill resolucao-exercicios).

Troca só o início "Alternativa X: " por "Alternativa X — " nas resoluções das matérias pedidas, no arquivo-fonte de cada
questão (app/conteudo-fonte/provas/<p>/resolucoes*.json; as questões antigas, do protótipo, em
app/conteudo-fonte/correcoes-res/<m>.json, porque app-atual/ não se altera), localizado como o sr3.py faz.
Nada mais muda. Uso: python3 ferramentas/resolucoes/sr2_travessao.py bio qui geo
"""
import json
import os
import re
import tempfile
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sr3  # noqa: E402

RX = re.compile(r'^(Alternativa [A-E]):\s+')
total = 0
for m in sys.argv[1:]:
    _, res = sr3.questoes(m)
    alvo = [k for k, v in res.items() if RX.match(v.get('resposta') or '')]
    corr = []
    for k in alvo:
        f = sr3.acha_fonte(m, k, res[k])
        if not f[0]:
            print('sem fonte:', m, k)
            continue
        c = {'id': k, 'fonte': os.path.relpath(f[0], sr3.RAIZ), 'campo': 'resposta', 'antes': res[k]['resposta'],
             'novo': RX.sub(r'\1 — ', res[k]['resposta'], count=1)}
        if len(f) == 3:
            c['fonte_id'] = f[2]
        corr.append(c)
    tmp = os.path.join(tempfile.gettempdir(), f'sr2_travessao_{m}.json')
    json.dump(corr, open(tmp, 'w'), ensure_ascii=False)
    sr3.cmd_aplica(tmp)
    total += len(corr)
    print(m, len(corr))
print('total', total)

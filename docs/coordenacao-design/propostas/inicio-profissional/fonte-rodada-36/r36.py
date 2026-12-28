#!/usr/bin/env python3
"""Rodada 36 do Início: o cartão "Continue de onde parou" (com a folha e o camaleão da rodada 35) acompanha o que o
aluno estava fazendo: matéria, conteúdo e número da questão. A tela é a da rodada 35 mais r36.css e r36.js.
inicio/pro36.html?jeito=a&aluno=ativo[&onde36=<exemplo de ex36.json, a partir de 0>]
Uso: python3 r36.py <pasta da página>"""
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); PAG = sys.argv[1]
le = lambda n: open(os.path.join(AQUI, n), encoding='utf-8').read()
s = open(os.path.join(PAG, 'inicio', 'pro35.html'), encoding='utf-8').read()
ex = json.loads(le('ex36.json'))
js = le('r36.js'); assert js.count('/*EX36*/[]') == 1
js = js.replace('/*EX36*/[]', json.dumps([{k: x[k] for k in ('r', 'k', 'n')} for x in ex], ensure_ascii=False))


def troca(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)


troca('</style><div class="casca">', le('r36.css') + '</style><div class="casca">')
troca('</body>', '<script>' + js + '</script>\n</body>')
open(os.path.join(PAG, 'inicio', 'pro36.html'), 'w', encoding='utf-8').write(s)
print('pro36.html', len(s.encode('utf-8')))

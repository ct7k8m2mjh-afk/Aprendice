#!/usr/bin/env python3
"""Rodada 31 (28/12/2026): o "Continuar" e o link de inscrição, três formas de cada.
Parte da tela da rodada 30 (inicio/pro30.html) e escreve inicio/pro31.html.
Uso: python3 r31.py <pasta da página>
No endereço: cont31=a|b|c (trilha, anel, deslizar) e ins31=a|b|c (cupom, carimbo, linha)."""
import os, sys
PAG = sys.argv[1]
AQUI = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(PAG, 'inicio', 'pro30.html'), encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r31.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r31.js'), encoding='utf-8').read()


def troca(velho, novo, n=1):
    global s
    assert s.count(velho) == n, (s.count(velho), velho[:90])
    s = s.replace(velho, novo)


troca('</style><div class="casca">', css + '</style><div class="casca">')
troca('</body>', '<script>' + js + '</script>\n</body>')
open(os.path.join(PAG, 'inicio', 'pro31.html'), 'w', encoding='utf-8').write(s)
print('pro31.html', len(s.encode('utf-8')), 'bytes')

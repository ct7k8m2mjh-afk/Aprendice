#!/usr/bin/env python3
"""Rodada 32 (28/12/2026): o "Continuar" como objeto (marca-página, folha, camaleão) e o carimbo no canhoto verde.
Parte da tela da rodada 30 (inicio/pro30.html) e escreve inicio/pro32.html.
Uso: python3 r32.py <pasta da página>
No endereço: cont32=a|b|c|v (marca-página, folha, camaleão, botão de antes) e ins32=g|p (carimbo no verde, no escuro)."""
import os, sys
PAG = sys.argv[1]
AQUI = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(PAG, 'inicio', 'pro30.html'), encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r32.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r32.js'), encoding='utf-8').read()


def troca(velho, novo, n=1):
    global s
    assert s.count(velho) == n, (s.count(velho), velho[:90])
    s = s.replace(velho, novo)


troca('</style><div class="casca">', css + '</style><div class="casca">')
troca('</body>', '<script>' + js + '</script>\n</body>')
open(os.path.join(PAG, 'inicio', 'pro32.html'), 'w', encoding='utf-8').write(s)
print('pro32.html', len(s.encode('utf-8')), 'bytes')

#!/usr/bin/env python3
"""Rodada 37 do Início: "Monte seu plano de estudos" sem a caixa do fundo, com o título numa caixinha flutuante e as
matérias com degradê e movimento. A tela é a da rodada 36 mais r37.css e r37.js. inicio/pro37.html?jeito=a&aluno=ativo
Uso: python3 r37.py <pasta da página>"""
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio', 'pro36.html'), encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r37.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r37.js'), encoding='utf-8').read()


def troca(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)


# a classe entra antes de a tela ser desenhada, para a caixa antiga nunca aparecer
troca('</style><div class="casca">', css + "</style><script>document.documentElement.classList.add('r37');</script><div class=\"casca\">")
troca('</body>', '<script>\n' + js + '</script>\n</body>')
open(os.path.join(PAG, 'inicio', 'pro37.html'), 'w', encoding='utf-8').write(s)
print('pro37.html', len(s.encode('utf-8')))

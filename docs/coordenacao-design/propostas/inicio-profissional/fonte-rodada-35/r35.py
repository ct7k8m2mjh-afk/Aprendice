#!/usr/bin/env python3
"""Rodada 35 do Início: o Continuar fica a folha, com o camaleão saindo de trás dela pelo lado esquerdo e apontando.
A tela é a da rodada 33 (inicio/pro33.html) mais a forma 'd'. inicio/pro35.html?jeito=a&aluno=ativo&cont33=d|b
(na tela: window.mudaCont33). A ilustração nova é inicio/r35/cm35-aponta.webp (ver recorta.py e prompt.txt).
Uso: python3 r35.py <pasta da página>"""
import os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio', 'pro33.html'), encoding='utf-8').read()
r33 = open(os.path.join(AQUI, '..', 'r33', 'r33.css'), encoding='utf-8').read()
css = open(os.path.join(AQUI, 'cam35.css'), encoding='utf-8').read()
# a folha da forma nova se mexe como a da rodada 33 (mouse em cima, clique)
iguais = [l for l in r33.split('\n') if ':has(.c33-b, .c33-c1)' in l]
assert len(iguais) >= 4, len(iguais)
css += '\n'.join(l.replace(':has(.c33-b, .c33-c1)', ':has(.c33-d)') for l in iguais) + '\n'
open(os.path.join(AQUI, 'r35.css'), 'w', encoding='utf-8').write(css)


def troca(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)


troca("const MODOS = ['b', 'c1', 'c2', 'c3'];", "const MODOS = ['b', 'c1', 'c2', 'c3', 'd'];\n  const CAM35 = '<img class=\"c33-cam35\" src=\"r35/cm35-aponta.webp\" alt=\"\" width=\"327\" height=\"426\" draggable=\"false\">';")
troca("    if (modo === 'c1') {\n", "    if (modo === 'd') {\n      h = `<button type=\"button\" class=\"c33 c33-vai c33-d\" data-nome28=\"Continuar\" ${nome('Continuar da ' + fim)}></button><span class=\"c33-solto c33-atras\" aria-hidden=\"true\">${CAM35}</span>` + folha + `<span class=\"c33-solto c33-mao\" aria-hidden=\"true\">${CAM35.replace('cm35-aponta', 'cm35-mao')}</span>`;\n    } else if (modo === 'c1') {\n")
troca("const modo = raiz.dataset.cont33 || 'b';", "const modo = raiz.dataset.cont33 || 'd';")
troca("window.mudaCont33 = (v) => { raiz.dataset.cont33 = MODOS.includes(v) ? v : 'b'; decora(); avisa(); };", "window.mudaCont33 = (v) => { raiz.dataset.cont33 = MODOS.includes(v) ? v : 'd'; decora(); avisa(); };")
troca('</style><div class="casca">', css + '</style><div class="casca">')
open(os.path.join(PAG, 'inicio', 'pro35.html'), 'w', encoding='utf-8').write(s)
print('pro35.html', len(s.encode('utf-8')), 'css', len(css))

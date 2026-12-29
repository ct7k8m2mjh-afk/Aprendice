#!/usr/bin/env python3
"""Rodada 37: o quadro de comparação (antes: as matérias dentro da caixa branca; depois: soltas na tela, com o título
numa caixinha flutuante), feito a partir do quadro da rodada 35. Uso: python3 quadro37.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro35.html'), encoding='utf-8').read()


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + '''<title>Aba Início: as matérias do plano de estudos soltas na tela</title>
<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 37. O bloco Monte seu plano de estudos sem a caixa branca do fundo: o título numa caixinha flutuante e as matérias soltas na tela, com degradê suave e movimento, com o antes e o depois.">
''' + s[b:]
a = s.index('  <div class="vit"><h3>Continuar<small>'); b = s.index('  <div class="topo" id="topo">')
s = s[:a] + '''  <div class="vit"><h3>Monte seu plano de estudos<small>sai a caixa do fundo; o título e as matérias ficam soltos na tela</small></h3><div class="vit-2">
    <figure><img src="inicio/r37/plano-antes.webp" width="1770" height="570" alt="O bloco Monte seu plano de estudos com o título, a busca e as dez matérias dentro de uma caixa branca com barras verdes dos lados."><b>Antes</b><span>O título, a busca e as matérias dentro da caixa branca.</span></figure>
    <figure><img src="inicio/r37/plano-depois.webp" width="1770" height="570" alt="O mesmo bloco sem a caixa: o título numa caixinha arredondada, a busca do outro lado e as dez matérias soltas sobre o fundo da página, maiores e com degradê."><b>Depois</b><span>Sem a caixa: o título numa caixinha flutuante e as matérias soltas, maiores e com degradê.</span></figure>
  </div></div>
''' + s[b:]
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a)
s = s[:a] + '<p class="nota" id="nota">Tudo funciona na tela: passe o mouse numa matéria para ver o cartão subir e o objeto saltar, e clique nela para ver os temas chegarem um depois do outro.' + s[b:]
troca('<h3>Antes<small>só a folha</small></h3>', '<h3>Antes<small>as matérias dentro da caixa</small></h3>')
troca('title="Aba Início com a folha no Continuar"', 'title="Aba Início com as matérias dentro da caixa"')
troca('<h3>Depois<small>a folha com o camaleão</small></h3>', '<h3>Depois<small>as matérias soltas na tela</small></h3>')
troca('<iframe id="depois" src="inicio/pro35.html?jeito=a&amp;aluno=ativo&amp;cont33=d" title="Aba Início: a folha com o camaleão apontando" scrolling="no">',
      '<iframe id="depois" src="inicio/pro37.html?jeito=a&amp;aluno=ativo" title="Aba Início: as matérias do plano de estudos soltas na tela" scrolling="no">')
troca("const endereco = (qual) => qual === 'depois' ? 'inicio/pro35.html?jeito=a&aluno=ativo&cont33=d' : 'inicio/pro33.html?jeito=a&aluno=ativo&cont33=b';",
      "const endereco = (qual) => qual === 'depois' ? 'inicio/pro37.html?jeito=a&aluno=ativo' : 'inicio/pro36.html?jeito=a&aluno=ativo';")
# as duas miniaturas começam na mesma linha e usam a largura toda (o bloco é largo)
troca('</style>', '.vit-2 { max-width: none; align-items: stretch; }\n</style>')
for nome in ('aoAlturaOp35', 'aoPontoOp35', 'aoRotaOp35'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('35', '37'))
assert 'r35/' not in s and 'pro35' not in s and 'Op35' not in s
open(os.path.join(PAG, 'inicio-pro37.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro37.html', len(s.encode('utf-8')))

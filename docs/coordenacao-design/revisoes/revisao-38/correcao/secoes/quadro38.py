#!/usr/bin/env python3
"""Rodada 38: o quadro de comparação das correções da revisão na aba Início (antes: a tela da rodada 37; depois: a mesma
tela corrigida, sem mudança de visual), feito a partir do quadro da rodada 37 já com as correções da moldura.
Uso: python3 quadro38.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro37.html'), encoding='utf-8').read()


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + '''<title>Aba Início: correções da revisão, sem mudança de visual</title>
<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 38. Correções da revisão de programação e de toque, sem mudança de visual: o x de cada tarefa do plano, o toque duplo nas matérias, a data de cada prova e a busca do topo, com o antes e o depois.">
''' + s[b:]
a = s.index('  <div class="vit"><h3>Monte seu plano de estudos<small>'); b = s.index('  <div class="topo" id="topo">')
s = s[:a] + '''  <div class="vit"><h3>Plano com 4 tarefas<small>a única diferença que aparece com a tela parada</small></h3><div class="vit-2">
    <figure><img src="inicio/r38/x-antes.webp" width="1770" height="540" alt="O plano de estudos com quatro tarefas: a quarta tarefa aparece cortada na borda direita, sem o x de tirar, e o botão Adicionar não aparece."><b>Antes</b><span>Com 4 tarefas, o “x” da última ficava para fora e o “Adicionar” sumia.</span></figure>
    <figure><img src="inicio/r38/x-depois.webp" width="1770" height="540" alt="O mesmo plano com quatro tarefas: todas aparecem inteiras, cada uma com o x de tirar."><b>Depois</b><span>As 4 tarefas cabem, cada uma com o seu “x”.</span></figure>
  </div></div>
''' + s[b:]
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a)
s = s[:a] + '<p class="nota" id="nota">Parada, a tela é a mesma de antes. Para testar: monte um plano com 4 tarefas, toque duas vezes rápido numa matéria e busque “ENEM” no topo.' + s[b:]
troca('<h3>Antes<small>as matérias dentro da caixa</small></h3>', '<h3>Antes<small>como está na proposta anterior</small></h3>')
troca('title="Aba Início com as matérias dentro da caixa"', 'title="Aba Início antes das correções"')
troca('<h3>Depois<small>as matérias soltas na tela</small></h3>', '<h3>Depois<small>com as correções</small></h3>')
troca('<iframe id="depois" src="inicio/pro37.html?jeito=a&amp;aluno=ativo" title="Aba Início: as matérias do plano de estudos soltas na tela" scrolling="no">',
      '<iframe id="depois" src="inicio/pro38.html?jeito=a&amp;aluno=ativo" title="Aba Início com as correções da revisão" scrolling="no">')
troca("const endereco = (qual) => qual === 'depois' ? 'inicio/pro37.html?jeito=a&aluno=ativo' : 'inicio/pro36.html?jeito=a&aluno=ativo';",
      "const endereco = (qual) => qual === 'depois' ? 'inicio/pro38.html?jeito=a&aluno=ativo' : 'inicio/pro37.html?jeito=a&aluno=ativo';")
for nome in ('aoAlturaOp37', 'aoPontoOp37', 'aoRotaOp37'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('37', '38'))
assert 'r37/' not in s and 'Op37' not in s and 'pro36' not in s and s.count('pro37') == 1
open(os.path.join(PAG, 'inicio-pro38.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro38.html', len(s.encode('utf-8')))

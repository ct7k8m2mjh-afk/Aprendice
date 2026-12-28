#!/usr/bin/env python3
"""Rodada 35: o quadro de comparação (antes: a folha; depois: a folha com o camaleão saindo de trás e apontando),
feito a partir do quadro da rodada 32. Uso: python3 quadro35.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro32.html'), encoding='utf-8').read()


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + '''<title>Aba Início: a folha com o camaleão apontando</title>
<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 35. O Continuar do cartão Continue de onde parou: a folha da próxima questão, agora com o camaleão saindo de trás dela pelo lado esquerdo e apontando para a folha, com o antes e o depois.">
''' + s[b:]
a = s.index('  <div class="vit"><h3>Continuar<small>'); b = s.index('  <div class="topo" id="topo">')
s = s[:a] + '''  <div class="vit"><h3>Continuar<small>a folha fica; o camaleão sai de trás dela e aponta</small></h3><div class="vit-2">
    <figure><img src="inicio/r35/cont-antes.webp" width="880" height="364" alt="O cartão Continue de onde parou só com a folha da questão 7."><b>Antes</b><span>Só a folha da próxima questão.</span></figure>
    <figure><img src="inicio/r35/cont-depois.webp" width="880" height="364" alt="O mesmo cartão com o camaleão saindo de trás da folha, pelo lado esquerdo, com o dedo apontando para ela."><b>Depois</b><span>O camaleão sai de trás da folha, pela esquerda, e aponta para ela. A seta foi para a beira direita da folha.</span></figure>
  </div></div>
''' + s[b:]
a = s.index('    <div>\n      <div class="campo"><span id="aluno-r">Aluno</span>'); b = s.index('    <div>\n      <div class="seg" id="vista"')
s = s[:a] + s[b:]
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a)
s = s[:a] + '<p class="nota" id="nota">Tudo funciona na tela: passe o mouse no cartão para ver a folha subir e o camaleão se inclinar, e clique em qualquer ponto do cartão para continuar.' + s[b:]
troca('<h3>Antes<small>o botão verde “Continuar” e o carimbo no corpo escuro</small></h3>', '<h3>Antes<small>só a folha</small></h3>')
troca('title="Aba Início com o botão Continuar e o carimbo no corpo escuro"', 'title="Aba Início com a folha no Continuar"')
troca('<h3>Depois<small>a forma escolhida aqui em cima e o carimbo na parte verde</small></h3>', '<h3>Depois<small>a folha com o camaleão</small></h3>')
troca('<iframe id="depois" src="inicio/pro32.html?jeito=a&amp;aluno=ativo&amp;cont32=a&amp;ins32=g" title="Aba Início: o Continuar como objeto e o carimbo no canhoto" scrolling="no">',
      '<iframe id="depois" src="inicio/pro35.html?jeito=a&amp;aluno=ativo&amp;cont33=d" title="Aba Início: a folha com o camaleão apontando" scrolling="no">')

# ----- o programa: uma proposta só, sem formas para trocar
troca("let larg = 1440, aluno = 'ativo', cont = 'a', vista = 'depois';", "let larg = 1440, vista = 'depois';")
troca("const endereco = (qual) => 'inicio/pro32.html?jeito=a&aluno=' + aluno + (qual === 'depois' ? '&cont32=' + cont + '&ins32=g' : '&cont32=v&ins32=p');",
      "const endereco = (qual) => qual === 'depois' ? 'inicio/pro35.html?jeito=a&aluno=ativo&cont33=d' : 'inicio/pro33.html?jeito=a&aluno=ativo&cont33=b';")
a = s.index('  // qual aluno: quem já estuda ou quem acabou de entrar.'); b = s.index('  // a página de dentro avisa quando muda de altura')
s = s[:a] + s[b:]
for nome in ('aoAlturaOp32', 'aoPontoOp32', 'aoRotaOp32'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('32', '35'))
resto = s.split('<script>')[1]
assert '32' not in resto and 'aluno' not in resto.replace('aluno=ativo', '').replace('o aluno', ''), 'sobrou coisa da rodada 32 no programa'
assert 'r32/' not in s and 'pro32' not in s
open(os.path.join(PAG, 'inicio-pro35.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro35.html', len(s.encode('utf-8')))

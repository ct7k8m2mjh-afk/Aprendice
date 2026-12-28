#!/usr/bin/env python3
"""Rodada 34: o quadro de comparação dos textos do ingresso no primeiro acesso, feito a partir do quadro da rodada 32
(uma vitrine clicável, antes e depois). O antes é a tela da rodada 33 (inicio/pro33.html), o depois é inicio/pro34.html.
Uso: python3 quadro34.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro32.html'), encoding='utf-8').read()


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + '''<title>Aba Início: os textos do ingresso no primeiro acesso</title>
<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 34. Três versões mais diretas e formais para os textos do ingresso no primeiro acesso: o título, o campo de busca da prova e a frase do canhoto, com o antes e o depois.">
''' + s[b:]
troca('  .vit-l button:hover { transform: translateY(-2px); }', '  .vit-l button span em { display: block; font-style: normal; }\n  .vit-l button span em + em { margin-top: 3px; }\n  .vit-l button:hover { transform: translateY(-2px); }')

a = s.index('  <div class="vit"><h3>Continuar<small>'); b = s.index('  <div class="topo" id="topo">')
card = lambda v, on, titulo, campo, verde: (f'    <button type="button" data-c="{v}" aria-pressed="{on}"><img src="inicio/r34/texto-{v}.webp" width="1160" height="270" alt=""><b>{titulo}<i>na tela</i></b>'
                                            f'<span><em>Campo: “{campo}”</em><em>Canhoto: “{verde}”</em></span></button>\n')
s = (s[:a] + '  <div class="vit"><h3>Textos do ingresso<small>três versões mais diretas e formais; clique numa para ver na tela</small></h3><div class="vit-l" id="cont">\n'
     + card('a', 'true', 'Selecione seu vestibular', 'Digite o nome do vestibular ou da universidade', 'O estudo segue o vestibular selecionado.')
     + card('b', 'false', 'Selecione sua prova', 'Digite o nome da prova ou da universidade', 'O conteúdo é priorizado conforme a prova.')
     + card('c', 'false', 'Defina sua prova-alvo', 'Pesquise por prova ou universidade', 'Questões e simulados seguem a prova.')
     + '  </div></div>\n' + s[b:])
troca('      <div class="campo"><span id="aluno-r">Aluno</span><div class="seg" id="aluno" role="group" aria-labelledby="aluno-r"><button type="button" data-a="ativo" aria-pressed="true">Já estudando</button><button type="button" data-a="novo" aria-pressed="false">Primeiro acesso</button></div></div>\n', '')
troca('<span id="cont-r">Continuar</span>', '<span id="cont-r">Textos</span>')
troca('<button type="button" data-c="a" aria-pressed="true">Marca-página</button><button type="button" data-c="b" aria-pressed="false">Folha</button><button type="button" data-c="c" aria-pressed="false">Camaleão</button>',
      '<button type="button" data-c="a" aria-pressed="true">Selecione seu vestibular</button><button type="button" data-c="b" aria-pressed="false">Selecione sua prova</button><button type="button" data-c="c" aria-pressed="false">Defina sua prova-alvo</button>')
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a)
s = s[:a] + '<p class="nota" id="nota">É a tela de quem entra pela primeira vez. A busca funciona: digite um nome que não existe para ver o aviso, que também ficou mais formal.' + s[b:]
troca('<h3>Antes<small>o botão verde “Continuar” e o carimbo no corpo escuro</small></h3>', '<h3>Antes<small>“Onde você quer passar?”</small></h3>')
troca('title="Aba Início com o botão Continuar e o carimbo no corpo escuro"', 'title="Aba Início no primeiro acesso, com os textos de antes"')
troca('<h3>Depois<small>a forma escolhida aqui em cima e o carimbo na parte verde</small></h3>', '<h3>Depois<small>a versão escolhida aqui em cima</small></h3>')
troca('<iframe id="depois" src="inicio/pro32.html?jeito=a&amp;aluno=ativo&amp;cont32=a&amp;ins32=g" title="Aba Início: o Continuar como objeto e o carimbo no canhoto" scrolling="no">',
      '<iframe id="depois" src="inicio/pro34.html?jeito=a&amp;aluno=novo&amp;texto34=a" title="Aba Início no primeiro acesso, com os textos novos" scrolling="no">')

# ----- o programa: sempre o primeiro acesso; a vitrine troca só os textos
troca("let larg = 1440, aluno = 'ativo', cont = 'a', vista = 'depois';", "let larg = 1440, cont = 'a', vista = 'depois';")
troca("const endereco = (qual) => 'inicio/pro32.html?jeito=a&aluno=' + aluno + (qual === 'depois' ? '&cont32=' + cont + '&ins32=g' : '&cont32=v&ins32=p');",
      "const endereco = (qual) => qual === 'depois' ? 'inicio/pro34.html?jeito=a&aluno=novo&texto34=' + cont : 'inicio/pro33.html?jeito=a&aluno=novo';")
a = s.index('  // qual aluno: quem já estuda ou quem acabou de entrar.'); b = s.index('  const soDepois = () =>')
s = s[:a] + s[b:]
troca("const naTela = (nome, v) => { if (aluno !== 'ativo') { window.mostraAluno32('ativo'); return; } if (!soDepois()) return; try { depois.contentWindow[nome](v); } catch (e) { depois.src = endereco('depois'); } };",
      "const naTela = (nome, v) => { if (!soDepois()) return; try { depois.contentWindow[nome](v); } catch (e) { depois.src = endereco('depois'); } };")
troca("// as formas: a tela do depois troca na hora", "// as versões: a tela do depois troca na hora")
troca("naTela('mudaCont32', v); };", "naTela('mudaTexto34', v); };")
s = s.replace('mostraCont32', 'mostraTexto34')
for nome in ('aoAlturaOp32', 'aoPontoOp32', 'aoPontoSuaveOp32', 'aoRotaOp32'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('32', '34'))
resto = s.split('<script>')[1]
assert '32' not in resto and 'aluno' not in resto.replace('aluno=novo', '').replace('o aluno', '').replace('onde o aluno', ''), 'sobrou coisa da rodada 32 no programa'
assert 'r32/' not in s and 'pro32' not in s
open(os.path.join(PAG, 'inicio-pro34.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro34.html', len(s.encode('utf-8')))

#!/usr/bin/env python3
"""Rodada 32: o quadro de comparação, feito a partir do quadro da rodada 31.
No alto, as três formas novas do "Continuar" (marca-página, folha, camaleão) lado a lado, e o carimbo antes (no corpo escuro) e depois (no canhoto verde).
O antes e o depois são a mesma tela (inicio/pro32.html): o antes com o botão verde e o carimbo no escuro, o depois com a forma escolhida e o carimbo no verde.
Uso: python3 quadro32.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro31.html'), encoding='utf-8').read()


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + '''<title>Aba Início: o Continuar como objeto e o carimbo no canhoto</title>
<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 32. Três formas novas para o Continuar do cartão Continue de onde parou (marca-página, folha da questão, camaleão), lado a lado, e o carimbo do link de inscrição dentro da parte verde do ingresso, com o antes e o depois.">
''' + s[b:]

# ----- estilos: o par antes/depois do carimbo (duas figuras, sem clique)
troca('  .vit-l button:hover { transform: translateY(-2px); }', '''  .vit-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 4px; margin: 0; max-width: 920px; }
  .vit-2 figure { margin: 0; padding: 0 0 12px; border: 1px solid var(--linha); border-radius: 14px; background: var(--cartao); overflow: hidden; font: 400 15px/1.35 'Familjen Grotesk', system-ui, sans-serif; }
  .vit-2 { align-items: end; }
  .vit-2 img { display: block; width: 100%; height: auto; border-bottom: 1px solid var(--linha); margin-bottom: 8px; }
  .vit-2 b { display: block; padding: 0 14px; font: 800 16px/1.2 'Inter Tight', system-ui, sans-serif; letter-spacing: -.02em; }
  .vit-2 span { display: block; padding: 2px 14px 0; color: var(--suave); }
  .vit-l button:hover { transform: translateY(-2px); }''')

# ----- os controles
troca('<button type="button" data-c="a" aria-pressed="true">Trilha</button><button type="button" data-c="b" aria-pressed="false">Anel</button><button type="button" data-c="c" aria-pressed="false">Deslizar</button>',
      '<button type="button" data-c="a" aria-pressed="true">Marca-página</button><button type="button" data-c="b" aria-pressed="false">Folha</button><button type="button" data-c="c" aria-pressed="false">Camaleão</button>')
a = s.index('      <div class="campo"><span id="lnk-r">'); b = s.index('    </div>\n    <div>\n      <div class="seg" id="vista"')
s = s[:a] + s[b:]

a = s.index('  <div class="vit"><h3>Continuar<small>'); b = s.index('  <div class="topo" id="topo">')
s = s[:a] + '''  <div class="vit"><h3>Continuar<small>três ideias novas, sem botão; clique numa para ver funcionando na tela</small></h3><div class="vit-l" id="cont">
    <button type="button" data-c="a" aria-pressed="true"><img src="inicio/r32/cont-a.webp" width="940" height="364" alt=""><b>Marca-página<i>na tela</i></b><span>A fita do livro marca a questão onde você parou e sobra para fora do cartão.</span></button>
    <button type="button" data-c="b" aria-pressed="false"><img src="inicio/r32/cont-b.webp" width="940" height="364" alt=""><b>Folha<i>na tela</i></b><span>A próxima questão espia para fora do cartão e sobe quando você chega perto.</span></button>
    <button type="button" data-c="c" aria-pressed="false"><img src="inicio/r32/cont-c.webp" width="940" height="364" alt=""><b>Camaleão<i>na tela</i></b><span>O camaleão chama para a próxima questão e dá um passo.</span></button>
  </div></div>
  <div class="vit"><h3>Carimbo da inscrição<small>agora dentro da parte verde</small></h3><div class="vit-2">
    <figure><img src="inicio/r32/ins-p.webp" width="1352" height="632" alt="O ingresso da prova com o carimbo de inscrição no corpo escuro, ao lado do nome da prova."><b>Antes</b><span>No corpo escuro do ingresso.</span></figure>
    <figure><img src="inicio/r32/ins-g.webp" width="1352" height="672" alt="O ingresso da prova com o carimbo de inscrição no canhoto verde, embaixo da data da prova."><b>Depois</b><span>No canhoto verde, embaixo da data, com a tinta escura do ingresso.</span></figure>
  </div></div>
''' + s[b:]

troca('<p class="nota" id="nota">Tudo funciona na tela: o Continuar leva para o estudo, e o link mostra o site de inscrição que ele abre. Troque de prova na aba do ingresso para ver o link mudar.</p>',
      '<p class="nota" id="nota">Tudo funciona na tela: clique em qualquer ponto do cartão para continuar, e no carimbo para ver o site de inscrição que ele abre. Informe uma data no ingresso para ver o carimbo com a contagem das semanas.</p>')
troca('<h3>Antes<small>o botão verde “Continuar” e a faixa escura do link</small></h3>', '<h3>Antes<small>o botão verde “Continuar” e o carimbo no corpo escuro</small></h3>')
troca('title="Aba Início como estava na rodada 30"', 'title="Aba Início com o botão Continuar e o carimbo no corpo escuro"')
troca('<h3>Depois<small>a forma escolhida aqui em cima</small></h3>', '<h3>Depois<small>a forma escolhida aqui em cima e o carimbo na parte verde</small></h3>')
troca('<iframe id="depois" src="inicio/pro31.html?jeito=a&amp;aluno=ativo&amp;cont31=a&amp;ins31=b" title="Aba Início: o Continuar e o link de inscrição" scrolling="no">',
      '<iframe id="depois" src="inicio/pro32.html?jeito=a&amp;aluno=ativo&amp;cont32=a&amp;ins32=g" title="Aba Início: o Continuar como objeto e o carimbo no canhoto" scrolling="no">')

# ----- o programa
troca("let larg = 1440, aluno = 'ativo', cont = 'a', ins = 'b', vista = 'depois';", "let larg = 1440, aluno = 'ativo', cont = 'a', vista = 'depois';")
troca("const PAGINA = { antes: 'pro30', depois: 'pro31' };", "const PAGINA = { antes: 'antes', depois: 'depois' };")
troca("const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro31' ? '&cont31=' + cont + '&ins31=' + ins : '&ins29=b');",
      "const endereco = (qual) => 'inicio/pro32.html?jeito=a&aluno=' + aluno + (qual === 'depois' ? '&cont32=' + cont + '&ins32=g' : '&cont32=v&ins32=p');")
troca("catch (e) { depois.src = endereco('pro31'); } };", "catch (e) { depois.src = endereco('depois'); } };")
a = s.index("  window.mostraIns31 = "); b = s.index("  // clicar numa miniatura leva a página até a tela")
s = s[:a] + s[b:]
troca("  grupo('lnk', 'i', (v) => { window.mostraIns31(v); desce(); });\n", '')
troca("  grupo('lnk-s', 'i', (v) => window.mostraIns31(v));\n", '')
troca("'No primeiro acesso ainda não há de onde continuar, e o link de inscrição só aparece depois de escolher a prova. Clique numa forma para voltar a ver quem já está estudando.'",
      "'No primeiro acesso ainda não há de onde continuar, e o carimbo só aparece depois de escolher a prova. Clique numa forma para voltar a ver quem já está estudando.'")
for nome in ('aoAlturaOp31', 'aoPontoOp31', 'aoPontoSuaveOp31', 'aoRotaOp31', 'mostraAluno31', 'mostraCont31', 'mudaCont31'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('31', '32'))
resto = s.split('<script>')[1]
assert '31' not in resto and 'lnk' not in resto and 'ins)' not in resto, 'sobrou coisa da rodada 31 no programa'
assert 'r31/' not in s and 'pro31' not in s
open(os.path.join(PAG, 'inicio-pro32.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro32.html', len(s.encode('utf-8')))

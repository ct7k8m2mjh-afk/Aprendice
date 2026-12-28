#!/usr/bin/env python3
"""Rodada 33: o quadro de comparação, feito a partir do quadro da rodada 31 (que já tinha duas vitrines clicáveis).
No alto: a folha (mantida) e três posições do camaleão; embaixo, três formas de link sem carimbo.
O antes é a tela da rodada 32 (inicio/pro32.html, com o carimbo no canhoto); o depois é inicio/pro33.html.
Uso: python3 quadro33.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro31.html'), encoding='utf-8').read()


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + '''<title>Aba Início: a folha, o camaleão em outras posições e o link sem carimbo</title>
<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 33. O Continuar do cartão Continue de onde parou: a folha da questão e três posições para o camaleão, lado a lado. O link de inscrição do ingresso em três formas sem carimbo (linha, cupom, botão vazado), com o antes e o depois.">
''' + s[b:]
troca('  .vit-l button:hover { transform: translateY(-2px); }', '  #cont { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n  #lnk { max-width: 1080px; }\n  .vit-l button:hover { transform: translateY(-2px); }')

a = s.index('  <div class="vit"><h3>Continuar<small>'); b = s.index('  <div class="topo" id="topo">')
s = s[:a] + '''  <div class="vit"><h3>Continuar<small>a folha fica; o camaleão em três posições. Clique numa para ver funcionando na tela</small></h3><div class="vit-l" id="cont">
    <button type="button" data-c="b" aria-pressed="true"><img src="inicio/r33/cont-b.webp" width="880" height="364" alt=""><b>Folha<i>na tela</i></b><span>Como você aprovou: a próxima questão espia para fora do cartão.</span></button>
    <button type="button" data-c="c1" aria-pressed="false"><img src="inicio/r33/cont-c1.webp" width="880" height="364" alt=""><b>Camaleão com a folha<i>na tela</i></b><span>Ele chega na folha da próxima questão.</span></button>
    <button type="button" data-c="c2" aria-pressed="false"><img src="inicio/r33/cont-c2.webp" width="880" height="364" alt=""><b>Camaleão pela lateral<i>na tela</i></b><span>Ele entra pela beira do cartão, virado para o texto, e chama.</span></button>
    <button type="button" data-c="c3" aria-pressed="false"><img src="inicio/r33/cont-c3.webp" width="880" height="364" alt=""><b>Camaleão de perto<i>na tela</i></b><span>Grande, andando por trás da beira do cartão.</span></button>
  </div></div>
  <div class="vit"><h3>Link de inscrição<small>sem carimbo, três formas</small></h3><div class="vit-l" id="lnk">
    <button type="button" data-i="c" aria-pressed="true"><img src="inicio/r33/ins-c.webp" width="920" height="632" alt=""><b>Linha<i>na tela</i></b><span>Só o texto sublinhado com a seta.</span></button>
    <button type="button" data-i="a" aria-pressed="false"><img src="inicio/r33/ins-a.webp" width="920" height="632" alt=""><b>Cupom<i>na tela</i></b><span>A ponta do canhoto, depois do picote.</span></button>
    <button type="button" data-i="o" aria-pressed="false"><img src="inicio/r33/ins-o.webp" width="920" height="632" alt=""><b>Botão vazado<i>na tela</i></b><span>Par do “Informar a data”, só com o contorno.</span></button>
  </div></div>
''' + s[b:]
troca('<button type="button" data-c="a" aria-pressed="true">Trilha</button><button type="button" data-c="b" aria-pressed="false">Anel</button><button type="button" data-c="c" aria-pressed="false">Deslizar</button>',
      '<button type="button" data-c="b" aria-pressed="true">Folha</button><button type="button" data-c="c1" aria-pressed="false">Com a folha</button><button type="button" data-c="c2" aria-pressed="false">Pela lateral</button><button type="button" data-c="c3" aria-pressed="false">De perto</button>')
troca('<button type="button" data-i="a" aria-pressed="false">Cupom</button><button type="button" data-i="b" aria-pressed="true">Carimbo</button><button type="button" data-i="c" aria-pressed="false">Linha</button>',
      '<button type="button" data-i="c" aria-pressed="true">Linha</button><button type="button" data-i="a" aria-pressed="false">Cupom</button><button type="button" data-i="o" aria-pressed="false">Botão vazado</button>')
troca('<p class="nota" id="nota">Tudo funciona na tela: o Continuar leva para o estudo, e o link mostra o site de inscrição que ele abre. Troque de prova na aba do ingresso para ver o link mudar.</p>',
      '<p class="nota" id="nota">Tudo funciona na tela: clique em qualquer ponto do cartão para continuar, e no link para ver o site de inscrição que ele abre. Troque de prova na aba do ingresso para ver o link mudar.</p>')
troca('<h3>Antes<small>o botão verde “Continuar” e a faixa escura do link</small></h3>', '<h3>Antes<small>como estava na rodada 32, com o carimbo</small></h3>')
troca('title="Aba Início como estava na rodada 30"', 'title="Aba Início como estava na rodada 32, com o carimbo"')
troca('<h3>Depois<small>a forma escolhida aqui em cima</small></h3>', '<h3>Depois<small>as formas escolhidas aqui em cima</small></h3>')
troca('<iframe id="depois" src="inicio/pro31.html?jeito=a&amp;aluno=ativo&amp;cont31=a&amp;ins31=b" title="Aba Início: o Continuar e o link de inscrição" scrolling="no">',
      '<iframe id="depois" src="inicio/pro33.html?jeito=a&amp;aluno=ativo&amp;cont33=b&amp;ins33=c" title="Aba Início: a folha, o camaleão e o link sem carimbo" scrolling="no">')

# ----- o programa
troca("let larg = 1440, aluno = 'ativo', cont = 'a', ins = 'b', vista = 'depois';", "let larg = 1440, aluno = 'ativo', cont = 'b', ins = 'c', vista = 'depois';")
troca("const PAGINA = { antes: 'pro30', depois: 'pro31' };", "const PAGINA = { antes: 'antes', depois: 'depois' };")
# o antes acompanha: folha com folha, camaleão com o camaleão de antes; sempre com o carimbo
troca("const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro31' ? '&cont31=' + cont + '&ins31=' + ins : '&ins29=b');",
      "const endereco = (qual) => qual === 'depois' ? 'inicio/pro33.html?jeito=a&aluno=' + aluno + '&cont33=' + cont + '&ins33=' + ins : 'inicio/pro32.html?jeito=a&aluno=' + aluno + '&cont32=' + (cont === 'b' ? 'b' : 'c') + '&ins32=g';")
troca("catch (e) { depois.src = endereco('pro31'); } };", "catch (e) { depois.src = endereco('depois'); } try { if (aVista(antes) && antes.contentWindow.mudaCont32) antes.contentWindow.mudaCont32(cont === 'b' ? 'b' : 'c'); } catch (e) { /* o antes ainda não abriu */ } };")
troca("window.mostraCont31 = (v) => { if (!['a', 'b', 'c'].includes(v)) return;", "window.mostraCont31 = (v) => { if (!['b', 'c1', 'c2', 'c3'].includes(v)) return;")
troca("window.mostraIns31 = (v) => { if (!['a', 'b', 'c'].includes(v)) return;", "window.mostraIns31 = (v) => { if (!['c', 'a', 'o'].includes(v)) return;")
for nome in ('aoAlturaOp31', 'aoPontoOp31', 'aoPontoSuaveOp31', 'aoRotaOp31', 'mostraAluno31', 'mostraCont31', 'mostraIns31', 'mudaCont31', 'mudaIns31'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('31', '33'))
resto = s.split('<script>')[1]
assert '31' not in resto, 'sobrou coisa da rodada 31 no programa'
assert 'r31/' not in s and 'pro31' not in s
open(os.path.join(PAG, 'inicio-pro33.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro33.html', len(s.encode('utf-8')))

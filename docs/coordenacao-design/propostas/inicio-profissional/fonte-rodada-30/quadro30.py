#!/usr/bin/env python3
"""Rodada 30: o quadro de comparação (antes = rodada 29, depois = rodada 30), feito a partir do quadro da rodada 29.
Uso: python3 quadro30.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro29.html'), encoding='utf-8').read()


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


troca('rodada 29. ', 'rodada 30. ')
# os controles: sai o do link de inscrição (essa escolha continua na proposta da rodada 29, logo abaixo na página)
a = s.index('      <div class="campo"><span id="ins-r">')
b = s.index('      <button type="button" class="atalho" id="abre-est">')
s = s[:a] + s[b:]
troca('<p class="nota" id="nota">Em “Minhas estatísticas”, clique em “Ver todas” (ou no botão verde aqui em cima): a pista abre inteira. Arraste a pista, use as setas ou escolha uma parada, e clique nas matérias, nas bandeiras e nas placas.</p>',
      '<p class="nota" id="nota">Clique no botão verde para abrir a pista. Cada parada agora é um canteiro com o nome em cima e a legenda de cada número. Em “Primeiro acesso”, as boas-vindas ficam só com a mensagem.</p>')
troca('<h3>Antes<small>“Meus resultados” abria uma lista; a meta, toda escura</small></h3>', '<h3>Antes<small>as estatísticas soltas na grama; boas-vindas com botão</small></h3>')
troca('title="Aba Início como estava na rodada 28"', 'title="Aba Início como estava na rodada 29"')
troca('<h3>Depois<small>as estatísticas dentro da pista</small></h3>', '<h3>Depois<small>um canteiro por parada, com título e legenda</small></h3>')
troca('<iframe id="depois" src="inicio/pro29.html?jeito=a&amp;aluno=ativo&amp;ins29=b" title="Aba Início: Minhas estatísticas na pista" scrolling="no">',
      '<iframe id="depois" src="inicio/pro30.html?jeito=a&amp;aluno=ativo&amp;ins29=b" title="Aba Início: a pista em canteiros" scrolling="no">')
troca("const PAGINA = { antes: 'pro28', depois: 'pro29' };", "const PAGINA = { antes: 'pro29', depois: 'pro30' };")
troca(r"!/inicio\/pro2/.test(", r"!/inicio\/pro[23]/.test(")
troca("const endereco = (pagina) => { const e = 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro29' ? '&ins29=' + ins + (abre ? '&abre29=' + abre : '') : ''); if (pagina === 'pro29') abre = ''; return e; };",
      "const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + '&ins29=' + ins + (abre ? '&abre29=' + abre : '');")
# sem o controle do link, saem as funções dele
a = s.index("  // link de inscrição: o visual troca na hora")
b = s.index("  // o atalho para a tela nova")
s = s[:a] + s[b:]
a = s.index("  window.abreEst29 = () => {")
b = s.index("  document.getElementById('abre-est').addEventListener('click', window.abreEst29);")
s = s[:a] + """  window.abreEst30 = () => {
    // a pista só existe para quem já estuda; abre em cada tela que estiver à vista (no "Antes e depois", nas duas)
    if (aluno !== 'ativo') { aluno = 'ativo'; marca('aluno', 'a', aluno); abre = 'estatisticas'; carrega(true); abre = ''; return; }
    quadros.forEach((f) => { if (!aVista(f)) return; try { f.contentWindow.vai14('estatisticas'); } catch (e) { abre = 'estatisticas'; f.src = endereco(PAGINA[f === antes ? 'antes' : 'depois']); abre = ''; } });
  };
""" + s[b:]
troca("document.getElementById('abre-est').addEventListener('click', window.abreEst29);", "document.getElementById('abre-est').addEventListener('click', window.abreEst30);")
troca('mostraAluno29', 'mostraAluno30', 2)
for nome in ('aoAlturaOp29', 'aoPontoOp29', 'aoRotaOp29'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('29', '30'))
assert 'mostraIns29' not in s and "soDepois();" not in s.split('window.abreEst30')[1], 'sobrou função do link'
open(os.path.join(PAG, 'inicio-pro30.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro30.html', len(s))

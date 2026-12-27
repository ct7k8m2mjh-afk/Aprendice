#!/usr/bin/env python3
"""Rodada 29: o quadro de comparação (antes = rodada 28, depois = rodada 29), feito a partir do quadro da rodada 28.
Uso: python3 quadro29.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro28.html'), encoding='utf-8').read()


def troca(velho, novo, n=1):
    global s
    assert s.count(velho) == n, (s.count(velho), velho[:90])
    s = s.replace(velho, novo)


troca('<title>Aba Início: todos os botões com destino e a Meta da semana</title>', '<title>Aba Início: Minhas estatísticas na pista e o link de inscrição</title>')
i = s.index('<meta name="claude:search" content="'); j = s.index('">', i)
s = s[:i] + ('<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 29. '
             'Minhas estatísticas: a pista de corrida inteira, que se arrasta para os lados, com o placar, o acerto por matéria, as bandeiras dos simulados, '
             'o acerto por nível, os conteúdos em que o aluno mais erra e a chegada na prova; o camaleão corre até a parada escolhida. '
             'Três visuais para o link de inscrição da prova. A Meta da semana com o alvo. Sem o botão Escolher a prova nas boas-vindas.') + s[j:]
troca("  .nota { margin: 0 0 12px; font-size: 15px; color: var(--suave); }",
      "  .nota { margin: 0 0 12px; font-size: 15px; color: var(--suave); }\n"
      "  .atalho { align-self: flex-end; min-height: 52px; padding: 9px 18px; border: 0; border-radius: 99px; background: #B6D312; color: #17181C; font: 700 15px/1 'Familjen Grotesk', system-ui, sans-serif; cursor: pointer; box-shadow: 0 3px 0 #8FA60B; }\n"
      "  .atalho:active { transform: translateY(2px); box-shadow: 0 1px 0 #8FA60B; }\n"
      "  .atalho:focus-visible { outline: 3px solid #5F6F05; outline-offset: 2px; }")
i = s.index('      <div class="campo"><span id="meta-r">Meta da semana</span>'); j = s.index('\n', i)
s = s[:i] + ('      <div class="campo"><span id="ins-r">Link de inscrição</span><div class="seg seg-teste" id="ins" role="group" aria-labelledby="ins-r">'
             '<button type="button" data-i="0" aria-pressed="false">Como está</button><button type="button" data-i="a" aria-pressed="false">Botão</button>'
             '<button type="button" data-i="b" aria-pressed="true">Faixa escura</button><button type="button" data-i="c" aria-pressed="false">Etiqueta</button></div></div>\n'
             '      <button type="button" class="atalho" id="abre-est">Abrir Minhas estatísticas</button>') + s[j:]
i = s.index('  <p class="nota" id="nota">'); j = s.index('</p>', i)
s = s[:i] + ('  <p class="nota" id="nota">Em “Minhas estatísticas”, clique em “Ver todas” (ou no botão verde aqui em cima): a pista abre inteira. '
             'Arraste a pista, use as setas ou escolha uma parada, e clique nas matérias, nas bandeiras e nas placas.') + s[j:]
troca('<h3>Antes<small>o ano abria um bloco embaixo; a meta, toda escura</small></h3>', '<h3>Antes<small>“Meus resultados” abria uma lista; a meta, toda escura</small></h3>')
troca('title="Aba Início como estava na rodada 25"', 'title="Aba Início como estava na rodada 28"')
troca('<h3>Depois<small>todo botão com destino</small></h3>', '<h3>Depois<small>as estatísticas dentro da pista</small></h3>')
troca('<iframe id="depois" src="inicio/pro28.html?jeito=a&amp;aluno=ativo" title="Aba Início: todos os botões com destino" scrolling="no">',
      '<iframe id="depois" src="inicio/pro29.html?jeito=a&amp;aluno=ativo&amp;ins29=b" title="Aba Início: Minhas estatísticas na pista" scrolling="no">')
troca("let larg = 1440, aluno = 'ativo', meta = '', vista = 'depois';", "let larg = 1440, aluno = 'ativo', ins = 'b', abre = '', vista = 'depois';")
troca("const PAGINA = { antes: 'pro25', depois: 'pro28' };", "const PAGINA = { antes: 'pro28', depois: 'pro29' };")
troca("const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro28' && meta ? '&meta28=' + meta : '');",
      "const endereco = (pagina) => { const e = 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro29' ? '&ins29=' + ins + (abre ? '&abre29=' + abre : '') : ''); if (pagina === 'pro29') abre = ''; return e; };")
i = s.index('  // Meta da semana: o visual troca na hora'); j = s.index("  grupo('meta', 'm', (v) => window.mostraMeta28(v));")
j = s.index('\n', j) + 1
s = s[:i] + '''  const soDepois = () => { if (aVista(depois)) return true; vista = 'depois'; marca('vista', 'v', vista); lado.classList.add('so-depois'); lado.classList.remove('so-antes'); carrega(false); ajusta(); return false; };
  // link de inscrição: o visual troca na hora, só na tela nova, e a página vai até o cartão da prova
  window.mostraIns29 = (v, semRolar) => {
    ins = ['a', 'b', 'c'].includes(v) ? v : '0'; marca('ins', 'i', ins);
    if (aluno !== 'ativo') { aluno = 'ativo'; marca('aluno', 'a', aluno); soDepois(); carrega(true); return; }
    if (!soDepois()) return;
    try {
      const w = depois.contentWindow, d = depois.contentDocument;
      if (!w.mudaIns29) return;
      if (w.__rota14 && w.__rota14()) w.vai14('');
      w.mudaIns29(ins);
      const c = d.querySelector('#ins20');
      if (c && !semRolar) mostra(Math.max(0, c.getBoundingClientRect().top + w.scrollY - 330));
    } catch (e) { carrega(true); }
  };
  grupo('ins', 'i', (v) => window.mostraIns29(v));
  // o atalho para a tela nova: a pista das estatísticas (só existe para quem já estuda)
  window.abreEst29 = () => {
    if (aluno !== 'ativo' || !aVista(depois)) { aluno = 'ativo'; marca('aluno', 'a', aluno); abre = 'estatisticas'; soDepois(); carrega(true); return; }
    try { depois.contentWindow.vai14('estatisticas'); } catch (e) { abre = 'estatisticas'; carrega(true); }
  };
  document.getElementById('abre-est').addEventListener('click', window.abreEst29);
''' + s[j:]
troca('mostraAluno28', 'mostraAluno29', 2)
for nome in ('aoAlturaOp28', 'aoPontoOp28', 'aoRotaOp28'):
    s = s.replace(nome, nome.replace('28', '29'))
assert 'Op28' not in s and 'meta28' not in s and 'mostraMeta28' not in s
open(os.path.join(PAG, 'inicio-pro29.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro29.html', len(s))

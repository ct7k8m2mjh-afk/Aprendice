"""Rodada 4: página de comparação (inicio-pro.html) e página de aprovação (index.html) do artefato "Alterações Aaron"."""
import pathlib, shutil
P = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina')


def troca(s, a, b, n=1):
    assert s.count(a) == n, (a[:80], s.count(a))
    return s.replace(a, b)


# ---------- página de comparação ----------
f = P / 'inicio-pro.html'
if not (P / 'inicio-pro-antes-r4.html').exists(): shutil.copy(f, P / 'inicio-pro-antes-r4.html')
s = (P / 'inicio-pro-antes-r4.html').read_text(encoding='utf8')
s = troca(s, '<title>Aba Início: a versão anterior e a versão com o plano de hoje e o gráfico novos</title>', '<title>Aba Início: a versão anterior e a versão mais limpa</title>')
a = s.index('<meta name="claude:search"'); b = s.index('>', a) + 1
s = s[:a] + '<meta name="claude:search" content="Comparação de duas versões da aba Início de um site de estudos para vestibular: a proposta anterior ao lado da proposta nova, mais limpa, sem as bolinhas de progresso, com a meta da semana em barras, menos ícones no desempenho e o bloco de preparação para a prova menor. Dá para trocar entre claro e escuro, entre 1440 e 1280 de largura, e abrir só a versão nova para clicar nela. É uma prévia de design, não o site.">' + s[b:]
s = troca(s, '<iframe id="antes" src="inicio/pro-v2.html" title="Aba Início na versão anterior" tabindex="-1">', '<iframe id="antes" src="inicio/pro-v3.html" title="Aba Início na versão anterior" tabindex="-1">')
s = troca(s, '<h3>Depois<small>plano de hoje e gráfico novos</small></h3><div class="palco"><iframe id="depois" src="inicio/pro.html" title="Aba Início com o plano de hoje e o gráfico novos">',
          '<h3>Depois<small>sem bolinhas, barras de volta e menos ícones</small></h3><div class="palco"><iframe id="depois" src="inicio/pro.html" title="Aba Início mais limpa">')
s = troca(s, 'O plano de hoje passa sozinho a cada 6 segundos. Em “Só o depois, para clicar”, dá para pausar no botão ao lado das tarefas, arrastar de lado e marcar uma tarefa como feita.',
          'Mudaram quatro blocos: Continue de onde parou, Meta da semana, Seu desempenho e Sua preparação. O resto está igual ao que você viu por último.')
# o "antes" mostra as mesmas escolhas do "depois" (desenho do plano, ícones, calendário e continuar), para a comparação ficar só no que mudou
s = troca(s, "    try { ['cal', 'cont'].forEach((k) => { if (opcoes[k]) antes.contentWindow.ed.opcao(k, opcoes[k]); }); } catch (e) { /* ainda abrindo */ }",
          "    try { ['plano', 'fis', 'qui', 'cal', 'cont'].forEach((k) => { if (opcoes[k]) antes.contentWindow.ed.opcao(k, opcoes[k]); }); } catch (e) { /* ainda abrindo */ }")
f.write_text(s, encoding='utf8')

# ---------- página de aprovação ----------
f = P / 'index.html'
if not (P / 'index-antes-pro4.html').exists(): shutil.copy(f, P / 'index-antes-pro4.html')
s = (P / 'index-antes-pro4.html').read_text(encoding='utf8')
s = troca(s, '<h2>Aba Início: plano de hoje e gráfico novos</h2>', '<h2>Aba Início: sem bolinhas, barras de volta e menos ícones</h2>')
a = s.index('<p class="sub">O plano de hoje agora passa sozinho'); b = s.index('</p>', a) + 4
s = s[:a] + '<p class="sub">Saíram as bolinhas, o gráfico da meta voltou para barras e “Sua preparação” ficou menor, com menos ícones. Na barra de baixo, escolha também se “Seu desempenho” fica sem ou com os ícones das matérias.</p>' + s[b:]
# barra de opções: sai o grupo do gráfico, entra o de "Seu desempenho"
a = s.index('        <fieldset data-k="graf">'); b = s.index('        <fieldset data-k="fis">', a)
S = '<svg viewBox="0 0 40 40" aria-hidden="true">'
L = '#9BB80A'
linhas = lambda x0: ''.join(f'<path d="M{x0} {y}h{w}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M{x0 + w} {y}h{30 - x0 - w + 5}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity=".22"/>' for y, w in [(11, 14), (20, 19), (29, 9)])
com = S + ''.join(f'<rect x="4" y="{y - 3.5}" width="7" height="7" rx="2.2" fill="{L}" stroke="currentColor" stroke-width="1.2"/>' for y in (11, 20, 29)) + linhas(15) + '</svg>'
sem = S + linhas(5) + '</svg>'
grupo = ('        <fieldset data-k="des"><legend>Seu desempenho</legend><div class="ops">\n'
         f'          <button type="button" data-v="limpo">{sem}Sem ícones</button>\n'
         f'          <button type="button" data-v="materias">{com}Com ícones</button>\n'
         '        </div></fieldset>\n')
s = s[:a] + grupo + s[b:]
s = troca(s, '  .pro-grupos fieldset[data-k="fis"] button { width: 58px; }', '  .pro-grupos fieldset[data-k="fis"] button { width: 58px; }\n  .pro-grupos fieldset[data-k="des"] button { width: 64px; }')
s = troca(s, "const PRO_OPC = { plano: ['abas', 'pilha', 'vitrine'], graf: ['arco', 'tubos', 'subida', 'bolhas'], fis:", "const PRO_OPC = { plano: ['abas', 'pilha', 'vitrine'], des: ['limpo', 'materias'], fis:")
s = troca(s, "const PRO_NOME = { plano: 'desenho do plano de hoje', graf: 'gráfico da meta', fis:", "const PRO_NOME = { plano: 'desenho do plano de hoje', des: 'Seu desempenho', fis:")
s = troca(s, "noNavegador.gravar('inicio-pro-3', d)", "noNavegador.gravar('inicio-pro-4', d)")
s = troca(s, "opcoes: d.opcoes, rodada: 3, quando: Date.now()", "opcoes: d.opcoes, rodada: 4, quando: Date.now()")
s = troca(s, "    d = d || noNavegador.ler('inicio-pro-3');", "    d = d || noNavegador.ler('inicio-pro-4');")
s = troca(s, "    if (d.rodada && d.rodada !== 3) return;", "    if (d.rodada && d.rodada !== 4) return;")
s = troca(s, 'Aba Início mais profissional (plano de hoje e gráfico novos): ', 'Aba Início mais profissional (sem bolinhas, barras de volta e menos ícones): ')
f.write_text(s, encoding='utf8')
print('ok', len(s))

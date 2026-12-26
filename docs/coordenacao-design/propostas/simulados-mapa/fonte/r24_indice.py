"""Rodada 24: põe a proposta "Ajustes na aba Simulados" no topo do index.html do artefato "Alterações simulado aron",
sem tirar nada do que já estava. A seção e o roteiro partem dos da rodada 23, com os nomes trocados e três controles novos.
Uso: python3 r24_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()
assert 'aj-r24' not in s, 'a proposta já está na página'


def um(texto, de, para, n=1):
    assert texto.count(de) == n, f'achei {texto.count(de)}: {de[:80]!r}'
    return texto.replace(de, para)


def renomeia(t):
    return t.replace('res-r23', 'aj-r24').replace('r23', 'r24').replace('vezR', 'vezA')


# regras
ini, fim = s.index('  /* meus resultados (23/12/2026) */'), s.index('</style>')
regras = s[ini:fim]
assert regras.count('#res-r23') >= 10
novas = renomeia(regras).replace('/* meus resultados (23/12/2026) */', '/* ajustes da rodada 24 (24/12/2026) */') + """  #aj-r24 .ferr + .ferr { margin-top: -2px; }
  #aj-r24 .ferr .par { display: inline-flex; align-items: center; gap: 10px; }
  #aj-r24 .ferr .rot { margin: 0; text-transform: none; letter-spacing: 0; font-weight: 600; }
  #aj-r24 .qual { margin: 22px 0 0; padding: 0; border: 0; }
  #aj-r24 .qual legend { padding: 0; font: 600 16px var(--titulo, inherit); margin-bottom: 10px; }
  #aj-r24 .qual .ops { display: flex; flex-wrap: wrap; gap: 10px; }
  #aj-r24 .qual label { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 16px; border: 1px solid var(--borda, #c9c4b8); border-radius: 12px; font-size: 15px; cursor: pointer; }
  #aj-r24 .qual label:has(input:checked) { border-color: currentColor; box-shadow: inset 0 0 0 1px currentColor; }
  #aj-r24 .qual + .textos { margin-top: 14px; }
"""
s = s[:fim] + novas + s[fim:]

# seção
ini = s.index('  <section id="res-r23">'); fim = s.index('  </section>\n', ini) + len('  </section>\n')
sec = renomeia(s[ini:fim])
sec = um(sec, '<h2>Meus resultados na aba Simulados</h2>', '<h2>Ajustes na aba Simulados</h2>')
ini_p = sec.index('<p class="sub">'); fim_p = sec.index('</p>', ini_p) + 4
sec = sec[:ini_p] + '<p class="sub">Três mudanças: a seta de voltar dentro do cartão da prova, o camaleão no cartão vazio do aluno novo e três visuais para os cartões de baixo. Os botões "Mostrar" levam direto a cada uma.</p>' + sec[fim_p:]
sec = um(sec, """      <div class="seg" role="group" aria-label="Aluno da prévia" id="r24-aluno"><button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button></div>
    </div>
""", """    </div>
    <div class="ferr">
      <span class="par"><span class="rot" id="r24-mostra-r">Mostrar</span>
      <div class="seg" role="group" aria-labelledby="r24-mostra-r" id="r24-mostra"><button type="button" data-m="seta" aria-pressed="false">Seta de voltar</button><button type="button" data-m="camaleao" aria-pressed="false">Camaleão no cartão vazio</button><button type="button" data-m="cartoes" aria-pressed="false">Cartões de baixo</button></div></span>
      <span class="par"><span class="rot" id="r24-cartoes-r">Visual dos cartões</span>
      <div class="seg" role="group" aria-labelledby="r24-cartoes-r" id="r24-cartoes"><button type="button" data-c="1" aria-pressed="true">1 · Degradê</button><button type="button" data-c="2" aria-pressed="false">2 · Borda</button><button type="button" data-c="3" aria-pressed="false">3 · Os dois</button></div></span>
      <span class="par"><span class="rot" id="r24-aluno-r">Aluno</span>
      <div class="seg" role="group" aria-labelledby="r24-aluno-r" id="r24-aluno"><button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button></div></span>
    </div>
""")
sec = um(sec, '<b>Antes</b> · sem os resultados (dá para usar)', '<b>Antes</b> · como está na proposta anterior (dá para usar)')
sec = um(sec, 'src="simulados-mapa-cor.html?inteira=1" title="Aba Simulados no mapa, sem os resultados"', 'src="simulados-mapa-res.html?inteira=1" title="Aba Simulados antes dos ajustes"')
sec = um(sec, '<b>Depois</b> · com Meus resultados (dá para usar)', '<b>Depois</b> · com os três ajustes (dá para usar)')
sec = um(sec, 'src="simulados-mapa-res.html?inteira=1" title="Aba Simulados no mapa, com Meus resultados" scrolling="no"', 'src="simulados-mapa-r24.html?inteira=1" title="Aba Simulados com os três ajustes" scrolling="no"')
sec = um(sec, 'aria-label="Comentário sobre Meus resultados na aba Simulados"', 'aria-label="Comentário sobre os ajustes na aba Simulados"')
sec = um(sec, '    <div class="textos">\n', """    <fieldset class="qual"><legend>Qual visual dos cartões fica?</legend><div class="ops">
      <label><input type="radio" name="r24c" value="1"> 1 · Degradê</label><label><input type="radio" name="r24c" value="2"> 2 · Borda</label><label><input type="radio" name="r24c" value="3"> 3 · Os dois</label><label><input type="radio" name="r24c" value="nenhum"> Nenhum dos três</label>
    </div></fieldset>
    <div class="textos">
""")
# a prévia da rodada 23 deixa de ser a primeira: só carrega quando chegar perto da tela
s = um(s, 'title="Aba Simulados no mapa, com Meus resultados" scrolling="no"></iframe>', 'title="Aba Simulados no mapa, com Meus resultados" scrolling="no" loading="lazy"></iframe>')
s = um(s, '  <section id="res-r23">\n', sec + '\n  <section id="res-r23">\n')

# roteiro
ini = s.index('  // proposta "Meus resultados na aba Simulados"'); fim = s.index('\n  })();\n', ini) + len('\n  })();\n')
rot = renomeia(s[ini:fim])
rot = um(rot, '// proposta "Meus resultados na aba Simulados" (23/12/2026)', '// proposta "Ajustes na aba Simulados" (24/12/2026)')
rot = um(rot, 'respostas/simulados-resultados-23', 'respostas/simulados-ajustes-24', 2)
rot = um(rot, "'aprendice-aaron-simulados-resultados-23'", "'aprendice-aaron-simulados-ajustes-24'")
rot = um(rot, 'rodada: 23,', 'rodada: 24,')
rot = um(rot, "let larg = 1440, vista = 'depois', aluno = 'ativo';", "let larg = 1440, vista = 'depois', aluno = 'ativo', cartoes = '1';\n    const novo = document.getElementById('r24-quadro');")
rot = um(rot, "if (aluno !== 'ativo') { try { quadro.contentWindow.__mapa21.aluno(aluno); } catch (e) { /* fica o aluno padrão */ } }",
         "if (aluno !== 'ativo') { try { quadro.contentWindow.__mapa21.aluno(aluno); } catch (e) { /* fica o aluno padrão */ } }\n      if (quadro === novo) { try { quadro.contentWindow.__mapa21.cartoes(cartoes); } catch (e) { /* fica a opção 1 */ } }")
rot = um(rot, "    addEventListener('resize', mede); mede(); setTimeout(mede, 400);\n", """    // visual dos cartões: só a tela nova tem as três opções
    const poeCartoes = (c) => { cartoes = c; marca('r24-cartoes', 'c', c); try { novo.contentWindow.__mapa21.cartoes(c); } catch (e) { /* recebe ao carregar */ } };
    document.querySelectorAll('#r24-cartoes button').forEach((b) => b.addEventListener('click', () => poeCartoes(b.dataset.c)));
    // "Mostrar": leva as duas telas ao ponto de cada mudança e rola a página até lá
    const poeAluno = (a) => { aluno = a; marca('r24-aluno', 'a', a); pares.forEach(([, quadro]) => { try { quadro.contentWindow.__mapa21.aluno(a); } catch (e) { /* recebe ao carregar */ } }); };
    const rola = (sel) => { const q = depois.hidden ? pares[0][1] : novo; try { const r = q.getBoundingClientRect(), y = q.contentDocument.querySelector(sel).getBoundingClientRect().top;
      scrollTo({ top: Math.max(0, scrollY + r.top + y * (r.width / larg) - 96), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch (e) { /* a tela ainda não carregou */ } };
    document.querySelectorAll('#r24-mostra button').forEach((b) => b.addEventListener('click', () => {
      const m = b.dataset.m; marca('r24-mostra', 'm', m);
      if (m === 'seta') { pares.forEach(([, quadro]) => { try { quadro.contentWindow.__mapa21.prova('Santa Casa'); } catch (e) { /* tela não carregada */ } }); setTimeout(() => rola('#palco'), 60); return; }
      poeAluno(m === 'camaleao' ? 'novo' : 'ativo');
      pares.forEach(([, quadro]) => { try { quadro.contentWindow.__mapa21.brasil(); } catch (e) { /* tela não carregada */ } });
      setTimeout(() => { mede(); rola('.l2'); }, 120);
    }));
    addEventListener('resize', mede); mede(); setTimeout(mede, 400);
""")
rot = um(rot, "rs = [...document.querySelectorAll('input[name=r24]')],", "rs = [...document.querySelectorAll('input[name=r24]')], cs = [...document.querySelectorAll('input[name=r24c]')],")
rot = um(rot, "const le = () => ({ resposta: (rs.find((x) => x.checked) || {}).value || '', comentario:", "const le = () => ({ resposta: (rs.find((x) => x.checked) || {}).value || '', cartoes: (cs.find((x) => x.checked) || {}).value || '', comentario:")
rot = um(rot, "document.getElementById('r-r24').textContent = d.resposta ? d.resposta.toLowerCase() : 'sem resposta';",
         "document.getElementById('r-r24').textContent = (d.resposta ? d.resposta.toLowerCase() : 'sem resposta') + (d.cartoes ? (d.cartoes === 'nenhum' ? ', nenhum visual' : ', visual ' + d.cartoes) : '');")
rot = um(rot, "    rs.forEach((r) => r.addEventListener('change', grava));\n", "    rs.forEach((r) => r.addEventListener('change', grava));\n    cs.forEach((r) => r.addEventListener('change', () => { if (r.value !== 'nenhum') poeCartoes(r.value); grava(); }));\n")
rot = um(rot, "rs.forEach((x) => { x.checked = x.value === String(d.resposta || ''); });", "rs.forEach((x) => { x.checked = x.value === String(d.resposta || ''); }); cs.forEach((x) => { x.checked = x.value === String(d.cartoes || ''); }); if (['1', '2', '3'].includes(String(d.cartoes))) poeCartoes(String(d.cartoes));")
s = s[:fim] + '\n' + rot + s[fim:]

s = um(s, '<div class="barra"><div>Resultados: <b id="r-r23">sem resposta</b>', '<div class="barra"><div>Ajustes: <b id="r-r24">sem resposta</b> · Resultados: <b id="r-r23">sem resposta</b>')

s = um(s, 'A mais nova: o bloco Meus resultados na aba Simulados.', 'A mais nova: três ajustes na aba Simulados (seta de voltar no cartão, camaleão no cartão vazio e visuais dos cartões). Antes dela: o bloco Meus resultados na aba Simulados.')
open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s.encode()))

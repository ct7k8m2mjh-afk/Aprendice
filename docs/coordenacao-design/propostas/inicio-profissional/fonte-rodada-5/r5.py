"""Rodada 5 da aba Início (pedido do Aaron, 17/12/2026): as mesmas informações com mais espaço, letra maior e menos caixas.
Parte das fontes da rodada 4 (inicio4/src) e das fontes novas em inicio5/fonte; gera inicio5/src e a página pagina/inicio/pro5.html."""
import pathlib, re
A = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron')
V4 = A / 'inicio4/src'
F = A / 'inicio5/fonte'
S = A / 'inicio5/src'
S.mkdir(exist_ok=True)


def tr(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)


def corta(s, ini, fim, novo=''):
    i = s.index(ini); j = s.index(fim, i)
    return s[:i] + novo + s[j:]


# ======================= HTML =======================
m4 = (V4 / 'main.html').read_text(encoding='utf8')
i = m4.index('<section class="pz-plano"'); j = m4.index('<!-- META DA SEMANA')
plano = m4[i:j].rstrip() + '\n'
# a contagem sem os quatro pinos (os pontos embaixo já mostram as quatro tarefas)
plano = tr(plano, '<p class="pz-plano-conta" aria-live="polite"><span class="pz-plano-pinos" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b id="pz-plano-n">0 de 4</b> feitas</p>',
           '<p class="pz-plano-conta" aria-live="polite"><b id="pz-plano-n">0</b> de 4 feitas</p>')
# a ordem em letra comum, dentro do texto (sai o "1º" escrito à mão em cima do objeto)
for k, o in enumerate(['1ª de 4', '2ª de 4', '3ª de 4', '4ª de 4'], 1):
    plano = tr(plano, f'<span class="pz-ordem">{k}º</span>', '')
plano = tr(plano, '<h3 class="pz-rev">', '<p class="nv-ordem">1ª de 4</p>\n          <h3 class="pz-rev">')
for k, mat in [(2, 'Física'), (3, 'Química'), (4, 'Matemática')]:
    plano = tr(plano, f'<p class="pz-mat">{mat}</p>', f'<p class="nv-ordem">{k}ª de 4</p>\n          <p class="pz-mat">{mat}</p>')
# os ícones que o Aaron marcou na rodada 3: tomada (Física) e tubos (Química)
plano = tr(plano, 'src="pro/balanca.webp" alt="" width="420" height="324" id="pz-ic-qui"', 'src="pro/tubos.webp" alt="" width="420" height="420" id="pz-ic-qui"')
main = (F / 'main.html').read_text(encoding='utf8')
main = tr(main, '<!--PLANO-->\n', plano)
(S / 'main.html').write_text(main, encoding='utf8')
(S / 'ingresso-fim.html').write_text((F / 'ingresso-fim.html').read_text(encoding='utf8'), encoding='utf8')

# ======================= CSS =======================
c = (V4 / 'pro.css').read_text(encoding='utf8')
c = tr(c, '/* ===== Início mais profissional: proposta do Aaron (15/12/2026). Só computador. Não é o site. ===== */',
          '/* ===== Início mais profissional: proposta do Aaron (15/12/2026; rodada 5 em 17/12/2026). Só computador. Não é o site. ===== */')
# sai o que a rodada 5 refaz: calendário, continuar, os desenhos "abas" e "pilha" do plano, meta, resultados, desempenho e preparação
c = corta(c, '.pz-cal { position: relative;', '.pz-data { display: flex;')
c = corta(c, '/* ---------- CONTINUE DE ONDE PAROU ---------- */', '/* ---------- PLANO DE HOJE')
c = corta(c, '/* desenho 1, "abas"', '/* nos outros dois desenhos')
c = corta(c, '/* desenho 2, "pilha"', '/* desenho 3, "vitrine"')
c = corta(c, '/* ---------- META DA SEMANA + MEUS RESULTADOS', '/* entrada única: as barras de acerto')
c = corta(c, '/* mais estreito (1280): as linhas apertam */', '\x00') if False else c[:c.index('/* mais estreito (1280): as linhas apertam */')]
c = tr(c, ".pz-plano-pinos { display: inline-flex; gap: 5px; margin-right: 2px; }\n", '')
c = corta(c, '.pz-plano-pinos i { width: 14px;', '.pz-plano-veu { display: none; }')
c = tr(c, ".pz-ordem { position: absolute; left: -10px; top: -6px; z-index: 2; font: 700 34px/1 var(--mao); color: var(--t-texto); transform: rotate(-6deg); }\n", '')
c = tr(c, ".pz-tarefa.feita .pz-ordem { opacity: .45; }\n", '')
c = tr(c, "  .pz-sim:hover, .pz-tecla:hover, .pz-mat-l:hover img, .pz-cont:hover .pz-cont-arte img, .pz-cont:hover .pz-ir, .pz-tarefa[data-pos='0']:hover .pz-tarefa-arte img,\n  .pz-carro-seta:hover, .pz-pausa:hover, .pz-aba:hover .pz-aba-ic, .pz-aba[aria-current='true'] .pz-aba-ic { transform: none; }",
          "  .pz-tecla:hover, .pz-tarefa[data-pos='0']:hover .pz-tarefa-arte img, .pz-carro-seta:hover, .pz-pausa:hover { transform: none; }")
c = c.rstrip() + '\n' + (F / 'nv.css').read_text(encoding='utf8')
(S / 'pro.css').write_text(c, encoding='utf8')

# ======================= JS =======================
j = (V4 / 'pro.js').read_text(encoding='utf8')
j = tr(j, '// Início mais profissional: proposta do Aaron (15/12/2026; rodadas 3 e 4 em 16/12/2026).', '// Início mais profissional: proposta do Aaron (15/12/2026; rodada 5 em 17/12/2026).')
# data da prova: sem o calendário
j = tr(j, "const canhoto = $('.pz-canhoto'), caln = $('#pz-cal-n'), dv =", "const canhoto = $('.pz-canhoto'), dv =")
j = tr(j, "    caln.textContent = faltam === 0 ? 'hoje' : String(n); caln.classList.remove('pz-cal-vazio'); caln.classList.toggle('txt', faltam === 0);\n", '')
# plano: só a vitrine (a escolha do Aaron); a contagem é um número
j = tr(j, "  const pinos = $$('.pz-plano-pinos i'), conta = $('#pz-plano-n');", "  const conta = $('#pz-plano-n');")
j = tr(j, "    pinos.forEach((p, i) => p.classList.toggle('f', i < n)); conta.textContent = n + ' de ' + pinos.length;", "    conta.textContent = n;")
# meta: barras um pouco mais altas, agora que o gráfico fica aberto na página
j = tr(j, "const barras = $('#pz-barras'), ALT = 104, TETO = 30;", "const barras = $('#pz-barras'), ALT = 132, TETO = 30;")
# desempenho: sem ícone na linha; as notas em letra comum, com o número colorido
j = tr(j, "`<img src=\"pro/ic-${id}.webp\" alt=\"\"><span class=\"n\">${nome}</span><span class=\"pz-barra\"><i></i></span><b></b><small></small>`", "`<span class=\"n\">${nome}</span><span class=\"pz-barra\"><i></i></span><b></b><small></small>`")
j = tr(j, "7: { nota: 'uns 6 por dia',", "7: { nota: 'uns <b>6</b> por dia',")
j = tr(j, "nota: '+45 nesta semana',", "nota: '<b>+45</b> nesta semana',", 2)
j = tr(j, "    $('#pz-n-certas').textContent = `${tc} certas`; $('#pz-n-semana').textContent = d.nota;", "    $('#pz-n-certas').innerHTML = `<b>${tc}</b> certas`; $('#pz-n-semana').innerHTML = d.nota;")
j = tr(j, "      $('i', li).style.setProperty('--v', pc + '%');", "      $('.pz-barra i', li).style.setProperty('--v', pc + '%');")
# preparação: "onde falta mais" sem ícone, com o nome da matéria em cima
j = tr(j, "`<img src=\"pro/ic-${id}.webp\" alt=\"\" width=\"30\" height=\"32\"><div><b class=\"pz-mat\">${nome}</b><span>faltam ${total - ok} temas</span></div><button type=\"button\" class=\"pz-tecla pz-tecla-mat pz-tecla-p\" aria-label=\"Treinar ${nome}\">Treinar</button>`",
          "`<b class=\"pz-mat\">${nome}</b><span>faltam ${total - ok} temas</span><button type=\"button\" class=\"pz-tecla pz-tecla-mat\" aria-label=\"Treinar ${nome}\">Treinar</button>`")
# opções: nesta rodada não há escolhas na barra; ficam as que o Aaron já marcou (vitrine, tomada, tubos)
ini = j.index('  /* opções para o Aaron escolher'); fim = j.index('  /* entrada única')
j = j[:ini] + '''  // as barras e o anel da meta enchem quando a parte aparece na tela
  const cartaoMeta = $('.pz-meta');
  const viva = () => cartaoMeta.classList.add('pz-vivo');
  if (calmo || !('IntersectionObserver' in window)) viva();
  else {
    new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); setTimeout(viva, 160); } }, { threshold: .35 }).observe(cartaoMeta);
    cartaoMeta.addEventListener('pointerenter', viva, { once: true });
  }
  pz.dataset.plano = 'vitrine'; prog = 0; pinta();
  window.ed = { mudarTema, opcao: () => false, plano: { irPara, pausar: poePausa, estado: () => ({ atual, prog, pausado }) } };

''' + j[fim:]
j = tr(j, "  /* entrada única: as barras de Meus resultados enchem uma vez (o gráfico da meta tem a entrada dele, acima) */", "  /* entrada única: as barras de acerto enchem uma vez (o gráfico da meta tem a entrada dele, acima) */")
(S / 'pro.js').write_text(j, encoding='utf8')

# ======================= monta =======================
s = (A / 'pagina/inicio/corrigido.html').read_text(encoding='utf8')
m0 = '<main id="principal" class="conteudo-wrap">'
i = s.index(m0) + len(m0)
cab = s[:i]
jj = s.index('</main>'); k = s.index('</nav></div></div>', jj) + len('</nav></div></div>')
rabo = s[jj:k]
a = s.index('<div class="in2-pasta"'); b = s.index('<div class="in2-anos2"', a)
topo = s[a:b]
ingresso = topo + (S / 'ingresso-fim.html').read_text(encoding='utf8')
main = main.replace('<!--INGRESSO-->', ingresso)
cab = re.sub(r'<title>.*?</title>', '<title>Aba Início mais simples de ler (proposta, não é o site)</title>\n<meta name="claude:search" content="Prévia da aba Início de um site de estudos para vestibular numa versão mais simples de ler: as mesmas informações com mais espaço entre as partes, letras maiores e menos caixas. Tem o cartão da prova, continuar de onde parou, plano de hoje que passa sozinho, meta da semana em barras, resultados dos simulados, desempenho por matéria e preparação para a prova. Dá para clicar nos anos, informar a data da prova, marcar tarefas e trocar o período. É uma proposta de design, não o site.">', cab, count=1, flags=re.S)
cab = cab.replace('</head>', '<style>\n' + c + '\n</style>\n</head>', 1)
html = cab + '<div class="conteudo inicio-novo in2 pz nv" data-plano="vitrine"><div class="in2-fundo" aria-hidden="true"><i></i></div>\n' + main + '\n</div>' + rabo + '\n<script>\n' + j + '\n</script>\n</body>\n</html>\n'
(A / 'pagina/inicio/pro5.html').write_text(html, encoding='utf8')
print(len(html), html.count('<div'), html.count('</div>'), len(c), len(j))
for k2 in ['pz-cal', 'pz-ordem', 'pz-ir', 'pz-poco"', 'pz-sim', 'pz-plano-pinos', 'caln', 'OPC']:
    print(k2, html.count(k2), end=' | ')
print()

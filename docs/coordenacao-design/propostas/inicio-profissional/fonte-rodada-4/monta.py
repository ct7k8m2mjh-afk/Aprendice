"""Rodada 4 da aba Início (pedido do Aaron, 16/12/2026, fim da tarde).
Parte das fontes da rodada 3 (base/) e escreve src/; depois monta a página em pagina/inicio/pro.html.
- Continue de onde parou: sem as bolinhas verdes.
- Meta da semana: volta o gráfico de barras 2D da rodada 2 (anel + barras por dia); saem os quatro gráficos da rodada 3.
- Seu desempenho: sem o objeto 3D e sem as bolinhas dos dias; opção com ou sem os ícones das matérias.
- Sua preparação: menor, sem as bolinhas, sem o objeto 3D e sem os ícones na lista de matérias.
"""
import pathlib, re
A = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron')
B = A / 'inicio4'
V2 = A / 'inicio3/v2'
(B / 'src').mkdir(exist_ok=True)


def tr(s, velho, novo, n=1):
    assert s.count(velho) == n, (velho[:80], s.count(velho))
    return s.replace(velho, novo)


def corta(s, ini, fim, novo):
    a = s.index(ini); b = s.index(fim, a)
    return s[:a] + novo + s[b:]


# ======================= marcação =======================
m = (B / 'base/main.html').read_text(encoding='utf8')
m = tr(m, '      <ol class="pz-bolhas" id="pz-cont-bolhas" aria-label="Questão 7 de 18"></ol>\n', '')
meta = '''  <section class="pz-cartao pz-meta" aria-labelledby="pz-meta-t" data-bloco="meta">
    <h2 id="pz-meta-t">Meta da semana</h2>
    <p class="pz-sub">Questões respondidas de segunda a domingo.</p>
    <div class="pz-graf">
      <div class="pz-meta-topo">
        <div class="pz-anel" role="img" aria-label="61% da meta da semana">
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="pz-anel-trilho" cx="60" cy="60" r="48"/><circle class="pz-anel-f" cx="60" cy="60" r="48" pathLength="100" stroke-dasharray="61 100"/><circle class="pz-anel-v" cx="60" cy="60" r="48" pathLength="100" stroke-dasharray="61 100"/></svg>
          <b>61<small>%</small></b>
        </div>
        <div class="pz-meta-num">
          <p><b>92</b> <span>de 150</span></p>
          <p class="pz-mao pz-meta-nota">faltam 58: uns 20 por dia até domingo</p>
        </div>
      </div>
      <div class="pz-barras" id="pz-barras" role="img" aria-label="Segunda 22, terça 18, quarta 25, hoje 27 questões; para bater a meta, 20 por dia de sexta a domingo"></div>
    </div>
  </section>

'''
m = corta(m, '  <section class="pz-cartao pz-meta"', '  <section class="pz-cartao pz-sims"', meta)
m = tr(m, '<span class="pz-dias7" role="img" aria-label="Nesta semana: segunda a quinta com estudo"><i class="on">s</i><i class="on">t</i><i class="on">q</i><i class="on hoje">q</i><i>s</i><i>s</i><i>d</i></span></div>',
          '<em class="pz-mao">4 dias nesta semana</em></div>')
m = tr(m, '    <img class="pz-obj-des" src="pro/barras.webp" alt="" width="341" height="360">\n', '')
prep = '''<section class="pz-cartao pz-prep" aria-labelledby="pz-prep-t" data-bloco="preparacao">
  <header class="pz-cab pz-prep-cab">
    <div>
      <h2 id="pz-prep-t">Sua preparação para a Unesp</h2>
      <p class="pz-sub">Quantos dos temas que mais caem na Unesp você já treinou: pelo menos 5 questões e 60% de acerto em cada um.</p>
    </div>
    <p class="pz-prep-total"><b>45</b> <span>de 72</span><small>temas que mais caem</small></p>
  </header>
  <div class="pz-prep-corpo">
    <div class="pz-prep-mats">
      <h3 id="pz-prep-mt">Por matéria</h3>
      <ul class="pz-temas" id="pz-temas" aria-labelledby="pz-prep-mt"></ul>
    </div>
    <div class="pz-prep-lado">
      <h3 id="pz-prep-ft">Onde falta mais</h3>
      <ul class="pz-faltas" id="pz-faltas" aria-labelledby="pz-prep-ft"></ul>
    </div>
  </div>
</section>
'''
m = corta(m, '<section class="pz-cartao pz-prep"', '</section>', prep.rstrip('\n').rsplit('</section>', 1)[0])
(B / 'src/main.html').write_text(m, encoding='utf8')
for n in ['mesa.html', 'ingresso-fim.html']:
    (B / 'src' / n).write_text((B / 'base' / n).read_text(encoding='utf8'), encoding='utf8')

# ======================= estilo =======================
c = (B / 'base/pro.css').read_text(encoding='utf8')
c2 = (V2 / 'pro.css').read_text(encoding='utf8')
# bolinhas de cartão-resposta: não são mais usadas
c = corta(c, '/* bolinhas de cartão-resposta */', '/* ---------- CARTÃO DA PROVA', '')
# meta da semana: o gráfico de barras da rodada 2, só ele
a = c2.index('.pz-meta { display: flex; flex-direction: column; }'); b = c2.index('/* opção 2: uma faixa só')
barras = c2[a:b]
barras = tr(barras, '/* opção 1: barras finas por dia, com a linha do ritmo que falta */', '/* barras finas por dia, com a linha do ritmo que falta */')
# no tema claro o lima ganha um fio mais fechado em volta (contraste de 3:1 com o cartão), como nos gráficos da rodada 3
barras = tr(barras, '.pz-meta { display: flex; flex-direction: column; }',
            ".pz-meta { display: flex; flex-direction: column; --g-fio: #6A7C05; }\n[data-theme='dark'] .pz-meta { --g-fio: #94AD08; }")
barras = tr(barras, '.pz-anel-v { fill: none;', ".pz-anel-f { fill: none; stroke: var(--g-fio); stroke-width: 17.5; stroke-linecap: round; transition: stroke-dasharray .9s cubic-bezier(.2, .7, .2, 1); }\n[data-theme='dark'] .pz-anel-f { stroke: none; }\n.pz-anel-v { fill: none;")
barras = tr(barras, '.pz-bd.hoje i { background: var(--pz-lima); box-shadow: inset 0 0 0 1.5px #94AD08; }', '.pz-bd.hoje i { background: var(--pz-lima); box-shadow: inset 0 0 0 1.5px var(--g-fio); }')
ini = c.index('.pz-meta { display: flex; flex-direction: column; --g-ontem'); fim = c.index('.pz-sims {')
c = c[:ini] + barras + '\n' + c[fim:]
c = tr(c, '/* um verde só em dois passos: os dias que passaram mais fechados, hoje no lima da marca; todo valor vem escrito */\n', '')

# seu desempenho: três números, sem objeto e sem bolinhas; opção sem os ícones das matérias
c = tr(c, '.pz-nums { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) 124px; gap: 14px; margin-top: 20px; align-items: stretch; }',
          '.pz-nums { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 20px; align-items: stretch; }')
c = corta(c, '.pz-dias7 { display: flex !important;', '.pz-mats {', '')
c = tr(c, '.pz-mat-l.vazia b { color: var(--fraco); }\n',
          ".pz-mat-l.vazia b { color: var(--fraco); }\n.pz[data-des='limpo'] .pz-mat-l img { display: none; }\n.pz[data-des='limpo'] .pz-mat-l { grid-template-columns: 178px minmax(0, 1fr) 62px 138px; }\n")

# sua preparação: menor; barras finas no lugar das bolinhas; sem objeto e sem ícones na lista
prep_css = '''/* ---------- PREPARAÇÃO (rodada 4): menor, com barras finas no lugar das bolinhas ---------- */
.pz-prep-total { flex: none; text-align: right; white-space: nowrap; }
.pz-prep-total b { font: 800 46px/.9 var(--titulo); letter-spacing: -.045em; color: var(--tinta); }
.pz-prep-total span { margin-left: 4px; font: 700 19px/1 var(--titulo); letter-spacing: -.02em; color: var(--lapis); }
.pz-prep-total small { display: block; margin-top: 6px; font: 400 14.5px/1.2 var(--fonte); color: var(--lapis); }
.pz-prep-corpo { display: grid; grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr); gap: 36px; margin-top: 20px; align-items: stretch; }
.pz-prep-mats, .pz-prep-lado { display: flex; flex-direction: column; }
.in2.pz .pz-prep-corpo h3 { font-size: 19px; margin: 0 0 12px; }
.pz-temas { flex: 1; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 26px; align-content: space-between; }
.pz-tema { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 6px 10px; padding: 1px 0; }
.pz-tema .n { grid-column: 1 / -1; font: 600 15px/1.15 var(--fonte); color: var(--tinta); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pz-tema b { min-width: 54px; text-align: right; font: 700 14.5px/1 var(--fonte); color: var(--tinta); font-variant-numeric: tabular-nums; white-space: nowrap; }
.pz-tema b span { font-weight: 400; color: var(--lapis); }
.pz-tema .pz-barra { height: 8px; }
.pz-tema.luz .n { color: var(--t-texto); }
.pz-faltas { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.pz-falta { display: grid; grid-template-columns: 30px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 56px; padding: 6px 9px 7px 11px; border-radius: 13px;
  border: 1px solid color-mix(in srgb, var(--c) 18%, var(--folha)); background: linear-gradient(100deg, var(--s), color-mix(in srgb, var(--s) 36%, var(--folha))); }
.pz-falta img { justify-self: center; width: 30px; height: 32px; object-fit: contain; filter: drop-shadow(0 2px 2px rgb(var(--pz-som) / .3)); }
.pz-falta div { min-width: 0; }
.pz-falta .pz-mat { display: block; font-size: 24px; line-height: 1.02; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pz-falta span { display: block; margin-top: 1px; font: 400 13.5px/1.15 var(--fonte); color: var(--lapis); white-space: nowrap; }

'''
c = corta(c, '/* ---------- PREPARAÇÃO ---------- */', '/* entrada única', prep_css)
# entrada: as barras e o anel da meta enchem quando o cartão aparece na tela
velho = c[c.index('/* o gráfico da meta enche quando o cartão aparece'):c.index('@media (prefers-reduced-motion: reduce)')]
c = c.replace(velho, '''/* as barras e o anel da meta enchem quando o cartão aparece na tela */
.pz-meta:not(.pz-vivo) .pz-bd i { height: 0; }
.pz-meta:not(.pz-vivo) .pz-anel-v, .pz-meta:not(.pz-vivo) .pz-anel-f { stroke-dasharray: 0 100; }

''')
c = tr(c, '/* entrada única: barras, arco e tubos enchem uma vez ao abrir */', '/* entrada única: as barras de acerto enchem uma vez ao abrir */')
c = tr(c, '.pz-carro-seta:hover, .pz-pausa:hover, .pz-aba:hover .pz-aba-ic, .pz-aba[aria-current=\'true\'] .pz-aba-ic, .pz-dias li:hover b { transform: none; }',
          '.pz-carro-seta:hover, .pz-pausa:hover, .pz-aba:hover .pz-aba-ic, .pz-aba[aria-current=\'true\'] .pz-aba-ic { transform: none; }')
c = tr(c, '.pz-sim:hover, .pz-falta:hover, .pz-tecla:hover,', '.pz-sim:hover, .pz-tecla:hover,')
c = tr(c, ' .pz-mat-l:hover img, .pz-falta:hover img,', ' .pz-mat-l:hover img,')
# 1280
c = tr(c, "  .pz-gab-l { grid-template-columns: 28px 152px minmax(0, 1fr) auto; gap: 8px; }\n  .pz-gab-l .pz-bolhas { gap: 4px; } .pz-gab-l .pz-bolhas li { width: 14px; height: 14px; }\n",
          "  .pz[data-des='limpo'] .pz-mat-l { grid-template-columns: 158px minmax(0, 1fr) 58px 128px; }\n  .pz-prep-corpo { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 28px; }\n  .pz-temas { gap: 0 20px; }\n")
c = tr(c, "  .pz-cont-linha { flex-wrap: nowrap; gap: 10px; }\n  .pz-cont .pz-bolhas { gap: 4px; } .pz-cont .pz-bolhas li { width: 12px; height: 12px; }\n  .pz-cont-onde { white-space: nowrap; }\n  .pz-falta .pz-mat { font-size: 23px; }\n",
          "")
(B / 'src/pro.css').write_text(c, encoding='utf8')

# ======================= script =======================
j = (B / 'base/pro.js').read_text(encoding='utf8')
j2 = (V2 / 'pro.js').read_text(encoding='utf8')
j = tr(j, 'rodada 3 em 16/12/2026).', 'rodadas 3 e 4 em 16/12/2026).')
j = corta(j, '  /* continue de onde parou: 18 bolinhas', '  /* plano de hoje: as tarefas passam sozinhas', '')
a = j2.index('  /* meta da semana, opção 1'); b = j2.index('  /* meta da semana, opção 2')
jb = j2[a:b].replace('/* meta da semana, opção 1: barras finas por dia e a linha do ritmo que falta */', '/* meta da semana: barras finas por dia e a linha do ritmo que falta (o gráfico da rodada 2, de volta a pedido do Aaron) */')
j = corta(j, '  /* meta da semana: quatro gráficos', '  /* seu desempenho: por período */', jb + '\n')
# preparação
ini = j.index('  /* preparação: cartão-resposta com uma bolinha por tema */'); fim = j.index('  /* opções para o Aaron escolher')
prep_js = '''  /* preparação: uma barra fina por matéria (temas treinados de quantos caem) e as três onde falta mais */
  const PREP = [['mat', 'Matemática', 9, 12], ['por', 'Português', 8, 10], ['qui', 'Química', 5, 9], ['bio', 'Biologia', 7, 10], ['fis', 'Física', 3, 8], ['his', 'História', 4, 7], ['geo', 'Geografia', 4, 7], ['ing', 'Inglês', 3, 4], ['fs', 'Filosofia e Sociologia', 2, 5]];
  const temas = $('#pz-temas'), faltas = $('#pz-faltas'), porId = {};
  PREP.forEach(([id, nome, ok, total]) => {
    const l = el('li', `pz-tema m-${id}`, `<span class="n">${nome}</span><span class="pz-barra" aria-hidden="true"><i style="--v:${Math.round(ok / total * 100)}%"></i></span><b>${ok} <span>de ${total}</span></b>`);
    temas.appendChild(l); porId[id] = l;
  });
  [...PREP].sort((a, b) => (b[3] - b[2]) - (a[3] - a[2]) || a[2] / a[3] - b[2] / b[3]).slice(0, 3).forEach(([id, nome, ok, total]) => {
    const li = el('li', `pz-falta m-${id}`, `<img src="pro/ic-${id}.webp" alt="" width="30" height="32"><div><b class="pz-mat">${nome}</b><span>faltam ${total - ok} temas</span></div><button type="button" class="pz-tecla pz-tecla-mat pz-tecla-p" aria-label="Treinar ${nome}">Treinar</button>`);
    const luz = (on) => porId[id].classList.toggle('luz', on);
    li.addEventListener('pointerenter', () => luz(true)); li.addEventListener('pointerleave', () => luz(false));
    li.addEventListener('focusin', () => luz(true)); li.addEventListener('focusout', () => luz(false));
    faltas.appendChild(li);
  });

'''
j = j[:ini] + prep_js + j[fim:]
# opções
j = tr(j, "qui: ['balanca', 'tubos', 'molecula', 'cristal'], graf: ['arco', 'tubos', 'subida', 'bolhas'] };", "qui: ['balanca', 'tubos', 'molecula', 'cristal'], des: ['limpo', 'materias'] };")
ini = j.index('  // o gráfico da meta enche quando o cartão aparece na tela e de novo a cada troca de gráfico'); fim = j.index('  const poe = {')
j = j[:ini] + '''  // as barras e o anel da meta enchem quando o cartão aparece na tela
  const cartaoMeta = $('.pz-meta');
  const viva = () => cartaoMeta.classList.add('pz-vivo');
  if (calmo || !('IntersectionObserver' in window)) viva();
  else {
    new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); setTimeout(viva, 160); } }, { threshold: .35 }).observe(cartaoMeta);
    cartaoMeta.addEventListener('pointerenter', viva, { once: true });
  }
''' + j[fim:]
j = tr(j, "    graf: (v) => { $$('.pz-graf').forEach((g) => { g.hidden = g.dataset.graf !== v; }); anima(); },", "    des: () => {},")
j = tr(j, "qui: '.pz-plano', graf: '.pz-meta' };", "qui: '.pz-plano', des: '.pz-des' };")
(B / 'src/pro.js').write_text(j, encoding='utf8')

# ======================= monta =======================
s = (A / 'pagina/inicio/corrigido.html').read_text(encoding='utf8')
src = B / 'src'
m0 = '<main id="principal" class="conteudo-wrap">'
i = s.index(m0) + len(m0)
cab = s[:i]
jj = s.index('</main>'); k = s.index('</nav></div></div>', jj) + len('</nav></div></div>')
rabo = s[jj:k]
a = s.index('<div class="in2-pasta"'); b = s.index('<div class="in2-anos2"', a)
topo = s[a:b].replace('<div class="in2-ing-a">', '<div class="in2-ing-a">' + (src / 'mesa.html').read_text(encoding='utf8'), 1)
ingresso = topo + (src / 'ingresso-fim.html').read_text(encoding='utf8')
main = (src / 'main.html').read_text(encoding='utf8').replace('<!--INGRESSO-->', ingresso)
cab = re.sub(r'<title>.*?</title>', '<title>Aba Início mais profissional (proposta, não é o site)</title>\n<meta name="claude:search" content="Prévia da aba Início de um site de estudos para vestibular numa versão mais profissional: cartão da prova, continuar de onde parou, plano de hoje que passa sozinho, meta da semana em barras, resultados dos simulados, desempenho por matéria e preparação para a prova. Dá para clicar nos anos, informar a data da prova, marcar tarefas e trocar o período. É uma proposta de design, não o site.">', cab, count=1, flags=re.S)
cab = cab.replace('</head>', '<style>\n' + (src / 'pro.css').read_text(encoding='utf8') + '\n</style>\n</head>', 1)
html = cab + '<div class="conteudo inicio-novo in2 pz"><div class="in2-fundo" aria-hidden="true"><i></i></div>\n' + main + '\n</div>' + rabo + '\n<script>\n' + (src / 'pro.js').read_text(encoding='utf8') + '\n</script>\n</body>\n</html>\n'
(A / 'pagina/inicio/pro.html').write_text(html, encoding='utf8')
print(len(html), html.count('<div'), html.count('</div>'), len(c), len(j))
for k2 in ['pz-bolhas', 'pz-gab', 'pz-dias7', 'pz-obj-des', 'pz-arco', 'pz-tubo', 'pz-sb-', 'pz-folha150', 'anima(', 'pz-pc', 'pz-zera']:
    print(k2, html.count(k2), end=' | ')

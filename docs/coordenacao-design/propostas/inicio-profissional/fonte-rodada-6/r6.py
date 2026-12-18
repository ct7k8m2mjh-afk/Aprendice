"""Rodada 6 da aba Início (pedido do Aaron, 17/12/2026): do Plano de hoje para baixo, três jeitos novos de mostrar os mesmos dados.
O topo (cartão da prova e Continue de onde parou) é o da rodada 5. Gera inicio6/src e a página pagina/inicio/pro6.html."""
import pathlib, re
A = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron')
V5 = A / 'inicio5/src'
F = A / 'inicio6/fonte'
S = A / 'inicio6/src'
S.mkdir(exist_ok=True)

# ======================= HTML: o topo da rodada 5 e o lugar onde a opção escolhida é montada =======================
m5 = (V5 / 'main.html').read_text(encoding='utf8')
main = m5[:m5.index('<!-- PLANO DE HOJE -->')].rstrip() + '\n\n<!-- DO PLANO DE HOJE PARA BAIXO: montado pelo programa, conforme a opção (1 roteiro, 2 cartões, 3 palco) -->\n<div class="op" id="op" data-op="a"></div>\n'
(S / 'main.html').write_text(main, encoding='utf8')

# ======================= CSS =======================
c = (V5 / 'pro.css').read_text(encoding='utf8')
for nome in ['op-base.css', 'op-b.css', 'op-c.css', 'op-1280.css']:
    f = F / nome
    if f.exists():
        c = c.rstrip() + '\n' + f.read_text(encoding='utf8')
(S / 'pro.css').write_text(c, encoding='utf8')

# ======================= JS: o começo da rodada 5 (tema, anos, data da prova) e as três opções =======================
j5 = (V5 / 'pro.js').read_text(encoding='utf8')
j = j5[:j5.index('  /* plano de hoje: as tarefas passam sozinhas')]
j = j.replace('(15/12/2026; rodada 5 em 17/12/2026)', '(15/12/2026; rodada 6 em 17/12/2026)')
for nome in ['op-base.js', 'op-a.js', 'op-b.js', 'op-c.js', 'op-fim.js']:
    f = F / nome
    if f.exists():
        j = j.rstrip() + '\n' + f.read_text(encoding='utf8')
(S / 'pro.js').write_text(j, encoding='utf8')

# ======================= monta na casca do site =======================
s = (A / 'pagina/inicio/corrigido.html').read_text(encoding='utf8')
m0 = '<main id="principal" class="conteudo-wrap">'
i = s.index(m0) + len(m0)
cab = s[:i]
jj = s.index('</main>'); k = s.index('</nav></div></div>', jj) + len('</nav></div></div>')
rabo = s[jj:k]
a = s.index('<div class="in2-pasta"'); b = s.index('<div class="in2-anos2"', a)
ingresso = s[a:b] + (V5 / 'ingresso-fim.html').read_text(encoding='utf8')
main = main.replace('<!--INGRESSO-->', ingresso)
cab = re.sub(r'<title>.*?</title>', '<title>Aba Início: três opções do Plano de hoje para baixo (proposta, não é o site)</title>\n<meta name="claude:search" content="Prévia da aba Início de um site de estudos para vestibular com três opções de apresentação do Plano de hoje para baixo: um roteiro aberto na página com gráficos que se desenham, cartões de formatos diferentes que se mexem, e um palco que mostra um assunto de cada vez. Mesmos dados nas três: plano de hoje, meta da semana, resultados de simulados, desempenho por matéria e preparação para a prova. Proposta de design, não é o site.">', cab, count=1, flags=re.S)
cab = cab.replace('</head>', '<style>\n' + c + '\n</style>\n</head>', 1)
html = cab + '<div class="conteudo inicio-novo in2 pz nv" data-plano="vitrine" data-op="a"><div class="in2-fundo" aria-hidden="true"><i></i></div>\n' + main + '\n</div>' + rabo + '\n<script>\n' + j + '\n</script>\n</body>\n</html>\n'
(A / 'pagina/inicio/pro6.html').write_text(html, encoding='utf8')
print(len(html), html.count('<div'), html.count('</div>'), len(c), len(j))

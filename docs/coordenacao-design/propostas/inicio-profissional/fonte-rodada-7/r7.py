"""Rodada 7 da aba Início (pedidos do Aaron, 17/12/2026): só a opção 2 da rodada 6, com a caixa "Monte o seu plano", o montador
de hoje ou da semana, passagem de 10 s, tarefa feita em verde e sombra nos objetos. Gera inicio7/src e pagina/inicio/pro7.html."""
import pathlib, re
A = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron')
V5 = A / 'inicio5/src'
F = A / 'inicio7/fonte'
S = A / 'inicio7/src'
S.mkdir(exist_ok=True)

# ======================= HTML: o topo da rodada 5 e o lugar onde a opção escolhida é montada =======================
m5 = (V5 / 'main.html').read_text(encoding='utf8')
main = m5[:m5.index('<!-- PLANO DE HOJE -->')].rstrip() + '\n\n<!-- DO PLANO DE HOJE PARA BAIXO: montado pelo programa, conforme a opção (1 roteiro, 2 cartões, 3 palco) -->\n<div class="op" id="op" data-op="b"></div>\n'
(S / 'main.html').write_text(main, encoding='utf8')

# ======================= CSS =======================
c = (V5 / 'pro.css').read_text(encoding='utf8')
for nome in ['op-base.css', 'op-b.css', 'op-1280.css', 'plano7.css']:
    f = F / nome
    if f.exists():
        c = c.rstrip() + '\n' + f.read_text(encoding='utf8')
(S / 'pro.css').write_text(c, encoding='utf8')

# ======================= JS: o começo da rodada 5 (tema, anos, data da prova) e as três opções =======================
j5 = (V5 / 'pro.js').read_text(encoding='utf8')
j = j5[:j5.index('  /* plano de hoje: as tarefas passam sozinhas')]
j = j.replace('(15/12/2026; rodada 5 em 17/12/2026)', '(15/12/2026; rodada 7 em 17/12/2026)')
for nome in ['op-base.js', 'plano7.js', 'op-b.js', 'op-fim.js']:
    f = F / nome
    if f.exists():
        j = j.rstrip() + '\n' + f.read_text(encoding='utf8').replace("|| [])[1] || 'a';", "|| [])[1] || 'b';")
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
cab = re.sub(r'<title>.*?</title>', '<title>Aba Início, opção 2: montar o plano de hoje ou da semana (proposta, não é o site)</title>\n<meta name="claude:search" content="Prévia da aba Início de um site de estudos para vestibular: o plano de hoje começa numa caixa para o aluno montar o plano do dia ou da semana, escolhendo até quatro tarefas por dia; depois as tarefas aparecem em cartões que passam sozinhos e param com o mouse em cima, e a tarefa feita fica verde com um sinal de certo. Proposta de design, não é o site.">', cab, count=1, flags=re.S)
cab = cab.replace('</head>', '<style>\n' + c + '\n</style>\n</head>', 1)
html = cab + '<div class="conteudo inicio-novo in2 pz nv" data-plano="vitrine" data-op="b"><div class="in2-fundo" aria-hidden="true"><i></i></div>\n' + main + '\n</div>' + rabo + '\n<script>\n' + j + '\n</script>\n</body>\n</html>\n'
(A / 'pagina/inicio/pro7.html').write_text(html, encoding='utf8')
print(len(html), html.count('<div'), html.count('</div>'), len(c), len(j))

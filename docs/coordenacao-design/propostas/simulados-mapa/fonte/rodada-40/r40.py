#!/usr/bin/env python3
# Rodada 40 da aba Simulados (respostas do Aaron na página, 30/12/2026): lê o arquivo da rodada 39 (não é alterado) e grava o da rodada 40.
# Cada mudança é uma troca de texto exato, conferida (o trecho antigo existe exatamente N vezes). Rodar duas vezes dá o mesmo arquivo.
# Uso: python3 r40.py <pasta com simulados-mapa-r39.html>
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
PASTA = sys.argv[1]
ORIG = os.path.join(PASTA, 'simulados-mapa-r39.html')
SAIDA = os.path.join(PASTA, 'simulados-mapa-r40.html')

def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)

s = open(ORIG, encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r40.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r40.js'), encoding='utf-8').read()

# 1) cartões de baixo: o visual 3, que ele escolheu na rodada 24, e o "Simulado por conteúdo" claro (no CSS)
s = troca(s, 'data-cartoes="1" data-r38="1" data-r39="1">', 'data-cartoes="3" data-r38="1" data-r39="1" data-r40="1">')
s = troca(s, '<title>Simulados no mapa, rodada 39 · proposta</title>', '<title>Simulados no mapa, rodada 40 · proposta</title>')
s = troca(s, '</style>', css + '</style>')
s = troca(s, "  document.addEventListener('touchstart', () => {}, { passive: true });\n", "  document.addEventListener('touchstart', () => {}, { passive: true });\n" + js)

# 2) resultados em número de questões
#    lista de "Seus simulados"
s = troca(s, "sit: `${pct}% de acertos`", "sit: `${nota40(id, pct).join('/')} questões certas`", 2)
#    a frase de cima comparava porcentagens de provas diferentes: sai
#    no lugar entra o porquê do selo "o melhor", sem porcentagem: com provas de totais diferentes, o maior número de acertos não é o melhor resultado
s = troca(s, """${dif > 0 ? ` A nota subiu <b class="r-sobe">${dif} ${dif === 1 ? 'ponto' : 'pontos'}</b> desde o primeiro.` : ''}""",
             """ O melhor foi <b class="r-sobe">${esc(tres[iTop][1])} ${tres[iTop][2]}</b>, com ${Math.round(top / 10)} ${Math.round(top / 10) === 1 ? 'acerto' : 'acertos'} a cada 10 questões.""")
#    os ingressos
s = troca(s, """aria-label="${esc(nome)} ${ano}, ${pct}% de acertos${tres.length > 1 && k === iTop ? ', a sua melhor nota' : ''}, ${curto}">""",
             """aria-label="${esc(nome)} ${ano}, ${nota40(id, pct).join(' de ')} questões certas${tres.length > 1 && k === iTop ? ', o seu melhor resultado' : ''}, ${curto}">""")
s = troca(s, """<span class="r-bn"><b>${pct}</b><small>%</small></span>""", """<span class="r-bn"><b>${nota40(id, pct)[0]}</b><small>/${nota40(id, pct)[1]}</small></span>""")
#    o detalhe e as matérias
s = troca(s, """<p class="r-certas num"><b>${r.certas} de ${r.q}</b> questões certas</p>""", """<p class="r-certas num"><b>${r.certas}/${r.q}</b> questões certas</p>""", 2)
s = troca(s, """<span class="r-v num">${m.certas} de ${m.total}</span>""", """<span class="r-v num">${m.certas}/${m.total}</span>""", 2)
#    o ingresso em branco do aluno novo
s = troca(s, """<span class="rz-n"><i></i><i></i><small>%</small></span><em>Sua nota</em>""", """<span class="rz-n"><i></i><i></i><small>/</small><i></i><i></i></span><em>Seus acertos</em>""")
s = troca(s, 'Termine um simulado para ver a sua nota.', 'Termine um simulado para ver os seus acertos.')
s = troca(s, 'Aqui ficam a nota e os acertos por matéria de cada prova.', 'Aqui ficam os acertos de cada prova, no total e por matéria.')

s = troca(s, "? '<em>a melhor</em>' : ''", "? '<em>o melhor</em>' : ''")
s = troca(s, '<h2 class="tt" id="t3">Seus simulados</h2>', '<h2 class="tt" id="t3">Acompanhe seus simulados</h2>')

# 3) título novo de "Seus simulados"
s = troca(s, """if (R25 && !$('#t3 .t2')) $('#t3').innerHTML = 'Seus <span class="t2">simulados</span>';""", """if (R25 && !$('#t3 .t2')) $('#t3').innerHTML = TITULOS40[titulo40]; /* r40 */""")
s = troca(s, "    aluno: (a) => { if (a === 'novo' || a === 'ativo') {", "    titulo: (t) => { if (TITULOS40[t]) { titulo40 = t; $('#t3').innerHTML = TITULOS40[t]; } return titulo40; },\n    aluno: (a) => { if (a === 'novo' || a === 'ativo') {")

open(SAIDA, 'w', encoding='utf-8').write(s)
print('ok', len(s.encode('utf-8')))

#!/usr/bin/env python3
# Rodada 39 da aba Simulados (pedido do Aaron, 29/12/2026): lê o arquivo da rodada 38 (não é alterado) e grava o da rodada 39.
# Cada mudança é uma troca de texto exato, conferida (o trecho antigo existe exatamente N vezes). Rodar duas vezes dá o mesmo arquivo.
# Uso: python3 r39.py <pasta com simulados-mapa-r38.html>
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
PASTA = sys.argv[1]
ORIG = os.path.join(PASTA, 'simulados-mapa-r38.html')
SAIDA = os.path.join(PASTA, 'simulados-mapa-r39.html')

def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)

s = open(ORIG, encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r39.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r39.js'), encoding='utf-8').read()

s = troca(s, 'data-cartoes="1" data-r38="1">', 'data-cartoes="1" data-r38="1" data-r39="1">')
s = troca(s, '<title>Simulados no mapa, rodada 38 · proposta</title>', '<title>Simulados no mapa, rodada 39 · proposta</title>')
s = troca(s, '</style>', css + '</style>')

# 1) aluno novo: nenhuma prova é "sua" (atalhos, selo "Sua prova", realce no mapa e na lista, ordem da busca)
s = troca(s, 'o.alvo >= 0', 'sua39(o)', 6)
# o programa novo entra depois da troca de cima (ele próprio usa o.alvo)
s = troca(s, "  document.addEventListener('touchstart', () => {}, { passive: true });\n", "  document.addEventListener('touchstart', () => {}, { passive: true });\n" + js)
s = troca(s, r"""else h = `<span class="c-rot">Suas provas</span><div class="atalhos">${ALVO.map((x) => atalho(porSigla[x])).join('')}</div>`;""",
             r"""else h = R39 && aluno === 'novo' ? (baixo39 === 'b' ? '' : `<span class="c-rot">Prova nacional</span><div class="atalhos">${atalho(porSigla.ENEM)}</div>`) /* r39: o aluno novo ainda não escolheu as provas dele; na opção B o ENEM já está no ingresso de baixo */
      : `<span class="c-rot">Suas provas</span><div class="atalhos">${ALVO.map((x) => atalho(porSigla[x])).join('')}</div>`;""")

# 2) painel embaixo da caixa da busca
s = troca(s, """          <div class="c-corpo" id="c-corpo"></div>
        </aside>
      </section>""", """          <div class="c-corpo" id="c-corpo"></div>
        </aside>
        <aside class="extra39" id="extra39" hidden></aside>
      </section>""")
s = troca(s, """    if (pe && ed) { const sobra = ed.getBoundingClientRect().bottom - pe.getBoundingClientRect().top; if (sobra > -8) corpo.scrollTop += sobra + 8; }
  };
""", """    if (pe && ed) { const sobra = ed.getBoundingClientRect().bottom - pe.getBoundingClientRect().top; if (sobra > -8) corpo.scrollTop += sobra + 8; }
    pintaExtra39(); /* r39 */
  };
""")
s = troca(s, "    /* a busca do cartão */\n", r"""    /* r39: o painel embaixo da caixa. O estado da lista levanta no mapa quando o mouse passa; o toque entra nele */
    { const ex39 = $('#extra39');
      ex39.addEventListener('pointerover', (ev) => { const b = ev.target.closest('[data-uf]'); if (b && ev.pointerType !== 'touch') sobre(b.dataset.uf); });
      ex39.addEventListener('pointerout', (ev) => { if (ev.target.closest('[data-uf]')) sobre(null); });
      ex39.addEventListener('focusin', (ev) => { const b = ev.target.closest('[data-uf]'); if (b && b.matches(':focus-visible')) sobre(b.dataset.uf); });
      ex39.addEventListener('focusout', () => sobre(null));
      ex39.addEventListener('click', (ev) => {
        const u = ev.target.closest('[data-uf]'); if (u) { sobre(null); vaiUf(u.dataset.uf); focaDepois(); return; }
        const g = ev.target.closest('[data-sug39]'); if (!g) return; const [escola, ano, parte] = g.dataset.sug39.split('|'), s39 = (sel[escola] = sel[escola] || {});
        s39.ano = ano; s39.ed = null; if (parte) s39.parte = parte; vaiProva(escola); $('#c-ir').focus({ preventScroll: true }); });
      new ResizeObserver(() => pintaExtra39()).observe($('#cartao')); }

    /* a busca do cartão */
""")

# 3) "Meus resultados" antes do primeiro simulado
s = troca(s, r"""if (!feitas.length) { st.res = null; area.innerHTML = '<p class="r-vazio" id="res-vazio">Termine um simulado e veja aqui a sua nota e os acertos por matéria.</p>'; return; }""",
             r"""if (!feitas.length) { st.res = null; if (R39 && R25) { b4.classList.add('solto'); /* o bloco fica solto na página, como o do aluno que já tem resultados, de qualquer jeito que a tela abra */ if (!$('#res-zero', area)) area.innerHTML = vazio39(); } /* r39 */ else area.innerHTML = '<p class="r-vazio" id="res-vazio">Termine um simulado e veja aqui a sua nota e os acertos por matéria.</p>'; return; }""")
s = troca(s, r"""    $('#b4').addEventListener('click', (ev) => {
      const a = ev.target.closest('[data-r]');""", r"""    $('#b4').addEventListener('click', (ev) => {
      if (ev.target.closest('#rz-ir')) { /* r39: leva à busca do mapa, no alto da tela */ if (st.uf || st.prova || st.busca) vaiBrasil(); palco.scrollIntoView({ behavior: reduz.matches ? 'auto' : 'smooth', block: 'start' }); $('#q').focus({ preventScroll: true }); return; }
      const a = ev.target.closest('[data-r]');""")

# ganchos da página de fora: troca a opção do painel e conta qual está na tela
s = troca(s, "    aluno: (a) => { if (a === 'novo' || a === 'ativo') {", "    baixo: (b) => { if (b === 'a' || b === 'b') { baixo39 = b; document.documentElement.dataset.baixo = b; extraHtml39 = null; pintaCartao(); } return baixo39; },\n    aluno: (a) => { if (a === 'novo' || a === 'ativo') {")

open(SAIDA, 'w', encoding='utf-8').write(s)
print('ok', len(s.encode('utf-8')))

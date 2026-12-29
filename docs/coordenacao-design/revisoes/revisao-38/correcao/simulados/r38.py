#!/usr/bin/env python3
# Rodada 38 da aba Simulados: lê o arquivo da rodada 30 (não é alterado) e grava o da rodada 38.
# Cada correção é uma troca de texto exato, conferida (o trecho antigo existe exatamente N vezes). Rodar duas vezes dá o mesmo arquivo.
import os
AQUI = os.path.dirname(os.path.abspath(__file__))
ORIG = os.path.join(AQUI, '..', 'sim', 'simulados-mapa-r30.html')
SAIDA = os.path.join(AQUI, '..', 'sim', 'simulados-mapa-r38.html')

def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:70])
    return s.replace(a, b)

s = open(ORIG, encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r38.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r38.js'), encoding='utf-8').read()

# marca da rodada e título
s = troca(s, '<html lang="pt-BR" data-visual="cor" data-res="1" data-r24="1" data-r25="1" data-r30="1" data-cartoes="1">',
             '<html lang="pt-BR" data-visual="cor" data-res="1" data-r24="1" data-r25="1" data-r30="1" data-cartoes="1" data-r38="1">')
s = troca(s, '<title>Simulados no mapa, rodada 30 · proposta</title>', '<title>Simulados no mapa, rodada 38 · proposta</title>')
# CSS novo no fim da folha; JS novo (funções de apoio) logo depois das primeiras constantes do programa
s = troca(s, '</style>', css + '</style>')
s = troca(s, "  const reduz = matchMedia('(prefers-reduced-motion: reduce)');\n", "  const reduz = matchMedia('(prefers-reduced-motion: reduce)');\n" + js)

# ---------- S1: "PUC-SP", "puc sp", "PUC São Paulo" e a sigla colada acham a PUC-SP ----------
s = troca(s, r"""const palavras = pedacos([o.escola, nome, o.cidade, o.uf, estado, TAMBEM[o.escola]].filter(Boolean).join(' '));
    return { ...o, nome, anos, lugar, estado, onde, palavras, xy""",
             r"""const palavras = pedacos([o.escola, nome, o.cidade, o.uf, estado, TAMBEM[o.escola]].filter(Boolean).join(' ')).concat(siglaJunta38(o.escola)); /* S1: a sigla colada também acha */
    return { ...o, nome, anos, lugar, estado, onde, palavras, iguais: nomesIguais38(o.escola, o.uf, estado) /* S1 */, xy""")
# S1 + S2: a prova casa pelo nome, pelo ano e sem tropeçar em "dia"/"fase"; quem tem o nome igual ao digitado vem primeiro
s = troca(s, r"""const ps = provas.filter((o) => ts.every((t) => o.palavras.some((p) => p.startsWith(t)))).map((o) => ({ tipo: 'prova', escola: o.escola, t: o.escola, s: o.onde, sua: o.alvo >= 0 }));""",
             r"""const junto38 = buscaJunta38(ts); /* S1 */
    const ps = provas.filter((o) => casa38(o, ts) /* S2 */).map((o) => ({ tipo: 'prova', escola: o.escola, t: o.escola, s: o.onde, sua: o.alvo >= 0, igual: !!junto38 && o.iguais.includes(junto38) /* S1 */, ano: anoDaBusca38(o, ts) /* S2 */ }));""")
s = troca(s, r"""ps.sort((a, b) => (b.sua - a.sua) ||""", r"""ps.sort((a, b) => (b.igual - a.igual) /* S1: o nome exato da prova vem primeiro */ || (b.sua - a.sua) ||""")
# S2: a linha da sugestão guarda o ano digitado; o toque abre a prova já nesse ano
s = troca(s, r""": `data-prova="${esc(x.escola)}"`}><b>${esc(x.t)}</b>""", r""": `data-prova="${esc(x.escola)}"${x.ano ? ` data-ano38="${x.ano}"` : ''}` /* S2 */}><b>${esc(x.t)}</b>""")
s = troca(s, r"""if (p) { vaiProva(p.dataset.prova); $('#c-ir').focus({ preventScroll: true }); return; }""",
             r"""if (p) { if (p.dataset.ano38) { const s38 = (sel[p.dataset.prova] = sel[p.dataset.prova] || {}); s38.ano = p.dataset.ano38; s38.ed = null; } /* S2: abre no ano digitado */
        vaiProva(p.dataset.prova); $('#c-ir').focus({ preventScroll: true }); return; }""")

# ---------- S11: estado sem prova, pela busca, recebe a frase do clique no mapa ----------
s = troca(s, r""": '<p class="c-vazio">Não achamos essa prova.<span>Tente o nome da universidade, da cidade ou do estado.</span></p>';""",
             r""": `<p class="c-vazio">${semProva38() /* S11 */ || 'Não achamos essa prova.'}<span>Tente o nome da universidade, da cidade ou do estado.</span></p>`;""")

# ---------- S10: clicar num estado sem prova com a busca cheia apaga também a lista e o X ----------
s = troca(s, r"""    limpaEscolha(); apagaBusca();
    if (!porUf[uf]) { st.aviso = `Ainda não temos provas ${DE[uf] || 'de'} ${M.uf[uf].n}.`; pintaMapa();""",
             r"""    const tinhaBusca38 = !!$('#q').value; /* S10 */
    limpaEscolha(); apagaBusca();
    if (!porUf[uf]) { st.aviso = `Ainda não temos provas ${DE[uf] || 'de'} ${M.uf[uf].n}.`; pintaMapa(); if (tinhaBusca38) pintaCartao(); /* S10: a busca foi apagada, a lista e o X saem junto */""")

# ---------- S12: "de Mato Grosso" e "de Mato Grosso do Sul" ----------
s = troca(s, r"""MA: 'do', MT: 'do', MS: 'do', PA: 'do',""", r"""MA: 'do', /* S12: Mato Grosso e Mato Grosso do Sul levam "de" */ PA: 'do',""")

# ---------- S3: com o ENEM aberto, os selos escondidos saem do Tab e do leitor de tela ----------
# (pelo atributo inert, e não por visibility: hidden, porque visibility muda 1806 pontos do desenho da placa do título; com inert o desenho é o mesmo, ponto a ponto)
s = troca(s, r"""data-x="${c[0]}" data-y="${c[1]}" aria-label="${esc(M.uf[u].n)}, ${quantos(n)}">${n}</button>`; }).join('');
      grupos = [];""",
             r"""data-x="${c[0]}" data-y="${c[1]}" aria-label="${esc(M.uf[u].n)}, ${quantos(n)}"${st.prova === 'ENEM' ? ' inert tabindex="-1"' : ''}>${n}</button>`; }).join(''); /* S3: selo escondido não recebe o Tab nem é lido */
      grupos = [];""")

# ---------- S7: ENEM por dia pela tabela contada pelo número da questão; sem o ano na tabela, a soma por matéria de sempre ----------
s = troca(s, r"""  const partesEnem = (e) => { const soma = (ms) => ms.reduce((t, m) => t + (e.a[m] || 0), 0);
    return [{ id: 'd1', nome: '1º dia', q: soma(DIA.d1), h: `5${NB}h${NB}30` }, { id: 'd2', nome: '2º dia', q: soma(DIA.d2), h: `5${NB}h` },""",
             r"""  const partesEnem = (e) => { const soma = (ms) => ms.reduce((t, m) => t + (e.a[m] || 0), 0), d38 = ENEM_DIA38[e.ano]; /* S7 */
    return [{ id: 'd1', nome: '1º dia', q: d38 ? d38[0] : soma(DIA.d1), h: `5${NB}h${NB}30` }, { id: 'd2', nome: '2º dia', q: d38 ? d38[1] : soma(DIA.d2), h: `5${NB}h` },""")

# ---------- S13: espaço entre o nome e o número do ponto agrupado (o leitor de tela lê "São Paulo 9") ----------
s = troca(s, r"""<b>${esc(g.rotulo)}</b>${n > 1 ? `<em class="num">${n}</em>` : ''}</span></button>`; }).join('');""",
             r"""<b>${esc(g.rotulo)}</b>${n > 1 ? ` <em class="num">${n}</em>` /* S13: o espaço não aparece (caixa flex), só separa o texto */ : ''}</span></button>`; }).join('');""")

# ---------- S14: nomes passam por esc() antes de virar HTML ----------
s = troca(s, r"""<div class="h-txt"><b>${h.nome}</b>""", r"""<div class="h-txt"><b>${esc(h.nome) /* S14 */}</b>""")
s = troca(s, r"""nome = `${x.titulo}${x.detalhe ? ', ' + esc(x.detalhe) : ''}`;""", r"""nome = `${esc(x.titulo) /* S14 */}${x.detalhe ? ', ' + esc(x.detalhe) : ''}`;""")

# ---------- S5: a seta de voltar do cartão funciona durante o voo, como a seta do título ----------
s = troca(s, r"""if (ev.target.closest('#c-volta')) { if (palco.classList.contains('voando')) return; if (naRegiao())""",
             r"""if (ev.target.closest('#c-volta')) { /* S5: sem a trava do voo; voa() interrompe o voo em curso */ if (naRegiao())""")

# ---------- S6: voo mais leve, com os mesmos quadros ----------
s = troca(s, r"""  const aplica = () => {
    const l = livre(), [ax, ay] = ancora(), tx = ax - cam.cx * cam.s, ty = ay - cam.cy * cam.s;""",
             r"""  const aplica = (l = livre(), emVoo = false) => { /* S6: no voo a área livre vem pronta (a mesma conta, feita uma vez) */
    const ax = l.x + l.w / 2, ay = l.y + l.h / 2, tx = ax - cam.cx * cam.s, ty = ay - cam.cy * cam.s;""")
s = troca(s, r"""    svg.style.setProperty('--s', cam.s.toFixed(4));
    let ponto = null;""",
             r"""    if (!emVoo || temSobe38()) svg.style.setProperty('--s', cam.s.toFixed(4)); /* S6: no meio do voo só grava se há estado levantado; o último quadro grava sempre */
    let ponto = null;""")
s = troca(s, r"""if (reduz.matches || parado || !W) { Object.assign(cam, alvo); aplica(); palco.classList.remove('voando'); if (depois) depois(); return; }
    const t0 = performance.now(), ls0 = Math.log(de.s), ls1 = Math.log(alvo.s);""",
             r"""if (reduz.matches || parado || !W) { Object.assign(cam, alvo); aplica(); palco.classList.remove('voando'); if (depois) depois(); fimDoVoo38(); /* S9 */ return; }
    const t0 = performance.now(), ls0 = Math.log(de.s), ls1 = Math.log(alvo.s), l38 = livre(); /* S6: uma leitura da largura do cartão por voo */""")
s = troca(s, r"""      aplica();
      if (k < 1) voo = requestAnimationFrame(passo); else { palco.classList.remove('voando'); if (depois) depois(); }""",
             r"""      aplica(l38, k < 1); /* S6 */
      if (k < 1) voo = requestAnimationFrame(passo); else { palco.classList.remove('voando'); if (depois) depois(); fimDoVoo38(); /* S9 */ }""")
s = troca(s, r"""      for (const p of $$(`[data-uf="${uf}"]`, svg)) p.classList.add('sobe');""",
             r"""      svg.style.setProperty('--s', cam.s.toFixed(4)); /* S6: quem levanta um estado no meio do voo acerta a escala antes */
      for (const p of $$(`[data-uf="${uf}"]`, svg)) p.classList.add('sobe');""")

# ---------- S4: a tela é redesenhada sem recriar o que continua nela (as transições do CSS passam a rodar) ----------
# ingressos de "Meus resultados"
s = troca(s, r"""      area.innerHTML = `<p class="r-sub num">${sub}</p>""", r"""      const h38 = `<p class="r-sub num">${sub}</p>""")
s = troca(s, r"""        </div>`;
      return;
    }""", r"""        </div>`;
      if ($('.r-pilha', area)) poe38(area, h38); else area.innerHTML = h38; /* S4: os mesmos ingressos continuam na tela; só o estado e o detalhe mudam */
      return;
    }""")
# pontos das cidades, quando são os mesmos de antes (os selos do Brasil continuam sendo recriados: ver o relatório)
s = troca(s, r"""    camada.innerHTML = h;
  };""", r"""    if (st.uf && camada.classList.contains('quieto') && camada.firstElementChild) { /* S4: mesmos pontos, mesmos nós; a posição que o mapa deu fica guardada */
      const ts38 = [...camada.children].map((el) => el.style.transform); poe38(camada, h);
      [...camada.children].forEach((el, i) => { if (ts38[i] && !el.style.transform) el.style.transform = ts38[i]; });
    } else camada.innerHTML = h;
  };""")
# cartão da mesma prova (troca de ano, de edição, de dia; recado do Começar)
s = troca(s, r"""    $('#c-corpo').innerHTML = h;
    $('#q-x').hidden = !$('#q').value;""",
             r"""    { const c38 = $('#c-corpo'), p38 = $('.c-prova', c38); /* S4: a mesma prova continua no cartão: os chips não são recriados */
      if (p38 && !sug && st.prova && p38.dataset.escola === st.prova) poe38(c38, h); else c38.innerHTML = h; }
    $('#q-x').hidden = !$('#q').value;""")

# ---------- S8: "Meus resultados" com dado inesperado ----------
s = troca(s, r"""v = v.map((x, i) => Math.min(e.a[ids[i]], x * certas / soma));""", r"""v = v.map((x, i) => Math.min(e.a[ids[i]], soma ? x * certas / soma : 0)); /* S8: nota 0% não divide por zero */""")
s = troca(s, r"""const piores = mats.filter((m) => m.total >= 4).sort((a, b) => a.certas / a.total - b.certas / b.total).slice(0, 2);""",
             r"""const piores = erradas ? mats.filter((m) => m.total >= 4).sort((a, b) => a.certas / a.total - b.certas / b.total).slice(0, 2) : []; /* S8: com 100% não há matéria fraca */""")
s = troca(s, r"""      if (!tres.some((f) => f[0] === st.res)) { st.res = tres[0][0]; return desenhaRes(); }
      const sel = tres.findIndex((f) => f[0] === st.res);""",
             r"""      const sel = tres.findIndex((f) => f[0] === st.res); /* S8: o 4º resultado em diante abre o detalhe (sel = -1: nenhum ingresso aceso) */""")
s = troca(s, r"""aria-checked="${id === st.res}" tabindex="${id === st.res ? 0 : -1}" aria-label="${esc(nome)} ${ano}, ${pct}% de acertos${tres.length > 1 && k === iTop ? ', a sua melhor nota' : ''}, ${curto}">""",
             r"""aria-checked="${id === st.res}" tabindex="${id === st.res || (sel < 0 && k === 0) /* S8 */ ? 0 : -1}" aria-label="${esc(nome)} ${ano}, ${pct}% de acertos${tres.length > 1 && k === iTop ? ', a sua melhor nota' : ''}, ${curto}">""")
s = troca(s, r"""<div class="r-det" id="r-cartao" style="--sel:${sel};--n:${tres.length}">""",
             r"""<div class="r-det${sel < 0 ? ' sem-ingresso38' : ''}" id="r-cartao" style="--sel:${Math.max(sel, 0)};--n:${tres.length}">""")
s = troca(s, r"""<button type="button" class="tecla lima r-ir" data-ri="erradas" data-k="ri:erradas">Refazer as ${r.erradas} erradas<span class="seta" aria-hidden="true">${icone('seta', 18)}</span></button>""",
             r"""${botaoRefazer38(r.erradas) /* S8 */}""", 2)
s = troca(s, r"""<p class="r-frase">Suas matérias mais fracas: <b>${esc(r.piores[0].nome)}</b> e <b>${esc(r.piores[1].nome)}</b>.</p>""",
             r"""${fraseFracas38(r.piores) /* S8 */}""", 2)
s = troca(s, r"""texto: `Aqui você refaz as ${erradas} questões que errou.` }; };""", r"""texto: textoRefazer38(erradas) /* S8 */ }; };""")
s = troca(s, r"""b.dataset.ri === 'erradas' ? `Aqui você refaz as ${r.erradas} questões que errou.` :""", r"""b.dataset.ri === 'erradas' ? textoRefazer38(r.erradas) /* S8 */ :""")
s = troca(s, r"""if (RES && aluno !== 'novo' && !FEITAS.some((f) => f[0] === st.res)) st.res = FEITAS[0][0];""",
             r"""if (RES && aluno !== 'novo' && FEITAS.length /* S8: sem resultado nenhum a tela não quebra */ && !FEITAS.some((f) => f[0] === st.res)) st.res = FEITAS[0][0];""")
# S8: "Ver resultado" de um resultado sem ingresso leva o foco ao detalhe (não ao <body>)
s = troca(s, r"""if (h.res) { st.res = h.res; st.escolhida = null; pinta(`res:${h.res}`, false); $('#b4')""",
             r"""if (h.res) { st.res = h.res; st.escolhida = null; pinta(`res:${h.res}`, false); if (!$('#b4').contains(document.activeElement)) { const d38 = $('#r-cartao button'); if (d38) d38.focus({ preventScroll: true }); } /* S8 */ $('#b4')""")

# ---------- S9: foco e teclado ----------
s = troca(s, r"""  const pinta = (foco, comVoo = true) => {
    const alvo = camAlvo();""", r"""  const pinta = (foco, comVoo = true) => {
    focoNoPino38 = false; /* S9: tela nova, pedido de foco antigo não vale mais */
    const alvo = camAlvo();""")
s = troca(s, r"""    const focaDepois = () => { const el = $('.pino', camada); if (el) el.focus({ preventScroll: true }); };""",
             r"""    const focaDepois = () => { focoNoPino38 = true; focaPino38(); if (!palco.classList.contains('voando')) fimDoVoo38(); }; /* S9: o primeiro ponto visível; se o voo esconder o ponto, o foco volta no fim */""")
s = troca(s, r"""if (s) { sobre(null); vaiUf(s.dataset.uf); if (ev.detail === 0) focaDepois(); return; }""",
             r"""if (s) { sobre(null); vaiUf(s.dataset.uf); focaDepois(); /* S9: também no clique do mouse; sem anel, porque não veio do teclado */ return; }""")
# (reconferência independente: mandar o foco ao ponto no toque/clique na ÁREA do estado acendia o anel de foco quando era o
# primeiro gesto da visita, coisa que a tela antiga não mostrava. Essa parte do S9 foi retirada: a área do estado fica como era.)
s = troca(s, r"""W = r.width; H = r.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); cancelAnimationFrame(voo); palco.classList.remove('voando'); const alvo = camAlvo(); pintaPinos(alvo); Object.assign(cam, alvo); aplica(); }).observe(palco);""",
             r"""const k38 = camada.contains(document.activeElement) ? document.activeElement.dataset.k : null; /* S9: quem estava com o foco num ponto continua com ele */
      W = r.width; H = r.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); cancelAnimationFrame(voo); palco.classList.remove('voando'); const alvo = camAlvo(); pintaPinos(alvo); Object.assign(cam, alvo); aplica();
      if (k38 && !camada.contains(document.activeElement)) { foca(k38); if (!camada.contains(document.activeElement)) focaPino38(); } fimDoVoo38(); }).observe(palco);""")

# ---------- S15b: no toque, o estado e o selo acendem com o mesmo destaque do mouse, enquanto o dedo está em cima ----------
s = troca(s, r"""    svg.addEventListener('pointerleave', () => sobre(null));""",
             r"""    svg.addEventListener('pointerleave', () => sobre(null));
    svg.addEventListener('pointerdown', (ev) => { if (ev.pointerType !== 'touch') return; const p = ev.target.closest('.uf'); sobre(p ? p.dataset.uf : null, ev); }); /* S15b */
    camada.addEventListener('pointerdown', (ev) => { const b = ev.target.closest('.selo'); if (b && ev.pointerType === 'touch') sobre(b.dataset.uf); }); /* S15b */
    for (const el of [svg, camada]) el.addEventListener('pointercancel', () => sobre(null)); /* S15b: o dedo virou rolagem */""")

open(SAIDA, 'w', encoding='utf-8').write(s)
print('gravado', os.path.normpath(SAIDA), len(s))

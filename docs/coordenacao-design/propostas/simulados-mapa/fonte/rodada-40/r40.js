  /* ===== rodada 40 (respostas do Aaron na página, 30/12/2026): cartões de baixo, resultados em número de questões e título novo de "Seus simulados" ===== */
  const R40 = document.documentElement.dataset.r40 === '1';
  /* os acertos de um simulado feito, do jeito que o Aaron pediu ("14/100"): certas e total da prova, pela mesma conta do detalhe */
  const nota40 = (id, pct) => { const e = (window.PROVAS || []).flatMap((o) => o.eds).find((x) => x.id === id), t = e ? e.q : 100; return [t - Math.round(t * (100 - pct) / 100), t]; };
  /* o título do bloco dos simulados começados e feitos: três frases para escolher (?titulo=a|b|c) */
  const TITULOS40 = { a: 'Acompanhe seus <span class="t2">simulados</span>', b: 'Histórico de <span class="t2">simulados</span>', c: 'Retome ou <span class="t2">reveja</span>' };
  let titulo40 = new URLSearchParams(location.search).get('titulo'); if (!TITULOS40[titulo40]) titulo40 = 'a';

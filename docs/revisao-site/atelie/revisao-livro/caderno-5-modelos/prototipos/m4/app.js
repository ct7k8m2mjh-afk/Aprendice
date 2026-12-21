// MODELO 4: BLOCO DE CIMA. Protótipo navegável do livro de revisão (Matemática), em JS puro.
// Telas: ?t=topico | mapa | abre | licao | exemplo   (também ?t=parada&n=1..10[&passo=k|&tudo=1])   ·   &tema=escuro   ·   &regua=1
// Conteúdo: ../comum/conteudo.js (LICAO) e ../comum/dados-reais.js (DADOS_REAIS). Nenhum texto ou número é alterado aqui.
(() => {
  'use strict';
  const L = window.LICAO, D = window.DADOS_REAIS, TP = D.topico, B = L.blocos, NB = B.length, PAUTA = 30, GL = window.Glifos;
  const qs = new URLSearchParams(location.search);
  const $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => [...(e || document).querySelectorAll(s)];
  const U = { bloco: $('#bloco'), lomb: $('#lombada'), folha: $('#folha'), rola: $('#rola'), pag: $('#pag'), pe: $('#pe'), abas: $('#abas'), mesa: $('#mesa'), mais: $('#mais'), aviso: $('#aviso') };
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  // marca as frações do conteúdo (data-frac), troca o texto escondido da raiz por nada (a raiz é lida pelo desenho) e desenha ≈ ≠ →
  // (as contas não se partem no fim da linha: espaço que não quebra antes e depois de = − ≈ ≠ → + ×, antes de · e depois de
  // sen, cos e tg: "cos θ" fica junto)
  const nb = (h) => h.split(/(<[^>]*>)/).map((p, k) => k % 2 ? p : p.replace(/ ([=−≈≠→+×·])/g, '\u00a0$1').replace(/([=−≈≠→+×]) /g, '$1\u00a0').replace(/(^|[\s(])(sen|cos|tg) /g, '$1$2\u00a0')
    // o sinal desenhado (≈ ≠ →) é uma imagem dentro do texto, e o navegador quebra a linha antes de uma imagem mesmo depois de um
    // espaço que não quebra: o sinal e os termos dos dois lados ficam juntos ("π ≈ 3,14.")
    .replace(/(?:[^\s]+\u00a0)?[≈≠→](?:\u00a0[^\s]+)?/g, '<span class="nw">$&</span>')).join('');
  const X = (h) => GL.troca(nb(String(h)).replaceAll('<span class="fr">', '<span class="fr" data-frac>').replace(/<span class="rz-l">[^<]*<\/span>/g, ''));
  const fr = (a, b) => `<span class="fr" data-frac><span>${a}</span><span>${b}</span></span>`;
  const esc = (s) => String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const d2 = (n) => String(n).padStart(2, '0');
  const SETA = '<svg viewBox="0 0 9 16" aria-hidden="true"><path d="M1.5 1.5 8 8l-6.5 6.5"/></svg>';
  const ALERTA = '<svg viewBox="0 0 20 19" aria-hidden="true"><path d="M10 1.5 18.5 17h-17Z"/><path d="M10 7.5v4.5M10 14.6v.2"/></svg>';
  const LAPIS = '<svg class="lapis" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 14l1-4 8.5-8.5 3 3L6 13Z"/><path d="M10 3l3 3"/></svg>';
  const TECLAS = `<kbd>Enter</kbd> ou <kbd>${GL.glifo('→')}</kbd>`;

  // ---------- estado ----------
  const E = { tela: 'topico', i: 0, passo: 1, tudo: false, estado: Array(NB).fill(''), palpite: {}, notas: {}, marcas: {}, lido: '', regua: false, linha: 6, col: 0, N: 24, L: 20, av: 20 };
  const T0 = qs.get('t') || 'topico';
  if (T0 === 'mapa') E.tela = 'mapa';
  else if (T0 === 'abre') Object.assign(E, { tela: 'parada', i: 0, passo: 1 });
  else if (T0 === 'licao') Object.assign(E, { tela: 'parada', i: 4, tudo: true });
  else if (T0 === 'exemplo') Object.assign(E, { tela: 'parada', i: 7, tudo: true });
  else if (T0 === 'parada') Object.assign(E, { tela: 'parada', i: Math.max(0, Math.min(NB - 1, (+qs.get('n') || 1) - 1)), tudo: qs.get('tudo') === '1', passo: Math.max(1, +qs.get('passo') || 1) });
  if (qs.get('regua') === '1') { E.regua = true; E.linha = -1; } // -1: procura uma linha do meio do texto (linhaDoMeio)
  let fig = null;

  // ---------- medidas: quantas linhas cabem na janela ----------
  // Bloco normal: lombada de 2 pautas, picote 14, olho 30, título 30, L linhas de colunas, pé 80, beiras 7 (= 221 + 30L).
  // Janela baixa (1280x800, 1366x657): lombada de 1 pauta, olho de 14px e pé de 39px (= 134 + 30L): ganha 3 linhas e ainda
  // deixa pelo menos 5px de mesa em cima e embaixo da folha.
  function mede() {
    const h = U.mesa.clientHeight, de = document.documentElement, comp = Math.floor((h - 8 - 221) / PAUTA) <= 17, ch = comp ? 134 : 221, O = comp ? 14 : 30, pad = comp ? 5 : 8;
    const Lc = Math.max(6, Math.min(23, Math.floor((h - pad - ch) / PAUTA))), blocoH = ch + PAUTA * Lc;
    Object.assign(E, { L: Lc, N: Lc + 4, comp, olho: O }); de.classList.toggle('compacta', comp); de.classList.toggle('baixa', Lc <= 16);
    U.bloco.style.setProperty('--olho', O + 'px'); U.bloco.style.setProperty('--rola-h', O + PAUTA * (Lc + 1) + 'px'); U.bloco.style.setProperty('--pauta-y0', (comp ? 6 + O : 36) + 'px');
    U.mesa.style.paddingTop = Math.max(pad, Math.min(16, Math.floor((h - blocoH) / 2))) + 'px'; U.abas.style.setProperty('--abas-h', blocoH - 16 + 'px');
    // topo: a coluna dos botões tem a largura de todos eles, também onde "A matéria inteira" some (a busca não pula), e com o
    // rótulo mais largo do botão do tema ("Noite"), para a busca não andar quando a página já abre no escuro
    const fe = $('.ferr'), bm = $('#btMateria'), bt = $('#btTema'), rotT = bt.textContent, some = bm.classList.contains('some'); bm.classList.remove('some'); de.style.removeProperty('--ferr-w'); bt.textContent = 'Noite';
    const w = [...fe.children].reduce((s, e) => s + (e.hidden ? 0 : e.offsetWidth), 0) + 8 * (fe.children.length - 1); de.style.setProperty('--ferr-w', Math.ceil(w) + 'px'); bm.classList.toggle('some', some); bt.textContent = rotT;
  }
  const colB = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--colB'));
  // afina a pauta: mede onde cai a linha de base de cada estilo de letra e ajusta o deslocamento (--y...) para ela sentar na linha
  const AFINA = [['--y', ''], ['--y-rot', 'rot'], ['--y-15', 'min'], ['--y-16', 'ex-faz'], ['--y-lomb', 'lomb-cap'], ['--y-tit', 'tit'], ['--y-tit2', 'tit tit2'], ['--y-pn', 'pn'], ['--y-23', 'guarde'], ['--y-form', 'form'], ['--y-no', 'no-t'], ['--y-conta', 'conta'], ['--y-perg', 'perg'], ['--y-n1', 'n1'], ['--y-pq', 'pq']];
  function afina() {
    const cx = document.createElement('div'); cx.setAttribute('aria-hidden', 'true'); cx.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none';
    cx.innerHTML = AFINA.map(([, c]) => `<p class="t ${c}" style="top:0;padding:0;white-space:nowrap"><i style="display:inline-block;width:0;height:0"></i>x</p>`).join(''); document.body.appendChild(cx);
    const med = [...cx.children].map((p) => ({ base: p.firstChild.getBoundingClientRect().bottom - p.getBoundingClientRect().top, lh: parseFloat(getComputedStyle(p).lineHeight) })); cx.remove();
    med.forEach((m, k) => document.documentElement.style.setProperty(AFINA[k][0], ((m.lh > 45 ? 52 : 22) - m.base).toFixed(2) + 'px'));
  }

  // ---------- peças ----------
  // data-opc="n": bloco que entra para encher a folha, se couber (quanto maior n, mais importante). data-x: bloco do fecho que muda de coluna.
  const at = (opc, x) => (opc ? ` data-opc="${opc}"` : '') + (x ? ` data-x="${x}"` : x === 0 && opc ? ' data-mv' : '');
  const passosDe = (b) => 2 + b.texto.length + (b.exemplo ? b.exemplo.passos.length : 0);
  function niveis(q) {
    const mx = Math.max(q.basico, q.intermediario, q.avancado, 1);
    return [['Básico', q.basico], ['Intermediário', q.intermediario], ['Avançado', q.avancado]].map(([r, n]) =>
      `<p class="t nv"><span class="nv-r">${r}</span><span class="nv-b${n ? '' : ' z'}" style="width:${n ? Math.max(5, Math.round(150 * n / mx)) : 2}px"></span><b>${n}</b></p>`).join('');
  }
  const naProva = (opc, x) => `<div class="bl"${at(opc, x)}><p class="t rot">Na prova</p><p class="t">${L.naProva.texto.replace(/^(\d+)/, '<b class="gr">$1</b>')}</p>${niveis(D.licao_extra.questoes)}<p class="t lap">${L.naProva.provas.join('\u00a0· ')}</p></div>`;
  const lista = (rot, itens, opc, x) => `<div class="bl"${at(opc, x)}><p class="t rot">${rot}</p>${itens.map((i) => `<p class="t it"><i class="pt"></i>${i.titulo}</p>`).join('')}</div>`;
  const guarde = (b, x) => `<div class="bl"${at(0, x)}><p class="t rot cor">Guarde</p><p class="t guarde"><span>${X(b.guarde)}</span></p></div>`;
  const cuidado = (txt, x) => `<div class="bl"${at(0, x)}><p class="t rot cuid-r">${ALERTA}Cuidado</p><p class="t cuid">${txt}</p></div>`;

  // conta do tópico ($...$): fração empilhada, dízima com a barra, sinais
  function tex(m) {
    return m.replace(/=/g, ' = ').replace(/\+/g, ' + ').replace(/\\neq/g, ` ${GL.glifo('≠')} `).replace(/\{,\}/g, ',').replace(/\\%/g, '%')
      .replace(/\\overline\{([^{}]*)\}/g, '<span class="sobre">$1</span>').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => fr(a.trim(), b.trim())).trim();
  }
  // frase com contas: quando a conta abre ou fecha a frase, ela é escrita à mão em duas pautas; no meio da frase, também à mão
  // (a linha que tem fração ocupa duas pautas). Depois de ":" que fecha uma frase de 3 palavras ou mais, a conta desce para a
  // linha de baixo (DESIGN, "Caderno de fórmulas": cada ponto numa linha própria).
  function comConta(s) {
    const ps = s.split(/\$([^$]+)\$/), nm = (ps.length - 1) / 2;
    if (nm === 1 && /\\frac/.test(ps[1])) {
      if (!ps[0].trim()) { const m = ps[2].match(/^\s*([:;,.])\s*(.*)$/); return `<p class="t conta">${tex(ps[1])}${m ? `<span class="pont">${m[1]}</span>` : ''}</p><p class="t">${m ? m[2] : ps[2]}</p>`; }
      if (!ps[2].trim()) return `<p class="t">${ps[0]}<span class="mao">${tex(ps[1])}</span></p>`;
    }
    return `<p class="t">${ps.map((x, k) => k % 2 ? `<span class="mt">${tex(x)}</span>` : k === 0 && nm > 1 && /:\s*$/.test(x) && x.trim().split(/\s+/).length >= 3 ? x.replace(/\s+$/, '') + '<br>' : x).join('')}</p>`;
  }

  // ---------- figura do tópico: a barra de 1 inteiro em 12 partes ----------
  function figBarras(W) {
    const cel = W >= 380 ? 22 : 17, x0 = 62, larg = 12 * cel, xr = x0 + larg + 10, y = (j) => 22 + PAUTA * j;
    const fracS = (x, j, a, b) => `<g data-frac><text x="${x}" y="${y(j) - 4}" class="b-mao">${a}</text><line x1="${x - 10}" y1="${y(j) + .5}" x2="${x + 10}" y2="${y(j) + .5}" class="b-fr"/><text x="${x}" y="${y(j) + 22}" class="b-mao">${b}</text></g>`;
    const barra = (j, cores, dir) => {
      let h = `<rect x="${x0}" y="${y(j) - cel}" width="${larg}" height="${cel}" class="b-cel"/>`, k0 = 0;
      for (const [n, cl] of cores) { h += `<rect x="${x0 + k0 * cel}" y="${y(j) - cel}" width="${n * cel}" height="${cel}" class="${cl}"/>` + (cl === 'b-b' ? `<rect x="${x0 + k0 * cel}" y="${y(j) - cel}" width="${n * cel}" height="${cel}" fill="url(#hach)"/>` : ''); k0 += n; }
      const pint = cores[0][1] === 'b-um' ? 0 : k0; for (let k = 1; k < 12; k++) h += `<line x1="${x0 + k * cel}" y1="${y(j) - cel}" x2="${x0 + k * cel}" y2="${y(j)}" class="${k < pint ? 'b-div' : 'b-div v'}"/>`;
      return h + `<rect x="${x0}" y="${y(j) - cel}" width="${larg}" height="${cel}" class="b-borda"/><text x="${xr}" y="${y(j)}" class="b-t">${dir}</text>`;
    };
    return `<svg class="barras" width="${W}" height="330" viewBox="0 0 ${W} 330" role="img" aria-label="${TP.figura_descricao}">
      <defs><pattern id="hach" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" class="b-risco"/></pattern></defs>
      <text x="0" y="${y(0)}" class="b-rot">1 inteiro em 12 partes iguais</text>
      <text x="30" y="${y(1)}" class="b-mao">1</text>${barra(1, [[12, 'b-um']], '12 de 12')}
      ${fracS(30, 3, 1, 2)}${barra(3, [[6, 'b-a']], '6 de 12')}
      ${fracS(30, 5, 1, 3)}${barra(5, [[4, 'b-b']], '4 de 12')}
      ${fracS(30, 7, 1, 4)}${barra(7, [[3, 'b-c']], '3 de 12')}
      <text x="0" y="${y(9)}" class="b-rot">A soma, parte por parte</text>
      <text x="0" y="${y(10)}" class="b-t b-ini">soma</text>${barra(10, [[6, 'b-a'], [4, 'b-b']], '10 de 12')}
    </svg>`;
  }

  // ---------- TELA: tópico sem lição ----------
  function vTopico() {
    const q = TP.questoes, idx = TP.vizinhos.findIndex((v) => v.id === TP.id);
    const A = `<div class="bl cola"><p class="t rot">O essencial, em ${TP.pontos.length} pontos</p></div>` + TP.pontos.map((p, k) => `<div class="bl pto"><p class="t pn">${k + 1}</p><div class="pc">${comConta(p)}</div></div>`).join('');
    const Bc = `<div class="bl">${figBarras(colB())}<p class="t conta soma">${fr(1, 2)} + ${fr(1, 3)} = ${fr(10, 12)} = <span class="res">${fr(5, 6)}</span></p></div>` + cuidado(comConta(TP.pegadinha).replace(/^<p class="t">|<\/p>$/g, ''));
    const C = `<div class="bl"><p class="t rot">Questões deste conteúdo</p><p class="t"><b class="gr">${q.total}</b> questões no site</p>${niveis(q)}<p class="t lap">${q.provas.join('\u00a0· ')}</p></div>` +
      `<div class="bl"><p class="t rot">Tópicos de ${TP.capitulo}</p>${TP.vizinhos.map((v) => `<p class="t it${v.id === TP.id ? ' aqui' : ''}"><i class="pt"></i>${v.titulo}${v.id === TP.id ? '<small>você está aqui</small>' : ''}</p>`).join('')}</div>` +
      `<div class="bl palp" data-opc="1"><label class="t rot" for="nota">Sua anotação</label><div class="palp-c">${LAPIS}<textarea id="nota" class="linhas curta" data-livre rows="3" maxlength="240" placeholder="Escreva com as suas palavras">${esc(E.nota || '')}</textarea></div></div>`;
    return {
      migalha: TP.titulo, cap: TP.capitulo, mini: { n: TP.vizinhos.length, at: idx, rot: `Tópico <b>${idx + 1}</b> de ${TP.vizinhos.length}` },
      tit: TP.titulo, deck: 'O resumo deste tópico. A lição em passos ainda está sendo escrita.',
      corpo: `<div class="cols"><div class="col">${A}</div><div class="col">${Bc}</div><div class="col">${C}</div></div>`,
      pe: `<button class="bt-ir" data-livre data-acao="lido" aria-pressed="${E.lido === 'lido'}">Marcar como lido</button><button class="bt-2" data-livre data-acao="rever" aria-pressed="${E.lido === 'rever'}">Marcar para rever</button>` +
        `<p class="t empurra lap">Depois vem: <a class="lk" href="#" data-parado>${TP.proximo.titulo}</a></p>`,
    };
  }

  // ---------- TELA: mapa do capítulo ----------
  function vMapa() {
    const ini = Math.max(0, E.estado.findIndex((s) => s !== 'ok')), ok = E.estado.filter((s) => s === 'ok').length, b = B[ini];
    const A = `<div class="bl"><p class="t rot">Resumo</p><p class="t">${L.resumo}</p></div>` +
      `<div class="bl"><p class="t rot cor">${ok ? 'Continue por aqui' : 'Comece por aqui'}</p><div class="comeco"><p class="t n1">${ini + 1}</p><div><p class="t ct">${b.titulo}</p><p class="t lap">${b.pergunta}</p></div></div></div>`;
    const Bc = lista('Antes você precisa saber', L.antes) + lista('Depois vem', L.depois) +
      `<div class="bl" data-opc="1" data-errei><p class="t rot">Errou uma questão?</p><p class="t lap">O mapa acende o caminho até a parada da sua dúvida.</p><button class="bt-2 col-bt" data-livre data-parado>Errei uma questão</button></div>`;
    const C = naProva() + `<div class="bl" data-opc="2"><p class="t rot">Seu caminho</p><p class="t"><b class="gr">${ok}</b> de ${NB} paradas entendidas</p></div>`;
    return {
      migalha: L.titulo, cap: L.capitulo, mini: { n: NB, at: -1, rot: `<b>${NB}</b> paradas` },
      tit: L.titulo, deck: D.licao_extra.resumo_curto,
      corpo: `<div class="caminho" id="caminho" data-ini="${ini}"></div><div class="vz"></div><div class="cols">` + `<div class="col">${A}</div><div class="col">${Bc}</div><div class="col">${C}</div></div>`,
      pe: `<button class="bt-ir" data-livre data-ir="${ini}">${ok ? 'Continuar' : 'Começar pelo começo'} ${SETA}</button><p class="t tecla"><kbd>Enter</kbd></p><button class="bt-2 pe-errei" data-livre data-parado hidden>Errei uma questão</button><p class="t empurra lap">Parada ${ini + 1} de ${NB}: ${b.titulo}</p>`,
    };
  }
  function caminho() { // o caminho das paradas: os números e os nomes sentam nas linhas; o fio é reto, como traçado à régua
    const c = $('#caminho'); if (!c) return; const W = c.clientWidth, rr = 23, fimW = 78, slot = (W - 2 * rr - fimW) / NB, ini = +c.dataset.ini;
    const pos = (k) => ({ x: rr + k * slot, y: k % 2 ? 45 : 135 }); let h = '', fio = '';
    for (let k = 0; k <= NB; k++) {
      const { x, y } = pos(k), alto = k % 2 === 1, fim = k === NB, cls = fim ? 'fim' : k === ini ? 'ini' : E.estado[k] === 'ok' ? 'ok' : E.estado[k] === 'depois' ? 'dep' : '';
      h += `<button class="no ${cls}" data-livre ${fim ? 'data-parado' : `data-ir="${k}"`} style="left:${x - rr}px;top:${y - rr}px" aria-label="${fim ? 'Confira se entendeu' : `Parada ${k + 1}: ${B[k].titulo}`}">${fim ? '' : k + 1}</button>`;
      // o nome vai até perto da bola seguinte da mesma faixa, sem encostar nela (folga de pelo menos 12px)
      const esq = x + rr + (cls === 'ini' ? 15 : 10), larg = fim ? fimW - 14 : Math.min(x + 2 * slot - rr - 12 - esq, W - esq - 4);
      h += `<div class="no-r ${alto ? 'cima ' : ''}${cls}" style="left:${esq}px;top:${alto ? 0 : 120}px;width:${larg}px"><p class="t no-t">${fim ? 'Confira' : B[k].titulo}</p></div>`;
      if (k < NB) { const b = pos(k + 1), dx = b.x - x, dy = b.y - y, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, f = rr + 7, x1 = x + ux * f, y1 = y + uy * f, x2 = b.x - ux * f, y2 = b.y - uy * f, mx = (x1 + x2) / 2 + ux * 4, my = (y1 + y2) / 2 + uy * 4, a = 6;
        fio += `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}"/><path class="ponta" d="M${(mx - ux * a - uy * a * .7).toFixed(1)},${(my - uy * a + ux * a * .7).toFixed(1)} L${mx.toFixed(1)},${my.toFixed(1)} L${(mx - ux * a + uy * a * .7).toFixed(1)},${(my - uy * a - ux * a * .7).toFixed(1)}"/>`; }
    }
    c.innerHTML = `<svg class="fio" aria-hidden="true">${fio}</svg>` + h;
    // nome que quebraria em 3 linhas ganha a largura que falta (até 6px da bola seguinte)
    $$('.no-r', c).forEach((r) => { const t = $('.no-t', r), rg = document.createRange(); rg.selectNodeContents(t); if (new Set([...rg.getClientRects()].map((x) => Math.round(x.top))).size > 2) r.style.width = parseFloat(r.style.width) + 6 + 'px'; });
  }

  // ---------- TELA: parada (passo a passo ou seção inteira) ----------
  function exemplo(b, ate) {
    const ex = b.exemplo; let h = `<div class="bl ex"><p class="t rot cor">Exemplo resolvido</p><p class="t ex-en">${X(ex.enunciado)}</p>`;
    ex.passos.slice(0, ate).forEach((p, k) => { h += `<div class="ex-p${k === ate - 1 && !E.tudo && E.passo < passosDe(b) ? ' novo' : ''}"><p class="t ex-faz"><span class="bola">${k + 1}</span>${X(p.faz)}</p><p class="t conta">${X(p.conta)}</p></div>`; });
    if (ate >= ex.passos.length) h += `<div class="ex-r"><p class="t rot">Resposta</p><p class="t conta resp"><span>${X(ex.resposta)}</span></p></div>`;
    return h + '</div>';
  }
  function tabela(b, x) {
    const t = b.tabela; return `<div class="bl tab" style="--n:${t.cab.length - 1}"${at(0, x)}>${t.cab.map((c, k) => `<p class="t th${k ? '' : ' rh'}">${X(c) || '&nbsp;'}</p>`).join('')}<i class="sep"></i>${t.lin.map((l) => l.map((c, k) => `<p class="t${k ? '' : ' rh'}">${X(c)}</p>`).join('')).join('')}</div>`;
  }
  const estadoParada = () => { const b = B[E.i], nPar = b.texto.length, ex = b.exemplo, nEx = ex ? ex.passos.length : 0, total = passosDe(b);
    const p = E.tudo ? total : Math.min(E.passo, total), fim = p >= total;
    return { b, nPar, ex, nEx, total, p, fim, pars: fim ? nPar : Math.min(nPar, p - 1), exs: fim ? nEx : Math.max(0, Math.min(nEx, p - 1 - nPar)), abre: p === 1 && !fim }; };
  function vParada() {
    const { b, nPar, ex, nEx, total, p, fim, pars, exs, abre } = estadoParada();
    const anterior = (opc, x) => E.i === 0 ? lista('Antes você precisa saber', L.antes, opc, x) : `<div class="bl"${at(opc, x)}><p class="t rot">Da parada ${E.i}, guarde</p><p class="t">${X(B[E.i - 1].guarde)}</p></div>`;
    const depois = (opc, x) => E.i < NB - 1 ? `<div class="bl"${at(opc, x)}><p class="t rot">Depois desta parada</p><p class="t it"><i class="pt"></i><span class="id">${E.i + 2}</span>${B[E.i + 1].titulo}</p><p class="t lap it">${B[E.i + 1].pergunta}</p></div>` : '';
    const palp = (rot, ph, opc, curta) => `<div class="bl palp"${at(opc)}><label class="t rot" for="palpite">${rot}</label><div class="palp-c">${LAPIS}<textarea id="palpite" class="linhas${curta ? ' curta' : ''}" data-livre rows="${curta ? 3 : 4}" maxlength="320" placeholder="${ph}">${esc(E.palpite[E.i] || '')}</textarea></div></div>`;
    const formula = () => b.formula ? `<div class="bl" data-x="formula"><p class="t rot cor">Fórmula</p><p class="t form"><span>${X(b.formula)}</span></p></div>` : '';
    const par = () => `<div class="bl">${b.texto.slice(0, pars).map((t, k) => `<p class="t par${k ? ' seg' : ''}${!fim && k === pars - 1 && !exs ? ' novo' : ''}" data-par="${k}">${(E.marcas[E.i] || {})[k] || X(t)}</p>`).join('')}</div>`;
    let A, C = '';
    if (abre) { // 1.º passo: só a pergunta, em letra grande, e o palpite
      A = `<div class="bl perg-fio"><p class="t perg">${b.pergunta}</p></div><div class="bl"><p class="t lap">Pense um instante. A resposta vem em seguida.</p></div>` +
        palp('Escreva o que você acha (opcional)', 'Seu palpite, nas linhas do bloco', 0, false) + anterior(2, 0) + (E.i > 0 ? lista('Antes você precisa saber', L.antes, 1, 0) : '');
      const partes = [['A pergunta', 'aqui'], [`A explicação, em ${nPar} ${nPar > 1 ? 'partes' : 'parte'}`, '']]; if (ex) partes.push([`Um exemplo resolvido à mão, em ${nEx} passos`, '']); partes.push(['A frase para guardar', '']);
      C = `<div class="bl"><p class="t rot">O que vem nesta parada</p>${partes.map(([t, c]) => `<p class="t it ${c}"><i class="pt"></i>${t}</p>`).join('')}</div>` + naProva(3, 0) + depois(1, 0);
    } else if (!fim) { // passo a passo: a pergunta sobe para o alto da coluna A; o que ainda não chegou é trocado pelo que já existe
      A = `<div class="bl pq-fio"><p class="t pq">${b.pergunta}</p></div>` + par() +
        palp(E.palpite[E.i] ? 'Seu palpite' : 'Escreva o que você acha (opcional)', 'O que você acha? Ainda dá tempo.', 3, true) + anterior(2, 0) + (E.i > 0 ? lista('Antes você precisa saber', L.antes, 1, 0) : '');
      if (pars >= nPar) C += formula() + (b.tabela ? tabela(b, 'tabela') : '');
      if (ex && exs > 0) C += exemplo(b, exs);
      const exAqui = exs > 0;
      C += `<div class="bl" data-opc="2"><p class="t rot">O que vem nesta parada</p><p class="t it feito"><i class="pt"></i>A pergunta</p>` +
        (exAqui ? `<p class="t it feito"><i class="pt"></i>A explicação, em ${nPar} ${nPar > 1 ? 'partes' : 'parte'}</p>` : `<p class="t it aqui"><i class="pt"></i>A explicação: parte ${pars} de ${nPar}</p>`) +
        (ex ? (exAqui ? `<p class="t it aqui"><i class="pt"></i>O exemplo: passo ${exs} de ${nEx}</p>` : `<p class="t it"><i class="pt"></i>Um exemplo resolvido à mão, em ${nEx} passos</p>`) : '') +
        `<p class="t it"><i class="pt"></i>A frase para guardar</p></div>` + naProva(3, 0) + depois(1, 0);
    } else { // fecho (ou seção inteira): os blocos com data-x são repartidos pelas três colunas em arranja()
      A = par();
      C = formula() + (b.tabela ? tabela(b, 'tabela') : '') + (ex ? exemplo(b, exs) : '') + guarde(b, 'guarde') + (b.cuidado ? cuidado(X(b.cuidado), 'cuidado') : '');
      if (E.palpite[E.i]) C += `<div class="bl"${at(5, 'palpite')}><p class="t rot">Você tinha escrito</p><p class="t escrito">${esc(E.palpite[E.i])}</p></div>`;
      C += naProva(4, 'prova');
      C += `<div class="bl"${at(3, 'viz')}><p class="t rot">${E.i > 0 ? 'Antes e depois' : 'Depois desta parada'}</p>` + (E.i > 0 ? `<p class="t it"><i class="pt"></i><span class="id">${E.i}</span><a class="lk cinza" href="#" data-ir="${E.i - 1}">${B[E.i - 1].titulo}</a></p>` : '') +
        (E.i < NB - 1 ? `<p class="t it"><i class="pt"></i><span class="id">${E.i + 2}</span><a class="lk cinza" href="#" data-ir="${E.i + 1}">${B[E.i + 1].titulo}</a></p>` : `<p class="t it"><i class="pt"></i>Confira se entendeu</p>`) + '</div>';
      C += anterior(2, 'antes');
      C += `<div class="bl palp"${at(1, 'nota')}><label class="t rot" for="nota">Sua anotação</label><div class="palp-c">${LAPIS}<textarea id="nota" class="linhas curta" data-livre rows="3" maxlength="240" placeholder="Escreva com as suas palavras">${esc(E.notas[E.i] || '')}</textarea></div></div>`;
    }
    const Bc = `<div class="bl fig"><p class="t cap">Arraste o ponto P.</p><button class="bt-mini" data-livre data-acao="tocar">Tocar de novo</button><div id="ciclo" data-cena="${b.cena}"></div></div>`;
    const trilho = Array.from({ length: total }, (_, k) => `<i class="${k + 1 === p ? 'a' : k + 1 < p ? 'f' : ''}"></i>`).join('');
    return {
      migalha: L.titulo, cap: L.capitulo, mini: { n: NB, at: E.i, rot: `Parada <b>${E.i + 1}</b> de ${NB}` },
      tit: `<span class="num">${d2(E.i + 1)}</span>${b.titulo}`, deck: abre ? '' : b.pergunta, deckOculto: !fim && !abre,
      corpo: `<div class="cols"><div class="col">${A}</div><div class="col">${Bc}</div><div class="col">${C}</div></div>`,
      pe: fim
        ? `<button class="bt-ir" data-livre data-acao="entendi">Entendi ${SETA}</button>` + (E.tudo ? `<button class="bt-2" data-livre data-acao="passos">Voltar ao passo a passo</button>` : `<button class="bt-2" data-livre data-acao="ainda">Ainda não</button>`) + `<p class="t tecla">${TECLAS}</p>` + (E.i < NB - 1 ? `<p class="t empurra lap">Depois: ${E.i + 2}. ${B[E.i + 1].titulo}</p>` : '')
        : `<button class="bt-ir" data-livre data-acao="avanca">Continuar ${SETA}</button><p class="t tecla">${TECLAS}</p><p class="t passo"><span class="trilho" aria-hidden="true">${trilho}</span>passo ${p} de ${total}</p><p class="t empurra"><button class="lk cinza" data-acao="tudo">ver a seção inteira</button></p>`,
    };
  }

  // ---------- lombada, abas e topo ----------
  function lombada(v) {
    const m = v.mini; let mini = '';
    if (m.n) { const w = m.n * 13 + 2, pt = (k) => [8 + k * 13, k % 2 ? 11 : 21]; let d = ''; for (let k = 0; k < m.n; k++) d += (k ? 'L' : 'M') + pt(k).join(',');
      mini = `<svg class="mini" width="${w}" height="30" viewBox="0 0 ${w} 30" aria-hidden="true"><path d="${d}"/>${Array.from({ length: m.n }, (_, k) => `<circle cx="${pt(k)[0]}" cy="${pt(k)[1]}" r="${k === m.at ? 4.5 : 3}" class="${k === m.at ? 'at' : E.tela !== 'topico' && E.estado[k] === 'ok' ? 'ok' : ''}"/>`).join('')}</svg>`; }
    U.lomb.innerHTML = `<p class="t lomb-cap">${v.cap}</p><div class="lomb-dir">${mini}<p class="t lomb-fol">${m.rot}</p></div>`;
  }
  function abas() {
    if (E.tela === 'topico') { U.abas.innerHTML = `<button class="aba txt" aria-current="true"><span>Resumo</span></button>`; return; }
    U.abas.innerHTML = `<button class="aba txt" data-ir="mapa" aria-current="${E.tela === 'mapa'}"><span>Mapa</span></button><i class="aba-sep"></i>` +
      B.map((b, k) => `<button class="aba${E.estado[k] === 'ok' ? ' ok' : E.estado[k] === 'depois' ? ' dep' : ''}" data-ir="${k}" aria-current="${E.tela === 'parada' && E.i === k}" aria-label="Parada ${k + 1}: ${b.titulo}">${k + 1}<span class="dica">${b.titulo}</span></button>`).join('') +
      `<i class="aba-sep"></i><button class="aba txt" data-parado><span>Confira</span></button><button class="aba txt" data-parado><span>Véspera</span></button>`;
  }

  // ================= ARRUMAÇÃO DA FOLHA =================
  // Regra do dono: nenhuma coluna com mais de 5 pautas vazias seguidas, e nada que importa abaixo da dobra.
  // 1) o que é obrigatório (texto, figura, fórmula, exemplo, Guarde, Cuidado) tem de caber; 2) uma pauta livre depois do título,
  // se couber; 3) os blocos que enchem (data-opc) entram por ordem de importância onde couberem; 4) se ainda assim a folha
  // precisar rolar (janela baixa), nenhum bloco é cortado pela dobra: ele desce inteiro para depois dela.
  const altCol = (c) => { let fim = 0; for (const e of c.children) if (!e.hidden && e.offsetHeight) fim = Math.max(fim, e.offsetTop + e.offsetHeight); return Math.round(fim / PAUTA); };
  const disp = (cols) => Math.round((U.rola.getBoundingClientRect().top + U.rola.clientHeight - cols.getBoundingClientRect().top) / PAUTA);
  const novaFig = (el, R, cena) => { if (fig) fig.para(); el.innerHTML = ''; fig = Ciclo.cria(el, { R, cena }); return fig; };
  // piso: na parada dos ângulos notáveis, os doze rótulos só ficam claros com raio de 120 ou mais; o raio 90 fica para quando nada mais couber
  const raios = (piso = 0) => { const cb = colB(), rs = [150, 120, 90].filter((r) => Ciclo.larg(r) <= cb && r >= piso); return rs.length ? rs : [90]; };
  const PREF = { formula: ['C', 'A'], tabela: ['C', 'A'], guarde: ['C', 'B', 'A'], cuidado: ['C', 'A', 'B'] }, TOPO = new Set(['formula', 'tabela']);

  // parada (passo a passo, fecho e seção inteira): escolhe o raio da figura, a coluna de cada bloco que pode mudar de lugar
  // (fórmula e tabela; no fecho também Guarde e Cuidado) e, se o exemplo não couber na coluna C, onde ele começa: embaixo da
  // figura (o enunciado e os primeiros passos), continuando no alto da C. Testa todas as combinações (são poucas) e fica com a
  // que cabe, sem dividir o exemplo se der, com a maior figura e mexendo menos.
  function arranjaParada(A, Bc, C, xs, fecho, piso) {
    const av = disp(A.parentElement), el = $('#ciclo'), cena = el.dataset.cena;
    $$('.ex-cont', U.pag).forEach((e) => e.remove());
    const exA = $('.ex-a', Bc), ex = $('.bl.ex:not(.ex-a)', C); if (exA) { if (ex) ex.prepend(...exA.children); exA.remove(); }
    $$('[data-opc]', U.pag).forEach((e) => { if (!e.dataset.x) e.hidden = true; });
    xs.forEach((x) => { x.hidden = false; C.appendChild(x); }); const hh = new Map(xs.map((x) => [x, Math.round(x.offsetHeight / PAUTA)])); xs.forEach((x) => x.remove());
    const filhos = ex ? [...ex.children] : [], hk = filhos.map((f) => Math.round(f.offsetHeight / PAUTA)), soma0 = (i, j) => hk.slice(i, j).reduce((p, q) => p + q, 0);
    const a0 = altCol(A), c0 = altCol(C), req = xs.filter((x) => PREF[x.dataset.x]), cortes = [0];
    for (let k = 2; k < filhos.length; k++) cortes.push(k);
    const combos = req.reduce((acc, x) => acc.flatMap((c) => PREF[x.dataset.x].map((k) => [...c, k])), [[]]);
    let best = null;
    for (const R of raios(piso)) for (const corte of cortes) for (const combo of combos) {
      if (corte && req.some((x, i) => combo[i] === 'C' && TOPO.has(x.dataset.x))) continue; // exemplo dividido: nada entre as duas partes
      const u = { A: a0, B: Ciclo.linhas(R, cena), C: 0 }, soma = (k, h) => { if (h) u[k] = u[k] ? u[k] + 1 + h : h; };
      req.forEach((x, i) => { if (combo[i] === 'C' && TOPO.has(x.dataset.x)) soma('C', hh.get(x)); });
      if (corte) { soma('B', soma0(0, corte)); soma('C', soma0(corte) + 1); } else soma('C', c0); // (+1: o rótulo "Exemplo resolvido" se repete no alto da C)
      req.forEach((x, i) => { if (!(combo[i] === 'C' && TOPO.has(x.dataset.x))) soma(combo[i], hh.get(x)); });
      const k = { R, corte, combo, over: Math.max(0, u.A - av) + Math.max(0, u.B - av) + Math.max(0, u.C - av), moves: combo.filter((c, i) => c !== PREF[req[i].dataset.x][0]).length, max: Math.max(u.A, u.B, u.C) };
      const cmp = best ? (k.over - best.over) || ((k.corte > 0) - (best.corte > 0)) || (best.R - k.R) || (k.moves - best.moves) || (k.max - best.max) : -1;
      if (cmp < 0) best = k;
    }
    novaFig(el, best.R, cena);
    if (best.corte) { const parte = document.createElement('div'); parte.className = 'bl ex ex-a'; parte.append(...filhos.slice(0, best.corte)); Bc.appendChild(parte);
      const rot = document.createElement('p'); rot.className = 't rot cor ex-cont'; rot.textContent = 'Exemplo resolvido'; ex.prepend(rot); }
    const col = { A, B: Bc, C }, topo = [], ref = $(':scope > [data-opc]', A);
    req.forEach((x, i) => { const k = best.combo[i]; if (k === 'C' && TOPO.has(x.dataset.x)) topo.push(x); else if (k === 'A' && TOPO.has(x.dataset.x)) A.insertBefore(x, ref); else col[k].appendChild(x); });
    topo.reverse().forEach((x) => C.prepend(x));
    return { ok: altCol(A) <= av && altCol(Bc) <= av && altCol(C) <= av, av, opt: fecho ? xs.filter((x) => !PREF[x.dataset.x]) : [] };
  }
  // tópico e mapa: o obrigatório é tudo o que não tem data-opc
  function arranjaGeral(cols) {
    $$('[data-opc]', U.pag).forEach((e) => { e.hidden = true; }); const av = disp(cols);
    return { ok: $$(':scope > .col', cols).every((c) => altCol(c) <= av), av };
  }
  // reserva: na janela baixa, a última linha das colunas fica livre quando dá (o pé respira, como em 1440); se isso abrir um
  // vão de mais de 5 pautas numa coluna, desenha() arruma de novo sem a reserva
  function arranja(reserva = 0) {
    const cols = $('.cols', U.pag); if (!cols) return; const [A, Bc, C] = $$(':scope > .col', cols), esp = $('.esp', U.pag), pq = $('.pq-fio', A), deck = $('.lt .deck', U.pag);
    const modo = E.tela !== 'parada' ? 'geral' : estadoParada().fim ? 'fecho' : 'passo', xs = modo === 'geral' ? [] : $$('[data-x]', C);
    // tentativas, da melhor para a pior. Primeiro tudo o que guarda a pauta livre depois do título: parágrafos com uma linha
    // entre eles; apertados (recuo, sem a linha); no passo a passo, a pergunta volta para a linha do título (como no fecho).
    // Só então sem a pauta livre, e aí, no passo a passo, a pergunta fica sempre na linha do título: a letra grande dela
    // logo embaixo do título encostaria nele.
    const tent = pq ? [[true, false, true], [true, true, true], [true, false, false], [true, true, false], [false, false, false], [false, true, false]]
      : [[true, false, true], [true, true, true], [false, false, true], [false, true, true]];
    U.pag.classList.remove('aperta'); let r; const pisos = modo !== 'geral' && $('#ciclo').dataset.cena === 'notaveis' ? [120, 0] : [0];
    volta: for (const piso of pisos) for (const [comEsp, aperta, comPq] of tent) {
      if (aperta && modo === 'geral') continue;
      esp.hidden = !comEsp; U.pag.classList.toggle('aperta', aperta); if (pq) { pq.hidden = !comPq; if (deck) deck.hidden = comPq; }
      r = modo === 'geral' ? arranjaGeral(cols) : arranjaParada(A, Bc, C, xs, modo === 'fecho', piso); if (r.ok) break volta;
    }
    const av = r.av, lim = av - reserva; E.av = av; U.pag.classList.toggle('sem-esp', esp.hidden);
    // os blocos que enchem: no fecho, cada um vai para a coluna com mais espaço; nas outras telas, ficam na coluna deles
    if (modo === 'fecho') {
      r.opt.sort((p, q) => q.dataset.opc - p.dataset.opc).forEach((x) => {
        x.hidden = false; const ordem = [A, Bc, C].sort((p, q) => altCol(p) - altCol(q));
        for (const c of ordem) { c.appendChild(x); if (altCol(c) <= lim) return; x.remove(); }
      });
    } else {
      // primeiro os que são da coluna (o palpite, "O que vem nesta parada", a anotação...); depois os que podem mudar de coluna:
      // ficam na coluna deles, mas a coluna B (a da figura) pega o primeiro que couber se tiver 4 pautas livres ou mais
      [A, Bc, C].forEach((c) => { $$(':scope > [data-opc]:not([data-mv])', c).sort((p, q) => q.dataset.opc - p.dataset.opc).forEach((e) => { e.hidden = false; if (altCol(c) > lim) e.hidden = true; }); });
      const mv = $$('[data-mv]', cols).sort((p, q) => q.dataset.opc - p.dataset.opc);
      // (quem não sai do lugar volta exatamente para onde estava: a ordem dos blocos na coluna não muda)
      mv.forEach((x) => { const casa = x.parentElement, prox = x.nextSibling; x.hidden = false; if (altCol(casa) <= lim) return;
        for (const c of [A, Bc, C].filter((k) => k !== casa).sort((p, q) => altCol(p) - altCol(q))) { c.appendChild(x); if (altCol(c) <= lim) return; }
        casa.insertBefore(x, prox); x.hidden = true; });
      // a coluna B com folga pega um deles: um que não coube, ou um que pode sair da coluna dele sem deixá-la vazia demais
      if (lim - altCol(Bc) >= 4) for (const x of [...mv.filter((m) => m.hidden), ...mv.filter((m) => !m.hidden && m.parentElement !== Bc)]) {
        const casa = x.parentElement, prox = x.nextSibling, eraOculto = x.hidden; x.hidden = false; Bc.appendChild(x);
        if (altCol(Bc) <= lim && (eraOculto || lim - altCol(casa) <= 5)) break;
        casa.insertBefore(x, prox); x.hidden = eraOculto;
      }
    }
    // a figura respira (uma pauta acima dela e uma acima da legenda) quando a coluna B tem folga
    const fg = $('.fig', Bc); if (fg) fg.classList.toggle('solta', av - altCol(Bc) >= 3 && lim - altCol(Bc) >= 2);
    // mapa: sem lugar para "Errou uma questão?" na coluna, o botão vai para o pé
    const er = $('[data-errei]', U.pag), per = $('.pe-errei', U.pe); if (per) per.hidden = !(er && er.hidden);
    // janela baixa: o que passar da dobra desce inteiro para depois dela, e "Ver o resto" leva a folha até um começo de linha
    E.resto = 0; if (U.rola.scrollHeight - U.rola.clientHeight > 8) { quebra([A, Bc, C], av); resto(cols, av); }
    return Math.max(...[A, Bc, C].map((c) => av - altCol(c))); // a maior sobra no pé de uma coluna (para a reserva)
  }
  // a tinta de um elemento: cada linha de texto (a caixa da letra), as frações, as raízes, os sinais e os desenhos. A raiz e o
  // alto da letra à mão passam alguns pixels da caixa do bloco, por isso a dobra olha a tinta e não só a caixa.
  const TINTA = 'svg.rz-s, svg.gl, .fr > span, svg line, svg circle, svg path, svg rect, .palp-c, button, textarea';
  function tinta(el) {
    let t = Infinity, b = -Infinity; const add = (r) => { if (r.width >= 1 && r.height >= 1) { t = Math.min(t, r.top); b = Math.max(b, r.bottom); } };
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { if (!n.nodeValue.trim() || n.parentElement.closest('[hidden]')) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) add(r); }
    for (const e of el.querySelectorAll(TINTA)) if (!e.closest('[hidden]') && getComputedStyle(e).display !== 'none') add(e.getBoundingClientRect());
    return { t, b };
  }
  function quebra(cols, av) {
    const F = av * PAUTA;
    for (const c of cols) {
      const topoC = c.getBoundingClientRect().top, y = (e) => Math.round((e.getBoundingClientRect().top - topoC) / PAUTA) * PAUTA;
      // cortado: a caixa passa da dobra, ou começa logo depois dela mas a tinta sobe por cima dela
      const corta = (e, t, b) => { if (t < F && b > F) return true; if (t < F - PAUTA || t > F + PAUTA) return false; const k = tinta(e); return k.t - topoC < F - .5 && k.b - topoC > F + .5; };
      for (const bl of [...c.children]) {
        if (bl.hidden || !bl.offsetHeight) continue; const t = y(bl), b = t + Math.round(bl.offsetHeight / PAUTA) * PAUTA;
        if (!corta(bl, t, b)) continue;
        let alvo = bl, ta = t;
        if (b - t > 6 * PAUTA) { // bloco alto: desce só a peça que a dobra cortaria (um passo do exemplo, uma linha com fração)
          alvo = null; const pecas = [...bl.children].filter((e) => !e.hidden && e.offsetHeight);
          for (const [k, e] of pecas.entries()) { const te = y(e), be = te + Math.round(e.offsetHeight / PAUTA) * PAUTA; if (corta(e, te, be)) { alvo = k === 1 && pecas[0].matches('.rot') ? bl : e; ta = alvo === bl ? t : te; break; } }
          if (!alvo || F - ta > 6 * PAUTA) continue;
        }
        // desce até a dobra; se a tinta ainda subir por cima dela, mais uma pauta
        let d = Math.max(0, F - ta); const k = tinta(alvo); if (k.t - topoC + d < F - .5) d += PAUTA;
        alvo.style.marginTop = (parseFloat(getComputedStyle(alvo).marginTop) || 0) + d + 'px'; break;
      }
    }
  }
  // "Ver o resto": a folha anda até um começo de linha (o olho fica parado em cima) e para onde nenhum texto fica cortado no
  // alto. Fica com a menor rolagem que mostra o resto inteiro, então o fim do conteúdo chega perto do pé (sem folha vazia
  // embaixo); se ali um texto, uma fração ou um campo seria cortado, desce de linha em linha, no máximo até a dobra. O desenho
  // da figura (traços e rótulos dele) pode passar por baixo do olho: rolar é o próprio gesto de esconder o que está em cima. A folha ganha embaixo as
  // linhas que faltarem para essa rolagem existir.
  function resto(cols, av) {
    const O = E.olho, vis = PAUTA * (E.L + 1), topo = U.pag.getBoundingClientRect().top, F = Math.round(cols.getBoundingClientRect().top - topo) + av * PAUTA;
    let fim = 0; for (const c of $$(':scope > .col', cols)) for (const e of c.children) if (!e.hidden && e.offsetHeight) fim = Math.max(fim, e.getBoundingClientRect().bottom - topo);
    const caixas = [], FIG = '.ciclo > svg *, svg.barras *'; const tw = document.createTreeWalker(U.pag, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { if (!n.nodeValue.trim() || n.parentElement.closest('[hidden]') || n.parentElement.matches(FIG)) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) caixas.push([r.top - topo, r.bottom - topo]); }
    for (const e of U.pag.querySelectorAll(TINTA)) if (!e.closest('[hidden]') && !e.matches(FIG) && getComputedStyle(e).display !== 'none') { const r = e.getBoundingClientRect(); if (r.height >= 1) caixas.push([r.top - topo, r.bottom - topo]); }
    const corta = (y) => caixas.some(([a, b]) => a < y - .5 && b > y + .5);
    let s = O + PAUTA * Math.max(1, Math.ceil((fim - vis - O) / PAUTA));
    while (s < F && corta(s)) s += PAUTA; s = Math.min(s, Math.max(O + PAUTA, F)); E.resto = s;
    const falta = s + vis - U.pag.scrollHeight; if (falta > 0) { const f = document.createElement('div'); f.className = 'folga'; f.style.height = Math.ceil(falta / PAUTA) * PAUTA + 'px'; $('.pautado', U.pag).appendChild(f); }
  }
  // a fração não se separa do que está grudado nela: da pontuação ("⅚."), nem dos sinais e termos ligados por espaço que não
  // quebra ("θ = ⅔ = x,"). Num texto que pode quebrar, cada trecho entre dois espaços comuns que tem fração fica inteiro.
  function cola(raiz) {
    const caixas = new Set();
    $$('[data-frac]', raiz).forEach((f) => { if (f.closest('svg')) return; let el = f; while (el.parentElement && el.parentElement.matches('.mt,.mao,.rz')) el = el.parentElement; const c = el.parentElement; if (c && !c.closest('.nw') && getComputedStyle(c).whiteSpace !== 'nowrap') caixas.add(c); });
    for (const c of caixas) {
      for (const n of [...c.childNodes]) if (n.nodeType === 3 && / /.test(n.nodeValue)) { const partes = n.nodeValue.split(/( +)/).filter(Boolean); n.replaceWith(...partes.map((t) => document.createTextNode(t))); }
      for (const n of c.childNodes) if (n.nodeType === 1 && n.nextSibling && n.nextSibling.nodeType === 3 && /^[.,;:!?)]/.test(n.nextSibling.nodeValue)) n.classList.add('cp'); // (cp: a pontuação encosta)
      let trecho = []; const fecha = () => { if (trecho.length > 1 && trecho.some((n) => n.nodeType === 1 && (n.matches('[data-frac]') || n.querySelector('[data-frac]')))) { const w = document.createElement('span'); w.className = 'nw'; trecho[0].before(w); w.append(...trecho); } trecho = []; };
      for (const n of [...c.childNodes]) { if ((n.nodeType === 3 && /^ +$/.test(n.nodeValue)) || (n.nodeType === 1 && n.matches('br'))) fecha(); else trecho.push(n); }
      fecha(); c.normalize();
    }
  }
  // item de lista com número ("5 Seno e cosseno..."): se o nome quebrar, a 2.ª linha começa embaixo do nome, não do número
  // (recuo pendente do tamanho do número). Na mesma lista, os nomes começam todos no mesmo x e os números ficam alinhados à
  // direita na mesma casa ("8" embaixo do "0" de "10").
  function recua() {
    new Set($$('.it > .id', U.pag).map((id) => id.parentElement.parentElement)).forEach((bl) => {
      const ids = $$(':scope > .it > .id', bl), ws = ids.map((id) => id.getBoundingClientRect().width), mx = Math.max(...ws), W = mx + 7;
      ids.forEach((id, k) => { const p = id.parentElement; id.style.marginLeft = mx - ws[k] + 'px'; p.style.paddingLeft = 26 + W + 'px'; p.style.textIndent = -W + 'px'; });
    });
  }
  const atualizaMais = () => { const sobra = U.rola.scrollHeight - U.rola.clientHeight; U.rola.classList.toggle('cabe', sobra <= 8); if (sobra <= 8) U.rola.scrollTop = 0; U.mais.hidden = sobra - U.rola.scrollTop < 8; U.rola.tabIndex = sobra > 8 ? 0 : -1; };
  let avT = 0; const avisa = (txt, ver) => { U.aviso.textContent = txt; clearTimeout(avT); U.aviso.classList.toggle('ver', !!ver); if (ver) avT = setTimeout(() => U.aviso.classList.remove('ver'), 1700); };

  // ---------- régua de leitura: os dois fios correm de ponta a ponta; o tom lima fica só na coluna em que o aluno lê ----------
  function faixas() { // de onde a onde vai cada coluna (do fio da margem até o meio do vão entre as colunas)
    const pr = U.pag.getBoundingClientRect(), cs = $$('.cols > .col', U.pag), m = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--margem-x')) || 44;
    if (cs.length < 3) return [[m, pr.width]]; const r = cs.map((c) => c.getBoundingClientRect()), meio = (k) => (r[k].right + r[k + 1].left) / 2 - pr.left;
    return [[m, meio(0)], [meio(0), meio(1)], [meio(1), pr.width]];
  }
  // a faixa da linha l da folha (1 = a do título), contada do alto da .pag: as faixas começam embaixo do olho (30px; 14px na
  // janela baixa), então a régua cobre sempre uma linha de texto inteira, em qualquer tamanho de janela
  const faixa = (l) => E.olho + PAUTA * (l - 1), linhaEm = (y) => Math.floor((y - E.olho) / PAUTA) + 1;
  function poeRegua(rolar) {
    let r = $('.regua', U.pag); $('#btRegua').setAttribute('aria-pressed', E.regua); document.documentElement.classList.toggle('com-regua', E.regua);
    if (!E.regua) { r && r.remove(); return; }
    const max = Math.floor((U.pag.scrollHeight - E.olho) / PAUTA); E.linha = Math.max(1, Math.min(max, E.linha));
    if (!r) { r = document.createElement('div'); r.className = 'regua'; r.setAttribute('aria-hidden', 'true'); r.innerHTML = '<i class="luz"></i><svg class="set" viewBox="0 0 14 18"><path d="M7 2v14M3.5 5.5 7 2l3.5 3.5M3.5 12.5 7 16l3.5-3.5"/></svg>'; r.style.transform = `translateY(${faixa(E.linha)}px)`; U.pag.appendChild(r); }
    const fx = faixas(), [a, b] = fx[Math.min(E.col, fx.length - 1)]; r.style.setProperty('--rl', a + 'px'); r.style.setProperty('--rw', b - a + 'px');
    r.style.transform = `translateY(${faixa(E.linha)}px)`;
    if (rolar) { const y = faixa(E.linha), v = U.rola; if (y < v.scrollTop) v.scrollTop = y; else if (y + PAUTA > v.scrollTop + v.clientHeight) v.scrollTop = y + PAUTA - v.clientHeight; }
  }
  function linhaDoMeio() { // uma linha com texto, no meio da 1.ª coluna
    const topo = U.pag.getBoundingClientRect().top, vistas = new Set();
    $$('.col:first-child .t', U.pag).forEach((p) => { if (p.closest('[hidden]')) return; const r = document.createRange(); r.selectNodeContents(p); for (const c of r.getClientRects()) if (c.width > 60 && c.height < 40) vistas.add(linhaEm(c.top + c.height / 2 - topo)); });
    const l = [...vistas].sort((a, b) => a - b); return l.length ? l[Math.floor(l.length * .55)] : 6;
  }
  function regua(on, lin) { E.regua = on; if (lin != null) { E.linha = lin; E.col = 0; } poeRegua(true); avisa(on ? 'Régua ligada: mouse ou ↑ ↓. Esc desliga.' : 'Régua desligada.', true); }

  // ---------- desenha a tela ----------
  function desenha(op = {}) {
    const v = E.tela === 'topico' ? vTopico() : E.tela === 'mapa' ? vMapa() : vParada();
    const monta = () => {
      if (fig) { fig.para(); fig = null; }
      U.pag.innerHTML = `<div class="olho"></div><div class="pautado"><div class="lt"><h1 class="t tit">${v.tit}</h1>${v.deck ? `<p class="t deck"${v.deckOculto ? ' hidden' : ''}>${v.deck}</p>` : ''}</div><div class="esp"></div>${v.corpo}</div>`;
      U.pe.innerHTML = v.pe; cola(U.pag); recua(); caminho(); U.rola.classList.remove('rolada'); U.rola.scrollTop = 0; E.alvo = null;
    };
    monta(); lombada(v); abas();
    $('#migalha').textContent = v.migalha; $('#btMateria').classList.toggle('some', E.tela === 'parada');
    document.title = `${v.migalha} · Bloco de revisão`;
    if (E.comp && arranja(1) > 5) { monta(); arranja(0); } else if (!E.comp) arranja(0);
    if (fig && op.toca) fig.cena($('#ciclo').dataset.cena);
    U.rola.scrollTop = 0; atualizaMais(); if (E.regua && E.linha < 0) E.linha = linhaDoMeio(); poeRegua();
    if (op.foco) { const alvo = $('#palpite') && E.passo === 1 ? null : $('.bt-ir', U.pe); alvo && alvo.focus({ preventScroll: true }); }
  }
  // a folha de cima levanta pelo picote e mostra a de baixo
  function vira(fn) {
    if (reduz.matches) { fn(); return; }
    $$('.voa', U.bloco).forEach((x) => x.remove());
    const velha = U.folha.cloneNode(true), st = U.rola.scrollTop; velha.classList.add('voa'); velha.removeAttribute('id'); velha.setAttribute('aria-hidden', 'true'); velha.inert = true;
    $$('[id]', velha).forEach((x) => x.removeAttribute('id')); $$('[data-pauta]', velha).forEach((x) => x.removeAttribute('data-pauta'));
    velha.style.top = U.folha.offsetTop + 'px'; velha.style.height = U.folha.offsetHeight + 'px'; U.bloco.appendChild(velha); const r = $('.rola', velha); if (r) r.scrollTop = st;
    velha.addEventListener('animationend', () => velha.remove()); setTimeout(() => velha.remove(), 600);
    fn();
  }
  function ir(dest) {
    if (dest === 'mapa') { if (E.tela === 'mapa') return; E.tela = 'mapa'; }
    else { const k = +dest; if (E.tela === 'parada' && E.i === k) return; Object.assign(E, { tela: 'parada', i: k, passo: 1, tudo: false }); }
    vira(() => desenha({ toca: true, foco: true })); url();
  }
  function url() {
    const q = new URLSearchParams(); const t = E.tela !== 'parada' ? E.tela : E.i === 0 && E.passo === 1 && !E.tudo ? 'abre' : E.i === 4 && E.tudo ? 'licao' : E.i === 7 && E.tudo ? 'exemplo' : 'parada';
    q.set('t', t); if (t === 'parada') { q.set('n', E.i + 1); if (E.tudo) q.set('tudo', 1); else if (E.passo > 1) q.set('passo', E.passo); }
    if (document.documentElement.dataset.theme === 'dark') q.set('tema', 'escuro');
    try { history.replaceState(null, '', '?' + q); } catch (e) { /* file:// em alguns navegadores */ }
  }
  const guardaPalpite = () => { const t = $('#palpite'); if (t) E.palpite[E.i] = t.value.trim(); };
  function avanca() {
    if (E.tela === 'mapa') { const b = $('.bt-ir', U.pe); b && ir(b.dataset.ir); return; }
    if (E.tela !== 'parada') return; const b = B[E.i], total = passosDe(b);
    if (E.tudo || E.passo >= total) { entendi('ok'); return; }
    guardaPalpite(); E.passo++; const ang = fig ? fig.valor() : null; desenha({ foco: true }); if (fig && ang != null) fig.angulo(ang); url();
    const novo = $('.novo', U.pag); if (novo) { const r = novo.getBoundingClientRect(), v = U.rola.getBoundingClientRect(); if (r.bottom > v.top + U.rola.clientHeight) U.rola.scrollTop = Math.ceil((U.rola.scrollTop + r.bottom - v.top - U.rola.clientHeight) / PAUTA) * PAUTA; atualizaMais(); }
  }
  function volta() { if (E.tela === 'parada' && !E.tudo && E.passo > 1) { guardaPalpite(); E.passo--; const ang = fig ? fig.valor() : null; desenha({ foco: true }); if (fig && ang != null) fig.angulo(ang); url(); } }
  function entendi(como) { E.estado[E.i] = como; if (E.i < NB - 1) ir(E.i + 1); else ir('mapa'); }

  // ---------- eventos ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ir],[data-acao],[data-parado]'); if (!t) return;
    if (t.dataset.parado != null) { e.preventDefault(); avisa('Parado neste protótipo.', true); return; }
    if (t.dataset.ir != null) { e.preventDefault(); ir(t.dataset.ir); return; }
    const a = t.dataset.acao;
    if (a === 'avanca') avanca();
    else if (a === 'tudo') { guardaPalpite(); E.tudo = true; desenha({ foco: true }); url(); }
    else if (a === 'passos') { E.tudo = false; E.passo = 1; desenha({ foco: true }); url(); }
    else if (a === 'entendi') entendi('ok');
    else if (a === 'ainda') entendi('depois');
    else if (a === 'tocar') fig && fig.cena($('#ciclo').dataset.cena);
    else if (a === 'lido' || a === 'rever') { E.lido = E.lido === a ? '' : a; $$('[data-acao="lido"],[data-acao="rever"]', U.pe).forEach((b) => b.setAttribute('aria-pressed', E.lido === b.dataset.acao)); }
  });
  $('#btRegua').addEventListener('click', () => regua(!E.regua, E.regua ? null : linhaDoMeio()));
  $('#btTema').addEventListener('click', () => { const d = document.documentElement, esc2 = d.dataset.theme !== 'dark'; d.dataset.theme = esc2 ? 'dark' : 'light'; $('#btTema').textContent = esc2 ? 'Dia' : 'Noite'; url(); });
  // Rolagem. Com a folha rolada, o olho (a faixa sem linha do alto) fica parado e as linhas passam por baixo dele: a área que
  // rola começa no fim do olho (classe .rolada), então o alto dela é sempre um começo de linha e o fim, um fim de linha.
  // Na posição 0, o olho volta para dentro da área que rola (o título passa um pouco para cima da linha dele).
  const rolada = () => U.rola.classList.contains('rolada');
  const entraRolada = () => { if (rolada()) return; const s = U.rola.scrollTop; U.rola.classList.add('rolada'); U.rola.scrollTop = s + E.olho; };
  // "ver o resto": a folha vai até o ponto escolhido em resto() (o resto inteiro à mostra, nada cortado no alto)
  // (E.alvo: enquanto a folha anda até lá, o fim de cada passo da rolagem não mexe nela)
  U.mais.addEventListener('click', () => { entraRolada(); const max = U.rola.scrollHeight - U.rola.clientHeight; E.alvo = U.rola.scrollTop < E.resto - 1 ? E.resto : max; U.rola.scrollTo({ top: E.alvo, behavior: reduz.matches ? 'auto' : 'smooth' }); });
  U.rola.addEventListener('scroll', () => { if (!rolada() && U.rola.scrollTop > 0) entraRolada(); atualizaMais(); }, { passive: true });
  U.rola.addEventListener('wheel', () => { E.alvo = null; }, { passive: true });
  // a folha sempre para com as linhas no lugar: no começo de uma linha, logo embaixo do olho
  U.rola.addEventListener('scrollend', () => {
    if (E.alvo != null) { if (Math.abs(U.rola.scrollTop - E.alvo) > 1) return; E.alvo = null; }
    if (!rolada()) return; const s = U.rola.scrollTop, O = E.olho, max = U.rola.scrollHeight - U.rola.clientHeight, t = Math.min(max, Math.max(O, O + Math.round((s - O) / PAUTA) * PAUTA));
    if (Math.abs(t - s) > .5) U.rola.scrollTo({ top: t, behavior: reduz.matches ? 'auto' : 'smooth' });
    else if (t <= O) { U.rola.classList.remove('rolada'); U.rola.scrollTop = 0; atualizaMais(); }
  });
  U.rola.addEventListener('mousemove', (e) => {
    if (!E.regua) return; const lin = linhaEm(e.clientY - U.pag.getBoundingClientRect().top), x = e.clientX - U.pag.getBoundingClientRect().left;
    const fx = faixas(), col = Math.max(0, fx.findIndex(([a, b]) => x >= a && x < b)); if (lin !== E.linha || col !== E.col) { E.linha = lin; E.col = col; poeRegua(false); }
  });
  document.addEventListener('keydown', (e) => {
    const al = e.target, campo = al.matches && al.matches('input,textarea,[contenteditable]'), noP = al.matches && al.matches('.c-P');
    if (e.key === 'Escape') { if (campo) { al.blur(); return; } if (E.regua) { regua(false); e.preventDefault(); } return; }
    if (campo || e.metaKey || e.ctrlKey || e.altKey) return;
    if (E.regua && !noP && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); E.linha += e.key === 'ArrowDown' ? 1 : -1; poeRegua(true); return; }
    if (noP) return;
    if (e.key === 'ArrowRight' || (e.key === 'Enter' && !(al.matches && al.matches('button,a')))) { e.preventDefault(); avanca(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); volta(); }
    else if (e.key === 'PageDown' && E.tela === 'parada' && E.i < NB - 1) { e.preventDefault(); ir(E.i + 1); }
    else if (e.key === 'PageUp' && E.tela === 'parada' && E.i > 0) { e.preventDefault(); ir(E.i - 1); }
    else if ((e.key === 'm' || e.key === 'M') && E.tela === 'parada') ir('mapa');
    else if (e.key === 'r' || e.key === 'R') regua(!E.regua, E.regua ? null : linhaDoMeio());
    else if (e.key === '/') { e.preventDefault(); $('.busca input').focus(); }
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'palpite') E.palpite[E.i] = e.target.value; else if (e.target.id === 'nota') { if (E.tela === 'parada') E.notas[E.i] = e.target.value; else E.nota = e.target.value; } });
  // marca-texto do aluno: selecionar um trecho de um parágrafo mostra o balão; clicar numa marca apaga
  const balao = document.createElement('button'); balao.type = 'button'; balao.className = 'balao'; balao.hidden = true; balao.innerHTML = '<i></i>Passar marca-texto'; document.body.appendChild(balao);
  const guardaMarcas = (p) => { (E.marcas[E.i] = E.marcas[E.i] || {})[p.dataset.par] = p.innerHTML; };
  document.addEventListener('selectionchange', () => {
    const sl = getSelection(); balao.hidden = true; if (!sl.rangeCount || sl.isCollapsed) return; const r = sl.getRangeAt(0);
    if (r.startContainer !== r.endContainer || r.startContainer.nodeType !== 3 || !r.startContainer.parentElement.closest('.par') || r.startContainer.parentElement.closest('mark,[data-frac]')) return;
    const b = r.getBoundingClientRect(); balao.hidden = false; balao.style.left = Math.max(8, b.left + b.width / 2 - 90) + 'px'; balao.style.top = Math.max(60, b.top - 44) + 'px';
  });
  balao.addEventListener('mousedown', (e) => e.preventDefault());
  balao.addEventListener('click', () => { const sl = getSelection(); if (!sl.rangeCount) return; const r = sl.getRangeAt(0), m = document.createElement('mark'); m.className = 'marca'; try { r.surroundContents(m); } catch (e) { return; } sl.removeAllRanges(); balao.hidden = true; guardaMarcas(m.closest('.par')); });
  U.pag.addEventListener('click', (e) => { const m = e.target.closest('mark.marca'); if (!m) return; const p = m.closest('.par'); m.replaceWith(...m.childNodes); p.normalize(); guardaMarcas(p); });
  let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { mede(); afina(); const a = fig ? fig.valor() : null; desenha(); if (fig && a != null) fig.angulo(a); }); });

  // ---------- começa ----------
  if (document.documentElement.dataset.theme === 'dark') $('#btTema').textContent = 'Dia';
  mede(); afina(); desenha();
  document.fonts && document.fonts.ready.then(() => { mede(); afina(); desenha(); });
})();

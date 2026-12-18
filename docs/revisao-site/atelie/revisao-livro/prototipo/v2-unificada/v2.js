/* Revisão unificada: o mapa abre o capítulo (página dupla 1), cada parada é uma página dupla do livro lida no ritmo da aula.
   Usa LICAO, INDICE, F, R e Ciclo do kit (somente leitura). Nenhum conteúdo de Matemática é escrito aqui.
   O livro não é escalado: as páginas usam a largura e a altura da janela e, se faltar altura, rolam por dentro. */
(function () {
  'use strict';
  const L = window.LICAO, B = L.blocos, N = B.length, IND = window.INDICE;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const baixa = () => matchMedia('(max-height: 720px)').matches;
  const esp = (ms) => new Promise((r) => setTimeout(r, ms));
  const nrm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* texto corrido de um trecho do conteúdo: a raiz vira "raiz de x" e a fração "a sobre b" (para a busca e o leitor de tela) */
  const semTag = (html) => { const d = document.createElement('div'); d.innerHTML = String(html);
    d.querySelectorAll('.rz').forEach((r) => { const l = r.querySelector('.rz-l'); r.replaceWith(l ? l.textContent : r.textContent); });
    d.querySelectorAll('.fr').forEach((f) => { const a = f.children[0], b = f.children[1]; f.replaceWith((a ? a.textContent : '') + ' sobre ' + (b ? b.textContent : '')); });
    return d.textContent; };
  function h(tag, at, ...kids) {
    const e = document.createElement(tag);
    for (const k in (at || {})) { const v = at[k]; if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat(3)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
    return e;
  }
  const mem = {
    get(k, d) { try { const v = localStorage.getItem('rev5v2.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('rev5v2.' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento: segue só na memória */ } },
  };
  const ICO_CUIDADO = '<svg viewBox="0 0 16 15" aria-hidden="true"><path d="M8 1.5l6.5 12h-13z"/><path d="M8 6v3.6M8 11.6v.1"/></svg>';
  const SETA = '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M3 3l6 7-6 7"/></svg>';
  const SETA_E = '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M9 3L3 10l6 7"/></svg>';
  const TECLA_DIR = '<svg viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5h12M9 1l4 4-4 4"/></svg>';
  const BAND = '<svg viewBox="0 0 18 22" aria-hidden="true"><path class="mastro" d="M2 21V1"/><path class="pano" d="M3 1.5l13 4.5-13 4.5z"/></svg>';
  const AVISO_SO = 'Este exemplo traz só o capítulo ' + L.titulo + '.';
  const RESUMO_CURTO = 'Seno e cosseno de qualquer ângulo, em uma circunferência de raio 1.'; // encurtamento do LICAO.resumo (o texto inteiro fica na dica)

  /* ---------- as páginas duplas ---------- */
  const SPREADS = [
    { id: 'mapa', aba: 'Mapa', titulo: 'Mapa do capítulo' },
    ...B.map((b, i) => ({ id: 's' + (i + 1), aba: String(i + 1), titulo: b.titulo, bloco: b, n: i + 1 })),
    { id: 'confira', aba: 'Confira', titulo: 'Confira se entendeu' },
    { id: 'vespera', aba: 'Véspera', titulo: 'Folha de véspera' },
  ];
  const ULT = SPREADS.length - 1, I_CONF = N + 1, I_VESP = N + 2;
  const idx = (id) => SPREADS.findIndex((s) => s.id === id);
  const iB = (id) => B.findIndex((b) => b.id === id);

  /* o que a figura faz quando cada parágrafo entra: lista de [ângulo, ms] */
  const MOV = {
    porque: [[[0, 300], [90, 1200]], [[150, 900], [210, 800], [1110, 2600]], null],
    radiano: [[[0, 300], [57.3, 1400]], [[0, 300], [360, 1800], [180, 1000]], [[0, 300], [180, 1300]]],
    arco: [[[0, 300], [57.3, 1200]], [[0, 300], [120, 1500]]],
    ciclo: [[[0, 700]], [[0, 300], [120, 1200], [0, 600], [-60, 900]], [[45, 600], [135, 700], [225, 700], [315, 700]]],
    sencos: [[[0, 300], [50, 1300]], [[35, 600], [50, 600]], [[130, 900], [230, 900], [320, 900]], [[60, 500], [90, 900], [270, 1400]]],
    sinais: [[[45, 500], [135, 900], [225, 900], [315, 900]], [[45, 500], [315, 900], [135, 1100], [225, 900]], [[45, 500], [225, 1200]]],
    notaveis: [[[30, 600], [45, 600], [60, 600]], [[0, 500], [90, 700], [180, 700], [270, 700]]],
    reducao: [[[30, 400], [150, 1200]], [[150, 500], [210, 900], [300, 1100]], [[150, 700]], [[150, 500], [210, 800], [330, 1000]]],
    congruos: [[[30, 300], [390, 1800]], [[0, 300], [1110, 3000]], [[0, 300], [-45, 900]]],
    fundamental: [[[0, 300], [36.87, 1100]], [[120, 900], [250, 900], [36.87, 900]], [[36.87, 500], [143.13, 1100]]],
  };
  /* em qual parágrafo (a contar do zero) a fórmula e a tabela chegam à página direita */
  const FORM_EM = { radiano: 2, arco: 1, sencos: 2, congruos: 0, fundamental: 1 };
  const TAB_EM = { radiano: 2, sinais: 0, notaveis: 0 };
  const TABANG = { radiano: [30, 45, 60, 90, 180, 270, 360], sinais: [45, 135, 225, 315], notaveis: [30, 45, 60] };
  /* cada passagem do exemplo leva a figura até o ângulo da conta */
  const EXANG = { radiano: [[[210, 1200]]], arco: [[[120, 900]]], reducao: [[[150, 900]], [[210, 900]], [[300, 900]]], congruos: [[[0, 200], [1110, 2600]]], fundamental: [null, null, [[143.13, 1100]]] };
  /* o que é riscado em cada passagem: {seg: pedaço da conta, itens: [trecho, o que fica no lugar, 'cima' | 'baixo', ocorrência]}.
     Amarrado ao texto exato da conta em conteudo.js; se o texto mudar e o trecho não for achado, a conta só não ganha o risco. */
  const RISCA = {
    'radiano:1': { seg: 0, itens: [['210', '7', 'cima'], ['180', '6', 'baixo']] },   // 210π/180 = 7π/6
    'arco:1': { seg: 1, itens: [['3', '1', 'baixo'], ['6', '2', 'cima']] },           // L = 2π/3 · 6 = 4π cm
    'fundamental:3': { seg: 1, itens: [['5', '', ''], ['5', '', '']] },               // tg x = 3/5 · (−5/4) = −3/4
    'congruos:1': { antes: { passo: 0, seg: 1, t: '3 · 360° +' } },                   // 1 110° = 3 · 360° + 30°
  };
  /* Folha de véspera: o trecho-chave de cada "Guarde" (só negrito; se o texto mudar, a frase aparece sem negrito) */
  const FORTE = { porque: ['Ângulo é giro'], radiano: ['π rad = 180°'], arco: ['θ em radianos'], ciclo: ['anti-horário é positivo'], sencos: ['eixo deitado', 'eixo em pé'], sinais: ['em cima', 'à direita'],
    notaveis: ['de trás para a frente'], reducao: ['ângulo espelho', 'quadrante'], congruos: ['o resto'], fundamental: ['sen² + cos² = 1'] };

  /* ---------- estado do aluno ---------- */
  let est = mem.get('est', {});            // {idDoBloco: 'ok' | 'dep'}
  let parei = mem.get('parei', null);      // id da última parada aberta
  let fitaEm = parei;                      // parada onde a fita "parei aqui" está (só muda quando o aluno sai da leitura)
  let quiz = mem.get('quiz', null); if (!Array.isArray(quiz) || quiz.length !== L.confira.length) quiz = L.confira.map(() => null);
  let rota = null, reler = null;           // caminho da dúvida (índice da parada) e parada a reler (id)
  const salva = () => { mem.set('est', est); mem.set('parei', parei); mem.set('quiz', quiz); };
  const nOk = () => B.filter((b) => est[b.id] === 'ok').length, nDep = () => B.filter((b) => est[b.id] === 'dep').length;
  const temProgresso = () => Object.keys(est).length > 0 || !!parei;
  function proxima() { if (parei && est[parei] !== 'ok' && iB(parei) >= 0) return iB(parei); const i = B.findIndex((b) => est[b.id] !== 'ok'); return i < 0 ? N : i; }

  let atual = -1, virando = false, pendente = null, pendOpc = null, ganchos = null, vista = null, mapaVisto = false;
  const livro = $('#livro'), q = $('#q'), res = $('#res');

  /* ---------- aviso curto ---------- */
  let avisoT = 0;
  function aviso(texto, botao, acao) {
    const a = $('#aviso'); a.innerHTML = ''; a.append(h('span', {}, texto)); if (botao) a.append(h('button', { type: 'button', onclick: () => { a.hidden = true; acao(); } }, botao));
    a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => { a.hidden = true; }, 5200);
  }
  const avisoSo = () => aviso(AVISO_SO, vista === 'livro' ? null : 'Abrir', () => irPara('mapa'));

  /* ================= GEOMETRIA DO CAMINHO (a mesma onda no mapa, na miniatura e no Confira) ================= */
  function curva(P, i) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2, k = 1 / 6; return [p1, { x: p1.x + (p2.x - p0.x) * k, y: p1.y + (p2.y - p0.y) * k }, { x: p2.x - (p3.x - p1.x) * k, y: p2.y - (p3.y - p1.y) * k }, p2]; }
  const dCurva = (c) => { const f = (v) => v.toFixed(1); return `M${f(c[0].x)},${f(c[0].y)} C${f(c[1].x)},${f(c[1].y)} ${f(c[2].x)},${f(c[2].y)} ${f(c[3].x)},${f(c[3].y)}`; };
  function ondaD(P) { let d = ''; for (let i = 0; i < P.length - 1; i++) { const c = curva(P, i), f = (v) => v.toFixed(1); d += (i ? '' : `M${f(c[0].x)},${f(c[0].y)}`) + ` C${f(c[1].x)},${f(c[1].y)} ${f(c[2].x)},${f(c[2].y)} ${f(c[3].x)},${f(c[3].y)}`; } return d; }
  function miniOnda(w, hgt, borda) { return B.map((b, i) => ({ x: borda + i * (w - 2 * borda) / (N - 1), y: i % 2 ? borda : hgt - borda })); }

  /* ================= FIGURA ================= */
  function criaFigura(cena, arrastar) {
    const el = h('div', { class: 'fig-c' }), c = Ciclo.cria(el, { arrastar: arrastar !== false, cena }); let t = 0;
    const api = { el, c,
      toca() { clearTimeout(t); c.cena(cena); },
      cena(n, parada) { clearTimeout(t); c.cena(n, parada); },
      vai(r) { clearTimeout(t); c.para(); if (!r) return; let i = 0; const prox = () => { if (i >= r.length) return; const [a, ms] = r[i++]; c.angulo(a, ms); t = setTimeout(prox, ms + (ms < 450 ? 120 : 560)); }; prox(); },
      para() { clearTimeout(t); c.para(); } };
    return api;
  }
  function criaChips(fig) {
    const angs = [30, 45, 60, 90, 120, 150, 180, 210, 270, 330];
    const bts = angs.map((a) => h('button', { class: 'chip', type: 'button', onclick: () => fig.vai([[a, 650]]) }, a + '°'));
    fig.c.aoMudar((ev) => bts.forEach((b, k) => b.classList.toggle('on', ev.graus === angs[k])));
    return h('div', { class: 'chips' }, h('span', { class: 'rt' }, 'Leve o ponto P para'), bts);
  }
  function criaTabela(b, fig) {
    const t = b.tabela, angs = TABANG[b.id] || [];
    const sinal = (c) => c === '+' ? '<span class="pos">+</span>' : c === '−' ? '<span class="neg">−</span>' : c;
    const trs = t.lin.map((l) => h('tr', { class: 'r-' + nrm(semTag(l[0])) }, l.map((c, k) => k ? h('td', { 'data-c': k, html: sinal(c) }) : h('th', { scope: 'row', html: c }))));
    const tab = h('table', { class: 'tab' },
      h('thead', {}, h('tr', {}, t.cab.map((c, k) => k ? h('th', { scope: 'col', 'data-c': k, tabindex: 0, role: 'button', html: c, 'aria-label': semTag(c) + ': mostrar na figura' }) : h('th', { html: c })))),
      h('tbody', {}, trs));
    const leva = (e) => { const c = e.target.closest('[data-c]'); if (c && angs[c.dataset.c - 1] != null) fig.vai([[angs[c.dataset.c - 1], 650]]); };
    tab.addEventListener('click', leva); tab.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); leva(e); } });
    fig.c.aoMudar((ev) => { let k = -1; if (b.id === 'sinais') k = ev.quadrante; else { const i = angs.indexOf(ev.graus); k = i < 0 ? -1 : i + 1; } $$('[data-c]', tab).forEach((c) => c.classList.toggle('on', +c.dataset.c === k)); });
    return { el: h('div', { class: 'tab-w', hidden: true }, tab), linhas(n) { trs.forEach((tr, i) => tr.classList.toggle('fut', i > n)); } };
  }

  /* ================= CADERNO: o exemplo escrito à mão, uma passagem por clique ================= */
  function envolve(raiz, texto, faz, n = 0) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let no, k = 0;
    while ((no = w.nextNode())) {
      if (no.parentElement.closest('.rk,.rv,.rz-l')) continue;
      let i = no.nodeValue.indexOf(texto);
      while (i >= 0) { if (k === n) { const alvo = no.splitText(i); alvo.splitText(texto.length); const el = faz(); alvo.parentNode.replaceChild(el, alvo); el.append(alvo); return el; } k++; i = no.nodeValue.indexOf(texto, i + 1); }
    }
    return null;
  }
  function criaCaderno(b, fig) {
    const ex = b.exemplo; let ficha = 0, fator = 1;
    const fazSeg = (html) => { const seg = h('span', { class: 'seg', html }), w = h('span', { class: 'segw' }, seg, h('i', { class: 'pena', 'aria-hidden': 'true' })); return { seg, w }; };
    const fatias = (html) => html.split(' = ').map((x, k) => (k ? '= ' + x : x));
    const linhas = ex.passos.map((p, i) => {
      const segs = fatias(p.conta).map(fazSeg), conta = h('div', { class: 'conta mao' }, segs.map((s) => s.w));
      const li = h('li', { class: 'passo' }, h('div', { class: 'faz' }, h('span', { class: 'n', 'aria-hidden': 'true' }, i + 1), h('span', { class: 't', html: p.faz })), conta);
      return { li, segs, spec: RISCA[b.id + ':' + i] || {}, ang: (EXANG[b.id] || [])[i], els: [] };
    });
    linhas.forEach((l) => {
      if (l.spec.itens && l.segs[l.spec.seg]) l.els = l.spec.itens.map(([t, v, pos, n]) => { const el = envolve(l.segs[l.spec.seg].seg, t, () => h('span', { class: 'rk' }), n || 0); if (el && v) { el.append(h('i', { class: 'rv ' + pos }, v)); l.li.classList.add('tem-rv'); } return el; }).filter(Boolean);
      if (l.spec.antes) { const a = l.spec.antes, alvo = linhas[a.passo] && linhas[a.passo].segs[a.seg]; if (alvo) l.antesEl = envolve(alvo.seg, a.t, () => h('span', { class: 'rk longo' })); }
    });
    const rs = fazSeg(ex.resposta), resp = h('span', { class: 'mao resp' }, rs.w), respEl = h('div', { class: 'cad-resp' }, h('span', { class: 'rt' }, 'Resposta'), resp);
    const el = h('div', { class: 'caderno' },
      h('div', { class: 'cad-topo' }, h('span', { class: 'rt' }, 'Exemplo resolvido'), h('button', { class: 'mini', type: 'button', onclick: () => tocaTudo() }, 'Escrever de novo')),
      h('p', { class: 'cad-enun', html: ex.enunciado }),
      h('ol', { class: 'cad-passos' }, linhas.map((l) => l.li)), respEl);
    const pronta = (l) => { l.li.classList.add('on'); l.segs.forEach((s) => { s.seg.classList.add('on', 'feito'); s.w.classList.remove('escrevendo'); }); l.els.forEach((e) => e.classList.add('on')); if (l.antesEl) l.antesEl.classList.add('on'); };
    const limpa = (l) => { l.li.classList.remove('on'); l.segs.forEach((s) => { s.seg.classList.remove('on', 'feito'); s.w.classList.remove('escrevendo'); }); l.els.forEach((e) => e.classList.remove('on')); if (l.antesEl) l.antesEl.classList.remove('on'); };
    const respPronta = () => { respEl.classList.add('on'); rs.seg.classList.add('on', 'feito'); rs.w.classList.remove('escrevendo'); resp.classList.add('sub'); };
    const respLimpa = () => { respEl.classList.remove('on'); rs.seg.classList.remove('on', 'feito'); rs.w.classList.remove('escrevendo'); resp.classList.remove('sub'); };
    const semAnim = (fn) => { el.classList.add('zerando'); fn(); void el.offsetWidth; el.classList.remove('zerando'); };
    async function escreve(s) { const d = Math.round(Math.min(1100, Math.max(260, s.seg.offsetWidth * 5.2)) * fator); s.w.style.setProperty('--d', d + 'ms'); void s.w.offsetWidth; s.seg.classList.add('on'); s.w.classList.add('escrevendo'); await esp(d + 50); s.w.classList.remove('escrevendo'); if (s.seg.classList.contains('on')) s.seg.classList.add('feito'); }
    async function escreveLinha(l, eu) {
      const ok = () => eu === ficha;
      if (l.antesEl) { l.antesEl.classList.add('on'); await esp(520 * fator); if (!ok()) return false; }
      l.li.classList.add('on'); await esp(260); if (!ok()) return false;
      if (l.ang) fig.vai(l.ang);
      for (const [k, s] of l.segs.entries()) {
        await escreve(s); if (!ok()) return false;
        if (l.els.length && l.spec.seg === k) { await esp(260 * fator); for (const e of l.els) { if (!ok()) return false; e.classList.add('on'); await esp(520 * fator); } await esp(200); } else await esp(150 * fator);
        if (!ok()) return false;
      }
      return true;
    }
    async function escreveResp(eu) { respEl.classList.add('on'); await esp(300); if (eu !== ficha) return; await escreve(rs); if (eu === ficha) resp.classList.add('sub'); }
    /* mostra até a passagem i: as anteriores prontas, a i escrita agora, as seguintes em branco */
    async function ate(i, anim) {
      const eu = ++ficha, ultima = i === linhas.length - 1;
      semAnim(() => { linhas.forEach((l, j) => { if (j < i) pronta(l); else limpa(l); }); respLimpa(); });
      if (i < 0) return;
      if (!anim || reduz()) { semAnim(() => { pronta(linhas[i]); if (ultima) respPronta(); }); return; }
      if (!(await escreveLinha(linhas[i], eu))) return;
      if (ultima) { await esp(420 * fator); if (eu === ficha) await escreveResp(eu); }
    }
    function tudo() { ficha++; semAnim(() => { linhas.forEach(pronta); respPronta(); }); }
    async function tocaTudo() {
      const eu = ++ficha; semAnim(() => { linhas.forEach(limpa); respLimpa(); }); if (reduz()) { tudo(); return; }
      for (const l of linhas) { if (!(await escreveLinha(l, eu))) return; await esp(450); if (eu !== ficha) return; }
      await escreveResp(eu);
    }
    return { el, ate, tudo, para() { ficha++; }, fator(f) { fator = f; } };
  }

  /* ================= PÁGINAS ================= */
  function novaPag(lado, conteudo, folio, classe) {
    return h('section', { class: 'pag ' + lado + (classe ? ' ' + classe : '') }, h('div', { class: 'pag-in' }, conteudo), h('footer', { class: 'folio' }, folio));
  }
  function miniMapa(iAtual) {
    const W = 258, H = 34, P = miniOnda(W, H, 12);
    const el = h('nav', { class: 'mini-mapa', 'aria-label': 'Mapa do capítulo em miniatura' }); el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${ondaD(P)}"/></svg>`;
    B.forEach((b, i) => el.append(h('button', { type: 'button', class: est[b.id] || '', style: `left:${P[i].x}px;top:${P[i].y}px`, title: `${i + 1}. ${b.titulo}`, 'aria-label': `Parada ${i + 1}: ${b.titulo}`, 'aria-current': i === iAtual ? 'true' : null, onclick: () => irPara('s' + (i + 1)) }, h('i'))));
    return el;
  }
  const folioEsq = (i) => [h('b', {}, 2 * i + 1), h('span', {}, L.capitulo)];
  const folioDir = (i) => [h('span', {}, L.titulo), h('b', {}, 2 * i + 2)];

  /* ================= MAPA DO CAPÍTULO ================= */
  function montaMapa() {
    const NSVG = 'http://www.w3.org/2000/svg', FX = [0.156, 0.319, 0.481, 0.644, 0.806, 0.15, 0.31, 0.47, 0.63, 0.79, 0.925];
    const novoSvg = () => { const s = document.createElementNS(NSVG, 'svg'); s.setAttribute('class', 'mp-svg'); s.setAttribute('aria-hidden', 'true'); return s; };
    const mpE = h('div', { class: 'mp' }), mpD = h('div', { class: 'mp' }), svgE = novoSvg(), svgD = novoSvg();
    const fazNo = (i) => { const ehFim = i === N;
      const b = h('button', { class: 'no ' + (ehFim ? 'fim baixo' : i % 2 ? 'cima' : 'baixo'), type: 'button', style: `--i:${i}`, 'data-no': i },
        h('span', { class: 'bola' }, ehFim ? '' : String(i + 1)), !ehFim && h('span', { class: 'band', html: BAND }), h('span', { class: 'nm' }, ehFim ? 'Confira' : B[i].titulo));
      let td = 0;
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; clearTimeout(td); td = setTimeout(() => poeFoco(i), 90); });
      b.addEventListener('pointerleave', () => clearTimeout(td));
      b.addEventListener('click', () => abreParada(i));
      return b; };
    const nos = []; for (let i = 0; i <= N; i++) nos.push(fazNo(i));
    const nosE = h('div', { class: 'mp-nos', role: 'group', 'aria-label': 'Paradas 1 a 5 do capítulo, na ordem do caminho' }, nos.slice(0, 5));
    const nosD = h('div', { class: 'mp-nos', role: 'group', 'aria-label': 'Paradas 6 a 10 e a chegada' }, nos.slice(5));
    const marcaE = h('i', { class: 'mp-marca' }), marcaD = h('i', { class: 'mp-marca' }), reguaE = h('div', { class: 'mp-regua' }, marcaE), reguaD = h('div', { class: 'mp-regua' }, marcaD);
    const faixaE = h('div', { class: 'mp-faixa' }), faixaD = h('div', { class: 'mp-faixa' });
    const foco = h('div', { class: 'mp-foco' }), prog = h('div', { class: 'mp-prog' });
    const tit = h('div', { class: 'mp-tit' }, h('h1', {}, L.titulo), h('p', { class: 'mp-res', title: L.resumo }, RESUMO_CURTO));
    const atalho = h('div', { class: 'mp-atalho' }, h('button', { class: 'bt-2', type: 'button', id: 'btDuvida', 'aria-haspopup': 'dialog', onclick: abreDuvida, html: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M7.6 7.8a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.7M10 14.6v.1"/></svg>Errei uma questão' }), h('p', {}, 'O mapa acende o caminho até a parada da sua dúvida.'));
    mpE.append(svgE, tit, nosE, reguaE, faixaE); mpD.append(svgD, atalho, nosD, reguaD, faixaD);
    let P = [], W = 0, foc = null, sincr = false;
    const segs = (i) => [$(`[data-seg="${i}"]`, svgE), $(`[data-seg="${i}"]`, svgD)].filter(Boolean);
    const padrao = () => reler && iB(reler) >= 0 ? iB(reler) : rota !== null ? rota : proxima();
    function abreParada(i) { if (i === N) irPara('confira'); else irPara('s' + (i + 1)); }
    function poeFoco(i) { if (foc === i) return; foc = i; pintaFoco(true); }

    /* medidas: tudo sai da largura e da altura da página (nada é escalado); se a altura não der, as duas páginas rolam juntas */
    function mede() {
      const pin = mpE.parentNode; if (!pin || !pin.clientWidth) return;
      W = pin.clientWidth; const H = pin.clientHeight, bx = baixa(), S = bx ? 166 : 184, AMIN = 54, AMAX = 128;
      const altNm = (par) => Math.max(18, ...nos.slice(0, N).filter((el, i) => (i % 2 === 1) === par).map((el) => $('.nm', el).offsetHeight));
      const CIMA = 44 + altNm(true), BAIXO = 48 + altNm(false);   // do centro da bola até a ponta do rótulo (rótulo de 1 a 3 linhas)
      const bTop = tit.offsetTop + tit.offsetHeight + (bx ? 12 : 16);
      const Hc = Math.max(H, bTop + CIMA + AMIN + BAIXO + 10 + 16 + S + 4), fTop = Hc - S - 4, rTop = fTop - 16;
      let yC = bTop + CIMA, yB = rTop - 10 - BAIXO; if (yB - yC > AMAX) { const e = (yB - yC - AMAX) / 2; yC += e; yB -= e; }
      [mpE, mpD].forEach((m) => { m.style.height = Hc + 'px'; }); [reguaE, reguaD].forEach((r) => { r.style.top = rTop + 'px'; }); [faixaE, faixaD].forEach((f) => { f.style.top = fTop + 'px'; });
      P = FX.map((f, i) => ({ x: i < 5 ? f * W : W + f * W, y: i === N ? yC + (yB - yC) * 0.62 : i % 2 ? yC : yB }));
      nos.forEach((el, i) => { el.style.left = (P[i].x - (i < 5 ? 0 : W)).toFixed(1) + 'px'; el.style.top = P[i].y.toFixed(1) + 'px'; });
      const meio = (c) => { const t = .5, u = 1 - t, x = u * u * u * c[0].x + 3 * u * u * t * c[1].x + 3 * u * t * t * c[2].x + t * t * t * c[3].x, y = u * u * u * c[0].y + 3 * u * u * t * c[1].y + 3 * u * t * t * c[2].y + t * t * t * c[3].y,
        dx = 3 * u * u * (c[1].x - c[0].x) + 6 * u * t * (c[2].x - c[1].x) + 3 * t * t * (c[3].x - c[2].x), dy = 3 * u * u * (c[1].y - c[0].y) + 6 * u * t * (c[2].y - c[1].y) + 3 * t * t * (c[3].y - c[2].y); return { x, y, a: Math.atan2(dy, dx) * 180 / Math.PI }; };
      const html = B.map((b, i) => { const c = curva(P, i), d = dCurva(c), m = meio(c); return `<g class="trecho" data-seg="${i}" style="--i:${i}"><path class="tr-luz" d="${d}"/><path class="tr-base" pathLength="1" d="${d}"/><path class="tr-ok" pathLength="1" d="${d}"/>${i === 4 ? '' : `<path class="tr-seta" d="M-4,-5.5 L3,0 L-4,5.5" transform="translate(${m.x.toFixed(1)},${m.y.toFixed(1)}) rotate(${m.a.toFixed(1)})"/>`}</g>`; }).join('');
      svgE.setAttribute('viewBox', `0 0 ${W} ${Hc}`); svgD.setAttribute('viewBox', `${W} 0 ${W} ${Hc}`); svgE.innerHTML = html; svgD.innerHTML = html;
      if (!sincr) { sincr = true; const pinD = mpD.parentNode; let trava = false; const liga = (a, b) => a.addEventListener('scroll', () => { if (trava) return; trava = true; b.scrollTop = a.scrollTop; trava = false; }); liga(pin, pinD); liga(pinD, pin); }
      pinta();
    }
    function pintaFoco(troca) {
      if (!P.length) return;
      const pad = padrao(), i = foc == null ? pad : foc, ehFim = i === N, b = B[i], e = b && est[b.id], naDir = i >= 5, apontada = foc !== null && foc !== pad;
      nos.forEach((el, j) => el.classList.toggle('foco', foc === j));
      if (foco.parentNode !== (naDir ? faixaD : faixaE)) (naDir ? faixaD : faixaE).append(foco); if (prog.parentNode !== (naDir ? faixaE : faixaD)) (naDir ? faixaE : faixaD).append(prog);
      const temProg = prog.childNodes.length > 0, rVaz = naDir ? reguaE : reguaD, rChe = naDir ? reguaD : reguaE; rChe.hidden = false; rChe.classList.remove('vazia'); rVaz.hidden = !temProg; rVaz.classList.add('vazia');
      marcaE.hidden = naDir; marcaD.hidden = !naDir; (naDir ? marcaD : marcaE).style.left = (P[i].x - (naDir ? W + 54 : 44)).toFixed(1) + 'px';
      let estado = null, rotulo, extras = [];
      if (ehFim) rotulo = quiz.every((x) => x != null) ? 'Ver o resultado' : 'Conferir se entendi';
      else if (reler === b.id) { estado = h('p', { class: 'mf-est' }, 'Reler esta parte.'); rotulo = 'Reler a parada ' + (i + 1); extras.push(h('button', { class: 'lk', type: 'button', onclick: () => { reler = null; foc = null; pinta(); } }, 'Agora não')); }
      else if (rota === i) { estado = h('p', { class: 'mf-est' }, 'Sua dúvida se resolve aqui.'); rotulo = 'Ir direto à parada ' + (i + 1);
        if (i > 0) extras.push(h('button', { class: 'lk', type: 'button', onclick: () => irPara('s1') }, 'Começar da 1')); extras.push(h('button', { class: 'lk', type: 'button', onclick: () => { rota = null; foc = null; pinta(); pintaEntorno(); } }, 'Limpar')); }
      else { if (rota !== null && i < rota) estado = h('p', { class: 'mf-est' }, 'No caminho da sua dúvida.'); else if (e === 'ok') estado = h('p', { class: 'mf-est' }, 'Você já entendeu esta parada.'); else if (e === 'dep') estado = h('p', { class: 'mf-est dep' }, 'Marcada para voltar depois.');
        rotulo = !apontada && i === proxima() ? (temProgresso() ? 'Continuar da parada ' + (i + 1) : 'Começar pelo começo') : e === 'ok' ? 'Reler a parada ' + (i + 1) : 'Abrir a parada ' + (i + 1); }
      foco.innerHTML = '';
      foco.append(h('div', { class: 'mf-num', 'aria-hidden': 'true', html: ehFim ? '<svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="41"/><circle cx="46" cy="46" r="24"/></svg>' : String(i + 1) }),
        h('div', { class: 'mf-corpo' }, h('h2', { class: 'mf-tit' }, ehFim ? 'Confira se entendeu' : b.titulo), estado, h('p', { class: 'mf-perg' }, ehFim ? L.confira.length + ' perguntas rápidas. A resposta e o porquê aparecem na hora.' : b.pergunta),
          h('div', { class: 'mf-acoes' }, h('button', { class: 'bt-ir', type: 'button', id: 'btComecar', onclick: () => abreParada(i), html: esc(rotulo) + SETA }), extras)));
      if (troca && !reduz()) { foco.classList.remove('troca'); void foco.offsetWidth; foco.classList.add('troca'); }
    }
    function pinta() {
      const pad = padrao(), ok = nOk(), dep = nDep(), quizFeito = quiz.every((x) => x != null);
      nos.forEach((el, i) => { const c = el.classList; c.toggle('anel', i === pad && !(i === N && quizFeito)); c.toggle('fosco', rota !== null && i > rota);
        if (i === N) { c.toggle('ok', quizFeito); el.setAttribute('aria-label', 'Chegada: confira se entendeu, ' + L.confira.length + ' perguntas'); return; }
        const b = B[i], e = est[b.id]; c.toggle('ok', e === 'ok'); c.toggle('dep', e === 'dep'); c.toggle('luz', rota !== null && i <= rota);
        el.setAttribute('aria-label', `Parada ${i + 1}: ${b.titulo}. ${b.pergunta}${e === 'ok' ? ' Entendida.' : e === 'dep' ? ' Marcada para voltar depois.' : ''}${rota === i ? ' Sua dúvida se resolve aqui.' : i === pad ? ' É a parada que o botão principal abre.' : ''}`); });
      B.forEach((b, i) => segs(i).forEach((g) => { g.classList.toggle('ok', est[b.id] === 'ok'); g.classList.toggle('luz', rota !== null && i < rota); g.classList.toggle('fosco', rota !== null && i >= rota); }));
      prog.innerHTML = '';
      if (ok || dep) prog.append(h('p', { html: `<b>${ok} de ${N}</b> ${ok === 1 ? 'parada entendida' : 'paradas entendidas'}${dep ? `<br><i>${dep} para voltar depois</i>` : ''}` }),
        h('button', { class: 'lk', type: 'button', onclick: () => { est = {}; parei = null; fitaEm = null; quiz = quiz.map(() => null); rota = null; reler = null; salva(); foc = null; pinta(); pintaEntorno(); aviso('Progresso apagado.'); } }, 'Zerar o progresso'));
      pintaFoco(false);
    }
    const sairFoco = () => { if (foc !== null) { foc = null; pintaFoco(true); } };
    return { esq: mpE, dir: mpD, classe: 'mapa', pinta, sairFoco, mede,
      entra() { mede(); if (!mapaVisto && !reduz() && rota === null && !reler) { [svgE, svgD, nosE, nosD].forEach((s) => s.classList.add('desenha')); setTimeout(() => { [svgE, svgD, nosE, nosD].forEach((s) => s.classList.remove('desenha')); }, 2600); } mapaVisto = true; },
      sai() {}, avanca() { return false; }, enter() { abreParada(padrao()); } };
  }

  /* ================= PARADA: pergunta, um parágrafo por vez, exemplo passo a passo, fecho ================= */
  function montaSecao(s, opc) {
    const b = s.bloco, n = s.n, ex = b.exemplo;
    const PASSOS = [{ t: 'q' }, ...b.texto.map((_, i) => ({ t: 'p', i })), ...(ex ? [{ t: 'e0' }, ...ex.passos.map((_, i) => ({ t: 'e', i }))] : []), { t: 'f' }];
    const ULTP = PASSOS.length - 1, P_E0 = PASSOS.findIndex((x) => x.t === 'e0');
    let k = Math.max(0, Math.min(ULTP, opc.passo || 0)), tudo = !!opc.tudo, ajuda = false, livre = false;
    if (opc.onde) { const j = PASSOS.findIndex((x) => x.t === opc.onde.t && (x.i == null || x.i === opc.onde.i)); if (j >= 0) k = j; }

    /* esquerda */
    const pars = b.texto.map((t, i) => h('p', { class: 'par fut', 'data-n': i + 1, html: t }));
    pars.forEach((p, i) => p.addEventListener('click', () => { if (!tudo && /ant|velho/.test(p.className)) vai(1 + i); }));
    const lido = h('button', { class: 'lk sc-lido', type: 'button', onclick: () => vai(b.texto.length) }, `Reler o texto (${b.texto.length} parágrafos)`);
    const fazes = ex ? ex.passos.map((p, i) => { const li = h('li', { class: 'fut' }, h('span', { class: 'n', 'aria-hidden': 'true' }, i + 1), h('span', { html: p.faz })); li.addEventListener('click', () => { if (/ant|velho/.test(li.className)) vai(P_E0 + 1 + i); }); return li; }) : [];
    const exEl = ex && h('div', { class: 'sc-ex' }, h('p', { class: 'ex-enun', html: ex.enunciado }), h('ol', { class: 'ex-faz' }, fazes));
    const fecho = h('div', { class: 'sc-fecho' + (b.cuidado ? '' : ' um') }, h('span', { class: 'rot' }, 'Guarde'), h('p', { class: 'guarde' }, h('span', { html: b.guarde })), b.cuidado && h('div', { class: 'cuidado', html: ICO_CUIDADO + `<p><b>Cuidado</b>${b.cuidado}</p>` }));
    const perg = h('p', { class: 'sc-perg' }, b.pergunta);
    const fluxo = h('div', { class: 'sc-fluxo' }, h('div', { class: 'sc-txt' }, pars), lido, exEl, fecho);
    const acoes = h('div', { class: 'sc-acoes' }), trilho = h('div', { class: 'trilho' }, PASSOS.map(() => h('i', { 'aria-hidden': 'true' })), h('span'));
    const btTudo = h('button', { class: 'lk', type: 'button', onclick: () => alterna() }, 'ver a seção inteira');
    const sc = h('article', { class: 'sc' },
      h('header', { class: 'sc-cab' }, h('div', { class: 'sc-num', 'aria-hidden': 'true' }, String(n).padStart(2, '0')), h('h2', {}, b.titulo)),
      perg, h('p', { class: 'sc-pense' }, 'Pense um instante. A resposta vem em seguida.'),
      fluxo, h('footer', { class: 'sc-pe' }, acoes, h('div', { class: 'sc-linha' }, trilho, btTudo)));

    /* direita */
    const fig = criaFigura(b.cena), dica = h('span', { class: 'dica' }, 'Arraste o ponto P para testar.');
    const figEl = h('figure', { class: 'fig' }, h('figcaption', { class: 'fig-cab' }, dica, h('button', { class: 'mini', type: 'button', onclick: () => { livre = false; chips.hidden = true; fig.toca(); } }, 'Tocar de novo')), fig.el);
    const formula = b.formula && h('div', { class: 'formula', hidden: true, 'aria-label': 'Fórmula' }, h('span', { class: 'f', html: b.formula }));
    if (formula) fig.el.append(formula); else fig.el.classList.add('sem-f');
    const tab = b.tabela && criaTabela(b, fig), chips = criaChips(fig); chips.hidden = true;
    const cad = ex && criaCaderno(b, fig);
    const rd = h('div', { class: 'rd' }, figEl, chips, tab && tab.el, cad && cad.el);

    const lado = () => { const t = PASSOS[k].t; return tudo ? !!ex : t === 'e0' || t === 'e'; };
    /* a figura usa o espaço que a página tem: encolhe até caber na largura e na altura; abaixo do mínimo, a página rola */
    function mede() {
      const pin = rd.parentNode; if (!pin || !pin.clientWidth) return;
      const el = fig.el, antes = el.style.getPropertyValue('--fig'), lg = rd.clientWidth, ld = lado(), min = ld ? 200 : 250;
      let t = Math.min(ld ? 240 : b.tabela ? 372 : 436, ld ? Math.round(lg * .47) : lg - 6);
      rd.classList.add('medindo'); const poe = (v) => { el.style.setProperty('--fig', v + 'px'); el.style.setProperty('--fk', (420 / v).toFixed(3)); }; poe(t);
      while (pin.scrollHeight > pin.clientHeight + 1 && t > min) { t = Math.max(min, t - 8); poe(t); }
      if (cad) { let ps = 96; cad.el.style.removeProperty('--passo'); while (!tudo && pin.scrollHeight > pin.clientHeight + 1 && ps > 76) { ps -= 4; cad.el.style.setProperty('--passo', ps + 'px'); } }
      if (antes && !reduz()) { el.style.setProperty('--fig', antes); void el.offsetWidth; } rd.classList.remove('medindo'); poe(t);
    }

    function pinta(anim) {
      const st = PASSOS[k], fase = (st.t === 'q' || st.t === 'p') ? 'texto' : st.t === 'f' ? 'fecho' : 'ex';
      sc.classList.toggle('tudo', tudo); rd.classList.toggle('tudo', tudo); rd.classList.toggle('lado', lado()); sc.dataset.fase = fase; rd.dataset.fase = fase; sc.classList.toggle('so-perg', !tudo && st.t === 'q');
      const pi = tudo ? 99 : st.t === 'p' ? st.i : st.t === 'q' ? -1 : 99;
      pars.forEach((p, i) => { const c = 'par ' + (i > pi ? 'fut' : i === pi ? 'atual' : i === pi - 1 ? 'ant' : 'velho'); if (p.className !== c) p.className = c; });
      const ei = st.t === 'e' ? st.i : st.t === 'e0' ? -1 : 99;
      fazes.forEach((li, i) => { const c = i > ei ? 'fut' : i === ei ? 'atual' : i === ei - 1 ? 'ant' : 'velho'; if (li.className !== c) li.className = c; });
      if (formula) formula.hidden = !(tudo || pi >= (FORM_EM[b.id] || 0));
      if (tab) { tab.el.hidden = !(tudo || pi >= (TAB_EM[b.id] || 0)); tab.linhas(tudo || b.id !== 'sinais' ? 99 : pi); }
      chips.hidden = !(livre && fase === 'fecho' && !tudo);
      dica.textContent = livre ? 'Figura livre: arraste o ponto P ou escolha um ângulo.' : 'Arraste o ponto P para testar.';
      /* botões */
      const tinhaFoco = acoes.contains(document.activeElement);
      acoes.innerHTML = '';
      const tecla = () => h('span', { class: 'tecla' }, h('kbd', {}, 'Enter'), 'ou', h('kbd', { html: TECLA_DIR, 'aria-label': 'seta para a direita' }));
      const bEnt = () => h('button', { class: 'bt-ir', type: 'button', onclick: entendi, html: 'Entendi' + SETA });
      if (tudo) acoes.append(bEnt(), h('button', { class: 'bt-2 alto', type: 'button', onclick: () => alterna() }, 'Voltar ao passo a passo'));
      else if (st.t === 'f') {
        if (ajuda) acoes.append(h('div', { class: 'sc-ajuda' }, h('b', {}, 'Marquei esta parada para você voltar depois.'), ' Quer tentar por outro caminho?',
          h('div', { class: 'ops' }, h('button', { class: 'bt-2', type: 'button', onclick: () => { livre = true; fig.cena('livre', true); pinta(false); mede(); const Pt = $('.c-P', fig.el); if (Pt) Pt.focus({ preventScroll: true }); } }, 'Mexer na figura'),
            ex ? h('button', { class: 'bt-2', type: 'button', onclick: () => { cad.fator(2.1); ajuda = false; vai(P_E0); } }, 'Rever o exemplo devagar') : h('button', { class: 'bt-2', type: 'button', onclick: () => { ajuda = false; vai(0); } }, 'Reler do começo'),
            h('button', { class: 'bt-2', type: 'button', onclick: () => seguinte() }, 'Seguir em frente'))));
        else acoes.append(bEnt(), h('button', { class: 'bt-2 alto', type: 'button', onclick: aindaNao }, 'Ainda não'), tecla());
      } else {
        const prox = PASSOS[k + 1], rot = prox.t === 'e0' ? 'Ver um exemplo' : prox.t === 'e' ? (prox.i ? 'Próximo passo' : 'Resolver o primeiro passo') : prox.t === 'f' ? 'Fechar a ideia' : 'Continuar';
        acoes.append(h('button', { class: 'bt-ir', type: 'button', onclick: () => avanca(1), html: rot + SETA })); if (k === 0) acoes.append(tecla());
      }
      if (tinhaFoco) { const bt = $('button', acoes); if (bt) bt.focus({ preventScroll: true }); }
      btTudo.hidden = tudo;
      $$('i', trilho).forEach((el, i) => { el.className = i < k ? 'feito' : i === k ? 'atual' : ''; }); $('span', trilho).textContent = tudo ? `Parada ${n} de ${N}` : `Parada ${n} de ${N} · passo ${k + 1} de ${PASSOS.length}`;
      /* figura e caderno acompanham o passo */
      if (tudo) { if (cad) cad.tudo(); if (anim) fig.cena(b.cena, true); }
      else {
        if (cad) { if (fase === 'ex') cad.ate(st.t === 'e' ? st.i : -1, anim); else cad.para(); }
        if (anim && !livre) { if (st.t === 'q') fig.toca(); else if (st.t === 'p') { const m = (MOV[b.id] || [])[st.i]; if (m) fig.vai(m); else fig.toca(); } else if (st.t === 'f' || st.t === 'e0') fig.cena(b.cena, true);
          else if (st.t === 'e' && !(EXANG[b.id] || [])[st.i]) { const ant = (EXANG[b.id] || []).slice(0, st.i).filter(Boolean).pop(); if (ant) { const a = ant[ant.length - 1][0]; if (Math.abs(fig.c.valor() - a) > .5) fig.vai([[a, 500]]); } } }
      }
      if (anim) { const v = $('#voz'); v.textContent = st.t === 'q' ? b.pergunta : st.t === 'p' ? semTag(b.texto[st.i]) : st.t === 'e0' ? 'Exemplo. ' + semTag(ex.enunciado) : st.t === 'e' ? `Passo ${st.i + 1}. ${semTag(ex.passos[st.i].faz)} ${semTag(ex.passos[st.i].conta)}` : `Guarde: ${semTag(b.guarde)}`; }
    }
    /* página que rola por dentro: a esquerda volta ao topo a cada passo; a direita mostra a linha do caderno que está sendo escrita */
    function sobe() { const pe = sc.parentNode, pd = rd.parentNode, st = PASSOS[k]; if (pe) pe.scrollTop = 0; if (!pd) return;
      if (!tudo && st.t === 'e' && cad) { const lis = $$('.passo', cad.el), alvo = st.i === lis.length - 1 ? $('.cad-resp', cad.el) : lis[st.i], r = alvo.getBoundingClientRect(), c = pd.getBoundingClientRect();
        if (r.bottom > c.bottom - 8) pd.scrollTop += r.bottom - c.bottom + 14; else if (lis[st.i].getBoundingClientRect().top < c.top) pd.scrollTop = 0; }
      else pd.scrollTop = 0; }
    function vai(k2) { k2 = Math.max(0, Math.min(ULTP, k2)); if (PASSOS[k2].t !== 'f') { ajuda = false; livre = false; } k = k2; pinta(true); mede(); sobe(); }
    /* → e Enter: um passo adiante; no fecho valem "Entendi" (marcam e viram a página). PageDown vira sem marcar. */
    function avanca(d) { if (tudo) return false; if (d > 0) { if (k < ULTP) vai(k + 1); else if (ajuda) seguinte(); else entendi(); return true; } if (k > 0) { vai(k - 1); return true; } return false; }
    function alterna() { tudo = !tudo; pinta(true); mede(); sobe(); }
    function seguinte() { irPara(SPREADS[n + 1].id); }
    function entendi() { est[b.id] = 'ok'; if (rota === n - 1) rota = null; if (reler === b.id) reler = null; salva(); seguinte(); }
    function aindaNao() { est[b.id] = 'dep'; salva(); ajuda = true; pinta(false); mede(); pintaEntorno(); }
    if (opc.marca && opc.marca.length) [perg, ...pars, ...fazes, ...(exEl ? [$('.ex-enun', exEl)] : []), fecho].forEach((el) => realcaDOM(el, opc.marca));
    pinta(false);
    return { esq: sc, dir: rd, folioE: [h('b', {}, 2 * n + 1), h('button', { class: 'volta-mapa', type: 'button', onclick: () => irPara('mapa'), html: SETA_E + 'Mapa' }), h('span', { class: 'enche' }), miniMapa(n - 1)],
      mede, entra() { pinta(true); mede(); sobe(); }, sai() { fig.para(); if (cad) cad.para(); }, avanca, enter() { avanca(1); } };
  }

  /* ================= CONFIRA SE ENTENDEU: uma pergunta por tela ================= */
  function montaConfira() {
    const Q = L.confira, esq = h('article', { class: 'cf' }), dir = h('div', { class: 'cf-d' });
    let qi = quiz.findIndex((x) => x == null), fim = qi < 0; if (fim) qi = Q.length - 1;
    const acertos = () => Q.filter((x, i) => quiz[i] === x.certa).length;
    const relerDe = (x) => { reler = x.bloco; rota = null; irPara('mapa'); };
    function ondeVem(x) {
      const i = iB(x.bloco), W = 520, H = 76, P = miniOnda(W, H, 18), mapa = h('div', { class: 'cf-mapa', 'aria-hidden': 'true' });
      mapa.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${ondaD(P)}"/></svg>`; B.forEach((b, j) => mapa.append(h('span', { class: j === i ? 'luz' : '', style: `left:${P[j].x / W * 100}%;top:${P[j].y}px` }, j + 1)));
      return h('div', { class: 'cf-onde' }, h('span', { class: 'rt' }, `Esta pergunta vem da parada ${i + 1}: ${B[i].titulo}`), mapa, h('button', { class: 'bt-2', type: 'button', onclick: () => relerDe(x) }, 'Reler esta parte'));
    }
    function responde(j) { if (fim || quiz[qi] != null || j < 0 || j >= Q[qi].alts.length) return false; quiz[qi] = j; salva(); des(true); pintaEntorno(); const p = $('.cf-pe .bt-ir', esq); if (p) p.focus({ preventScroll: true }); return true; }
    function des(anim) {
      esq.innerHTML = ''; dir.innerHTML = '';
      const pts = h('div', { class: 'cf-pts', 'aria-hidden': 'true' }, Q.map((x, j) => h('i', { class: quiz[j] == null ? (j === qi && !fim ? 'atual' : '') : quiz[j] === x.certa ? 'ok' : 'er' })));
      const cab = h('header', { class: 'cf-cab' }, h('h2', {}, 'Confira se entendeu'), pts);
      if (fim) {
        const c = acertos(), errada = Q.find((x, i) => quiz[i] !== x.certa), refaz = () => { quiz = quiz.map(() => null); salva(); qi = 0; fim = false; des(true); pintaEntorno(); };
        esq.append(cab, h('div', { class: 'cf-placar' }, c, h('small', {}, 'de ' + Q.length)), h('p', { class: 'cf-res' }, errada ? 'Releia as partes indicadas e refaça.' : 'Tudo certo.'),
          h('p', { class: 'cf-sub' }, 'A Folha de véspera junta o que guardar de cada parada em uma página.'),
          /* com erro, o botão principal leva de volta à primeira parada errada; a Folha de véspera fica como segunda opção */
          h('div', { class: 'cf-pe' }, errada
            ? [h('button', { class: 'bt-ir', type: 'button', onclick: () => relerDe(errada), html: 'Reler a parada ' + (iB(errada.bloco) + 1) + SETA }), h('button', { class: 'bt-2 alto', type: 'button', onclick: () => irPara('vespera') }, 'Abrir a Folha de véspera'), h('button', { class: 'lk', type: 'button', onclick: refaz }, 'Refazer')]
            : [h('button', { class: 'bt-ir', type: 'button', onclick: () => irPara('vespera'), html: 'Abrir a Folha de véspera' + SETA }), h('button', { class: 'bt-2 alto', type: 'button', onclick: refaz }, 'Refazer')]));
        dir.append(h('ol', { class: 'cf-lista' }, Q.map((x, k2) => { const ok = quiz[k2] === x.certa, i = iB(x.bloco);
          return h('li', {}, h('span', { class: 'm ' + (ok ? 'ok' : 'er'), role: 'img', 'aria-label': ok ? 'Certa' : 'Errada', html: ok ? '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7"/></svg>' : '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg>' }), h('span', { html: x.p }),
            ok ? h('span', {}) : h('button', { class: 'lk', type: 'button', onclick: () => relerDe(x) }, `Reler a parada ${i + 1}`)); })));
        return;
      }
      const x = Q[qi], r = quiz[qi], resp = r != null;
      const bts = x.alts.map((a, j) => h('button', { class: 'alt' + (resp ? (j === x.certa ? ' certa' : j === r ? ' errada' : ' apagada') : ''), type: 'button', disabled: resp, 'aria-keyshortcuts': 'ABCD'[j], onclick: () => responde(j) }, h('span', { class: 'l' }, 'ABCD'[j]), h('span', { html: a })));
      esq.append(cab, h('div', { class: 'cf-n', 'aria-hidden': 'true' }, qi + 1, h('small', {}, 'de ' + Q.length)), h('p', { class: 'cf-p', html: x.p }), h('div', { class: 'alts', role: 'group', 'aria-label': 'Alternativas da pergunta ' + (qi + 1) }, bts),
        h('div', { class: 'cf-pe' }, resp ? h('button', { class: 'bt-ir', type: 'button', onclick: () => avanca(1), html: (qi < Q.length - 1 ? 'Próxima pergunta' : 'Ver o resultado') + SETA }) : 'Clique na resposta ou use as teclas A, B, C e D.'));
      if (!resp) dir.append(h('p', { class: 'cf-espera' }, 'Responda ao lado. A resposta e o porquê aparecem aqui, na hora.'));
      else { const ok = r === x.certa; dir.append(h('p', { class: 'cf-v ' + (ok ? 'ok' : 'er') }, ok ? 'Certo.' : `Não é a ${'ABCD'[r]}. É a ${'ABCD'[x.certa]}.`), h('p', { class: 'cf-porque', html: x.porque }), ondeVem(x));
        if (anim) $('#voz').textContent = (ok ? 'Certo. ' : `Errado. A resposta é a ${'ABCD'[x.certa]}. `) + semTag(x.porque); }
    }
    function avanca(d) {
      if (fim) { if (d < 0) { fim = false; qi = Q.length - 1; des(true); return true; } return false; }
      if (d > 0) { if (quiz[qi] == null) return true; if (qi < Q.length - 1) { qi++; des(true); } else { fim = true; des(true); const p = $('.cf-pe .bt-ir', esq); if (p) p.focus({ preventScroll: true }); } return true; }
      if (qi > 0) { qi--; des(true); return true; } return false;
    }
    des(false);
    return { esq, dir, entra() {}, sai() {}, avanca, enter() { if (fim) { const p = $('.cf-pe .bt-ir', esq); if (p) p.click(); } else avanca(1); },
      tecla(e) { const j = 'abcd'.indexOf(e.key.toLowerCase()); return e.key.length === 1 && j >= 0 ? responde(j) : false; } };
  }

  /* ================= FOLHA DE VÉSPERA ================= */
  function montaVespera() {
    const ordem = [...B.filter((b) => est[b.id] === 'dep'), ...B.filter((b) => est[b.id] !== 'dep')], dep = nDep();
    const item = (b) => { const i = iB(b.id), d = est[b.id] === 'dep', frase = h('span', { html: b.guarde });
      (FORTE[b.id] || []).forEach((t) => envolve(frase, t, () => h('b')));
      return h('li', { class: 'vp-item' + (d ? ' dep' : '') }, h('span', { class: 'vp-n', 'aria-hidden': 'true' }, i + 1), h('div', {},
        h('div', { class: 'vp-tit' }, h('button', { type: 'button', onclick: () => irPara('s' + (i + 1)), 'aria-label': `Parada ${i + 1}, ${b.titulo}: abrir` }, b.titulo), d && h('span', { class: 'dep', html: '<span class="band">' + BAND + '</span>voltar depois' })),
        h('p', { class: 'vp-g' }, frase))); };
    const outro = (x) => h('button', { type: 'button', onclick: avisoSo }, x.titulo);
    const esq = h('article', { class: 'vp' }, h('header', { class: 'vp-cab' }, h('h2', {}, 'Folha de véspera'),
      h('p', {}, dep ? (dep === 1 ? 'A parada que você marcou para voltar depois vem primeiro, com marca-texto.' : `As ${dep} paradas que você marcou para voltar depois vêm primeiro, com marca-texto.`) : 'O que guardar de cada parada, em uma página.')), h('ol', { class: 'vp-lista' }, ordem.slice(0, 6).map(item)));
    const dir = h('div', { class: 'vp' }, h('ol', { class: 'vp-lista' }, ordem.slice(6).map(item)),
      h('div', { class: 'vp-bloco' }, h('div', { class: 'vp-prova' }, h('span', { class: 'num' }, L.naProva.total), h('span', { class: 'rt' }, 'Na prova'), h('p', {}, L.naProva.texto)), h('ul', { class: 'provas' }, L.naProva.provas.map((p) => h('li', {}, p)))),
      h('div', { class: 'vp-bloco vp-duas' }, h('div', {}, h('span', { class: 'rt' }, 'Antes deste capítulo'), L.antes.map(outro)), h('div', {}, h('span', { class: 'rt' }, 'Depois deste capítulo'), L.depois.map(outro))));
    return { esq, dir, entra() {}, sai() {}, avanca() { return false; } };
  }

  function monta(i, opc) { const s = SPREADS[i]; return s.bloco ? montaSecao(s, opc) : i === 0 ? montaMapa() : i === I_CONF ? montaConfira() : montaVespera(); }

  /* ================= LEITOR: abrir, virar, abas, fita ================= */
  function abre(i, opc = {}) {
    if (i === atual && !opc.refaz) return;
    if (virando) { pendente = i; pendOpc = opc; return; }
    const dir = i > atual ? 1 : -1, velhoE = $(':scope > .pag.esq', livro), velhoD = $(':scope > .pag.dir', livro), s = SPREADS[i], de = SPREADS[atual];
    if (ganchos) ganchos.sai();
    if (de && de.bloco && !s.bloco) fitaEm = de.bloco.id;     // saiu da leitura: a fita fica na parada onde ele estava
    const m = monta(i, opc);
    const nE = novaPag('esq', m.esq, m.folioE || folioEsq(i), m.classe), nD = novaPag('dir', m.dir, folioDir(i), m.classe);
    const fim = () => { virando = false; livro.classList.remove('virando'); ganchos = m; m.entra(); if (!document.activeElement || document.activeElement === document.body) livro.focus({ preventScroll: true });
      if (pendente != null && pendente !== atual) { const p = pendente, o = pendOpc; pendente = null; abre(p, o || {}); } else pendente = null; };
    const semAnim = atual < 0 || opc.semAnim || reduz() || !velhoE || i === atual;
    if (s.bloco) { parei = s.bloco.id; salva(); }
    atual = i; pintaEntorno();
    if (semAnim) { if (velhoE) velhoE.remove(); if (velhoD) velhoD.remove(); const anc = $('#bordaE'); livro.insertBefore(nE, anc); livro.insertBefore(nD, anc); if (m.mede) m.mede(); fim(); return; }
    virando = true; livro.classList.add('virando');
    const folha = h('div', { class: 'folha ' + (dir > 0 ? 'vai' : 'volta') }), frente = h('div', { class: 'face frente' }), verso = h('div', { class: 'face verso' }), sF = h('div', { class: 'sombra' }), sV = h('div', { class: 'sombra' });
    folha.append(frente, verso);
    if (dir > 0) { livro.insertBefore(nD, velhoD); frente.append(velhoD, sF); verso.append(nE, sV); } else { livro.insertBefore(nE, velhoE); frente.append(velhoE, sF); verso.append(nD, sV); }
    livro.append(folha); if (m.mede) m.mede();
    const t = { duration: 620, easing: 'cubic-bezier(.42,.06,.3,1)', fill: 'forwards' };
    sF.animate([{ opacity: 0 }, { opacity: .2 }], t); sV.animate([{ opacity: .2 }, { opacity: 0 }], t);
    folha.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${dir > 0 ? -180 : 180}deg)` }], t).onfinish = () => {
      if (dir > 0) { velhoE.remove(); livro.insertBefore(nE, nD); } else { velhoD.remove(); livro.insertBefore(nD, nE.nextSibling); }
      sV.remove(); folha.remove(); fim();
    };
  }
  function montaAbas() {
    const abas = $('#abas'); abas.innerHTML = '';
    SPREADS.forEach((s, i) => { if (i === 1 || i === I_CONF) abas.append(h('span', { class: 'aba-sep', 'aria-hidden': 'true' }));
      abas.append(h('button', { class: 'aba' + (s.bloco ? '' : ' txt'), type: 'button', 'data-ir': s.id, 'aria-label': (s.bloco ? `Parada ${s.n}: ` : '') + s.titulo }, h('span', {}, s.aba), h('span', { class: 'dica', 'aria-hidden': 'true' }, s.titulo))); });
  }
  function pintaEntorno() {
    if (atual < 0) return; const s = SPREADS[atual];
    $$('.aba').forEach((a) => { const sp = SPREADS[idx(a.dataset.ir)], e = sp.bloco && est[sp.bloco.id]; a.classList.toggle('ok', e === 'ok'); a.classList.toggle('dep', e === 'dep');
      if (a.dataset.ir === s.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    $('#bordaE').disabled = atual === 0; $('#bordaD').disabled = atual >= ULT;
    /* fita: curta no mapa; esticada só na parada onde o aluno parou; nas outras páginas ela some */
    const f = $('#fita'), aqui = !!s.bloco && fitaEm === s.bloco.id; f.classList.toggle('aqui', aqui); f.classList.toggle('some', atual !== 0 && !aqui);
    document.title = (atual === 0 ? L.titulo : s.titulo + ' · ' + L.titulo) + ' · Revisão de Matemática';
  }
  const passoPag = (d) => { const de = pendente != null ? pendente : atual, n = Math.max(0, Math.min(ULT, de + d)); if (n !== de) irPara(SPREADS[n].id); };
  const avanca = (d) => { if (virando) return; if (ganchos && ganchos.avanca && ganchos.avanca(d)) return; passoPag(d); };

  /* ================= SUMÁRIO DO LIVRO e BUSCA (casa palavra inteira ou começo de palavra: "seno" não acha "cosseno") ================= */
  const LETRA = /[a-z0-9]/;
  function achaTok(n, k, de = 0) { let i = n.indexOf(k, de); while (i >= 0) { if (i === 0 || !LETRA.test(n[i - 1]) || !LETRA.test(k[0])) return i; i = n.indexOf(k, i + 1); } return -1; }
  const temTok = (n, k) => achaTok(n, k) >= 0;
  const fimPalavra = (n, i) => { while (i < n.length && LETRA.test(n[i])) i++; return i; };
  function faixas(n, toks) { const fx = []; toks.forEach((t) => { let i = achaTok(n, t); while (i >= 0) { const f = fimPalavra(n, i + t.length); fx.push([i, f]); i = achaTok(n, t, f); } });
    fx.sort((a, b) => a[0] - b[0]); const j = []; for (const f of fx) { const u = j[j.length - 1]; if (u && f[0] <= u[1]) u[1] = Math.max(u[1], f[1]); else j.push(f); } return j; }
  function realca(texto, toks) {
    const n = nrm(texto); if (!toks.length || n.length !== texto.length) return esc(texto);
    const j = faixas(n, toks); if (!j.length) return esc(texto);
    let o = '', p = 0; for (const [a, b] of j) { o += esc(texto.slice(p, a)) + '<mark>' + esc(texto.slice(a, b)) + '</mark>'; p = b; } return o + esc(texto.slice(p));
  }
  function realcaDOM(raiz, toks) {
    if (!raiz) return; const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), nos = []; let no; while ((no = w.nextNode())) if (!no.parentElement.closest('.rz-l,svg')) nos.push(no);
    nos.forEach((t) => { const txt = t.nodeValue, n = nrm(txt); if (n.length !== txt.length) return; const j = faixas(n, toks); let resto = t, base = 0;
      for (const [a, b] of j) { const alvo = resto.splitText(a - base); resto = alvo.splitText(b - a); base = b; const m = document.createElement('mark'); alvo.parentNode.replaceChild(m, alvo); m.append(alvo); } });
  }
  const tokens = (s) => nrm(s).split(/\s+/).filter(Boolean);
  function achaTopicos(toks) {
    const out = [];
    IND.forEach((c, ci) => { const capN = nrm(c.capitulo); c.topicos.forEach((t) => {
      const tit = nrm(t.titulo), bs = t.busca.map(nrm), vias = []; let ok = true, peso = 0;
      for (const k of toks) { if (temTok(tit, k)) { peso += tit.startsWith(k) ? 3 : 2; continue; } const j = bs.findIndex((x) => temTok(x, k)); if (j >= 0) { peso += 1; if (!vias.includes(t.busca[j])) vias.push(t.busca[j]); continue; } if (temTok(capN, k)) continue; ok = false; break; }
      if (ok) out.push({ t, c, ci, vias: vias.slice(0, 2), peso }); }); });
    return out;
  }
  /* dentro da lição: acha a parada e o passo onde a palavra aparece, para abrir já nele */
  function achaSecoes(toks) {
    return B.map((b, i) => {
      const ex = b.exemplo, campos = [[{ t: 'q' }, b.titulo], [{ t: 'q' }, b.pergunta], ...b.texto.map((x, j) => [{ t: 'p', i: j }, x]), ...(ex ? [[{ t: 'e0' }, ex.enunciado], ...ex.passos.map((p, j) => [{ t: 'e', i: j }, p.faz])] : []), [{ t: 'f' }, b.guarde], [{ t: 'f' }, b.cuidado || ''], [{ t: 'f' }, b.formula || '']]
        .map(([onde, x]) => ({ onde, txt: semTag(x) })).map((c) => Object.assign(c, { n: nrm(c.txt) }));
      if (!toks.every((k) => campos.some((c) => temTok(c.n, k)))) return null;
      const c = campos.find((x) => temTok(x.n, toks[0])); let trecho = b.pergunta;
      if (c.onde.t !== 'q') { const p = achaTok(c.n, toks[0]), a = Math.max(0, p - 44); trecho = (a ? '…' : '') + c.txt.slice(a, p + 70).trim() + (p + 70 < c.txt.length ? '…' : ''); }
      return { b, i, trecho, onde: c.onde };
    }).filter(Boolean);
  }
  const abreAchado = (x, toks) => irPara('s' + (x.i + 1), { onde: x.onde, marca: toks });
  function desenhaSumario() {
    const consulta = q.value.trim(), toks = tokens(consulta), cols = $('#sumCols'), dentro = $('#sumDentro'), conta = $('#sumConta'); cols.innerHTML = ''; dentro.innerHTML = '';
    const nTop = IND.reduce((a, c) => a + c.topicos.length, 0);
    const achados = toks.length ? achaTopicos(toks) : null; let nT = 0, nC = 0;
    IND.forEach((c, ci) => {
      const itens = c.topicos.map((t) => { const a = achados ? achados.find((x) => x.t === t) : { vias: [] }; if (!a) return null; const abre = t.id === L.id;
        const lin = [h('span', { class: 'tt', html: realca(t.titulo, toks) }), abre && h('span', { class: 'selo' }, 'aberto neste exemplo'), a.vias.length ? h('span', { class: 'via', html: 'busca: ' + a.vias.map((v) => realca(v, toks)).join(', ') }) : null];
        return h('li', {}, abre ? h('a', { class: 'top abre', href: '#mapa' }, lin) : h('button', { class: 'top', type: 'button', onclick: avisoSo }, lin)); }).filter(Boolean);
      if (!itens.length) return; nT += itens.length; nC++;
      cols.append(h('section', { class: 'cap' + (c.topicos.some((t) => t.id === L.id) ? ' abre' : '') }, h('h2', { class: 'cap-t' }, h('span', { class: 'cap-n' }, ci + 1), h('span', { html: realca(c.capitulo, toks) })), h('ol', {}, itens)));
    });
    if (!toks.length) { conta.innerHTML = `<b>${IND.length} capítulos</b> e <b>${nTop} tópicos</b>, na ordem do livro.`; return; }
    const secs = achaSecoes(toks);
    if (secs.length) dentro.append(h('section', { class: 'sum-dentro' }, h('h2', {}, 'Dentro de ' + L.titulo), h('ol', {}, secs.map((x) => h('li', {}, h('button', { class: 'top', type: 'button', onclick: () => abreAchado(x, toks) }, h('span', { class: 'num' }, x.i + 1), h('span', { class: 'tt', html: realca(x.b.titulo, toks) })))))));
    if (!nT && !secs.length) { cols.append(h('p', { class: 'sum-vazio', html: `Nenhum tópico com <b>${esc(consulta)}</b>. Tente outra palavra, como porcentagem, logaritmo ou radiano.` })); conta.innerHTML = ''; return; }
    conta.innerHTML = `<b>${nT} ${nT === 1 ? 'tópico' : 'tópicos'}</b> em ${nC} ${nC === 1 ? 'capítulo' : 'capítulos'}` + (secs.length ? ` e <b>${secs.length} ${secs.length === 1 ? 'parada' : 'paradas'}</b> do capítulo aberto` : '') + '.';
  }
  let resSel = -1;
  function fechaRes() { res.hidden = true; q.setAttribute('aria-expanded', 'false'); resSel = -1; }
  function desenhaRes() {
    const consulta = q.value.trim(), toks = tokens(consulta); res.innerHTML = ''; resSel = -1;
    if (!toks.length) { fechaRes(); return; }
    const secs = achaSecoes(toks), tops = achaTopicos(toks).sort((a, b) => b.peso - a.peso || a.ci - b.ci);
    if (secs.length) { res.append(h('div', { class: 'res-g' }, h('span', { class: 'rt' }, 'Neste capítulo'), h('small', {}, L.titulo)));
      secs.slice(0, 4).forEach((x) => res.append(h('button', { class: 'res-i', type: 'button', role: 'option', onclick: () => { fechaRes(); q.blur(); abreAchado(x, toks); } }, h('span', { class: 'n' }, x.i + 1), h('b', { html: realca(x.b.titulo, toks) }), h('small', { html: realca(x.trecho, toks) })))); }
    if (tops.length) { res.append(h('div', { class: 'res-g' }, h('span', { class: 'rt' }, 'No livro de Matemática'), h('small', {}, tops.length + (tops.length === 1 ? ' tópico' : ' tópicos'))));
      tops.slice(0, 6).forEach((x) => res.append(h('button', { class: 'res-i', type: 'button', role: 'option', onclick: () => { fechaRes(); q.blur(); if (x.t.id === L.id) irPara('mapa'); else avisoSo(); } }, h('span', { class: 'n capn', 'aria-hidden': 'true' }, x.ci + 1), h('b', { html: realca(x.t.titulo, toks) }), h('small', { html: 'Capítulo ' + (x.ci + 1) + ' · ' + realca(x.c.capitulo, toks) + (x.vias.length ? ' · ' + x.vias.map((v) => realca(v, toks)).join(', ') : '') })))); }
    if (!secs.length && !tops.length) res.append(h('p', { class: 'res-vazio', html: `Nada com <b>${esc(consulta)}</b>. Tente outra palavra, como porcentagem, logaritmo ou radiano.` }));
    res.append(h('button', { class: 'res-pe', type: 'button', role: 'option', onclick: () => { fechaRes(); if (location.hash === '#sumario') desenhaSumario(); else location.hash = '#sumario'; } }, tops.length > 6 ? `Ver os ${tops.length} tópicos no sumário do livro` : 'Abrir o sumário do livro'));
    res.hidden = false; q.setAttribute('aria-expanded', 'true');
  }
  function moveRes(d) { const its = $$('.res-i,.res-pe', res); if (!its.length) return; resSel = (resSel + d + its.length) % its.length; its.forEach((e, i) => { if (i === resSel) { e.setAttribute('aria-selected', 'true'); e.scrollIntoView({ block: 'nearest' }); } else e.removeAttribute('aria-selected'); }); }

  /* ================= "Errei uma questão" ================= */
  const modal = $('#duvida'); let focoAntes = null;
  $('#duvOps').append(...B.map((b, i) => h('li', {}, h('button', { class: 'dv', type: 'button', onclick: () => escolheDuvida(i), html: `<span class="n">${i + 1}</span><span>${esc(b.pergunta)}</span>${SETA}` }))));
  function abreDuvida() { focoAntes = document.activeElement; modal.hidden = false; $('.dv', modal).focus(); }
  function fechaDuvida() { if (modal.hidden) return; modal.hidden = true; if (focoAntes && focoAntes.isConnected) focoAntes.focus(); }
  function escolheDuvida(i) { rota = i; reler = null; modal.hidden = true; if (atual === 0 && vista === 'livro') { ganchos.sairFoco(); ganchos.pinta(); pintaEntorno(); } else irPara('mapa'); const bt = $('#btComecar'); if (bt) bt.focus({ preventScroll: true }); $('#voz').textContent = `Caminho aceso até a parada ${i + 1}: ${B[i].titulo}.`; }
  modal.addEventListener('click', (e) => { if (e.target === modal) fechaDuvida(); });
  $('#duvFecha').addEventListener('click', fechaDuvida);
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechaDuvida(); return; }
    const its = $$('button', modal), i = its.indexOf(document.activeElement);
    if (e.key === 'Tab') { e.preventDefault(); its[(i + (e.shiftKey ? -1 : 1) + its.length) % its.length].focus(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); const dv = $$('.dv', modal), j = dv.indexOf(document.activeElement); dv[(j + (e.key === 'ArrowDown' ? 1 : -1) + dv.length) % dv.length].focus(); }
    else e.stopPropagation();
  });

  /* ================= rotas ================= */
  let opcRota = null;
  function irPara(id, opc) { opcRota = opc || null; const hsh = '#' + id; if (location.hash === hsh) rotear(); else location.hash = hsh; }
  function mostra(qual) {
    if (qual !== 'livro' && vista === 'livro' && atual > 0 && SPREADS[atual].bloco) fitaEm = SPREADS[atual].bloco.id;
    vista = qual; const liv = qual === 'livro'; $('#vSumario').hidden = liv; $('#vLivro').hidden = !liv; document.body.style.overflowY = liv ? 'hidden' : '';
    $('#btSum').textContent = liv ? 'Sumário do livro' : 'Voltar ao capítulo'; if (!liv) { desenhaSumario(); scrollTo(0, 0); }
  }
  function rotear() {
    const hsh = decodeURIComponent(location.hash.slice(1)), opc = opcRota || {}; opcRota = null; fechaRes();
    if (hsh === 'sumario') { if (ganchos) ganchos.sai(); mostra('sumario'); document.title = 'Sumário do livro · Revisão de Matemática'; return; }
    const voltou = vista === 'sumario'; mostra('livro');
    let i = 0; const m = hsh.match(/^s(\d+)(?:\/(\d+|tudo))?$/);
    if (m && +m[1] >= 1 && +m[1] <= N) { i = +m[1]; if (m[2] === 'tudo') opc.tudo = true; else if (m[2]) opc.passo = +m[2]; }
    else if (hsh === 'fim' || hsh === 'confira') i = I_CONF; else if (hsh === 'vespera') i = I_VESP;
    if (i === atual && (opc.tudo || opc.passo != null || opc.onde)) opc.refaz = true;
    if (i === atual && voltou && ganchos && !opc.refaz) { pintaEntorno(); ganchos.entra(); return; }
    abre(i, opc);
    if (hsh === 'duvida') abreDuvida();
  }

  /* ================= eventos ================= */
  document.addEventListener('click', (e) => {
    const ir = e.target.closest('[data-ir]'); if (ir) { e.preventDefault(); irPara(ir.dataset.ir); return; }
    if (!e.target.closest('.busca')) fechaRes();
  });
  livro.addEventListener('pointerleave', () => { if (atual === 0 && ganchos && ganchos.sairFoco) ganchos.sairFoco(); });
  $('#bordaE').addEventListener('click', () => passoPag(-1)); $('#bordaD').addEventListener('click', () => passoPag(1));
  $('#btSum').addEventListener('click', () => { if (vista === 'sumario') irPara(atual > 0 ? SPREADS[atual].id : 'mapa'); else location.hash = '#sumario'; });
  $('#btTema').addEventListener('click', () => { const escuro = document.documentElement.getAttribute('data-theme') === 'dark'; if (escuro) document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', 'dark'); mem.set('tema', escuro ? 'claro' : 'escuro'); });
  function pintaTema() { $('#btTema').textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? 'Dia' : 'Noite'; }
  new MutationObserver(pintaTema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  q.addEventListener('input', () => { if (vista === 'sumario') { fechaRes(); desenhaSumario(); } else desenhaRes(); });
  q.addEventListener('focus', () => { if (q.value.trim() && vista !== 'sumario') desenhaRes(); });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!res.hidden) fechaRes(); else { q.value = ''; if (vista === 'sumario') desenhaSumario(); q.blur(); } e.stopPropagation(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (res.hidden) desenhaRes(); moveRes(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); moveRes(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); const its = $$('.res-i,.res-pe', res); if (its.length) its[Math.max(0, resSel)].click(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const al = e.target, emCampo = al.matches && al.matches('input,textarea,select,[role=slider]');
    if (e.key === '/' && !emCampo) { e.preventDefault(); q.focus(); q.select(); return; }
    if (e.key === 'Escape') { $('#aviso').hidden = true; if (atual === 0 && ganchos && ganchos.sairFoco) ganchos.sairFoco(); return; }
    if (vista !== 'livro' || emCampo || !modal.hidden || virando) return;
    const emBotao = al.matches && al.matches('button,a,[role=button],summary');
    if (e.key === 'ArrowRight') { e.preventDefault(); avanca(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); avanca(-1); }
    else if (e.key === 'PageDown') { e.preventDefault(); passoPag(1); }
    else if (e.key === 'PageUp') { e.preventDefault(); passoPag(-1); }
    else if (e.key === 'Enter' && !emBotao && ganchos && ganchos.enter) { e.preventDefault(); ganchos.enter(); }
    else if (ganchos && ganchos.tecla && ganchos.tecla(e)) e.preventDefault();
    else if ((e.key === 'm' || e.key === 'M') && !emBotao) irPara('mapa');
  });
  let tRes = 0; const remede = () => { if (vista === 'livro' && ganchos && ganchos.mede) ganchos.mede(); };
  addEventListener('resize', () => { clearTimeout(tRes); tRes = setTimeout(remede, 60); }); addEventListener('hashchange', rotear);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remede);

  /* ================= início ================= */
  if (mem.get('tema', null) === 'escuro') document.documentElement.setAttribute('data-theme', 'dark');
  pintaTema(); montaAbas(); rotear();
})();

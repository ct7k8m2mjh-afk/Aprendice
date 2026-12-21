// MODELO 5 · CADERNO DE GEOMETRIA: telas do protótipo (JS puro).
// Telas: ?t=topico | mapa | abre | licao | exemplo  (e ?t=parada&n=3&pg=texto|exemplo para as outras paradas)
// Tema: &tema=escuro. &construindo=1 para a figura no meio da construção (compasso a meio caminho).
// O conteúdo vem de ../comum/conteudo.js e ../comum/dados-reais.js e não é alterado aqui.
(function () {
  'use strict';
  const L = window.LICAO, D = window.DADOS_REAIS, TP = D.topico, EXT = D.licao_extra, Figura = window.Figura;
  const html = document.documentElement, mesa = document.getElementById('mesa'), U = 30, N = L.blocos.length;
  const q0 = new URLSearchParams(location.search), CONSTRUINDO = q0.get('construindo') === '1';
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dois = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const temEx = (i) => !!L.blocos[i - 1].exemplo;
  const SETA = '<svg viewBox="0 0 9 16" aria-hidden="true"><path d="M1.5 1.5 8 8l-6.5 6.5"/></svg>';
  const TECLA_D = '<svg class="kb-seta" viewBox="0 0 12 10" role="img" aria-label="seta para a direita"><path d="M1 5h9.5M7 1.5 10.5 5 7 8.5"/></svg>';
  const TRI = '<svg class="ic" viewBox="0 0 20 19" aria-hidden="true"><path d="M10 2 18.5 17h-17Z"/><path d="M10 7.5v4.6M10 14.6v.2"/></svg>';
  const MAIS = '<button class="mais" type="button" data-livre aria-label="Ver o resto da folha"><svg viewBox="0 0 10 7" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg></button>';
  // ângulos que cada passo do exemplo mostra na figura (só apresentação; o texto do passo é o do conteúdo)
  const VER = { reducao: [150, 210, 300], congruos: [1110, 30], radiano: [210, 210], arco: [120, 120, 120] };

  // ---------- fração empilhada, raiz e conta à mão ----------
  const fr = (a, b) => `<span class="fr" data-frac><span>${a}</span><span>${b}</span></span>`;
  const rz = (x) => `<span class="rz" role="img" aria-label="raiz de ${x}"><svg class="rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L2.8 11.5 L5.2 19 L9.6 0.8"/></svg><span>${x}</span></span>`;
  // sinais que a Caveat não tem, desenhados no traço da letra
  const GL = { '≠': '<svg class="gl" viewBox="0 0 12 10" role="img" aria-label="diferente de"><path d="M1 3.1h10M1 6.9h10M8.4.6 3.6 9.4"/></svg>', '≈': '<svg class="gl" viewBox="0 0 12 10" role="img" aria-label="aproximadamente"><path d="M1 3.6q2.5-2.6 5 0t5 0M1 7.2q2.5-2.6 5 0t5 0"/></svg>' };
  // no texto corrido: o sinal de conta nunca começa uma linha (espaço fixo antes dele) e o "≈", que a fonte do texto não tem,
  // é desenhado no traço da letra (o texto do conteúdo não muda)
  const GLT = '<svg class="gl-t" viewBox="0 0 12 10" role="img" aria-label="aproximadamente"><path d="M1 3.6q2.5-2.6 5 0t5 0M1 7.2q2.5-2.6 5 0t5 0"/></svg>';
  const protege = (h) => String(h).split(/(<[^>]+>)/).map((x) => (x[0] === '<' ? x : x
    .replace(/\b(sen|cos|tg)(²?) (θ|x|α)/g, '$1$2\u00a0$3') // "sen θ", "cos x": o nome da razão não fica numa linha e o ângulo na outra (B16)
    .replace(/(?:[^\s<>]+ [=−+·≠≈] )+[^\s<>;,.:]+/g, (m) => (m.length <= 28 ? `<span class="junto">${m}</span>` : m)) // conta curta fica inteira na linha
    .replace(/ ([=−+·≠≈]) /g, '\u00a0$1 ').replace(/≈/g, GLT)
    .replace(/\((−?[^()<>\s,]{1,6}(?: [^()<>\s,]{1,2})?), (−?[^()<>\s,]{1,6}(?: [^()<>\s,]{1,2})?)\)/g, '<span class="par-o">($1, $2)</span>'))).join(''); // par ordenado "(x, y)" fica inteiro na linha
  // lista de provas: o ponto nunca começa uma linha e os dois últimos nomes ficam juntos (sem nome sozinho na última linha)
  const listaProvas = (ps) => ps.slice(0, -1).join('\u00a0· ') + (ps.length > 1 ? '\u00a0·\u00a0' : '') + ps[ps.length - 1];
  const milhar = (g) => String(g).replace('-', '−').replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1\u00a0'); // 1110 → "1 110", como no texto
  const mao = (s, cls) => `<span class="mao${/class="fr"/.test(s) ? ' r2' : ''}${cls ? ' ' + cls : ''}">${String(s).replace(/[≠≈]/g, (m) => GL[m])}</span>`;
  const fx = (s) => { const raiz = (v) => v.replace(/√(\d+)/, (_, x) => rz(x)); if (!s.includes('/')) return raiz(s); const m = s[0] === '−', [a, b] = (m ? s.slice(1) : s).split('/'); return (m ? '−' : '') + fr(raiz(a), b); };
  // os pontos do tópico trazem a conta entre $...$ (só \frac, \overline, \neq, {,} e \%)
  const tex = (s) => s.replace(/([=+])/g, ' $1 ').replace(/\\neq/g, ' ≠ ').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => fr(a.trim(), b.trim())).replace(/\\overline\{([^{}]*)\}/g, '<span class="sobre">$1</span>').replace(/\{,\}/g, ',').replace(/\\%/g, '%').trim();
  // conta dentro da frase: a conta não fica sozinha na linha (leva junto as duas palavras de antes e a pontuação de depois);
  // quando a frase começa pela conta, o texto corre ao lado dela, nas duas pautas que a fração ocupa
  function comContas(s) {
    const ps = s.split('$'); if (ps.length < 3) return esc(s);
    // (a pontuação logo depois da conta fica com ela; se o texto não couber nas duas pautas ao lado, ajusta() o põe embaixo)
    if (!ps[0].trim() && ps.length === 3) { const m = ps[2].match(/^([.,;:!?]*)\s*([\s\S]*)$/); return `<span class="conta-frase"><span class="cf-c">${mao(tex(ps[1]))}${m[1] ? `<span class="cf-p">${m[1]}</span>` : ''}</span> <span class="resto">${esc(m[2])}</span></span>`; }
    let h = '';
    for (let i = 0; i < ps.length; i += 2) {
      let txt = ps[i]; const conta = ps[i + 1];
      if (conta == null) { h += esc(txt); break; }
      const m = txt.match(/^(.*?)((?:\S+\s+){0,2}\S+\s*)$/s) || [null, '', txt], depois = (ps[i + 2] || '').match(/^[.,;:!?]+/);
      if (depois) ps[i + 2] = ps[i + 2].slice(depois[0].length);
      h += esc(m[1]) + `<span class="junto">${esc(m[2])}${mao(tex(conta))}${depois ? depois[0] : ''}</span>`;
    }
    return h;
  }
  function prepara(raiz) { // marca as frações do conteúdo e dá nome às raízes
    raiz.querySelectorAll('.fr:not([data-frac])').forEach((e) => e.setAttribute('data-frac', ''));
    // no Guarde, a fração vira conta à mão (duas pautas): dentro da letra grossa ela ficava espremida
    raiz.querySelectorAll('.gd .fr').forEach((e) => { if (e.closest('.mao')) return; const m = document.createElement('span'); m.className = 'mao r2'; e.parentNode.insertBefore(m, e); m.appendChild(e); });
    // fração da frase com pontuação logo depois: sem a folga da direita, a pontuação fica colada nela (B20)
    raiz.querySelectorAll('.fr').forEach((e) => { if (e.closest('.mao')) return; const n = e.nextSibling; e.classList.toggle('fr-pt', !!(n && n.nodeType === 3 && /^[.,;:!?)]/.test(n.nodeValue))); });
    raiz.querySelectorAll('.rz:not([role])').forEach((e) => { const l = e.querySelector('.rz-l'); e.setAttribute('role', 'img'); if (l) e.setAttribute('aria-label', l.textContent); });
  }

  // ---------- medidas da folha (as mesmas contas do CSS) e calibração da linha de base ----------
  let G = { W: 660, cols: 22, n: 24 };
  function mede() {
    const W = Math.max(480, Math.min(720, Math.floor((innerWidth - 114) / 2 / U) * U)), corpo = Math.max(360, Math.floor((innerHeight - 164) / U) * U);
    G = { W, cols: W / U, n: corpo / U }; mesa.style.setProperty('--W', W + 'px'); mesa.style.setProperty('--corpo', corpo + 'px');
  }
  const ESTILOS = ['tx', 'tp', 'tm', 'tb', 'rot', 'ti', 't2', 'ng', 'qg', 'qm', 'gd', 'fo', 'fn', 'mao', 'pa', 'pm'];
  function calibra() { // mede, neste navegador, quanto cada letra precisa descer para a linha de base cair na linha
    const cx = document.createElement('div'); cx.setAttribute('aria-hidden', 'true'); cx.style.cssText = 'position:absolute;left:-9999px;top:0;width:900px;visibility:hidden'; document.body.appendChild(cx);
    for (const n of ESTILOS) {
      const d = document.createElement('div'); d.className = n; d.style.cssText = 'display:block;position:static;height:auto;white-space:nowrap;margin:0';
      const s = document.createElement('span'); s.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; d.appendChild(s); d.appendChild(document.createTextNode('Hxg')); cx.appendChild(d);
      const lh = parseFloat(getComputedStyle(d).lineHeight), base = s.getBoundingClientRect().bottom - d.getBoundingClientRect().top;
      if (lh && base) html.style.setProperty('--dy-' + n, Math.round((lh - base) * 100) / 100 + 'px');
    }
    cx.remove();
  }

  // ---------- estado ----------
  // De início o aluno já fez as paradas 1 a 4 e parou na 5: é o que a fita "Você parou aqui" mostra.
  const CHAVE = 'm5-caderno-geometria';
  const est = { tela: 'topico', parada: 1, pagina: 'texto', passo: 1, inteira: false, novo: false, feitas: new Set([1, 2, 3, 4]), rever: new Set(), topico: null, parou: { parada: 5, pagina: 'texto' }, palpite: {} };
  try { const s = JSON.parse(sessionStorage.getItem(CHAVE) || 'null'); if (s) { est.feitas = new Set(s.feitas); est.rever = new Set(s.rever); est.topico = s.topico || null; est.parou = s.parou || est.parou; est.palpite = s.palpite || {}; } } catch (e) { /* sem armazenamento: segue com o estado de início */ }
  const guarda = () => { try { sessionStorage.setItem(CHAVE, JSON.stringify({ feitas: [...est.feitas], rever: [...est.rever], topico: est.topico, parou: est.parou, palpite: est.palpite })); } catch (e) { /* idem */ } };
  (function leURL() {
    const t = q0.get('t') || 'topico';
    if (t === 'mapa') est.tela = 'mapa';
    else if (t === 'abre') Object.assign(est, { tela: 'parada', parada: 1, pagina: 'texto', passo: 1, inteira: false });
    else if (t === 'licao') Object.assign(est, { tela: 'parada', parada: 5, pagina: 'texto', inteira: true });
    else if (t === 'exemplo') Object.assign(est, { tela: 'parada', parada: 8, pagina: 'exemplo', inteira: true });
    else if (t === 'parada') { const n = Math.max(1, Math.min(N, +q0.get('n') || 1)); Object.assign(est, { tela: 'parada', parada: n, pagina: q0.get('pg') === 'exemplo' && temEx(n) ? 'exemplo' : 'texto', passo: Math.max(1, +q0.get('passo') || 1), inteira: q0.get('tudo') === '1' }); }
  })();
  function poeURL() {
    const q = new URLSearchParams(); let t = est.tela;
    if (est.tela === 'parada') {
      if (est.parada === 1 && est.pagina === 'texto' && !est.inteira && est.passo === 1) t = 'abre';
      else if (est.parada === 5 && est.pagina === 'texto' && est.inteira) t = 'licao';
      else if (est.parada === 8 && est.pagina === 'exemplo') t = 'exemplo';
      else { q.set('n', est.parada); if (est.pagina === 'exemplo') q.set('pg', 'exemplo'); else if (est.inteira) q.set('tudo', '1'); else if (est.passo > 1) q.set('passo', est.passo); }
    }
    const p = new URLSearchParams(); p.set('t', t); q.forEach((v, k) => p.set(k, v)); if (html.dataset.theme === 'dark') p.set('tema', 'escuro');
    try { history.replaceState(null, '', '?' + p.toString()); } catch (e) { /* em file:// alguns navegadores não deixam */ }
  }
  const folioDe = (i, pg) => { let p = 3; for (let k = 1; k < i; k++) p += temEx(k) ? 4 : 2; return p + (pg === 'exemplo' ? 2 : 0); };

  // ---------- peças das folhas ----------
  const pagEsq = (m, c, a, f) => `<section class="pag esq${a ? ' acoes-on' : ''}" data-pauta aria-label="Página esquerda, pautada"><div class="rola"><div class="papel"><aside class="margem" aria-label="Margem">${m}</aside><div class="col">${c}</div></div></div>${a ? `<div class="acoes">${a}</div>` : ''}<footer class="folio">${f}</footer>${MAIS}</section>`;
  const pagDir = (c, a, f) => `<section class="pag dir${a ? ' acoes-on' : ''}" data-pauta aria-label="Página direita, milimetrada"><div class="rola"><div class="papel">${c}</div></div>${a ? `<div class="acoes">${a}</div>` : ''}<footer class="folio">${f}</footer>${MAIS}</section>`;
  const B = (l, x, w, corpo, cls, r) => `<div class="b${cls ? ' ' + cls : ''}" style="--l:${l};--x:${x};--w:${w}${r ? ';--r:' + r : ''}">${corpo}</div>`;
  const tocar = '<button class="mini-bt" type="button" data-livre data-ac="tocar">Tocar de novo</button>';
  function abasHTML() {
    if (est.tela === 'topico') return '<nav class="abas" data-livre aria-label="Páginas do tópico"><button class="aba txt" type="button" aria-current="true"><span>Resumo</span></button></nav>';
    let h = `<nav class="abas" data-livre aria-label="Paradas do capítulo"><button class="aba txt" type="button" data-ir="mapa"${est.tela === 'mapa' ? ' aria-current="true"' : ''}><span>Mapa</span></button><span class="aba-sep"></span>`;
    for (let i = 1; i <= N; i++) h += `<button class="aba${est.feitas.has(i) ? ' ok' : ''}${est.rever.has(i) ? ' dep' : ''}" type="button" data-ir="parada" data-n="${i}"${est.tela === 'parada' && est.parada === i ? ' aria-current="true"' : ''} aria-label="Parada ${i}: ${esc(L.blocos[i - 1].titulo)}">${i}<span class="dica">${L.blocos[i - 1].titulo}</span></button>`;
    return h + '<span class="aba-sep"></span><button class="aba txt" type="button" data-parado><span>Confira</span></button><button class="aba txt" type="button" data-parado><span>Véspera</span></button></nav>';
  }
  const naFita = () => est.tela === 'parada' && est.parada === est.parou.parada && est.pagina === est.parou.pagina;
  function fitaHTML(longa) {
    const p = est.parou.parada;
    return `<button class="fita${longa ? ' aqui' : ''}" type="button" data-livre data-ir="parou" aria-label="${naFita() ? 'Você parou aqui' : 'Voltar para onde você parou: parada ' + p}"><span class="fita-t" aria-hidden="true">Você parou aqui</span></button><span class="fita-foco"></span><span class="fita-dica" role="tooltip">Você parou na parada ${p}. Voltar para lá</span>`;
  }

  // ====================== TÓPICO SEM LIÇÃO: Frações e decimais ======================
  function telaTopico() {
    const viz = TP.vizinhos, pos = viz.findIndex((v) => v.id === TP.id) + 1, cols = G.cols, ult = G.n - 3, Q = TP.questoes;
    // a margem escolhe (ajusta) a forma que cabe: lista inteira com capítulo e "Depois vem"; sem o capítulo (ele está no fólio);
    // sem "Depois vem" (ele está no pé da página direita); por último a régua de números, em duas fileiras
    const margem = `<p class="t ng">${pos}</p><p class="t tm">Tópico ${pos} de ${viz.length}</p>
      <div class="so-cap"><p class="t ml v1">Capítulo</p><p class="t tm">${TP.capitulo}</p></div>
      <p class="t ml v1">Tópicos</p><ol class="so-lista">${viz.map((v, i) => `<li class="t tm${i + 1 === pos ? ' at' : ''}"${i + 1 === pos ? ' aria-current="true"' : ''}>${v.titulo}</li>`).join('')}</ol><div class="regua-t" data-livre>${viz.map((v, i) => `<button type="button" class="${i + 1 === pos ? 'at' : ''}" title="${esc(v.titulo)}" aria-label="Tópico ${i + 1}: ${esc(v.titulo)}"${i + 1 === pos ? ' aria-current="true"' : ''} data-parado>${i + 1}</button>`).join('')}</div>
      <div class="so-dep"><p class="t ml v1">Depois vem</p><p class="t tm rm"><a class="lk2" href="#" data-parado>${TP.proximo.titulo}</a></p></div>`;
    const col = `<h1 class="t ti">${TP.titulo}</h1><p class="t tp">O resumo deste tópico. A lição em passos ainda está sendo escrita.</p>
      <ol class="pontos f0">${TP.pontos.map((p, i) => `<li class="${i ? 'f1' : ''}"><span class="t t2 n">${i + 1}</span><p class="t tx">${comContas(p)}</p></li>`).join('')}</ol>
      <div class="cuidado v1">${TRI}<p class="t rot">Cuidado</p><p class="t tx">${comContas(TP.pegadinha)}</p></div>`;
    const fEsq = `<span class="t fn nfol">1</span><span class="t tm">${TP.capitulo}</span>`;
    // direita: a barra na grade, as questões reais e os botões de marcar
    const l0 = ult >= 20 ? 2 : 1, x0 = 4, xr = (x0 + 12) * U + 12, wl = x0 * U - 12, wr = cols * U - xr - 6, topo = (k) => (l0 + k - 1) * U;
    const rb = (k, r, lado, corpo) => `<div class="rb${lado === 'e' ? ' esqd' : ''}" data-r="${r}" style="top:${topo(k)}px;${lado === 'e' ? `left:0;width:${wl}px` : lado === 'd' ? `left:${xr}px;width:${wr}px` : `left:${x0 * U}px;width:${12 * U}px`}">${corpo}</div>`;
    const partes = (n) => `<p class="t tm">${n} partes</p>`;
    let c = B(0, 1, cols - 7, '<p class="t tm">Cada quadro da grade é 1 das 12 partes.</p>') + B(0, cols - 6, 5, tocar, 'dirt');
    c += `<div class="fig" id="fig" style="--rows:${l0 + 12}">
      ${rb(1, 'u', 'e', `<p class="t tx">${mao('1')}</p>`)}${rb(1, 'u', 'd', partes(12))}
      ${rb(3, 'a', 'e', `<p class="t tx">${mao(fr(1, 2), 'ca')}</p>`)}${rb(3, 'a', 'd', partes(6))}
      ${rb(5, 'b', 'e', `<p class="t tx">${mao(fr(1, 3), 'cb')}</p>`)}${rb(5, 'b', 'd', partes(4))}
      ${rb(7, 'c', 'e', `<p class="t tx">${mao(fr(1, 4), 'cc')}</p>`)}${rb(7, 'c', 'd', partes(3))}
      ${rb(10, 's', 'e', `<p class="t tx">${mao(fr(1, 2) + ' + ' + fr(1, 3))}</p>`)}${rb(9, 'fim', 'd', partes(10))}${rb(10, 'fim', 'd', `<p class="t tx">${mao('= ' + fr(5, 6))}</p>`)}
    </div>`;
    // "Na prova": cabeçalho, as três barras e as provas. Sem linha sobrando acima dos botões, as provas vão para o lado das barras
    const lq = l0 + 13, max = Math.max(Q.basico, Q.intermediario, Q.avancado), u = max <= 20 ? 12 : 6, aoLado = lq + 4 > ult - 1;
    c += B(lq, 1, cols - 2, `<p class="t t2">Na prova</p><p class="t tm">${Q.total} questões reais deste conteúdo no site</p>`, 'entre sec');
    [['Básico', Q.basico], ['Intermediário', Q.intermediario], ['Avançado', Q.avancado]].forEach(([nome, v], i) => { c += B(lq + 1 + i, 1, aoLado ? 10 : cols - 2, `<p class="t tm">${nome}</p><div class="barra" style="--q:${v};--u:${u}px"><i class="${v ? '' : 'zero'}"></i><span class="fn">${v}</span></div>`, 'nivel'); });
    c += aoLado ? B(lq + 3, 11, cols - 12, `<p class="t tm">Provas: ${listaProvas(Q.provas)}</p>`, 'provas-lado', 3) : B(lq + 4, 1, cols - 2, `<p class="t tm">Provas: ${listaProvas(Q.provas)}</p>`);
    const ac = `<button class="bt-ir" type="button" data-livre data-ac="lido" aria-pressed="${est.topico === 'lido'}">Marcar como lido</button><button class="bt-2" type="button" data-livre data-ac="rever" aria-pressed="${est.topico === 'rever'}">Marcar para rever</button>`;
    const fDir = `<a class="lk" href="#" data-parado>${TP.proximo.titulo}<svg style="margin:0 0 0 7px" viewBox="0 0 6 10" aria-hidden="true"><path d="M1 1l4 4-4 4"/></svg></a><span class="t fn">2</span>`;
    return { esq: pagEsq(margem, col, '', fEsq), dir: pagDir(c, ac, fDir), fim: aoLado ? lq + 3 : lq + 4, titulo: TP.titulo,
      depois(raiz) {
        const fig = raiz.querySelector('#fig'), rot = {}; fig.querySelectorAll('[data-r]').forEach((e) => { (rot[e.dataset.r] = rot[e.dataset.r] || []).push(e); });
        figura = Figura.barra(fig, { cols, rows: l0 + 12, x0, l0, rotulos: rot }); figura.toca(CONSTRUINDO ? { meio: true } : null); tocaDeNovo = () => figura.toca();
      } };
  }

  // ====================== MAPA DO CAPÍTULO ======================
  function telaMapa() {
    const cols = G.cols, ult = G.n - 1, at = est.parou.parada, b = L.blocos[at - 1], q = EXT.questoes;
    const rem = (a) => `<p class="t tm rm"><a class="lk2" href="#" data-parado>${a.titulo}</a></p>`;
    const margem = `<p class="t tm cap-m">${L.capitulo}</p>
      <p class="t ml v1">Antes você precisa saber</p>${L.antes.map(rem).join('')}
      <p class="t ml v1">Depois vem</p>${L.depois.map(rem).join('')}
      <div class="fim caminho-m" data-mopc="1"><p class="t ml v1">Seu caminho</p><p class="t tm">${est.feitas.size} de ${N} paradas feitas</p></div>`;
    const uq = cols >= 22 ? 6 : 5, nivel = (nome, v) => `<div class="nivel"><p class="t tm">${nome}</p><div class="barra" style="--q:${v};--u:${uq}px"><i class="${v ? '' : 'zero'}"></i><span class="fn">${v}</span></div></div>`;
    const col = `<h1 class="t ti">${L.titulo}</h1>
      <p class="t tx par">${L.resumo}</p>
      <p class="t t2 f0">Na prova</p><p class="t tx">${L.naProva.texto}</p>
      ${nivel('Básico', q.basico)}${nivel('Intermediário', q.intermediario)}${nivel('Avançado', q.avancado)}
      <p class="t tp">Provas: ${listaProvas(L.naProva.provas)}</p>
      <p class="t ml f0">Você parou na parada ${at}</p><p class="t t2">${b.titulo}</p><p class="t tx perg">${b.pergunta}</p>`;
    const ac = `<button class="bt-ir" type="button" data-livre data-ir="parou">Continuar ${SETA}</button><div class="estado"><p class="t tm">&nbsp;</p><a class="lk" href="#" data-ir="parada" data-n="1">começar pelo começo</a></div>`;
    const fEsq = `<span class="t fn nfol">1</span><span class="t tm">${L.capitulo}</span><span class="enche"></span><span class="t tm caminho">Seu caminho: ${est.feitas.size} de ${N} paradas feitas</span>`;
    // direita: o caminho das paradas, traçado sobre as linhas fortes da grade
    const xE = 2, xD = Math.round(cols / 2) + 1, l1 = ult >= 22 ? 4 : 3;
    const ordem = [[1, 'E', 0], [2, 'D', 0], [3, 'D', 1], [4, 'E', 1], [5, 'E', 2], [6, 'D', 2], [7, 'D', 3], [8, 'E', 3], [9, 'E', 4], [10, 'D', 4], [0, 'D', 5]];
    const pts = ordem.map(([k, lado, r]) => ({ k, lado, x: (lado === 'E' ? xE : xD) * U, y: (l1 + 3 * r) * U }));
    const d = (ps) => 'M' + ps.map((p) => `${p.x},${p.y}`).join(' L');
    let setas = ''; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], z = pts[i + 1], mx = (a.x + z.x) / 2, my = (a.y + z.y) / 2, g = Math.atan2(z.y - a.y, z.x - a.x) * 180 / Math.PI; setas += `<path class="cam-seta" d="M-4,-5 L2,0 L-4,5" transform="translate(${mx} ${my}) rotate(${g})"/>`; }
    const wE = (xD - xE) * U - 22 - 26, wD = cols * U - xD * U - 22 - 14;
    let c = B(0, 1, cols - 8, `<p class="t tm">O caminho do capítulo: ${N} paradas e o Confira.</p>`) + B(0, cols - 7, 6, '<button class="mini-bt" type="button" data-livre data-parado>Errei uma questão</button>', 'dirt') + B(1, 1, cols - 2, '<p class="t tm">O mapa acende o caminho até a parada da sua dúvida.</p>', 'dirt');
    c += `<div class="fig mapa" style="--rows:${l1 + 16}"><svg width="${cols * U}" height="${(l1 + 16) * U}" viewBox="0 0 ${cols * U} ${(l1 + 16) * U}" aria-hidden="true"><g transform="translate(.5 .5)"><path class="cam-base" pathLength="1" d="${d(pts)}"/><path class="cam-ok" pathLength="1" d="${d(pts.slice(0, at))}"/>${setas}</g></svg>`;
    pts.forEach((p) => {
      const tit = p.k ? L.blocos[p.k - 1].titulo : 'Confira', cls = !p.k ? 'fim' : p.k === at ? 'at' : est.feitas.has(p.k) ? 'ok' : '';
      c += `<button class="no ${cls}" type="button" data-livre style="left:${p.x}px;top:${p.y}px;--i:${pts.indexOf(p)}" ${p.k ? `data-ir="parada" data-n="${p.k}"` : 'data-parado'} aria-label="${p.k ? `Parada ${p.k}: ${esc(tit)}${p.k === at ? ' (você parou aqui)' : est.feitas.has(p.k) ? ' (feita)' : ''}` : 'Confira: perguntas do fim do capítulo'}">${p.k || ''}</button>`;
      c += `<div class="rno${p.k === at ? ' at' : ''}" style="left:${p.x + 22}px;top:${p.y}px;width:${p.lado === 'E' ? wE : wD}px;--i:${pts.indexOf(p)}"><p class="t tb">${tit}</p></div>`;
    });
    c += '</div>';
    const fDir = `<span class="t tm">${L.titulo}</span><span class="t fn">2</span>`;
    return { esq: pagEsq(margem, col, ac, fEsq), dir: pagDir(c, '', fDir), fim: l1 + 16, titulo: L.titulo, depois() { tocaDeNovo = null; } };
  }

  // ====================== PARADA: texto na pauta, figura na grade ======================
  const CELS = { // células da tabela de valores de cada cena: [chave, rótulo, largura em quadros]
    giro: [['angs', 'ângulo θ, em graus', 8], ['rad', 'em radianos', 8]], radiano: [['ang', 'ângulo θ', 5], ['rad1', 'arco destacado', 9]], arco: [['ang', 'ângulo θ', 7], ['compr', 'arco', 6]], quadrantes: [['ang', 'ângulo θ', 7], ['quad', 'quadrante', 6]],
    coordenadas: [['ang', 'ângulo θ', 7], ['cos', 'cos θ', 5], ['sen', 'sen θ', 5]], sinais: [['ang', 'ângulo θ', 6], ['cos', 'cos θ', 4], ['sen', 'sen θ', 4], ['tg', 'tg θ', 3]],
    notaveis: [['ang', 'ângulo θ', 7], ['cos', 'cos θ', 5], ['sen', 'sen θ', 5]], reducao: [['ang', 'ângulo θ', 6], ['esp', 'espelho α', 3], ['cos', 'cos θ', 4], ['sen', 'sen θ', 4]],
    voltas: [['ang', 'ângulo θ', 4], ['voltas', 'voltas', 6], ['cos', 'cos θ', 3], ['sen', 'sen θ', 3]], pitagoras: [['ang', 'θ', 3], ['cos', 'cos θ', 3], ['sen', 'sen θ', 3], ['pit', 'sen² θ + cos² θ', 7]] };
  const LADO = { // janela baixa: os valores ficam ao lado da figura, um por linha
    giro: [['angs', 'θ ='], ['radl', '']], radiano: [['angs', 'θ ='], ['rad1a', 'arco ='], ['rad1b', '']], arco: [['angs', 'θ ='], ['radl', ''], ['compr', 'arco =']], quadrantes: [['angs', 'θ ='], ['quad', 'quadrante:']],
    coordenadas: [['angs', 'θ ='], ['cos', 'cos θ ='], ['sen', 'sen θ =']], sinais: [['angs', 'θ ='], ['cos', 'cos θ ='], ['sen', 'sen θ ='], ['tg', 'tg θ:']], notaveis: [['angs', 'θ ='], ['radl', ''], ['cos', 'cos θ ='], ['sen', 'sen θ =']],
    reducao: [['angs', 'θ ='], ['esp', 'espelho α ='], ['cos', 'cos θ ='], ['sen', 'sen θ =']], voltas: [['angs', 'θ ='], ['voltas', ''], ['cos', 'cos θ ='], ['sen', 'sen θ =']], pitagoras: [['angs', 'θ ='], ['cos', 'cos θ ='], ['sen', 'sen θ ='], ['pit', '']] };
  const num = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
  const sinal = (v) => (Math.abs(v) < 0.0005 ? '0' : v > 0 ? '+' : '−');
  const un = (t) => `<span class="u">${t}</span>`;
  const VAL = {
    ang: (i, lado) => `${milhar(i.graus)}°${i.pi && !lado ? ' = ' + fx(i.pi) + un('rad') : ''}`,
    angs: (i) => `${milhar(i.graus)}°`,
    rad: (i) => (i.pi ? fx(i.pi) : num(i.ang * Math.PI / 180)) + un('rad'),
    radl: (i) => (i.pi ? '= ' + fx(i.pi) + un('rad') : ''),
    cos: (i) => (i.exato ? fx(i.exato[0]) : num(i.cos)) + (i.flags.sinal ? un(`(${sinal(i.cos)})`) : ''),
    sen: (i) => (i.exato ? fx(i.exato[1]) : num(i.sen)) + (i.flags.sinal ? un(`(${sinal(i.sen)})`) : ''),
    tg: (i) => (Math.abs(i.cos) < 0.0005 ? un('não existe') : sinal(i.sen / i.cos)),
    esp: (i) => (i.espelho != null ? i.espelho + '°' : un('—')),
    rad1: () => `1 ${un('raio')} = 1 ${un('rad')} ≈ 57,3°`,
    rad1a: () => `1 ${un('raio')}`,
    rad1b: () => `= 1 ${un('rad')} ≈ 57,3°`,
    compr: (i) => `${num(Math.abs(i.ang) * Math.PI / 180)} ${un('raio(s)')}`,
    quad: (i, lado) => (i.quadrante ? i.quadrante + '.º' : un(lado ? 'no eixo' : 'em cima do eixo')), // ao lado da figura, a forma curta cabe na folha
    voltas: (i) => { const v = Math.floor(i.graus / 360); return i.graus < 0 ? `${un('mesmo ponto que')} ${i.g360}°` : v === 0 ? `${un('menos de 1 volta')}` : `${v} ${un(v === 1 ? 'volta +' : 'voltas +')} ${i.g360}°`; },
    pit: (i) => `${num(i.sen * i.sen)} + ${num(i.cos * i.cos)} = 1`,
  };
  function tabelaHTML(t, cls) { // cls "v1": sempre uma pauta livre antes do fio grosso (o fio nunca cai na linha do texto de cima)
    const n = t.cab.length, alto = t.lin.some((l) => l.some((c) => /class="fr"/.test(String(c))));
    const cab = t.cab.map((c, k) => (c ? `<div class="t tb cab${k ? '' : ' rt'}" role="columnheader">${c}</div>` : `<div class="t tb cab rt" role="cell">&nbsp;</div>`)).join('');
    return `<div class="tabela${cls ? ' ' + cls : ''}${alto ? ' r2' : ''}" style="--n:${n - 1}" role="table" aria-label="Tabela da parada"><div class="tr" role="row">${cab}</div>` +
      t.lin.map((l) => `<div class="tr" role="row">${l.map((c, k) => (k ? `<div class="t tx" role="cell">${mao(String(c))}</div>` : `<div class="t tb rt" role="rowheader">${c}</div>`)).join('')}</div>`).join('') + '</div>';
  }
  // margem viva na lição: os termos que o próprio texto traz em negrito viram notas de margem (no máximo dois por parágrafo)
  function notas(t) {
    const ts = [...t.matchAll(/<b>(.*?)<\/b>/g)].map((m) => m[1]).filter((x) => x.replace(/<[^>]+>/g, '').trim().length >= 4 && !/class="fr"/.test(x)).slice(0, 2);
    return ts.length ? `<span class="nota" aria-hidden="true">${ts.map((x) => `<span>${x}</span>`).join('')}</span>` : '';
  }
  const caixaPalpite = (i, ph) => `<textarea id="palpite" class="palpite" data-livre rows="3" spellcheck="false" placeholder="${ph}">${esc(est.palpite[i] || '')}</textarea>`;
  function colParada(b, i, pg, p, passos) {
    let col = `<h1 class="t ti">${b.titulo}</h1>`;
    if (pg === 'exemplo') {
      const ex = b.exemplo, ver = VER[b.id] || [];
      col += `<p class="t tx enun"><b>${protege(ex.enunciado)}</b></p>`;
      ex.passos.forEach((s, k) => { col += `<div class="ex-passo ${k ? 'f1' : 'f0'}"><span class="t t2 n">${k + 1}</span><p class="t tx faz">${protege(s.faz)}</p><div class="t tx conta" style="--i:${k}">${mao(s.conta)}${b.id === 'reducao' && ver[k] != null ? `<button class="ver" type="button" data-livre data-ver="${ver[k]}" aria-pressed="false" aria-label="Ver ${ver[k]}° no ciclo">${ver[k]}°<span class="ver-t"> no ciclo</span></button>` : ''}</div></div>`; });
      col += `<div class="resp v1"><p class="t ml">Resposta</p><p class="t tx fim-r" style="--i:${ex.passos.length}">${mao(ex.resposta)}</p></div>`;
      // peças da própria parada que servem para conferir o exemplo; saem (ajusta) se não couberem, da última para a primeira
      if (b.formula) col += `<div class="resp lembra v1" data-opc="1"><p class="t ml">Fórmula</p><p class="t fo">${b.formula}</p></div>`;
      if (b.tabela) col += `<div class="opc-tab v1" data-opc="2">${tabelaHTML(b.tabela, '')}</div>`;
      return col;
    }
    // a pergunta fica no alto durante todo o passo a passo; encolhe (ajusta) só quando os parágrafos precisam do lugar
    col += `<p class="t qg v1 qp">${protege(b.pergunta)}</p>`;
    if (p === 1) {
      return col + `<p class="t tx v1">Pense um instante. A resposta vem em seguida.</p>
        <p class="t tm v1"><label for="palpite">Escreva o que você acha (opcional)</label></p>
        <div class="palpite-caixa">${caixaPalpite(i, 'Seu palpite, nas linhas do caderno')}</div>`;
    }
    // do passo 2 em diante a coluna é só da explicação: o palpite (se o aluno escreveu) vai para a margem, ao lado da pergunta.
    // O parágrafo novo ("atual") fica no tamanho de leitura (19 ou 21,5px, ajusta); no fecho, todos no tamanho do texto
    b.texto.forEach((t, k) => { if (k < p - 1) { const at = p < passos && k === p - 2; col += `<p class="t tx par ${k ? 'f1' : 'f0'}${at ? ' atual' : ''}${est.novo && at ? ' novo' : ''}">${notas(t)}${protege(t)}</p>`; } });
    if (p >= passos && b.tabela) col += tabelaHTML(b.tabela, 'v1');
    // no passo a passo, se a folha tiver lugar de sobra, o "Guarde" da parada anterior fica no pé da coluna (o que vem antes, como
    // na margem); ele nunca toma o lugar da pergunta nem do tamanho dos parágrafos, e não aparece no fecho (lá o Guarde é o desta parada)
    if (p < passos && i > 1) col += `<div class="lembra-g v1"><p class="t ml">Você guardou na parada ${i - 1}</p><p class="t tx lg-t"><span>${protege(L.blocos[i - 2].guarde)}</span></p></div>`;
    return col;
  }
  function acoesParada(b, i, pg, p, passos) {
    if (pg === 'exemplo') return `<button class="bt-ir" type="button" data-livre data-ac="entendi">Entendi ${SETA}</button><button class="bt-2" type="button" data-livre data-ac="ainda">Ainda não</button><div class="estado"><p class="t tm so-largo">exemplo da parada ${i}</p><a class="lk" href="#" data-ac="texto">voltar ao texto</a></div>`;
    if (p < passos) return `<button class="bt-ir" type="button" data-livre data-ac="continuar">Continuar ${SETA}</button><span class="teclas" data-livre aria-hidden="true"><kbd>Enter</kbd>ou<kbd>${TECLA_D}</kbd></span><div class="estado"><p class="t tm">passo ${p} de ${passos}</p><a class="lk" href="#" data-ac="inteira">ver a seção inteira</a></div>`;
    const ir = temEx(i) ? `<button class="bt-ir" type="button" data-livre data-ac="exemplo">Ver o exemplo ${SETA}</button>` : `<button class="bt-ir" type="button" data-livre data-ac="entendi">Entendi ${SETA}</button>`;
    return ir + (est.inteira ? '<button class="bt-2" type="button" data-livre data-ac="passos"><span class="so-largo">Voltar ao passo a passo</span><span class="so-estreito">Passo a passo</span></button>' : temEx(i) ? '' : '<button class="bt-2" type="button" data-livre data-ac="ainda">Ainda não</button>');
  }
  function margemParada(b, i, pg, p, passos) {
    const ant = i > 1 ? L.blocos[i - 2] : null, prox = i < N ? L.blocos[i] : null, vai = (n, t) => `<p class="t tm rm"><a class="lk2" href="#" data-ir="parada" data-n="${n}">${n}. ${t}</a></p>`, rem = (a) => `<p class="t tm rm"><a class="lk2" href="#" data-parado>${a.titulo}</a></p>`;
    const fim = `<div class="fim" data-mopc="3"><div class="fim-a">${ant ? '<p class="t ml v1">Antes</p>' + vai(i - 1, ant.titulo) : '<p class="t ml v1">Antes você precisa saber</p>' + L.antes.map(rem).join('')}</div>
      <div class="fim-d"><p class="t ml v1">Depois vem</p>${prox ? vai(i + 1, prox.titulo) : '<p class="t tm rm">Confira</p>' + L.depois.map(rem).join('')}</div></div>`;
    // "Na prova" da lição, como remissão de livro (sai se não couber: primeiro as provas, depois o bloco)
    const np = `<div class="np" data-mopc="2"><p class="t ml v1">Na prova</p><p class="t tm np-tx">${L.naProva.texto}</p><p class="t tm np-curto">${L.naProva.total} questões reais</p><p class="t tm np-pv" data-mopc="1">${listaProvas(L.naProva.provas)}</p></div>`;
    // o palpite do aluno, do passo 2 em diante: nota de margem ao lado da pergunta; no fecho, "Você tinha escrito" (como no livro no ar)
    const txt = pg === 'texto' && p > 1 && est.palpite[i] ? esc(est.palpite[i]).replace(/\s+/g, ' ') : '';
    const pal = txt ? `<div class="pal-m"><p class="t ml v1">${p >= passos ? 'Você tinha escrito' : 'Seu palpite'}</p><p class="t tm pal-mt" title="${txt}">${txt}</p></div>` : '';
    return `<p class="t ng">${dois(i)}</p>${pg === 'exemplo' ? '<p class="t ml">Exemplo resolvido</p>' : `<p class="t tm">Parada ${i} de ${N}</p>`}${pal}${np}${fim}`;
  }
  function miniMapa(i) {
    const w = 22, pts = L.blocos.map((_, k) => [8 + k * w, k % 2 ? 11 : 20]);
    return `<svg class="mini" data-livre width="${16 + 9 * w}" height="30" viewBox="0 0 ${16 + 9 * w} 30" role="group" aria-label="Paradas do capítulo"><path d="M${pts.map((p) => p.join(',')).join(' L')}"/>${pts.map((p, k) => `<circle cx="${p[0]}" cy="${p[1]}" r="${k + 1 === i ? 5.5 : 3.6}" class="${k + 1 === i ? 'at' : est.feitas.has(k + 1) ? 'ok' : ''}" data-ir="parada" data-n="${k + 1}" tabindex="0" role="link" aria-label="Parada ${k + 1}: ${esc(L.blocos[k].titulo)}"${k + 1 === i ? ' aria-current="page"' : ''}><title>${k + 1}. ${L.blocos[k].titulo}</title></circle>`).join('')}</svg>`;
  }
  function telaParada() {
    const i = est.parada, b = L.blocos[i - 1], pg = est.pagina, passos = b.texto.length + 2, p = est.inteira ? passos : Math.min(est.passo, passos), cols = G.cols, ult = G.n - 1;
    const fol = folioDe(i, pg);
    const fEsq = `<span class="t fn nfol">${fol}</span><a class="lk" href="#" data-ir="mapa"><svg viewBox="0 0 6 10" aria-hidden="true"><path d="M5 1 1 5l4 4"/></svg>Mapa</a><span class="enche"></span>${miniMapa(i)}`;
    // direita: figura na grade, tabela de valores, fórmula, Guarde (e Cuidado, na página do exemplo)
    const baixo = ult < 20, R = baixo ? 4 : 5, cel = CELS[b.cena] || CELS.coordenadas, fecho = pg === 'exemplo' || p >= passos;
    const temFo = pg === 'texto' && !!b.formula, temCu = pg === 'exemplo' && !!b.cuidado;
    let c = B(0, 1, cols - 7, `<p class="t tm">Arraste o ponto P para testar. Raio 1 = ${R} quadros.</p>`) + B(0, cols - 6, 5, tocar, 'dirt');
    c += '<div class="fig" id="fig"></div>';
    if (baixo) c += `<div class="b vals lado" id="vals">${(LADO[b.cena] || LADO.coordenadas).map(([k, r]) => `<div class="cel ${k}">${r ? `<p class="t tm">${r}</p>` : ''}<div class="v t tx" data-v="${k}"></div></div>`).join('')}</div>`;
    else c += `<div class="b vals" id="vals"><span class="vals-topo"></span>${cel.map(([k, r, s]) => `<div class="cel ${k}" style="--s:${s}"><p class="t tm">${r}</p><div class="v t tx" data-v="${k}"></div></div>`).join('')}</div>`;
    if (temFo) c += `<div class="b formula fecho" id="formula"><p class="t fo">${b.formula}</p></div>`;
    c += `<div class="b guarde fecho" id="guarde"><p class="t rot">Guarde</p><p class="t gd"><span>${protege(b.guarde)}</span></p></div>`;
    c += '<div class="b guarde vazio" id="guarde0"><p class="t rot">Guarde</p><p class="t tm"><span>A frase para levar aparece no fim desta parada.</span></p></div>';
    if (temCu) c += `<div class="b cuid" id="cuid">${TRI}<p class="t rot">Cuidado</p><p class="t tx">${protege(b.cuidado)}</p></div>`;
    const fDir = `<span class="t tm">${L.titulo}</span><span class="t fn">${fol + 1}</span>`;
    return { esq: pagEsq(margemParada(b, i, pg, p, passos), colParada(b, i, pg, p, passos), acoesParada(b, i, pg, p, passos), fEsq), dir: pagDir(c, '', fDir), fim: 0, titulo: L.titulo, fecho,
      depois(raiz) {
        const dir = raiz.querySelector('.pag.dir'), papel = dir.querySelector('.papel'), q = (s) => dir.querySelector(s), poe = (e, o) => { for (const k in o) e.style.setProperty('--' + k, o[k]); };
        dir.classList.toggle('aberto', !fecho);
        const gd = q('#guarde'), gd0 = q('#guarde0'), fo = q('#formula'), cu = q('#cuid'), vals = q('#vals'), fig = q('#fig');
        // larguras primeiro, para medir quantas linhas o Guarde e o Cuidado ocupam
        [gd, gd0, cu].forEach((e) => e && poe(e, { x: 1, w: cols - 2, l: 1 }));
        const linhas = (e, s) => (e ? Math.max(1, Math.round(e.querySelector(s).offsetHeight / U)) : 0), gdL = linhas(gd, '.gd'), cuL = linhas(cu, '.tx');
        let t = 1, cx, cy, fim, lFo = 0, lGd, lCu = 0;
        if (!baixo) { // figura no meio da folha, tabela embaixo
          // nos notáveis o "270°" mora na linha logo abaixo do ciclo: a tabela desce uma linha (M8); entre o Guarde e o Cuidado fica sempre uma pauta (M11)
          const not = b.cena === 'notaveis' ? 1 : 0, nec = 1 + (2 * R + 2) + 3 + (temFo ? 2 : 0) + gdL + (temCu ? cuL + 1 : 0) + not; let sobra = Math.max(0, ult - nec), gT = not, gG = 0, gC = 0, gF = 0;
          if (sobra > 0) { gG = 1; sobra--; } if (sobra > 0) { t = 2; sobra--; } if (sobra > 0 && !not) { gT = 1; sobra--; } if (sobra > 0 && temFo) { gF = 1; sobra--; }
          cx = Math.floor((cols - 2) / 2); cy = t + R + 1; const figFim = t + 2 * R + 2, lCab = figFim + 1 + gT, lVal = lCab + 1; let Lc = lVal + 1;
          const vaos = cel.map((z) => z[2]); let falta = cols - 2 - vaos.reduce((a, z) => a + z, 0); for (let k = 0; falta > 0; k++, falta--) vaos[k % vaos.length]++;
          [...vals.querySelectorAll('.cel')].forEach((e, k) => e.style.setProperty('--s', vaos[k]));
          poe(vals, { x: 1, w: cols - 2, l: lVal + 1, r: 3 });
          if (temFo) { Lc += 1 + gF; lFo = Lc; } Lc += 1 + gG; lGd = Lc; Lc += gdL - 1; if (temCu) { Lc += 2 + gC; lCu = Lc; Lc += cuL - 1; } fim = Lc;
          if (fo) { const wf = Math.min(cols - 2, 10); poe(fo, { x: Math.floor((cols - wf) / 2), w: wf, l: lFo }); }
        } else { // janela baixa: figura menor à esquerda, valores ao lado
          // o centro fica dois quadros para dentro do fio: à esquerda do ciclo cabem o "180°" e o nome do 2.º e do 3.º quadrante (A7)
          cx = R + 2; cy = t + R + 1; const figFim = t + 2 * R + 2, nC = vals.children.length, xs = cx + R + 4;
          poe(vals, { x: xs, w: Math.max(4, cols - xs - 1), l: 1 + 2 * nC, r: 2 * nC }); let Lc = Math.max(figFim, 1 + 2 * nC);
          if (temFo) { Lc += 2; lFo = Lc; } Lc += 2; lGd = Lc; Lc += gdL - 1; if (temCu) { Lc += 2; lCu = Lc; Lc += cuL - 1; } fim = Lc;
          if (fo) poe(fo, { x: 1, w: Math.min(cols - 2, 10), l: lFo });
        }
        poe(gd, { l: lGd + gdL - 1, r: gdL }); poe(gd0, { l: lGd }); if (cu) poe(cu, { l: lCu + cuL - 1, r: cuL });
        papel.style.setProperty('--fim', fim); fig.style.setProperty('--rows', cy + R + 2);
        const caixa = {}; vals.querySelectorAll('[data-v]').forEach((e) => { caixa[e.dataset.v] = e; });
        const poeVals = (info) => { vals.classList.toggle('esperando', !info.pronto); for (const k in caixa) { const h = mao(VAL[k](info, baixo)); if (caixa[k].__h !== h) { caixa[k].innerHTML = h; caixa[k].__h = h; } } };
        figura = Figura.ciclo(fig, { cols, rows: cy + R + 2, cx, cy, R, quadCantos: baixo }); figura.aoMudar(poeVals);
        if (CONSTRUINDO) figura.toca(b.cena, { meio: true }); else figura.toca(b.cena);
        tocaDeNovo = () => figura.toca(b.cena);
      } };
  }

  // ---------- desenha a tela inteira ----------
  let figura = null, tocaDeNovo = null, primeira = true;
  const MAXP_ABRE = 6; // linhas do palpite na abertura, no máximo (o resto da folha vira respiro entre os blocos)
  const SOBRA = 3; // depois do respiro obrigatório, o enchimento para quando sobram até 3 pautas no pé (com a dos botões, no máximo 4 seguidas)
  const FOLGAS = ['folga', 'folga0', ''];
  // Formas da coluna da parada, da mais cheia para a mais justa. q: pergunta grande (qg), média (qm) ou a linha em itálico (perg);
  // a: tamanho do parágrafo novo (pa 21,5px, pm 19px, '' 17px); menor: os parágrafos anteriores encolhem para 15px (DESIGN.md, parada).
  // A pergunta nunca some: quando nem a forma mais justa cabe, a folha rola com a faixa (e a pauta dos botões fica sempre livre).
  const FORMAS_PASSO = [...FOLGAS.flatMap((f) => [['qg', 'pa'], ['qg', 'pm'], ['qm', 'pa'], ['qm', 'pm'], ['qm', ''], ['perg', 'pm'], ['perg', '']].map(([q, a]) => ({ f, q, a }))), ...FOLGAS.map((f) => ({ f, q: 'perg', a: '', menor: 1 }))];
  const FORMAS_FECHO = FOLGAS.flatMap((f) => ['qg', 'qm', 'perg'].map((q) => ({ f, q })));
  const FORMAS_ABRE = [...FOLGAS.map((f) => ({ f, q: 'qg' })), ...FOLGAS.map((f) => ({ f, q: 'qm' }))];
  function casaRolagem(rola) { // a folha que rola sempre para numa linha: o quanto ela rola é múltiplo da pauta
    // (mede pela altura do papel: a entrada animada do Guarde desloca 6px por um instante e não pode contar)
    const papel = rola.querySelector('.papel'); if (!papel) return; papel.style.minHeight = '';
    const ex0 = papel.offsetHeight + (parseFloat(getComputedStyle(rola).paddingBottom) || 0) - rola.clientHeight; if (ex0 <= 0) return;
    let ex = Math.ceil(ex0 / U) * U;
    // mapa: rolada até o fim, a máscara do alto (21px) não pode cortar uma fileira (nó e nome) ao meio
    const r0 = rola.getBoundingClientRect().top - rola.scrollTop, filas = [...rola.querySelectorAll('.no')].map((n) => { const a = n.getBoundingClientRect(), z = n.nextElementSibling ? n.nextElementSibling.getBoundingClientRect() : a; return [a.top - r0, Math.max(a.bottom, z.bottom) - r0]; });
    for (let k = 0; k < 4 && filas.some(([t, b]) => t < ex + 21 && b > ex + 21); k++) ex += U;
    if (ex !== ex0) papel.style.minHeight = (papel.offsetHeight + ex - ex0) + 'px';
  }
  // Respiro: cada grupo de vãos ganha uma pauta por vez (todos os elementos do grupo juntos, para o ritmo ficar igual).
  // 1.ª rodada: todo vão do grupo fica com pelo menos uma pauta, sempre que couber (é o que deixa a página legível).
  // Depois, só enquanto o pé ainda tem pautas demais (sobra > SOBRA): com "equilibra", o vão que estiver menor cresce primeiro, até o
  // máximo de cada grupo; sem, os grupos crescem pela ordem, até caps[rodada] pautas a mais.
  const vaoDe = (e) => Math.round((parseFloat(getComputedStyle(e).marginTop) || 0) / U);
  function enche(grupos, cabe, sobra, equilibra) {
    grupos = grupos.filter((g) => g.els.length); grupos.forEach((g) => { g.extra = 0; g.fim = false; });
    const mais = (g) => { // uma pauta a mais no grupo inteiro; desfaz se não couber
      const antes = g.els.map((e) => e.style.marginTop), base = g.els.map((e) => parseFloat(getComputedStyle(e).marginTop) || 0);
      g.els.forEach((e, k) => { e.style.marginTop = (base[k] + U) + 'px'; e.dataset.extra = '1'; });
      if (cabe()) { g.extra++; return true; }
      g.els.forEach((e, k) => { e.style.marginTop = antes[k]; if (!antes[k]) e.removeAttribute('data-extra'); }); g.fim = true; return false;
    };
    for (const g of grupos) if (g.els.some((e) => vaoDe(e) < 1)) mais(g);
    if (equilibra) {
      while (sobra() > SOBRA) {
        const vivos = grupos.filter((g) => !g.fim && vaoDe(g.els[0]) < g.max); if (!vivos.length) return;
        vivos.sort((x, y) => vaoDe(x.els[0]) - vaoDe(y.els[0]) || x.ordem - y.ordem); mais(vivos[0]);
      }
      return;
    }
    for (let rd = 1; rd < 4; rd++) for (const g of grupos) {
      while (!g.fim && g.extra < (g.caps[rd] || 0)) { if (sobra() <= SOBRA) return; mais(g); }
    }
  }
  // Vão título → pergunta de cada parada (B17): o mesmo em todos os passos, para a pergunta não subir e descer a cada clique.
  // Vale uma pauta; só sobe quando o passo 2 (o de menos texto) deixaria mais de 5 pautas vazias no pé. O passo 2 é montado uma
  // vez numa cópia escondida da página, com o mesmo tamanho, e a conta fica guardada para esta janela.
  const vaoMemo = {};
  function vaoPergunta() {
    const i = est.parada, k = `${i}|${innerWidth}x${innerHeight}|${est.palpite[i] ? 1 : 0}`; if (vaoMemo[k] != null) return vaoMemo[k];
    const b = L.blocos[i - 1], passos = b.texto.length + 2; vaoMemo[k] = 1;
    const cx = document.createElement('div'); cx.className = 'livro calc'; cx.setAttribute('aria-hidden', 'true'); cx.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none';
    cx.innerHTML = pagEsq(margemParada(b, i, 'texto', 2, passos), colParada(b, i, 'texto', 2, passos), acoesParada(b, i, 'texto', 2, passos), '');
    mesa.appendChild(cx); prepara(cx); ajusta(cx);
    const rola = cx.querySelector('.rola'), col = cx.querySelector('.col'); col.style.alignSelf = 'start';
    const sobra = Math.floor((rola.clientHeight - 24 - U - col.offsetHeight + 1) / U); cx.remove();
    return (vaoMemo[k] = 1 + Math.max(0, Math.min(2, sobra - 4)));
  }
  function ajusta(raiz) {
    const esq = raiz.querySelector('.pag.esq'); if (!esq) return;
    const G = est.tela === 'parada' && est.pagina === 'texto' && !raiz.classList.contains('calc') ? vaoPergunta() : 1;
    const papel = esq.querySelector('.papel'), rola = esq.querySelector('.rola'), mg = esq.querySelector('.margem'), col = esq.querySelector('.col');
    papel.style.minHeight = '';
    const folga = (f) => { papel.classList.remove('folga2', 'folga', 'folga0'); if (f) papel.classList.add(f); };
    const disp = () => rola.clientHeight - 24; // altura útil da folha (sem o respiro de cima e o de baixo)
    const altMargem = () => { mg.style.alignSelf = 'start'; const h = mg.offsetHeight; mg.style.alignSelf = ''; return h; };
    const altCol = () => { col.style.alignSelf = 'start'; const h = col.offsetHeight; col.style.alignSelf = ''; return h; };
    // a coluna nunca usa a pauta que encosta nos botões (fração e descida da letra ficariam por baixo deles)
    const reserva = esq.classList.contains('acoes-on') ? U : 0, cabeC = () => altCol() <= disp() - reserva + 1, cabeCol = () => cabeC() && altMargem() <= disp() + 1;
    const sobra = () => Math.floor((disp() - reserva - altCol() + 1) / U);
    const pal = col.querySelector('.palpite'), perg = col.querySelector('.qp'), atual = col.querySelector('.par.atual'), antigos = [...col.querySelectorAll('.par:not(.atual)')];
    const linhasPal = (r) => { if (pal) { pal.style.setProperty('--rows', r); pal.rows = r; } };
    folga(''); col.classList.remove('aperto', 'fim-livre');
    // frase que começa por conta: o texto corre ao lado da conta só se couber nas duas pautas dela; senão vai inteiro para baixo (B10)
    col.querySelectorAll('.conta-frase').forEach((cf) => { cf.classList.remove('abaixo'); const c = cf.querySelector('.cf-c').getBoundingClientRect(), rs = [...cf.querySelector('.resto').getClientRects()]; if (rs.length && rs[rs.length - 1].bottom > c.bottom + 2) cf.classList.add('abaixo'); });
    raiz.querySelectorAll('.esq [data-extra]').forEach((e) => { e.style.marginTop = ''; e.removeAttribute('data-extra'); });
    // 1) a margem: a forma mais completa que cabe na altura da folha
    if (mg.querySelector('.so-lista')) {
      const formas = ['lista', 'lista sem-cap', 'lista sem-cap sem-dep', 'regua', 'regua sem-cap', 'regua sem-cap sem-dep'];
      for (const f of formas) { mg.className = 'margem ' + f; if (altMargem() <= disp()) break; }
    }
    // mapa: o nome do capítulo, que já está no fólio, sai da margem quando "Antes" e "Depois vem" não cabem com ele na folha (a mesma
    // regra do tópico); o "Antes você precisa saber" sobe para a 1.ª linha e o "Depois vem" fica à vista (M26). O "Seu caminho",
    // que também está no fólio, não conta: ele sai antes do capítulo
    if (mg.querySelector('.cap-m')) {
      const opc = [...mg.querySelectorAll('[data-mopc]')]; opc.forEach((e) => { e.hidden = true; }); mg.classList.remove('sem-cap');
      if (altMargem() > disp() + 1) mg.classList.add('sem-cap'); opc.forEach((e) => { e.hidden = false; });
    }
    // partes da margem que saem se não couberem: as provas, o "Na prova"; o palpite do aluno encurta (no mínimo 2 linhas) antes de
    // sair "Antes / Depois vem"
    const opcM = [...mg.querySelectorAll('[data-mopc]')].sort((x, y) => x.dataset.mopc - y.dataset.mopc), palM = mg.querySelector('.pal-mt');
    const clamp = (n) => { if (!palM) return; palM.classList.toggle('corta', !!n); palM.style.webkitLineClamp = n ? String(n) : ''; };
    // ordem: as provas; o "Na prova" curto (só o número de questões); o palpite encurta até 3 linhas; sai o "Na prova";
    // o palpite encurta até 2 linhas; sai o "Antes"; sai o palpite; por último, "Depois vem"
    const encaixaMargem = (lim) => {
      const np = mg.querySelector('.np'), linhasP = palM ? Math.round((clamp(0), palM.offsetHeight) / U) : 0, corta = (ate) => { const a = []; for (let n = linhasP - 1; n >= ate; n--) a.push(() => clamp(n)); return a; };
      const fa = mg.querySelector('.fim-a'), palB = mg.querySelector('.pal-m');
      opcM.forEach((e) => { e.hidden = false; }); if (np) np.classList.remove('curto'); if (fa) fa.hidden = false; if (palB) palB.hidden = false; clamp(0);
      const acoes = [];
      for (const e of opcM) {
        if (e === np) { acoes.push(() => np.classList.add('curto'), ...corta(3), () => { np.hidden = true; }); continue; }
        if (e.dataset.mopc === '3') { acoes.push(...corta(2)); if (fa) acoes.push(() => { fa.hidden = true; }); if (palB) acoes.push(() => { palB.hidden = true; }); }
        acoes.push(() => { e.hidden = true; });
      }
      for (const a of acoes) { if (altMargem() <= lim + 1) break; a(); }
      // depois de sair um bloco grande, o "Na prova" curto pode voltar no lugar que ficou livre
      if (np && np.hidden && fa && fa.hidden) { np.hidden = false; np.classList.add('curto'); if (altMargem() > lim + 1) np.hidden = true; }
    };
    encaixaMargem(disp());
    // 2) a coluna: partes opcionais saem da última para a primeira; depois, a forma mais cheia que cabe
    const poe = (c) => {
      folga(c.f);
      if (perg) { perg.className = 't qp ' + (c.q === 'perg' ? 'tx perg' : c.q + ' v1'); perg.style.marginTop = c.q !== 'perg' && G > 1 ? G * U + 'px' : ''; }
      if (atual) { atual.classList.remove('pa', 'pm'); if (c.a) atual.classList.add(c.a); }
      antigos.forEach((e) => e.classList.toggle('tp', !!c.menor));
    };
    const formas = perg && pal ? FORMAS_ABRE : perg && atual ? FORMAS_PASSO : perg ? FORMAS_FECHO : FOLGAS.map((f) => ({ f }));
    // quando nada cabe: na parada, a forma com respiro entre os parágrafos; no tópico, no mapa e no exemplo, os títulos e blocos
    // ficam com a pauta deles (folga0) e os itens da lista seguem juntos, para a folha rolar o mínimo
    // (nos passos do meio, a forma justa: os parágrafos anteriores, em 15px, ficam juntos; a folha desce menos a cada clique, M24)
    const ROLA = perg && pal ? { f: 'folga', q: 'qm' } : perg && atual ? { f: 'folga0', q: 'perg', a: '', menor: 1 } : perg ? { f: 'folga', q: 'perg' } : { f: 'folga0' };
    const lg = col.querySelector('.lembra-g'); if (lg) lg.hidden = true;
    linhasPal(3); poe(formas[formas.length - 1]);
    const opc = [...col.querySelectorAll('[data-opc]')].sort((x, y) => y.dataset.opc - x.dataset.opc);
    opc.forEach((e) => { e.hidden = false; }); for (const e of opc) { if (cabeCol()) break; e.hidden = true; }
    // B18: o item logo depois de uma frase que desceu para baixo da conta ganha uma pauta antes, se couber (ou se a folha já rola)
    const aposCf = [...col.querySelectorAll('.pontos > li')].find((li, k, a) => k > 0 && a[k - 1].querySelector('.conta-frase.abaixo'));
    if (aposCf) aposCf.classList.add('apos-cf');
    let cabeu = formas.find((c) => { poe(c); return cabeCol(); });
    if (!cabeu && aposCf) { aposCf.classList.remove('apos-cf'); cabeu = formas.find((c) => { poe(c); return cabeCol(); }); if (!cabeu) aposCf.classList.add('apos-cf'); }
    // exemplo: o enunciado nunca fica colado no passo 1 (B19); se só a forma sem respiro coube, sai uma peça opcional (a tabela,
    // depois a fórmula, que repetem a página do texto) para o respiro caber
    if (col.querySelector('.ex-passo')) while (cabeu && !cabeu.f && opc.some((e) => !e.hidden)) { opc.find((e) => !e.hidden).hidden = true; cabeu = formas.find((c) => { poe(c); return cabeCol(); }); }
    if (!cabeu) { // nem a forma mais justa cabe: a folha rola com a faixa, com a forma folgada, e termina com uma pauta livre acima dos botões
      poe(ROLA); if (reserva) col.classList.add('fim-livre');
      encaixaMargem(Math.max(disp(), altCol())); // rolando, a margem vai até o fim da coluna (o "Na prova" volta)
    } else {
      // 3) o palpite da abertura ganha linhas (até o limite); o que ainda sobra vira respiro entre os blocos, pela prioridade
      if (pal) { let r = 3; while (r < MAXP_ABRE) { linhasPal(r + 1); if (!cabeCol()) { linhasPal(r); break; } r++; } }
      const vis = (s) => [...col.querySelectorAll(s)].filter((e) => e.offsetParent);
      if (col.querySelector('.ex-passo')) { // exemplo: uma pauta antes da Resposta e da Fórmula vem antes dos vãos entre os passos
        const ps = vis('.ex-passo');
        // (a pauta depois do enunciado vem antes das pautas entre os passos: o enunciado nunca fica colado no passo 1, B19)
        enche([{ els: vis('.resp:not(.lembra)'), caps: [1, 1, 1, 2] }, { els: vis('.resp.lembra'), caps: [1, 1, 1, 2] }, { els: vis('.opc-tab'), caps: [1, 1, 1, 1] },
          { els: ps.slice(0, 1), caps: [1, 1, 2, 3] }, { els: ps.slice(1), caps: [1, 1, 2, 2] }], cabeCol, sobra);
      } else if (perg && !pal) { // parada: o vão entre a pergunta e a explicação e o do título à pergunta vão até 5 pautas; entre os parágrafos, até 3
        // o Guarde da parada anterior entra se couber deixando ao menos uma pauta livre; fica no pé, logo acima da pauta dos botões
        if (lg) { lg.hidden = false; if (!cabeCol() || sobra() < 1) lg.hidden = true; }
        const pars = vis('.par');
        // a pergunta fica no mesmo lugar em todos os passos da parada: o vão título → pergunta é sempre o de uma pauta (B17);
        // o que sobra vai para depois da pergunta, para entre os parágrafos e para antes do "Você guardou"
        enche([{ els: pars.slice(0, 1), max: 5, ordem: 0 }, { els: pars.slice(1), max: 3, ordem: 1 }, { els: vis('.tabela'), max: 1, ordem: 2 }], cabeCol, sobra, true);
        if (lg && !lg.hidden && sobra() > 0) { const k = Math.min(sobra(), 4 - vaoDe(lg)); if (k > 0) { lg.style.marginTop = (vaoDe(lg) + k) * U + 'px'; lg.dataset.extra = '1'; } } // no pé, com até 4 pautas antes dele
      } else if (perg) { // abertura: título → pergunta como no passo a passo (uma pauta, B17); os outros vãos crescem juntos
        enche([{ els: vis('.v1, .f0, .f1').filter((e) => e !== perg), max: 3, ordem: 0 }], cabeCol, sobra, true);
      } else enche([{ els: vis('.v1, .f0, .f1, .f2').filter((e) => vaoDe(e) > 0), caps: [0, 1, 2, 2] }], cabeCol, sobra);
    }
    // 4) notas de margem: nunca em cima de outro bloco da margem nem dos atalhos "no ciclo"
    // (a nota precisa de uma pauta livre em volta; se quem atrapalha é a lista de provas do "Na prova", sai a lista)
    const blocos = () => [...mg.children].filter((e) => !e.hidden && e.offsetParent).map((e) => ({ e, r: e.getBoundingClientRect() }));
    const bate = (r) => blocos().find((o) => Math.min(r.bottom + 16, o.r.bottom) - Math.max(r.top - 16, o.r.top) > 2);
    const pv = mg.querySelector('.np-pv'), pv0 = pv ? pv.hidden : true;
    const notas = () => {
      if (pv) pv.hidden = pv0;
      raiz.querySelectorAll('.esq .nota').forEach((n) => {
        n.hidden = false; let b = bate(n.getBoundingClientRect());
        if (b && pv && !pv.hidden && b.e.classList.contains('np')) { pv.hidden = true; b = bate(n.getBoundingClientRect()); if (b) pv.hidden = false; }
        n.hidden = !!b;
      });
    };
    notas();
    // 5) margem da parada: as pautas que sobram se dividem entre o vão antes do "Na prova" (ou do palpite) e o vão antes de
    //    "Depois vem" (o "Antes" fica no pé); vale a divisão com o menor vão sem tinta, de preferência sem esconder notas
    const meio = [mg.querySelector('.np'), mg.querySelector('.pal-m')].find((e) => e && !e.hidden && e.offsetParent), fimM = mg.querySelector('.fim:not([hidden])');
    const depois = fimM && !(fimM.querySelector('.fim-a') || {}).hidden ? fimM.querySelector('.fim-d > .ml.v1') : null;
    if (meio && depois) {
      const topoM = rola.getBoundingClientRect().top + 42, fundoM = rola.getBoundingClientRect().bottom - 12;
      const maiorVao = () => { const rs = [...blocos().map((o) => o.r), ...[...col.querySelectorAll('.nota')].filter((n) => !n.hidden).map((n) => n.getBoundingClientRect())].sort((x, y) => x.top - y.top); let y = topoM, mx = 0; for (const r of rs) { mx = Math.max(mx, r.top - y); y = Math.max(y, r.bottom); } return Math.max(mx, fundoM - y) / U; };
      const poeM = (a, d) => { meio.style.marginTop = a ? a * U + 'px' : ''; depois.style.marginTop = d ? (1 + d) * U + 'px' : ''; notas(); };
      let melhor = null;
      for (let a = 0; a <= 3; a++) for (let d = 0; d <= 2; d++) {
        poeM(a, d); if (altMargem() > Math.max(disp(), altCol()) + 1) continue;
        const v = maiorVao(), nt = [...col.querySelectorAll('.nota')].filter((n) => !n.hidden).length;
        if (!melhor || v < melhor.v - 0.05 || (Math.abs(v - melhor.v) <= 0.05 && (nt > melhor.nt || (nt === melhor.nt && a + d < melhor.a + melhor.d)))) melhor = { v, nt, a, d };
      }
      poeM(melhor ? melhor.a : 0, melhor ? melhor.d : 0);
      if (melhor && melhor.a) meio.dataset.extra = '1'; if (melhor && melhor.d) depois.dataset.extra = '1';
    }
    // B24 (resto): na parada que rola, com o palpite na margem, a vista do alto (rolagem 0) não pode deixar a margem com mais de 5
    // pautas vazias porque o "Antes" não coube nela (ele fica embaixo da faixa, com o rótulo). O palpite encurta uma linha por vez
    // (no mínimo 2, como já é a regra) e o vão antes de "Depois vem" ganha essa linha: o "Antes", que fica no pé, sobe e cabe inteiro.
    // Só vale se a vista do fim da folha não piora
    const faB = mg.querySelector('.fim-a'), dvB = fimM && faB && !faB.hidden ? fimM.querySelector('.fim-d > .ml.v1') : null;
    if (palM && dvB && !palM.closest('[hidden]') && !raiz.classList.contains('calc') && rola.scrollHeight > rola.clientHeight + 1) {
      const st0 = rola.scrollTop, vista = (v) => { rola.scrollTop = v; marcaMais(rola); return vazioEsq(rola, 'm'); }, fimR = () => rola.scrollHeight - rola.clientHeight;
      let n = Math.round((palM.style.webkitLineClamp ? +palM.style.webkitLineClamp : palM.offsetHeight / U)), v0 = vista(0), vf = vista(fimR());
      while (v0 > 5 && n > 2) {
        const mt = dvB.style.marginTop, ex = dvB.dataset.extra; clamp(n - 1); dvB.style.marginTop = (vaoDe(dvB) + 1) * U + 'px'; dvB.dataset.extra = '1';
        const v1 = vista(0), f1 = vista(fimR());
        if (altMargem() > Math.max(disp(), altCol()) + 1 || v1 >= v0 || f1 > Math.max(5, vf)) { clamp(n); dvB.style.marginTop = mt; if (ex) dvB.dataset.extra = ex; else delete dvB.dataset.extra; break; }
        n--; v0 = v1; vf = f1;
      }
      rola.scrollTop = st0;
    }
    // atalho "no ciclo": se não couber ao lado da conta, fica só com o ângulo
    const vers = [...raiz.querySelectorAll('.esq .ver')]; vers.forEach((v) => v.classList.remove('curto'));
    if (vers.some((v) => { const m = v.parentElement.querySelector('.mao'); return m && v.getBoundingClientRect().left < m.getBoundingClientRect().right + 10; })) vers.forEach((v) => v.classList.add('curto'));
    // "Seu caminho" fica na margem só se estiver à vista quando a página abre; na folha que rola ele vai para o fólio
    const cam = mg.querySelector('.caminho-m'), camF = esq.querySelector('.folio .caminho');
    if (cam && !cam.hidden && cam.getBoundingClientRect().bottom > rola.getBoundingClientRect().top + rola.clientHeight - 12 + 1) cam.hidden = true;
    if (cam && camF) camF.hidden = !cam.hidden;
    const rolaEsq = rola.scrollHeight > rola.clientHeight + 1, linhaV = 42 + U * Math.floor((rola.clientHeight - 12 + 1 - 42 + 3) / U); // última linha inteira à vista
    // mapa que rola (margem sem o capítulo): o "Depois vem" desce até a última linha da vista que abre, com o 1.º item inteiro;
    // assim, rolada até o fim, a margem também chega perto do pé da folha
    const dep = mg.querySelector('.cap-m') && mg.classList.contains('sem-cap') && rolaEsq ? mg.querySelectorAll('.ml.v1')[1] : null;
    if (dep && dep.nextElementSibling) {
      const it = dep.nextElementSibling, fundo = it.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(it).top) || 0) - rola.getBoundingClientRect().top;
      const k = Math.min(2, Math.floor((linhaV - fundo + 1) / U)); if (k > 0) { dep.style.marginTop = (1 + k) * U + 'px'; dep.dataset.extra = '1'; }
    }
    // tópico que rola (janela baixa): a margem inteira cabe na vista e fica presa no alto, com o fundo da própria folha; a coluna
    // passa ao lado dela e, rolada até o fim, a margem não fica vazia
    mg.classList.toggle('presa', !!mg.querySelector('.so-lista') && rolaEsq && altMargem() <= disp() + 1);
    rola.classList.toggle('mg-presa', mg.classList.contains('presa')); // M27: sobre a margem presa, a máscara do alto fica em 13px
    // página direita com botões que rola: termina com uma pauta livre acima deles, como a esquerda (M23)
    raiz.querySelectorAll('.pag.dir.acoes-on').forEach((pd) => {
      const pp = pd.querySelector('.papel'), r = pd.querySelector('.rola'), f0 = +pp.dataset.fim || 0; if (!f0) return;
      pp.style.minHeight = ''; pp.style.setProperty('--fim', f0); if (pp.offsetHeight + 12 > r.clientHeight + 1) pp.style.setProperty('--fim', f0 + 1);
    });
    raiz.querySelectorAll('.rola').forEach((r) => { casaRolagem(r); marcaMais(r); });
  }
  // A folha que não cabe termina no fim de um bloco: uma faixa da própria folha (com a pauta ou a grade) cobre o que foi cortado,
  // e a seta ⌄ fica em cima dela. O corte nunca cai no meio de uma fração (da conta ou da frase), da Resposta, do Cuidado nem de um
  // item da margem, e um título nunca fica sozinho sem o texto dele. Na página esquerda, margem e coluna têm cada uma a sua faixa.
  // Cada bloco é testado contra a própria faixa (não contra o pé da folha), até nenhum ficar cortado (M21, M22).
  const INTEIROS = '.mao.r2, .tabela, .cuidado, .cuid, .guarde, .formula, .nivel, .rb, .b.sec, .b.entre, .vals, .no, .rno, .fr';
  // texto em várias linhas: conta a linha (pauta), não a caixa. O ponto do resumo do tópico também é inteiro (B23)
  const INTEIROS_TX = '.resp, .ex-passo .conta, .fim-r, .margem p.t, .margem li.t, .pontos > li > p.t';
  const COM_FIO = '.cuidado, .cuid, .b.sec, .b.entre, .tabela, .vals, .formula';
  const TITULOS = '.ml, .rot, .t2';
  // no alto da coluna e da página direita (M30, B25): o que não pode aparecer partido quando a folha rola
  const ALTO_INTEIROS = '.mao.r2, .fr, .rb, .no, .formula, .mini-bt', ALTO_TX = '.pontos > li > p.t, .resp';
  // faixa do alto da folha (margem "m", coluna "c" ou página direita "d"): do alto da área que rola até fim (na folha), com a pauta
  // ou a grade na mesma fase da folha
  function poeAlto(pag, nome, fim, st, x, w) {
    let ca = pag.querySelector(`.corte-alto[data-r="${nome}"]`);
    if (fim && !ca) { ca = document.createElement('div'); ca.className = 'corte-alto'; ca.dataset.r = nome; ca.setAttribute('aria-hidden', 'true'); pag.appendChild(ca); }
    if (!ca) return; ca.hidden = !fim;
    if (fim) { ca.style.height = (fim - st) + 'px'; ca.style.left = x + 'px'; ca.style.width = w + 'px'; ca.style.setProperty('--fase', (((42 - st) % U) + U) % U + 'px'); }
  }
  function marcaMais(rola) {
    const pag = rola.parentElement, mais = rola.scrollHeight - rola.clientHeight - rola.scrollTop > 8;
    pag.classList.toggle('tem-mais', mais); rola.classList.toggle('rolou', rola.scrollTop > 1);
    const esq = pag.classList.contains('esq'), M = esq ? parseFloat(getComputedStyle(pag).getPropertyValue('--M')) || 150 : 0;
    const regioes = esq ? [['m', 0, M], ['c', M, rola.clientWidth]] : [['c', 0, rola.clientWidth]];
    const r0 = rola.getBoundingClientRect(), st = rola.scrollTop, V = st + rola.clientHeight, linha = (y) => 42 + U * Math.floor((y - 42 + 3) / U);
    const y = (v) => v - r0.top + st; // da tela para a folha
    // os blocos que não podem ser cortados, com o alto e o fundo da tinta de cada um
    const blocos = [];
    if (mais) {
      rola.querySelectorAll(INTEIROS).forEach((e) => { if (!e.offsetParent) return; const r = e.getBoundingClientRect(); if (r.height < 2) return; blocos.push({ e, r, t: y(r.top) - (e.matches('.rno') ? 16 : 0), b: y(r.bottom), fio: e.matches(COM_FIO) }); });
      // texto: cada linha senta na pauta; o bloco está cortado se a 1.ª linha fica à vista e a última não. Alto = 20px acima da
      // 1.ª linha de base (o alto da letra), fundo = 6px acima da última (a faixa fica 6px abaixo da última linha à vista)
      rola.querySelectorAll(INTEIROS_TX).forEach((e) => { if (!e.offsetParent || e.closest('[hidden]')) return; const r = e.getBoundingClientRect(); if (r.height < 2) return;
        const dy = e.matches('.t') ? parseFloat(getComputedStyle(e).top) || 0 : 0; blocos.push({ e, r, t: y(r.top - dy) + 10, b: y(r.bottom - dy) - 6, fio: false }); });
    }
    // B22: no alto, a margem também é "inteiro ou nada". Quando a folha rola, o item da margem que a rolagem tirou só em parte da
    // vista fica coberto por uma faixa da própria folha, até o fim dele; o rótulo ("Seu palpite", "Na prova", "Antes") anda junto
    // com o 1.º texto dele, para o texto nunca aparecer sem o rótulo. As notas de margem seguem a mesma regra.
    if (esq) {
      const mg = rola.querySelector('.margem'); let fimA = 0;
      if (mg && st > 1 && !mg.classList.contains('presa')) { // (a margem presa não rola: nada nela sai da vista)
        const mascara = st + 21; // a máscara do alto da folha rolada (.rola.rolou::before)
        const vivo = (e) => !!e.offsetParent && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none';
        const caixa = (e) => { // caixa na pauta (sem a descida da letra): alto da letra (10px abaixo da linha de cima) e a última linha
          const r = e.getBoundingClientRect(), dy = e.matches('.t') ? parseFloat(getComputedStyle(e).top) || 0 : e.matches('.nota') ? parseFloat(getComputedStyle(e).getPropertyValue('--dy-tm')) || 10 : 0;
          return { t: y(r.top - dy) + 10, b: y(r.bottom - dy) };
        };
        const folhas = [...mg.querySelectorAll('p.t, li.t, .regua-t')].filter(vivo), unidades = [];
        // (um rótulo seguido de outro rótulo, como "Exemplo resolvido" antes de "Na prova", fica sozinho)
        for (let k = 0; k < folhas.length; k++) { const u = caixa(folhas[k]); if (folhas[k].matches('.ml') && folhas[k + 1] && !folhas[k + 1].matches('.ml')) { u.b = Math.max(u.b, caixa(folhas[k + 1]).b); k++; } unidades.push(u); }
        rola.querySelectorAll('.nota').forEach((n) => { if (vivo(n)) unidades.push(caixa(n)); });
        // a faixa termina 6px abaixo da última linha do item: cobre também a descida das letras dela (g, p, q)
        for (const u of unidades) if (u.t < mascara && u.b > mascara + 8) fimA = Math.max(fimA, linha(u.b) + 6);
      }
      poeAlto(pag, 'm', fimA, st, 0, M - 1);
    }
    // M30, B25: no alto da coluna e da página direita vale o mesmo "inteiro ou nada". A conta em duas pautas, a fração, o botão, a
    // fileira do mapa (nó e nome) e a fileira da barra de frações (barra e rótulo) que a rolagem tirou só em parte da vista (pela
    // máscara do alto ou, na coluna, pela pergunta presa) ficam cobertos por uma faixa da própria folha, até o fim deles
    {
      const x0 = esq ? M : 0; let fimC = 0;
      if (st > 1) {
        let lim = st + 21;
        const pq = esq ? rola.querySelector('.qp.perg') : null;
        if (pq && pq.offsetParent && getComputedStyle(pq).position === 'sticky') { const r = pq.getBoundingClientRect(); if (r.top <= r0.top + 13) lim = Math.max(lim, y(r.bottom) - (parseFloat(getComputedStyle(pq).getPropertyValue('--dy')) || 0)); }
        // fundo da tinta: do texto, a linha de base mais a descida da letra; da fração, o denominador
        const tintaTx = (d) => y(d.getBoundingClientRect().bottom) - (parseFloat(getComputedStyle(d).top) || 0) + 5;
        const tintaFr = (d) => Math.max(0, ...[...d.querySelectorAll('.fr > span:last-child')].map((s) => y(s.getBoundingClientRect().bottom)));
        const ate = (b) => 42 + U * Math.ceil((b - 50) / U) + 6; // a faixa termina 6px abaixo de uma linha (cobre a descida da letra)
        const us = [];
        rola.querySelectorAll(ALTO_INTEIROS).forEach((e) => {
          if (!e.offsetParent || e.closest('[hidden]') || (pq && pq.contains(e)) || (!e.matches('.rb') && e.closest('.rb'))) return; // (o rótulo da barra conta com a fileira dele)
          const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || (+cs.opacity === 0 && !e.matches('.rb'))) return; // (a fileira da barra existe mesmo com o rótulo ainda apagado, na construção)
          const r = e.getBoundingClientRect(); if (r.height < 4 || (r.left + r.right) / 2 - r0.left < x0) return;
          const t = y(r.top); let b, fim;
          if (e.matches('.rb')) { // fileira da barra de frações: barra e rótulo ocupam a fileira (duas pautas) e a faixa vai até o fim dela
            b = y(r.bottom); const tinta = Math.max(tintaFr(e), ...[...e.querySelectorAll('.t')].filter((d) => !d.querySelector('.mao.r2')).map(tintaTx)); fim = Math.max(b, tinta + 1);
          } else {
            b = e.matches('.mao.r2') ? tintaFr(e) || y(r.bottom) - 15 : e.matches('.fr') ? tintaFr(e) || y(r.bottom) : y(r.bottom) + (e.matches('.formula') ? 12 : 0);
            if (e.matches('.no') && e.nextElementSibling && e.nextElementSibling.matches('.rno')) { const tx = e.nextElementSibling.querySelector('.t'); if (tx) b = Math.max(b, tintaTx(tx)); } // fileira do mapa: nó e nome
            fim = ate(b);
          }
          us.push({ t, b, fim });
        });
        // o ponto do resumo do tópico e a Resposta do exemplo também são inteiros no alto, como no pé (B23): sem o número e o começo,
        // o resto do ponto ficava solto no alto da coluna. Conta a linha (pauta): alto da letra da 1.ª linha e a última linha de base
        rola.querySelectorAll(ALTO_TX).forEach((e) => {
          if (!e.offsetParent || e.closest('[hidden]')) return; const r = e.getBoundingClientRect(); if (r.height < 4 || (r.left + r.right) / 2 - r0.left < x0) return;
          let t = Infinity, b = tintaFr(e);
          for (const d of e.matches('.t') ? [e] : e.querySelectorAll('.t')) { const q = d.getBoundingClientRect(), dy = parseFloat(getComputedStyle(d).top) || 0; t = Math.min(t, y(q.top - dy) + 10); b = Math.max(b, y(q.bottom - dy) + 5); }
          if (t < Infinity) us.push({ t, b, fim: ate(b) });
        });
        // a faixa que cobre um bloco não pode partir o vizinho (o botão "no ciclo" e a conta dele, por exemplo): ela desce até nenhum
        // bloco ficar meio coberto
        for (let volta = 0, mudou = true; mudou && volta < 8; volta++) {
          mudou = false; const c = Math.max(lim, fimC);
          for (const u of us) if (u.t < c - 2 && u.b > c + 2 && u.fim > fimC) { fimC = u.fim; mudou = true; }
        }
        // o atalho "no ciclo" que ficou meio embaixo da máscara (ou da faixa) some, como embaixo da faixa de baixo (B21); a conta dele fica
        const c = Math.max(lim, fimC); rola.querySelectorAll('.ver').forEach((v) => { const r = v.getBoundingClientRect(); v.__alto = r.height > 0 && y(r.top) < c - 1 && y(r.bottom) > c + 1; });
      } else rola.querySelectorAll('.ver').forEach((v) => { v.__alto = false; });
      poeAlto(pag, esq ? 'c' : 'd', fimC, st, x0, rola.clientWidth - x0);
    }
    for (const [nome, x0, x1] of regioes) {
      let fx = pag.querySelector(`.corte[data-r="${nome}"]`); if (!mais) { if (fx) fx.hidden = true; pag.querySelectorAll('.ver').forEach((v) => v.classList.toggle('sob', !!v.__alto)); continue; }
      const dentro = (r) => { const cx = (r.left + r.right) / 2 - r0.left; return cx >= x0 && cx < x1; };
      // abaixo da última linha que aparece inteira; com botões embaixo, a pauta que encosta neles fica sempre coberta na coluna
      // (a margem fica ao lado dos botões, não em cima deles: ela vai até a última linha, como em 1440, M26)
      let topo = linha(V - 12 - (nome === 'c' && pag.classList.contains('acoes-on') ? U : 0) + 1) + 6;
      const meus = blocos.filter((o) => dentro(o.r));
      for (let volta = 0, mudou = true; mudou && volta < 12; volta++) {
        mudou = false;
        for (const o of meus) { // bloco cortado pela faixa: a faixa sobe para o começo dele (sem esconder a folha inteira)
          if (o.t < topo - 2 && o.b > topo + 1) { const nt = o.fio ? o.t - 3 : linha(o.t) + 6; if (nt < topo && nt > st + 36) { topo = nt; mudou = true; } }
        }
        // título órfão: se na última linha à vista só há título, ele vai junto para baixo da faixa
        const vis = []; rola.querySelectorAll('.t').forEach((e) => { if (!e.offsetParent || e.closest('.nota')) return; const r = e.getBoundingClientRect(); if (!r.height || !dentro(r)) return; const t = y(r.top); if (t >= topo - 4 || t < st) return; vis.push({ e, t, b: Math.min(y(r.bottom), topo) }); });
        if (!vis.length) continue; const Lb = Math.max(...vis.map((v) => v.b)), naLinha = vis.filter((v) => v.b > Lb - 26);
        if (!naLinha.every((v) => v.e.matches(TITULOS) && !v.e.matches('.ng'))) continue;
        const t = Math.min(...naLinha.map((v) => v.t)); if (t <= st + 60) continue; const nt = linha(t) + 6; if (nt < topo) { topo = nt; mudou = true; }
      }
      // atalho "no ciclo" da conta que ficou embaixo da faixa: a borda de cima dele não aparece como uma lasca acima dela (B21)
      rola.querySelectorAll('.ver').forEach((v) => { const r = v.getBoundingClientRect(); if (!dentro(r)) return; v.classList.toggle('sob', y(r.top) + r.height / 2 > topo || !!v.__alto); });
      const yf = topo - st; if (!fx) { fx = document.createElement('div'); fx.className = 'corte'; fx.dataset.r = nome; fx.setAttribute('aria-hidden', 'true'); pag.appendChild(fx); }
      fx.hidden = yf >= rola.clientHeight - 1; fx.style.top = yf + 'px'; fx.style.height = (rola.clientHeight - yf) + 'px'; fx.style.left = x0 + 'px'; fx.style.width = (x1 - x0) + 'px';
      fx.style.setProperty('--fase', (((42 - st - yf) % U) + U) % U + 'px');
    }
    // M28: o controle que ficou embaixo de uma faixa (ou da máscara do alto, ou do pé) não recebe o clique pelo papel em branco
    rola.querySelectorAll(CONTROLES).forEach((e) => e.classList.toggle('coberto', !!tampado(rola, e, false)));
  }
  // Controles dentro da folha que rola. tampado(): o controle está embaixo de uma faixa, da máscara do alto ou do pé da folha?
  // Pelo centro (para o clique) ou, "estrito", pela caixa com o anel de foco (5px em volta). Devolve 'alto', 'baixo' ou ''.
  const CONTROLES = 'a[href], button, textarea, [tabindex]:not([tabindex="-1"])';
  function tampado(rola, e, estrito) {
    const r = e.getBoundingClientRect(); if (!r.width && !r.height) return '';
    const pag = rola.parentElement, r0 = rola.getBoundingClientRect(), m = estrito ? 5 : 0, cx = (r.left + r.right) / 2;
    const a = estrito ? r.top - m : (r.top + r.bottom) / 2, z = estrito ? r.bottom + m : a, xa = estrito ? r.left : cx, xz = estrito ? r.right : cx;
    const M = pag.classList.contains('esq') ? parseFloat(getComputedStyle(pag).getPropertyValue('--M')) || 150 : 0;
    const masc = rola.classList.contains('mg-presa') && cx - r0.left < M ? 13 : rola.scrollTop > 1 ? 21 : 13; // (M27)
    if (a < r0.top + masc) return 'alto';
    if (z > r0.top + rola.clientHeight - 12) return 'baixo';
    for (const f of pag.querySelectorAll('.corte, .corte-alto')) {
      if (f.hidden) continue; const q = f.getBoundingClientRect(); if (!q.height || xz < q.left || xa > q.right || z <= q.top || a >= q.bottom) continue;
      return f.classList.contains('corte-alto') ? 'alto' : 'baixo';
    }
    return '';
  }
  // M28: o controle que recebe o foco pelo teclado nunca fica embaixo de uma faixa: a folha rola, de pauta em pauta, até ele (com o
  // anel) sair de baixo dela. Só pelo teclado (com o mouse, o aluno clica no que está à vista; arrastar o P não mexe na folha)
  let ultimoToque = 0;
  function revela(rola, e) {
    const max = rola.scrollHeight - rola.clientHeight; if (max < 1) return;
    marcaMais(rola); const lado = tampado(rola, e, true); if (!lado) return;
    const st0 = rola.scrollTop, base = Math.round(st0 / U) * U, passo = lado === 'alto' ? -U : U;
    for (let v = base + passo; ; v += passo) {
      const w = Math.max(0, Math.min(max, v)); rola.scrollTop = w; marcaMais(rola);
      if (!tampado(rola, e, true)) { rola.__fixo = w; rola.__parou = w; return; }
      if (w === 0 || w === max) break;
    }
    // não há pauta em que ele apareça inteiro com o anel: fica a mais perto em que o centro dele está à vista
    for (let v = base + passo; ; v += passo) {
      const w = Math.max(0, Math.min(max, v)); rola.scrollTop = w; marcaMais(rola);
      if (!tampado(rola, e, false)) { rola.__fixo = w; rola.__parou = w; return; }
      if (w === 0 || w === max) break;
    }
    rola.scrollTop = st0; marcaMais(rola);
  }
  // B24: maior sequência de pautas vazias da página esquerda como o aluno a vê agora (margem e coluna): conta a tinta à vista (texto,
  // conta à mão, notas, ícones, palpite, botões), sem o que está embaixo da máscara do alto e das faixas. Mesma régua da revisão:
  // a pauta k vai de 24px acima da linha até 5px abaixo dela, do cabeçalho até o fólio.
  function vazioEsq(rola, so) { // (so = 'm': só a margem)
    const pag = rola.parentElement, P = pag.getBoundingClientRect(), M = parseFloat(getComputedStyle(pag).getPropertyValue('--M')) || 150;
    const folio = pag.querySelector('.folio').getBoundingClientRect().top - P.top, st = rola.scrollTop, ch = rola.clientHeight;
    const alto = (n) => { const ca = pag.querySelector(`.corte-alto[data-r="${n}"]`); return ca && !ca.hidden ? ca.getBoundingClientRect().bottom - P.top : 0; };
    const faixa = (n) => { const f = pag.querySelector(`.corte[data-r="${n}"]`); return f && !f.hidden ? f.getBoundingClientRect().top - P.top : ch; };
    const reg = { m: { lo: Math.max(rola.classList.contains('mg-presa') ? 13 : st > 1 ? 21 : 13, alto('m')), hi: Math.min(faixa('m'), ch), ink: [] }, c: { lo: Math.max(st > 1 ? 21 : 13, alto('c')), hi: Math.min(faixa('c'), ch), ink: [] } };
    rola.querySelectorAll('.t, .mao, .nota > span, svg.ic, textarea, .regua-t button').forEach((e) => {
      if (e.closest('[hidden]') || (!e.offsetParent && e.tagName.toLowerCase() !== 'svg')) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return;
      const r = e.getBoundingClientRect(); if (r.height < 2 || r.width < 2) return;
      const g = (r.left + r.right) / 2 - P.left < M ? reg.m : reg.c, t = Math.max(r.top - P.top, g.lo), b = Math.min(r.bottom - P.top, g.hi);
      if (b > t) g.ink.push([t, b, e.matches('.t, .mao, .nota > span') ? 6 : 1]); // (a caixa do texto passa uns px da letra: conta a partir de 6px)
    });
    pag.querySelectorAll('.acoes button, .acoes .lk, .acoes .estado .t').forEach((e) => { const r = e.getBoundingClientRect(); if (r.height > 2 && e.textContent.replace(/\u00a0/g, '').trim()) reg.c.ink.push([r.top - P.top, r.bottom - P.top, e.matches('button') ? 1 : 6]); });
    let mx = 0;
    for (const g of so === 'm' ? [reg.m] : [reg.m, reg.c]) {
      let cur = 0;
      for (let k = 0; 42 + U * k - 24 < folio; k++) { const Ly = 42 + U * k, a = Ly - 24, z = Math.min(Ly + 5, folio); cur = g.ink.some(([t, b, q]) => Math.min(b, z) - Math.max(t, a) >= q) ? 0 : cur + 1; mx = Math.max(mx, cur); }
    }
    return mx;
  }
  function prende(rola) { // a folha que rola por dentro sempre para numa linha (múltiplo da pauta)
    // (M29: enquanto o aluno segura a barra de rolagem, a posição é a do cursor: a folha só assenta quando ele solta)
    rola.addEventListener('scroll', () => { marcaMais(rola); clearTimeout(rola.__tm); if (barra && barra.rola === rola) return; rola.__tm = setTimeout(() => assenta(rola), 120); }, { passive: true });
  }
  // M29: barra de rolagem visível (Chrome no Windows, Mac com mouse). O clique na própria folha (o papel ocupa toda a largura dela),
  // na borda da direita, é na barra (também a barra que aparece por cima do papel, no Mac): até soltar, nada assenta. Ao soltar, a
  // folha assenta uma vez, no sentido do arrasto inteiro (de onde ele começou)
  let barra = null;
  document.addEventListener('pointerdown', (ev) => {
    const r = ev.target; if (!r || !r.classList || !r.classList.contains('rola') || ev.offsetX < r.clientWidth - 16) return;
    barra = { rola: r, st0: r.scrollTop }; clearTimeout(r.__tm);
  }, true);
  const soltaBarra = () => {
    if (!barra) return; const { rola, st0 } = barra; barra = null;
    rola.__parou = st0; clearTimeout(rola.__tm); rola.__tm = setTimeout(() => assenta(rola), 120); // (o clique no trilho ainda anima um pouco)
  };
  document.addEventListener('pointerup', soltaBarra, true); document.addEventListener('pointercancel', soltaBarra, true); addEventListener('blur', soltaBarra);
  function assenta(rola) {
    const st = rola.scrollTop, max = rola.scrollHeight - rola.clientHeight; let alvo = Math.round(st / U) * U;
    // B24: a página esquerda não para numa pauta em que o bloco seguinte ainda não coube (ficou embaixo da faixa) e deixou mais de
    // 5 pautas vazias seguidas: ela segue até a pauta boa mais perto, no sentido em que o aluno rolava (se não houver, no outro).
    // (onde o próprio livro pôs a folha, depois do Continuar ou para mostrar o controle com o foco, ela fica: rola.__fixo)
    if (rola.parentElement.classList.contains('esq') && max > 1 && alvo !== rola.__fixo) {
      // (o alto e o fim da folha sempre valem: o aluno sempre chega ao título e ao fim)
      const bom = (v) => { if (v <= 0 || v >= max) return true; rola.scrollTop = v; marcaMais(rola); return vazioEsq(rola) <= 5; };
      if (!bom(alvo)) {
        const s = Math.sign(st - (rola.__parou != null ? rola.__parou : 0)) || 1; let achou = null;
        for (const d of [s, -s]) { for (let v = alvo + d * U; v >= 0 && v <= max; v += d * U) if (bom(v)) { achou = v; break; } if (achou != null) break; }
        if (achou != null) alvo = achou;
      }
      rola.scrollTop = st; marcaMais(rola); rola.__fixo = alvo;
    }
    rola.__parou = alvo;
    if (Math.abs(alvo - rola.scrollTop) > .5) rola.scrollTo({ top: alvo, behavior: reduz() ? 'auto' : 'smooth' });
  }
  function desenha(veioDeFora) {
    if (figura) figura.para(); figura = null;
    const t = est.tela === 'mapa' ? telaMapa() : est.tela === 'parada' ? telaParada() : telaTopico(), longa = naFita();
    mesa.innerHTML = `<div class="livro" id="livro">${t.esq}${t.dir}${fitaHTML(longa && !veioDeFora)}</div>${abasHTML()}`;
    if (t.fim) { const pd = mesa.querySelector('.dir .papel'); pd.style.setProperty('--fim', t.fim); pd.dataset.fim = t.fim; }
    document.getElementById('trilha-fim').textContent = t.titulo; document.getElementById('bt-materia').hidden = est.tela === 'parada';
    document.title = t.titulo + ' · Caderno de geometria (modelo 5)';
    prepara(mesa); t.depois(mesa); ajusta(mesa); mesa.querySelectorAll('.rola').forEach(prende);
    if (longa && veioDeFora) requestAnimationFrame(() => requestAnimationFrame(() => { const f = mesa.querySelector('.fita'); if (f) f.classList.add('aqui'); }));
    if (est.tela === 'parada' && est.pagina === 'exemplo' && !primeira && !reduz()) mesa.querySelector('.esq .col').classList.add('escreve');
    poeURL(); primeira = false;
  }
  function trocaPasso() { // dentro da mesma parada: só a página esquerda muda; a figura continua onde está
    const i = est.parada, b = L.blocos[i - 1], passos = b.texto.length + 2, p = est.inteira ? passos : Math.min(est.passo, passos), esq = mesa.querySelector('.pag.esq');
    esq.querySelector('.margem').innerHTML = margemParada(b, i, 'texto', p, passos);
    esq.querySelector('.col').innerHTML = colParada(b, i, 'texto', p, passos); esq.querySelector('.acoes').innerHTML = acoesParada(b, i, 'texto', p, passos);
    prepara(esq); mesa.querySelector('.pag.dir').classList.toggle('aberto', p < passos); ajusta(mesa);
    // folha que rola: no passo a passo, desce só o que for preciso para o parágrafo novo aparecer inteiro, acima da faixa; a pergunta
    // fica presa no alto da coluna (M24), e o começo do parágrafo novo nunca passa para baixo dela. No fecho, abre no alto
    const rola = esq.querySelector('.rola'), max = rola.scrollHeight - rola.clientHeight, novo = esq.querySelector('.par.atual');
    let alvo = 0;
    if (max > 1 && novo && p < passos) {
      const r0 = rola.getBoundingClientRect(), dc = (v) => v - r0.top + rola.scrollTop, rn = novo.getBoundingClientRect(), dyN = parseFloat(getComputedStyle(novo).top) || 0;
      const topoN = dc(rn.top - dyN), baseN = dc(rn.bottom - dyN); // alto da 1.ª linha e a última linha de base do parágrafo novo
      const fr = [...novo.querySelectorAll('.fr')].map((f) => dc(f.getBoundingClientRect().bottom) - 6), precisa = Math.max(baseN, ...fr);
      const q = esq.querySelector('.qp.perg'), altQ = q ? Math.round(q.offsetHeight / U) * U : 0;
      const desce = Math.ceil((precisa + 38 - rola.clientHeight) / U) * U, teto = Math.floor((topoN - 12 - altQ) / U) * U;
      alvo = Math.min(max, Math.max(0, Math.min(desce, teto)));
    }
    rola.__fixo = alvo; rola.__parou = alvo; // (B24: aqui a folha fica onde o livro a pôs)
    if (Math.abs(rola.scrollTop - alvo) > 1) rola.scrollTo({ top: alvo, behavior: reduz() ? 'auto' : 'smooth' });
    poeURL(); const foco = esq.querySelector('.acoes .bt-ir'); if (foco) foco.focus({ preventScroll: true });
  }
  function ir(tela, o) {
    if (est.tela === 'parada' && tela !== 'parada') est.parou = { parada: est.parada, pagina: est.pagina }; // a fita fica onde o aluno parou
    Object.assign(est, { tela, novo: false }, o || {}); guarda(); desenha(true);
  }
  const abreParada = (n, pg) => ir('parada', { parada: n, pagina: pg || 'texto', passo: 1, inteira: pg === 'exemplo' || est.feitas.has(n) });
  function guardaPalpite() { const p = document.getElementById('palpite'); if (p) { const v = p.value.trim(); if (v) est.palpite[est.parada] = v.slice(0, 160); else delete est.palpite[est.parada]; } }

  // ---------- comandos ----------
  const ACOES = {
    continuar() { guardaPalpite(); est.passo++; est.novo = true; guarda(); trocaPasso(); },
    inteira() { guardaPalpite(); est.inteira = true; est.novo = false; guarda(); trocaPasso(); },
    passos() { est.inteira = false; est.passo = 1; est.novo = false; trocaPasso(); },
    exemplo() { ir('parada', { pagina: 'exemplo', inteira: true }); },
    texto() { ir('parada', { pagina: 'texto', inteira: true }); },
    entendi() { const i = est.parada; est.feitas.add(i); est.rever.delete(i); if (i < N) ir('parada', { parada: i + 1, pagina: 'texto', passo: 1, inteira: est.feitas.has(i + 1) }); else ir('mapa'); },
    ainda() { est.rever.add(est.parada); est.feitas.delete(est.parada); ir('parada', { pagina: 'texto', passo: 1, inteira: false }); },
    lido() { est.topico = est.topico === 'lido' ? null : 'lido'; guarda(); marcaTopico(); },
    rever() { est.topico = est.topico === 'rever' ? null : 'rever'; guarda(); marcaTopico(); },
    tocar() { if (tocaDeNovo) tocaDeNovo(); },
  };
  function marcaTopico() { mesa.querySelectorAll('[data-ac="lido"],[data-ac="rever"]').forEach((b) => b.setAttribute('aria-pressed', String(est.topico === b.dataset.ac))); }
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-ir],[data-ac],[data-ver],[data-parado],.mais'); if (!el) return;
    if (el.tagName === 'A') ev.preventDefault();
    if (el.matches('.mais')) { const r = el.parentElement.querySelector('.rola'); r.scrollBy({ top: Math.max(U * 3, Math.floor(r.clientHeight / U / 2) * U), behavior: reduz() ? 'auto' : 'smooth' }); return; }
    if (el.dataset.ver) { if (figura && figura.angulo) figura.angulo(+el.dataset.ver, 900); mesa.querySelectorAll('.ver').forEach((b) => b.setAttribute('aria-pressed', String(b === el))); return; }
    if (el.dataset.ac) { ACOES[el.dataset.ac](); return; }
    const d = el.dataset.ir; if (!d) return;
    if (d === 'parou') { if (!naFita()) ir('parada', { parada: est.parou.parada, pagina: est.parou.pagina, passo: 1, inteira: true }); }
    else if (d === 'parada') abreParada(+el.dataset.n, el.dataset.pg);
    else ir(d);
  });
  document.addEventListener('input', (ev) => { if (ev.target.id === 'palpite') { guardaPalpite(); guarda(); } });
  // M28: foco pelo teclado num controle da folha que rola: ele sai de baixo da faixa (e confere de novo depois que o navegador termina
  // o dele, que pode ter rolado a folha para mostrar o controle)
  let ultimoAlvo = null;
  document.addEventListener('pointerdown', (ev) => { ultimoToque = performance.now(); ultimoAlvo = ev.target; }, true);
  document.addEventListener('focusin', (ev) => {
    const e = ev.target, rola = e && e.closest ? e.closest('.rola') : null; if (!rola || e === rola) return;
    const toque = ultimoAlvo && performance.now() - ultimoToque < 600 && (e.contains(ultimoAlvo) || (!!e.closest('svg') && e.closest('svg') === (ultimoAlvo.closest ? ultimoAlvo.closest('svg') : null)));
    if (toque || !e.matches(':focus-visible')) return;
    revela(rola, e); requestAnimationFrame(() => { if (document.activeElement === e) revela(rola, e); });
  });
  document.addEventListener('keydown', (ev) => {
    const a = document.activeElement, digitando = a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA');
    if (ev.key === '/' && !digitando) { ev.preventDefault(); document.getElementById('busca').focus(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && a && a.matches && a.matches('.mini circle')) { ev.preventDefault(); a.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; } // mini-mapa pelo teclado
    if (digitando || ev.altKey || ev.ctrlKey || ev.metaKey || est.tela !== 'parada' || est.pagina !== 'texto') return;
    const noBotao = a && (a.tagName === 'BUTTON' || a.tagName === 'A' || a.getAttribute('role') === 'slider');
    if ((ev.key === 'Enter' && !noBotao) || (ev.key === 'ArrowRight' && !(a && a.getAttribute('role') === 'slider'))) { const b = mesa.querySelector('[data-ac="continuar"]'); if (b) { ev.preventDefault(); ACOES.continuar(); } }
    else if (ev.key === 'ArrowLeft' && !(a && a.getAttribute('role') === 'slider') && !est.inteira && est.passo > 1) { ev.preventDefault(); est.passo--; est.novo = false; trocaPasso(); }
  });
  const btTema = document.getElementById('bt-tema'), rotTema = () => { btTema.textContent = html.dataset.theme === 'dark' ? 'Dia' : 'Noite'; };
  btTema.addEventListener('click', () => { html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('m5-tema', html.dataset.theme); } catch (e) { /* sem armazenamento */ } rotTema(); poeURL(); });
  rotTema();
  let tr = 0; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { mede(); calibra(); desenha(); }, 140); });

  // ---------- começa quando as fontes do site estiverem prontas (a linha de base depende delas) ----------
  const fontes = document.fonts && document.fonts.load ? Promise.all(['400 17px "Familjen Grotesk"', 'italic 400 17px "Familjen Grotesk"', '800 27px "Inter Tight"', '600 26px "Caveat"', '700 27px "Dancing Script"'].map((f) => document.fonts.load(f)).concat([document.fonts.load('400 26px "Kalam"', 'Lπ'), document.fonts.load('800 24px "Inter Tight Grego"', 'θπ')])).catch(() => {}) : Promise.resolve();
  Promise.race([fontes, new Promise((r) => setTimeout(r, 2500))]).then(() => { mede(); calibra(); desenha(); });
})();

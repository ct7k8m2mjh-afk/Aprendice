/* Aba Simulados em blocos (proposta, 23/12/2026, 2ª passada): busca, filtros, uma linha por instituição, simulado por conteúdo e histórico.
   Prévia: não abre a prova; o botão clicado responde com um recado curto junto dele. Os dados (415 provas de 57 instituições) são os do site. */
(function () {
  'use strict';
  const I = /*ICONES*/{}/*FIM*/;
  const LOGO = /*LOGO*/{}/*FIM*/;
  const RISCO = /*RISCO*/{}/*FIM*/;
  const icone = (n, tam = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${tam}" height="${tam}" aria-hidden="true" focusable="false"><path d="${I[n] || ''}"/></svg>`;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NB = '\u00a0';
  const inteira = document.documentElement.classList.contains('inteira');

  /* ---------- dados ---------- */
  const MATS = [['mat', 'Matemática'], ['por', 'Português'], ['qui', 'Química'], ['bio', 'Biologia'], ['fis', 'Física'], ['his', 'História'], ['geo', 'Geografia'], ['ing', 'Inglês'], ['fs', 'Filosofia e Sociologia']];
  const NOME_MAT = Object.fromEntries(MATS);
  const REGIAO = { nac: 'Nacional', sp: 'São Paulo', se: 'Sudeste', sul: 'Sul', ne: 'Nordeste', no: 'Norte', co: 'Centro-Oeste' };
  const ESTADO = { SP: 'São Paulo', RJ: 'Rio de Janeiro', MG: 'Minas Gerais', ES: 'Espírito Santo', PR: 'Paraná', SC: 'Santa Catarina', RS: 'Rio Grande do Sul', AM: 'Amazonas', RR: 'Roraima', TO: 'Tocantins', CE: 'Ceará', MA: 'Maranhão', PE: 'Pernambuco', GO: 'Goiás', MT: 'Mato Grosso' };
  const NOME_CERTO = { ENEM: 'Exame Nacional do Ensino Médio' };
  const TAMBEM = { Fuvest: 'USP' }; // como o aluno também procura
  const MINHA = ['nac', 'sp']; // aluno de exemplo: vai prestar em São Paulo (o ENEM entra sempre)
  const ALVO = ['ENEM', 'Fuvest']; // provas que o aluno de exemplo escolheu no cadastro
  const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const DIA = { d1: ['por', 'ing', 'his', 'geo', 'fs'], d2: ['mat', 'qui', 'bio', 'fis'] };
  /* o aluno de exemplo: "ativo" tem uma prova começada e três feitas; "novo" ainda não fez nenhuma */
  let aluno = new URLSearchParams(location.search).get('aluno') === 'novo' ? 'novo' : 'ativo';
  const COMECADA = { 'enem-2025:d1': { feitas: 38, questao: 39, resta: `3${NB}h${NB}10` } };
  const comecada = (chave) => (aluno === 'ativo' ? COMECADA[chave] : undefined);
  const semAcento = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pedacos = (t) => semAcento(t).split(/[^a-z0-9]+/).filter(Boolean);
  const horas = (h) => { const i = Math.floor(h), m = Math.round((h - i) * 60); return `${i}${NB}h${m ? NB + String(m).padStart(2, '0') : ''}`; };
  const provas = (window.PROVAS || []).map((o) => {
    const nome = NOME_CERTO[o.escola] || o.nome;
    const anos = [...new Set(o.eds.map((e) => e.ano))].sort().reverse(); // do mais novo ao mais antigo
    const palavras = pedacos([o.escola, nome, o.cidade, o.uf, ESTADO[o.uf], REGIAO[o.regiao], TAMBEM[o.escola]].filter(Boolean).join(' '));
    /* o nome por extenso só repete a sigla ("Mackenzie", "Universidade Presbiteriana Mackenzie")? então a segunda linha diz onde fica */
    const repete = o.escola !== 'ENEM' && pedacos(o.escola).every((w) => pedacos(nome).includes(w));
    const segunda = repete ? (o.cidade ? `${o.cidade}, ${o.uf}` : ESTADO[o.uf] || o.uf) : (nome !== o.escola ? nome : '');
    return { ...o, nome, anos, palavras, segunda, publica: o.rede !== 'privada', alvo: ALVO.indexOf(o.escola) };
  }).sort((a, b) => ((a.alvo < 0) - (b.alvo < 0)) || (a.alvo - b.alvo) || a.escola.localeCompare(b.escola, 'pt'));
  const ANOS = [...new Set(provas.flatMap((o) => o.anos))].sort().reverse();
  const porSigla = Object.fromEntries(provas.map((o) => [o.escola, o]));
  /** nome da edição sem o ano ("Verão", "1º semestre", "Medicina") */
  const fase = (e) => {
    let f = (e.fase || '').trim();
    f = f.replace(/^PSU [\d.\/]+\s*\((\w+)\/(\d{4})\)/, 'PSU de $1/$2');
    if (/ver[aã]o|inverno/i.test(f)) f = f.replace(/\s*\d{4}[.\/]\d\b/, '');
    f = f.replace(/(\d)\/\d{4}\b/g, '$1').replace(/\b(\d{4})[.\/](\d)(?![\d\/])/g, (m, a, n) => n + 'º semestre').replace(/(^|[\s(])\d{4}(?=$|[\s,)–—])/g, '$1');
    f = f.replace(/^Vestibular\s+(?=\d)/, '').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').replace(/\s+([,)])/g, '$1').replace(/^[\s–—\-·.,/]+|[\s–—\-·.,/]+$/g, '').replace(/\s[–—]\s/g, ', ');
    return f === 'Vestibular' ? '' : f.charAt(0).toUpperCase() + f.slice(1);
  };
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  /** os nomes das edições de um ano. A palavra "fase" sai do nome ("1ª fase, Biológicas" vira "Biológicas"); só fica quando é ela que separa uma prova da outra */
  const nomesDoAno = (doAno) => {
    const cheios = doAno.map(fase);
    const curtos = cheios.map((f) => maiuscula(f.replace(/\b\dª fase\b/gi, '').replace(/\s{2,}/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '').replace(/\s+,/g, ',').replace(/,\s*,/g, ',')));
    const cheiosUnicos = new Set(curtos.filter(Boolean)).size === curtos.filter(Boolean).length && curtos.filter((c) => !c).length <= 1;
    return cheiosUnicos ? curtos : cheios;
  };
  const partesEnem = (e) => { const soma = (ms) => ms.reduce((t, m) => t + (e.a[m] || 0), 0);
    return [{ id: 'd1', nome: '1º dia', q: soma(DIA.d1), h: `5${NB}h${NB}30` }, { id: 'd2', nome: '2º dia', q: soma(DIA.d2), h: `5${NB}h` }, { id: 'inteira', nome: 'Prova inteira', q: e.q, h: `10${NB}h${NB}30` }]; };

  /* ---------- estado ---------- */
  const st = { busca: '', regiao: 'minha', regiaoAntes: null, tipo: null, ano: null, anoPorBusca: false, limite: 8, escolhida: null, materia: null, qtd: 20, faltaMateria: false };
  const linhaSel = {}; // o que o aluno trocou em cada linha: { ano, ed, parte }
  const ehAno = (t) => /^20\d\d$/.test(t) && ANOS.includes(t);
  const termos = () => pedacos(st.busca);
  /* um ano ainda sendo digitado ("fuvest 20") não esvazia a lista */
  const quaseAno = (t) => /^\d{1,4}$/.test(t) && ANOS.some((a) => a.startsWith(t));
  const filtradas = () => {
    const ts = termos().filter((t) => !quaseAno(t)); // o ano digitado na busca liga o filtro "Ano"; aqui só valem as outras palavras
    return provas.filter((o) => (st.regiao === 'todas' || MINHA.includes(o.regiao)) && (!st.tipo || (st.tipo === 'publica') === o.publica) && (!st.ano || o.anos.includes(st.ano))
      && ts.every((t) => o.palavras.some((p) => p.startsWith(t))));
  };
  /** a prova que a linha mostra agora: o ano (o do filtro; sem filtro, o que o aluno trocou na linha ou o mais recente), a edição e o tamanho */
  const escolhaDe = (o) => {
    const s = linhaSel[o.escola] || {}, pedido = st.ano || s.ano;
    const ano = o.anos.includes(pedido) ? pedido : o.anos[0];
    const doAno = o.eds.filter((e) => e.ano === ano);
    const e = doAno.find((x) => x.id === s.ed) || doAno[0];
    if (o.escola === 'ENEM') { const ps = partesEnem(e), p = ps.find((x) => x.id === s.parte) || ps[0];
      return { o, ano, e, doAno, nomes: [], partes: ps, parte: p, q: p.q, h: p.h, chave: `${e.id}:${p.id}`, titulo: `ENEM ${ano}`, detalhe: p.nome }; }
    const nomes = doAno.length > 1 ? nomesDoAno(doAno) : [], i = doAno.indexOf(e);
    return { o, ano, e, doAno, nomes, partes: null, parte: null, q: e.q, h: horas(e.h), chave: e.id, titulo: `${o.escola} ${ano}`, detalhe: doAno.length > 1 ? nomes[i] || `prova ${ROMANOS[i]}` : '' };
  };
  const nota = (texto) => `<p class="nota" role="status">${icone('check', 16)}<span>${texto}</span></p>`;

  /* ---------- casca ---------- */
  const casca = () => {
    $('#lado').innerHTML = `
      <div class="marca">
        <a href="#" aria-label="Aprendice, ir ao início"><svg class="logo" viewBox="0 0 ${LOGO.W} ${LOGO.H}" overflow="visible" fill="currentColor" role="img" aria-label="Aprendice">
          <defs><filter id="giz-logo" x="-6%" y="-60%" width="112%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="24" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.012 0.1" numOctaves="2" seed="3" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  8 0 0 0 -2.5" result="falhas"/><feComposite in="d" in2="falhas" operator="in"/></filter></defs>
          <path d="${LOGO.d}"/><path d="${RISCO.d}" fill="#B6D312" filter="url(#giz-logo)"/></svg></a>
        <button class="btn-ic" type="button" aria-label="Recolher menu">${icone('esquerda')}</button>
      </div>
      <div class="lado-rolo">
        <nav aria-label="Início e matérias">
          <a class="item-nav inicio" href="#">${icone('inicio')}<span>Início</span></a>
          ${MATS.map(([id, n]) => `<a class="item-nav" href="#"><span style="display:flex;color:var(--m-${id})">${icone('m_' + id)}</span><span>${n}</span></a>`).join('')}
        </nav>
        <div class="grupo">Estudo</div>
        <nav aria-label="Estudo">
          <a class="item-nav ativo" href="#" aria-current="page">${icone('arquivo')}<span>Simulados</span></a>
          <a class="item-nav" href="#">${icone('camadas')}<span>Revisão</span></a>
        </nav>
      </div>
      <div class="rodape"><a class="item-nav" href="#">${icone('config')}<span>Configurações</span></a></div>`;
    $('#topo').innerHTML = `
      <button class="busca-btn" type="button">${icone('busca', 17)}<span class="txt">Busque por conteúdos, provas…</span><kbd>Ctrl K</kbd></button>
      <div class="direita">
        <div class="tema-seg" role="group" aria-label="Tema">
          <button type="button" aria-pressed="true">${icone('sol', 16)}<span>Dia</span></button>
          <button type="button" aria-pressed="false">${icone('lua', 16)}<span>Noite</span></button>
        </div>
        <a class="perfil-chip" href="#"><span class="avatar">${icone('usuario', 18)}</span><span>Meu perfil</span></a>
      </div>`;
    /* o menu e o topo são só o cenário: um recado curto, ao lado do que foi clicado, responde ao toque */
    let relogio = 0;
    const r = $('#recado');
    const some = () => { r.hidden = true; clearTimeout(relogio); removeEventListener('scroll', some); };
    const recado = (t, el) => { const noMenu = !!el.closest('#lado'); r.textContent = t; r.hidden = false; r.classList.toggle('no-menu', noMenu); r.style.left = '0px'; r.style.top = '0px';
      const base = r.offsetParent.getBoundingClientRect(), q = el.getBoundingClientRect(), larg = r.offsetWidth, alt = r.offsetHeight, lado = $('#lado').getBoundingClientRect();
      /* no menu, o recado fica dentro do próprio menu, logo abaixo do item (acima, se não couber); no topo, embaixo do que foi clicado */
      const x = noMenu ? lado.left + 12 : Math.max(244 + 8, Math.min(q.right - larg, innerWidth - larg - 12)), y = noMenu && q.bottom + 6 + alt > lado.bottom - 8 ? q.top - alt - 6 : q.bottom + (noMenu ? 6 : 8);
      r.style.left = Math.round(x - base.left) + 'px'; r.style.top = Math.round(y - base.top) + 'px';
      clearTimeout(relogio); relogio = setTimeout(some, 2600); addEventListener('scroll', some, { once: true, passive: true }); };
    for (const el of $$('#lado a, #lado button, #topo a, #topo button')) el.addEventListener('click', (ev) => { ev.preventDefault();
      if (el.closest('.tema-seg')) { if (el.getAttribute('aria-pressed') !== 'true') recado('Esta prévia só tem o tema claro.', el); return; }
      if (el.getAttribute('aria-current') === 'page') return;
      recado('Nesta prévia, só a aba Simulados funciona.', el); });
  };

  /* ---------- lista que abre por cima (ano) ---------- */
  let pop = null;
  const fechaPop = (devolve) => { if (!pop) return; const { ul, bt, tira } = pop; pop = null; tira(); ul.remove(); bt.setAttribute('aria-expanded', 'false'); if (devolve && document.contains(bt)) bt.focus(); };
  const abrePop = (bt, { rotulo, ops, valor, aoEscolher }) => {
    if (pop && pop.bt === bt) { fechaPop(true); return; }
    fechaPop(false);
    const ul = document.createElement('ul'); ul.className = 'pop'; ul.id = 'pop'; ul.tabIndex = 0; ul.setAttribute('role', 'listbox'); ul.setAttribute('aria-label', rotulo);
    ul.innerHTML = ops.map((o, i) => `<li role="option" id="pop-${i}" data-i="${i}" aria-selected="${o.v === valor}">${icone('check', 16)}<span class="num">${esc(o.t)}</span></li>`).join('');
    $('#principal').append(ul);
    const base = ul.offsetParent.getBoundingClientRect(), r = bt.getBoundingClientRect(), alt = ul.offsetHeight, teto = inteira ? 0 : 61;
    const embaixo = innerHeight - r.bottom - 12, emcima = r.top - teto - 12;
    const sobe = alt > embaixo && emcima > embaixo, cabe = Math.max(160, sobe ? emcima : embaixo);
    if (alt > cabe) ul.style.maxHeight = cabe + 'px';
    const h = Math.min(alt, cabe);
    ul.style.minWidth = Math.max(128, r.width) + 'px';
    ul.style.top = Math.round((sobe ? r.top - h - 6 : r.bottom + 6) - base.top) + 'px';
    ul.style.left = Math.round(Math.min(r.left, document.documentElement.clientWidth - ul.offsetWidth - 12) - base.left) + 'px';
    let at = Math.max(0, ops.findIndex((o) => o.v === valor));
    const marca = () => { ul.setAttribute('aria-activedescendant', 'pop-' + at); $$('li', ul).forEach((li, i) => li.classList.toggle('at', i === at)); ul.children[at].scrollIntoView({ block: 'nearest' }); };
    const escolhe = (i) => { const v = ops[i].v; fechaPop(false); aoEscolher(v); };
    ul.addEventListener('click', (ev) => { const li = ev.target.closest('li'); if (li) escolhe(+li.dataset.i); });
    ul.addEventListener('pointermove', (ev) => { const li = ev.target.closest('li'); if (li && +li.dataset.i !== at) { at = +li.dataset.i; marca(); } });
    ul.addEventListener('keydown', (ev) => { const k = ev.key;
      if (k === 'ArrowDown') at = Math.min(ops.length - 1, at + 1); else if (k === 'ArrowUp') at = Math.max(0, at - 1); else if (k === 'Home') at = 0; else if (k === 'End') at = ops.length - 1;
      else if (k === 'Enter' || k === ' ') { ev.preventDefault(); escolhe(at); return; }
      else if (k === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fechaPop(true); return; }
      else if (k === 'Tab') { fechaPop(true); return; }
      else return;
      ev.preventDefault(); marca(); });
    const fora = (ev) => { if (pop && !ul.contains(ev.target) && !bt.contains(ev.target)) fechaPop(false); };
    const some = () => fechaPop(false);
    document.addEventListener('pointerdown', fora, true); window.addEventListener('resize', some);
    pop = { ul, bt, tira: () => { document.removeEventListener('pointerdown', fora, true); window.removeEventListener('resize', some); } };
    bt.setAttribute('aria-expanded', 'true'); marca(); ul.focus({ preventScroll: true });
  };

  /* ---------- bloco 1: a lista ---------- */
  const linha = (o) => {
    const s = escolhaDe(o), c = comecada(s.chave), nomeFalado = `${s.titulo}${s.detalhe ? ', ' + s.detalhe : ''}`;
    /* um jeito só de escolher o ano: com o filtro "Ano" ligado, a linha mostra esse ano, sem seletor */
    const ano = !st.ano && o.anos.length > 1
      ? `<button type="button" class="ano-bt" data-k="ano:${esc(o.escola)}" data-acao="ano" aria-haspopup="listbox" aria-expanded="false" aria-label="Ano da prova, ${esc(o.escola)}: ${s.ano}"><span class="num">${s.ano}</span>${icone('baixo', 16)}</button>`
      : `<span class="ano-fixo num"><span class="sr">Ano </span>${s.ano}</span>`;
    let eds = '';
    if (s.partes) eds = `<div class="eds" role="radiogroup" aria-label="Qual parte do ENEM ${s.ano}">${s.partes.map((p) => `<button type="button" role="radio" data-k="ed:${esc(o.escola)}:${p.id}" data-acao="parte" data-v="${p.id}" aria-checked="${p.id === s.parte.id}" tabindex="${p.id === s.parte.id ? 0 : -1}">${p.nome}</button>`).join('')}</div>`;
    else if (s.doAno.length > 1) eds = `<div class="eds" role="radiogroup" aria-label="Qual prova de ${s.ano}, ${esc(o.escola)}">${s.doAno.map((e, i) => `<button type="button" role="radio" data-k="ed:${esc(o.escola)}:${e.id}" data-acao="ed" data-v="${e.id}" aria-checked="${e.id === s.e.id}" tabindex="${e.id === s.e.id ? 0 : -1}"><b>${ROMANOS[i]}</b>${s.nomes[i] ? `<i aria-hidden="true">·</i><span>${esc(s.nomes[i])}</span>` : ''}</button>`).join('')}</div>`;
    const e = st.escolhida, minha = e && e.onde === 'lista' && e.escola === o.escola && e.chave === s.chave;
    return `<li class="lin${eds ? ' com-eds' : ''}" data-escola="${esc(o.escola)}">
      <div class="l-nome"><div class="l-cima"><span class="l-sigla">${esc(o.escola)}</span>${o.alvo >= 0 ? '<span class="l-sua">Sua prova</span>' : ''}</div>${o.segunda ? `<span class="l-ext">${esc(o.segunda)}</span>` : ''}${eds}</div>
      ${ano}
      <div class="l-info num"><b>${s.q} questões</b><span>${s.h}</span></div>
      <button type="button" class="${c ? 'tecla lima' : 'liso'} l-ir" data-k="ir:${esc(o.escola)}" data-acao="ir" aria-label="${c ? 'Continuar' : 'Começar'} ${esc(nomeFalado)}">${c ? 'Continuar' : 'Começar'}</button>
      ${minha ? nota(e.texto) : ''}
    </li>`;
  };
  const foca = (k) => { if (!k) return; const el = $(`[data-k="${CSS.escape(k)}"]`); if (el) el.focus({ preventScroll: true }); };
  const desenha = () => {
    fechaPop(false);
    const todas = filtradas(), vis = todas.slice(0, st.limite);
    $('#lista').innerHTML = vis.map(linha).join('') || '<li class="vazio">Não achamos essa prova.<span>Tente o nome da universidade ou da cidade.</span></li>';
    $('#mais').innerHTML = todas.length > st.limite ? `<button type="button" class="liso quieto" data-k="mais" id="mais-bt">Mostrar todas as ${todas.length}</button>` : '';
    $('#aviso').textContent = todas.length ? `${todas.length} ${todas.length === 1 ? 'instituição' : 'instituições'} na lista.` : 'Não achamos essa prova. Tente o nome da universidade ou da cidade.';
    for (const b of $$('[data-reg]')) b.setAttribute('aria-checked', String(b.dataset.reg === st.regiao)), b.tabIndex = b.dataset.reg === st.regiao ? 0 : -1;
    for (const b of $$('[data-tipo]')) b.setAttribute('aria-pressed', String(b.dataset.tipo === st.tipo));
    $('#f-ano').classList.toggle('com-valor', !!st.ano); $('#f-ano-v').textContent = st.ano || 'Mais recente';
    $('#f-limpa').hidden = !(st.tipo || st.ano);
    $('#q-x').hidden = !$('#q').value;
  };

  /* ---------- bloco 2: simulado por conteúdo ---------- */
  const desenhaB2 = () => { const b2 = $('#b2');
    for (const b of $$('[data-m]', b2)) { const on = b.dataset.m === st.materia; b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (!st.materia && b === $('[data-m]', b2)) ? 0 : -1; }
    for (const b of $$('[data-n]', b2)) { const on = +b.dataset.n === st.qtd; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }
    const n = $('#b2-nota'), e = st.escolhida, texto = e && e.onde === 'b2' ? e.texto : st.faltaMateria ? 'Escolha a matéria primeiro.' : '';
    n.classList.toggle('nota', !!texto); n.innerHTML = texto ? (e && e.onde === 'b2' ? icone('check', 16) : '') + `<span>${texto}</span>` : '';
  };

  /* ---------- bloco 3: seus simulados ---------- */
  const historico = () => {
    if (aluno === 'novo') return []; // quem ainda não fez simulado
    const q = (id) => provas.flatMap((o) => o.eds).find((e) => e.id === id).q;
    const feita = (id, nome, ano, pct) => { const erradas = Math.round(q(id) * (100 - pct) / 100);
      return { chave: `erradas:${id}`, nome: `${nome} ${ano}`, sit: `${pct}% de acertos`, acao: 'Refazer erradas', titulo: `${nome} ${ano} · erradas`, texto: `Aqui você refaz as ${erradas} questões que errou.` }; };
    const c = COMECADA['enem-2025:d1'];
    return [{ chave: 'enem-2025:d1', nome: 'ENEM 2025 · 1º dia', sit: `${c.feitas} de 90 respondidas`, acao: 'Continuar', principal: true, titulo: 'ENEM 2025', texto: `Aqui o simulado continua: questão ${c.questao}, com ${c.resta} no relógio.` },
      feita('fuvest-2025', 'Fuvest', '2025', 64), feita('enem-2024', 'ENEM', '2024', 72), feita('famerp-2025', 'Famerp', '2025', 81)];
  };
  let hist = [];
  const desenhaHist = () => { hist = historico(); const e = st.escolhida;
    $('#hist-area').innerHTML = hist.length ? `<ul class="hist" id="hist">${hist.map((h) => `<li><div class="h-txt"><b>${h.nome}</b><span class="num">${h.sit}</span></div>
      <button type="button" class="${h.principal ? 'tecla lima' : 'liso'}" data-h="${h.chave}" data-k="h:${h.chave}" aria-label="${esc(h.acao)}: ${esc(h.nome)}">${h.acao}</button>${e && e.onde === 'hist' && e.chave === h.chave ? nota(e.texto) : ''}</li>`).join('')}</ul>`
      : '<p class="h-vazio" id="hist-vazio">Seu primeiro simulado aparece aqui, com a nota e as questões para refazer.</p>';
  };

  /** desenha a tela inteira a partir do estado e devolve o foco a quem o tinha */
  const pinta = (foco) => { desenha(); desenhaB2(); desenhaHist(); foca(foco); };
  const mudou = (foco) => { st.limite = 8; st.escolhida = null; pinta(foco); };
  /** a prévia não abre a prova: guarda a escolha e mostra o recado junto do botão clicado */
  const escolhe = (e, foco) => { st.escolhida = e; st.faltaMateria = false; pinta(foco); };

  /* ---------- liga tudo ---------- */
  const liga = () => {
    const q = $('#q');
    const limpaLinhas = () => { for (const k of Object.keys(linhaSel)) delete linhaSel[k]; };
    /** lê o campo: as palavras filtram a lista; um ano digitado liga o filtro "Ano" (a única fonte do ano) */
    const leBusca = () => { const antes = st.busca; st.busca = q.value.trim();
      /* a busca procura em todas as regiões; ao apagar, volta a região que estava */
      if (!antes && st.busca) { st.regiaoAntes = st.regiao; st.regiao = 'todas'; } else if (antes && !st.busca && st.regiaoAntes) { st.regiao = st.regiaoAntes; st.regiaoAntes = null; }
      const ano = termos().find(ehAno);
      if (ano) { st.ano = ano; st.anoPorBusca = true; } else if (st.anoPorBusca) { st.ano = null; st.anoPorBusca = false; } };
    /** o aluno mexeu no filtro "Ano": o ano que estava escrito na busca sai, para a tela não dizer dois anos */
    const tiraAnoDaBusca = () => { st.anoPorBusca = false; if (!termos().some(ehAno)) return;
      q.value = q.value.split(/\s+/).filter((t) => !ehAno(semAcento(t).replace(/[^a-z0-9]/g, ''))).join(' ').trim(); const ano = st.ano; leBusca(); st.ano = ano; };
    q.addEventListener('input', () => { leBusca(); limpaLinhas(); mudou(); });
    $('#q-x').addEventListener('click', () => { q.value = ''; q.dispatchEvent(new Event('input')); q.focus(); });
    $('#busca').addEventListener('click', (ev) => { if (!ev.target.closest('button')) q.focus(); });
    q.addEventListener('keydown', (ev) => { if (ev.key !== 'Enter') return; const b = $('.lin .l-ir'); if (b) { ev.preventDefault(); b.focus(); } });
    $('#filtros').addEventListener('click', (ev) => {
      const r = ev.target.closest('[data-reg]'); if (r) { st.regiao = r.dataset.reg; st.regiaoAntes = null; mudou(`reg:${st.regiao}`); return; }
      const t = ev.target.closest('[data-tipo]'); if (t) { st.tipo = st.tipo === t.dataset.tipo ? null : t.dataset.tipo; mudou(`tipo:${t.dataset.tipo}`); return; }
      if (ev.target.closest('#f-limpa')) { st.tipo = null; st.ano = null; tiraAnoDaBusca(); limpaLinhas(); mudou('f-ano'); return; }
      const a = ev.target.closest('#f-ano'); if (a) abrePop(a, { rotulo: 'Ano', valor: st.ano, ops: [{ v: null, t: 'Mais recente' }, ...ANOS.map((x) => ({ v: x, t: x }))],
        aoEscolher: (v) => { st.ano = v; tiraAnoDaBusca(); limpaLinhas(); mudou('f-ano'); } });
    });
    /* setas dentro dos grupos de escolha única */
    document.addEventListener('keydown', (ev) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) return;
      const b = ev.target.closest && ev.target.closest('[role="radio"]'); if (!b) return;
      const grupo = $$('[role="radio"]', b.closest('[role="radiogroup"]')), i = grupo.indexOf(b), passo = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1;
      const alvo = grupo[(i + passo + grupo.length) % grupo.length]; ev.preventDefault(); alvo.click();
      const de = alvo.dataset.k ? $(`[data-k="${CSS.escape(alvo.dataset.k)}"]`) : alvo; if (de) de.focus({ preventScroll: true });
    });
    $('#lista').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-acao]'); if (!b) return;
      const o = porSigla[b.closest('.lin').dataset.escola], sel = (linhaSel[o.escola] = linhaSel[o.escola] || {}), k = b.dataset.k;
      if (b.dataset.acao === 'ano') { abrePop(b, { rotulo: `Ano da prova, ${o.escola}`, valor: escolhaDe(o).ano, ops: o.anos.map((x) => ({ v: x, t: x })),
        aoEscolher: (v) => { sel.ano = v; sel.ed = null; st.escolhida = null; pinta(k); } }); return; }
      if (b.dataset.acao === 'ed') { sel.ano = escolhaDe(o).ano; sel.ed = b.dataset.v; st.escolhida = null; pinta(k); return; }
      if (b.dataset.acao === 'parte') { sel.ano = escolhaDe(o).ano; sel.parte = b.dataset.v; st.escolhida = null; pinta(k); return; }
      if (b.dataset.acao === 'ir') { const s = escolhaDe(o), c = comecada(s.chave), nome = `${s.titulo}${s.detalhe ? ', ' + esc(s.detalhe) : ''}`;
        escolhe({ onde: 'lista', escola: o.escola, chave: s.chave, titulo: s.titulo,
          texto: c ? `Aqui o simulado continua: ${nome}, questão ${c.questao}, com ${c.resta} no relógio.` : `Aqui o simulado começa: ${nome}, ${s.q} questões, ${s.h}.` }, k); }
    });
    /* "Mostrar todas": a lista inteira de uma vez */
    $('#mais').addEventListener('click', (ev) => { if (!ev.target.closest('#mais-bt')) return; const antes = st.limite; st.limite = Infinity; pinta();
      const prox = $$('.lin')[antes]; const alvo = prox ? $('button', prox) : null; if (alvo) alvo.focus({ preventScroll: true }); });

    /* bloco 2 */
    $('#b2').addEventListener('click', (ev) => {
      const m = ev.target.closest('[data-m]'); if (m) { st.materia = m.dataset.m; st.faltaMateria = false; st.escolhida = null; pinta(); $(`[data-m="${st.materia}"]`).focus({ preventScroll: true }); return; }
      const n = ev.target.closest('[data-n]'); if (n) { st.qtd = +n.dataset.n; st.escolhida = null; pinta(); $(`[data-n="${st.qtd}"]`).focus({ preventScroll: true }); return; }
      if (!ev.target.closest('#b2-ir')) return;
      if (!st.materia) { st.faltaMateria = true; st.escolhida = null; pinta(); $('[data-m]', $('#b2')).focus(); return; }
      escolhe({ onde: 'b2', chave: `conteudo:${st.materia}:${st.qtd}`, titulo: `${NOME_MAT[st.materia]} · ${st.qtd} questões`, texto: `Aqui você escolhe os conteúdos: ${NOME_MAT[st.materia]}, ${st.qtd} questões.` }, 'b2-ir');
    });
    /* bloco 3 */
    $('#b3').addEventListener('click', (ev) => { const b = ev.target.closest('[data-h]'); if (!b) return; const h = hist.find((x) => x.chave === b.dataset.h);
      escolhe({ onde: 'hist', chave: h.chave, titulo: h.titulo, texto: h.texto }, b.dataset.k); });
    /* Esc: fecha a lista aberta; sem lista, desfaz a escolha */
    document.addEventListener('keydown', (ev) => { if (ev.key !== 'Escape') return; if (pop) { fechaPop(true); return; }
      if (!st.escolhida && !st.faltaMateria) return; const a = document.activeElement, k = a && a.dataset ? a.dataset.k : null; st.escolhida = null; st.faltaMateria = false; pinta(k); });
  };

  const inicia = () => {
    casca();
    $('#q-ic').innerHTML = icone('busca', 22); $('#q-x').innerHTML = icone('fechar', 20); $('#f-ano-ic').innerHTML = icone('baixo', 18);
    $('#mats').innerHTML = MATS.map(([id, n]) => `<button type="button" role="radio" data-m="${id}" aria-checked="false" style="--m:var(--m-${id});--s:var(--s-${id})"><i aria-hidden="true"></i>${icone('check', 16)}${n}</button>`).join('');
    liga(); pinta();
    /* a tela só aparece com as fontes carregadas e a lista desenhada: nada pula ao carregar */
    const pronto = () => { document.documentElement.dataset.pronto = '1'; };
    const fontes = document.fonts && document.fonts.load ? Promise.all(['800 30px "Inter Tight"', '700 17px "Inter Tight"', '400 16px "Familjen Grotesk"', '600 15px "Familjen Grotesk"', '700 15px "Familjen Grotesk"'].map((f) => document.fonts.load(f))) : Promise.resolve();
    Promise.race([fontes, new Promise((ok) => setTimeout(ok, 2500))]).then(pronto, pronto);
  };

  /* ganchos para o teste e para a página de fora */
  window.__sim20 = {
    estado: () => { const todas = filtradas(); return { busca: st.busca, regiao: st.regiao, tipo: st.tipo, ano: st.ano, visiveis: todas.slice(0, st.limite).map((o) => o.escola),
      escolhida: st.escolhida ? { chave: st.escolhida.chave, titulo: st.escolhida.titulo } : null, total: todas.length, materia: st.materia, quantidade: st.qtd, aluno }; },
    /** volta a tela ao começo: busca, filtros, o que foi trocado nas linhas, a escolha e o bloco por conteúdo */
    limpa: () => { $('#q').value = ''; Object.assign(st, { busca: '', regiao: 'minha', regiaoAntes: null, tipo: null, ano: null, anoPorBusca: false, limite: 8, escolhida: null, materia: null, qtd: 20, faltaMateria: false });
      for (const k of Object.keys(linhaSel)) delete linhaSel[k]; pinta(); },
    /** troca o aluno de exemplo sem recarregar: 'ativo' (um simulado começado e três feitos) ou 'novo' (nenhum) */
    aluno: (a) => { if (a === 'novo' || a === 'ativo') { aluno = a; st.escolhida = null; pinta(); } return aluno; },
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();

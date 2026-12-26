/* Aba Simulados no mapa (proposta, 23/12/2026): o aluno acha a prova pelo mapa do Brasil. Toca no estado, o mapa chega mais perto;
   toca no ponto, aparece a prova, com o ano e o botão de começar. Embaixo, o simulado por conteúdo e os simulados do aluno (os mesmos blocos da proposta em blocos).
   Prévia: não abre a prova; o botão clicado responde com um recado curto junto dele. Os dados (415 provas de 57 instituições) são os do site.
   Referências de comportamento vistas no 21st.dev (só a ideia de avançar com zoom a cada toque; nada copiado): "Map Lens Destinations" (systra-tools),
   "Region Picker" (lumesec) e "Expand Map" (jatin-yadav05). */
(function () {
  'use strict';
  const I = /*ICONES*/{}/*FIM*/;
  const LOGO = /*LOGO*/{}/*FIM*/;
  const RISCO = /*RISCO*/{}/*FIM*/;
  const M = window.MAPA;
  /* versão clara e colorida: cada região do país leva um tom de uma cor de matéria do site */
  const COR = document.documentElement.dataset.visual === 'cor';
  /* com resultados: o bloco "Meus resultados" aparece embaixo, depois que o aluno termina um simulado */
  const RES = document.documentElement.dataset.res === '1';
  /* rodada 24: seta de voltar no cartão, camaleão no cartão vazio e opções de visual dos cartões */
  const R24 = document.documentElement.dataset.r24 === '1';
  /* rodada 25: camaleão com pescoço num cartão mais trabalhado; "Meus resultados" em ingressos */
  const R25 = document.documentElement.dataset.r25 === '1';
  const REG = {}; for (const [r, us] of Object.entries({ N: 'AC AM AP PA RO RR TO', NE: 'AL BA CE MA PB PE PI RN SE', CO: 'DF GO MS MT', SE: 'ES MG RJ SP', S: 'PR RS SC' })) for (const u of us.split(' ')) REG[u] = r;
  const icone = (n, tam = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${tam}" height="${tam}" aria-hidden="true" focusable="false"><path d="${I[n] || ''}"/></svg>`;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NB = '\u00a0';
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- dados ---------- */
  const MATS = [['mat', 'Matemática'], ['por', 'Português'], ['qui', 'Química'], ['bio', 'Biologia'], ['fis', 'Física'], ['his', 'História'], ['geo', 'Geografia'], ['ing', 'Inglês'], ['fs', 'Filosofia e Sociologia']];
  const NOME_MAT = Object.fromEntries(MATS);
  const NOME_CERTO = { ENEM: 'Exame Nacional do Ensino Médio' };
  const TAMBEM = { Fuvest: 'USP' }; // como o aluno também procura
  const ALVO = ['ENEM', 'Fuvest']; // provas que o aluno de exemplo escolheu no cadastro
  const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const DIA = { d1: ['por', 'ing', 'his', 'geo', 'fs'], d2: ['mat', 'qui', 'bio', 'fis'] };
  /* onde fica cada cidade (latitude, longitude) */
  const CIDADES = { 'São Paulo': [-23.55, -46.63], 'Marília': [-22.21, -49.95], 'São José do Rio Preto': [-20.82, -49.38], 'Assis': [-22.66, -50.42], 'Santo André': [-23.66, -46.53],
    'Jundiaí': [-23.19, -46.88], 'São José dos Campos': [-23.18, -45.88], 'Campinas': [-22.91, -47.06], 'Sorocaba': [-23.5, -47.46], 'Curitiba': [-25.43, -49.27], 'Londrina': [-23.31, -51.16],
    'Guarapuava': [-25.39, -51.46], 'Paranavaí': [-23.08, -52.46], 'Cascavel': [-24.96, -53.46], 'Belo Horizonte': [-19.92, -43.94], 'Betim': [-19.97, -44.2], 'Juiz de Fora': [-21.76, -43.35],
    'Uberlândia': [-18.92, -48.28], 'Montes Claros': [-16.73, -43.86], 'Rio de Janeiro': [-22.91, -43.21], 'Fortaleza': [-3.73, -38.53], 'Crato': [-7.23, -39.41], 'Sobral': [-3.69, -40.35],
    'Palmas': [-10.18, -48.33], 'Gurupi': [-11.73, -49.07], 'Florianópolis': [-27.6, -48.55], 'Porto Alegre': [-30.03, -51.23], 'Santa Maria': [-29.68, -53.81], 'Manaus': [-3.12, -60.02],
    'Boa Vista': [2.82, -60.67], 'Vitória': [-20.32, -40.34], 'Itumbiara': [-18.42, -49.22], 'São Luís': [-2.53, -44.3], 'Cáceres': [-16.07, -57.68], 'Recife': [-8.05, -34.88] };
  /* quando o dado da prova não traz a cidade (instituição com vários campi), o ponto fica na cidade da sede */
  const SEDE = { Einstein: 'São Paulo', Fatec: 'São Paulo', 'São Camilo': 'São Paulo', Unesp: 'São Paulo', Unifesp: 'São Paulo', Unespar: 'Paranavaí', Unioeste: 'Cascavel', UTFPR: 'Curitiba',
    Cederj: 'Rio de Janeiro', UECE: 'Fortaleza', Unitins: 'Palmas', Acafe: 'Florianópolis', UEA: 'Manaus', UFAM: 'Manaus', UEMA: 'São Luís', UNEMAT: 'Cáceres', UPE: 'Recife', 'PUC Minas': 'Betim' };
  const proj = ([lat, lon]) => [(lon - M.lon0) * M.cos * M.k, (M.lat0 - lat) * M.k];

  let aluno = new URLSearchParams(location.search).get('aluno') === 'novo' ? 'novo' : 'ativo';
  { const c = new URLSearchParams(location.search).get('cartoes'); if (document.documentElement.dataset.r24 === '1' && ['1', '2', '3'].includes(c)) document.documentElement.dataset.cartoes = c; }
  const COMECADA = { 'enem-2025:d1': { feitas: 38, questao: 39, resta: `3${NB}h${NB}10` } };
  const comecada = (chave) => (aluno === 'ativo' ? COMECADA[chave] : undefined);
  const semAcento = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pedacos = (t) => semAcento(t).split(/[^a-z0-9]+/).filter(Boolean);
  const horas = (h) => { const i = Math.floor(h), m = Math.round((h - i) * 60); return `${i}${NB}h${m ? NB + String(m).padStart(2, '0') : ''}`; };
  const quantos = (n) => `${n} ${n === 1 ? 'vestibular' : 'vestibulares'}`;
  const provas = (window.PROVAS || []).map((o) => {
    const nome = NOME_CERTO[o.escola] || o.nome;
    const anos = [...new Set(o.eds.map((e) => e.ano))].sort().reverse();
    const lugar = o.uf ? (CIDADES[o.cidade] ? o.cidade : SEDE[o.escola]) : null;
    const estado = o.uf ? M.uf[o.uf].n : '';
    const onde = o.uf ? (CIDADES[o.cidade] ? `${o.cidade}, ${o.uf}` : (o.cidade ? `${o.cidade}, ${o.uf}` : estado)) : 'Brasil inteiro';
    const palavras = pedacos([o.escola, nome, o.cidade, o.uf, estado, TAMBEM[o.escola]].filter(Boolean).join(' '));
    return { ...o, nome, anos, lugar, estado, onde, palavras, xy: lugar ? proj(CIDADES[lugar]) : null, alvo: ALVO.indexOf(o.escola) };
  }).sort((a, b) => a.escola.localeCompare(b.escola, 'pt'));
  const porSigla = Object.fromEntries(provas.map((o) => [o.escola, o]));
  const porUf = {};
  for (const o of provas) if (o.uf) (porUf[o.uf] = porUf[o.uf] || []).push(o);
  for (const o of provas) if (o.uf && !o.xy) throw new Error('sem lugar no mapa: ' + o.escola);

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
  const nomesDoAno = (doAno) => {
    const cheios = doAno.map(fase);
    const curtos = cheios.map((f) => maiuscula(f.replace(/\b\dª fase\b/gi, '').replace(/\s{2,}/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '').replace(/\s+,/g, ',').replace(/,\s*,/g, ',')));
    const unicos = new Set(curtos.filter(Boolean)).size === curtos.filter(Boolean).length && curtos.filter((c) => !c).length <= 1;
    return unicos ? curtos : cheios;
  };
  const partesEnem = (e) => { const soma = (ms) => ms.reduce((t, m) => t + (e.a[m] || 0), 0);
    return [{ id: 'd1', nome: '1º dia', q: soma(DIA.d1), h: `5${NB}h${NB}30` }, { id: 'd2', nome: '2º dia', q: soma(DIA.d2), h: `5${NB}h` }, { id: 'inteira', nome: 'Prova inteira', q: e.q, h: `10${NB}h${NB}30` }]; };

  /* ---------- estado da tela ---------- */
  /* uf: estado aberto; zona: grupo de cidades vizinhas em que o mapa chegou mais perto; lugar: cidade com mais de uma prova (a lista aparece no cartão); prova: a prova escolhida */
  const st = { uf: null, zona: null, lugar: null, prova: null, busca: '', escolhida: null, materia: null, qtd: 20, faltaMateria: false, aviso: '', res: null };
  const sel = {}; // o que o aluno trocou em cada prova: { ano, ed, parte }
  const escolhaDe = (o) => {
    const s = sel[o.escola] || {};
    const ano = o.anos.includes(s.ano) ? s.ano : o.anos[0];
    const doAno = o.eds.filter((e) => e.ano === ano);
    const e = doAno.find((x) => x.id === s.ed) || doAno[0];
    if (o.escola === 'ENEM') { const ps = partesEnem(e), p = ps.find((x) => x.id === s.parte) || ps[0];
      return { o, ano, e, doAno, nomes: [], partes: ps, parte: p, q: p.q, h: p.h, chave: `${e.id}:${p.id}`, titulo: `ENEM ${ano}`, detalhe: p.nome }; }
    const nomes = doAno.length > 1 ? nomesDoAno(doAno) : [], i = doAno.indexOf(e);
    return { o, ano, e, doAno, nomes, partes: null, parte: null, q: e.q, h: horas(e.h), chave: e.id, titulo: `${o.escola} ${ano}`, detalhe: doAno.length > 1 ? nomes[i] || `prova ${ROMANOS[i]}` : '' };
  };
  const nota = (texto) => `<p class="nota" role="status">${icone('check', 16)}<span>${texto}</span></p>`;

  /* ---------- casca (menu e topo: só o cenário) ---------- */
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
    let relogio = 0;
    const r = $('#recado');
    const some = () => { r.hidden = true; clearTimeout(relogio); removeEventListener('scroll', some); };
    const recado = (t, el) => { const noMenu = !!el.closest('#lado'); r.textContent = t; r.hidden = false; r.classList.toggle('no-menu', noMenu); r.style.left = '0px'; r.style.top = '0px';
      const base = r.offsetParent.getBoundingClientRect(), q = el.getBoundingClientRect(), larg = r.offsetWidth, alt = r.offsetHeight, lado = $('#lado').getBoundingClientRect();
      const x = noMenu ? lado.left + 12 : Math.max(244 + 8, Math.min(q.right - larg, innerWidth - larg - 12)), y = noMenu && q.bottom + 6 + alt > lado.bottom - 8 ? q.top - alt - 6 : q.bottom + (noMenu ? 6 : 8);
      r.style.left = Math.round(x - base.left) + 'px'; r.style.top = Math.round(y - base.top) + 'px';
      clearTimeout(relogio); relogio = setTimeout(some, 2600); addEventListener('scroll', some, { once: true, passive: true }); };
    for (const el of $$('#lado a, #lado button, #topo a, #topo button')) el.addEventListener('click', (ev) => { ev.preventDefault();
      if (el.closest('.tema-seg')) { if (el.getAttribute('aria-pressed') !== 'true') recado('Esta prévia só tem o tema claro.', el); return; }
      if (el.getAttribute('aria-current') === 'page') return;
      recado('Nesta prévia, só a aba Simulados funciona.', el); });
  };

  /* ---------- o mapa ---------- */
  const palco = $('#palco'), svg = $('#mapa'), gBase = $('#g-base'), gTopo = $('#g-topo'), gGrade = $('#g-grade'), gFina = $('#g-fina'), camada = $('#pinos'), rotulo = $('#rotulo-uf');
  const RELEVO = 6;      // altura do relevo, em pixels da tela
  const S_MAX = 16;      // o mais perto que o mapa chega (pixels por unidade do mapa)
  const TEMPO = 900;     // duração do voo, em ms
  let W = 0, H = 0;
  const cam = { s: 1, cx: M.w / 2, cy: M.h / 2 };   // escala e o ponto do mapa que fica no meio da área livre
  /* a área livre do palco: fora do título (em cima), do cartão (à direita) e da dica (embaixo) */
  /* a área livre do palco: fora do título (em cima), do cartão (à direita) e da dica (embaixo). No Brasil inteiro a placa do título é baixa (sem trilha), e o mapa pode ser maior. */
  const livre = (brasil = false) => { const cart = $('#cartao').offsetWidth + 20, topo = brasil ? 92 : 132, pe = brasil ? 56 : 72; return { x: 30, y: topo, w: Math.max(200, W - cart - 30 - 40), h: Math.max(200, H - topo - pe) }; };
  /* o ponto da tela em que fica o centro da câmera: sempre o mesmo, para a câmera não pular quando a área livre muda de nível */
  const ancora = () => { const l = livre(); return [l.x + l.w / 2, l.y + l.h / 2]; };
  const enquadra = (b, brasil = false, max = S_MAX) => { const l = livre(brasil), [ax, ay] = ancora(), bw = Math.max(b[2] - b[0], .001), bh = Math.max(b[3] - b[1], .001), e = Math.min(l.w / bw, l.h / bh, max);
    return { s: e, cx: (b[0] + b[2]) / 2 - (l.x + l.w / 2 - ax) / e, cy: (b[1] + b[3]) / 2 - (l.y + l.h / 2 - ay) / e }; };
  const tela = ([x, y], c = cam) => { const [ax, ay] = ancora(); return [ax + (x - c.cx) * c.s, ay + (y - c.cy) * c.s]; };
  const aplica = () => {
    const l = livre(), [ax, ay] = ancora(), tx = ax - cam.cx * cam.s, ty = ay - cam.cy * cam.s;
    gTopo.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${cam.s.toFixed(4)})`);
    gGrade.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${cam.s.toFixed(4)})`);
    gFina.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${cam.s.toFixed(4)})`);
    gFina.style.opacity = Math.max(0, Math.min(1, (cam.s - 1.2) / 1.6)).toFixed(2);
    gBase.setAttribute('transform', `translate(${tx.toFixed(2)} ${(ty + RELEVO).toFixed(2)}) scale(${cam.s.toFixed(4)})`);
    svg.style.setProperty('--s', cam.s.toFixed(4));
    let ponto = null;
    for (const el of camada.children) {
      const x = +el.dataset.x * cam.s + tx, y = +el.dataset.y * cam.s + ty;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${el.dataset.t || 'translate(-50%, -50%)'}`;
      if (!st.uf) continue;
      if (el.classList.contains('ponto')) { ponto = el; continue; }
      /* dentro de um estado, some o ponto que sai da área livre (para baixo do título ou do cartão) ou cujo rótulo passaria da borda do palco */
      const w = +el.dataset.w, pos = el.dataset.p, bx = pos === 'd' ? x + 12 : pos === 'e' ? x - 12 - w : x - w / 2, by = pos === 'c' ? y - 48 : pos === 'b' ? y + 12 : y - 18;
      const fora = x < l.x - 4 || x > l.x + l.w + 4 || y < l.y - 4 || y > l.y + l.h + 30 || bx < 6 || bx + w > W - 6 || by < 6 || by + 36 > H - 6;
      el.classList.toggle('fora', fora); if (ponto) ponto.classList.toggle('fora', fora);
    }
  };
  let voo = 0;
  const suave = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const voa = (alvo, depois) => {
    cancelAnimationFrame(voo);
    const de = { ...cam }, parado = Math.abs(Math.log(alvo.s / de.s)) < .01 && Math.hypot(alvo.cx - de.cx, alvo.cy - de.cy) * de.s < 2;
    if (reduz.matches || parado || !W) { Object.assign(cam, alvo); aplica(); palco.classList.remove('voando'); if (depois) depois(); return; }
    const t0 = performance.now(), ls0 = Math.log(de.s), ls1 = Math.log(alvo.s);
    palco.classList.add('voando');
    const passo = (agora) => {
      const k = Math.min(1, (agora - t0) / TEMPO), e = suave(k);
      cam.s = Math.exp(ls0 + (ls1 - ls0) * e);
      /* o ponto de chegada anda mais depressa que o zoom: o destino entra na tela antes de crescer */
      const m = 1 - Math.pow(1 - e, 1.6);
      cam.cx = de.cx + (alvo.cx - de.cx) * m; cam.cy = de.cy + (alvo.cy - de.cy) * m;
      aplica();
      if (k < 1) voo = requestAnimationFrame(passo); else { palco.classList.remove('voando'); if (depois) depois(); }
    };
    voo = requestAnimationFrame(passo);
  };

  const desenhaMapa = () => {
    const ufs = Object.keys(M.uf).sort((a, b) => (porUf[a] ? 1 : 0) - (porUf[b] ? 1 : 0)); // quem tem prova é desenhado por cima
    gBase.innerHTML = ufs.map((u) => `<path class="ufb${porUf[u] ? ' tem' : ''}" data-uf="${u}" data-reg="${REG[u]}" d="${M.uf[u].d}"/>`).join('');
    gTopo.innerHTML = ufs.map((u) => `<path class="uf${porUf[u] ? ' tem' : ''}" data-uf="${u}" data-reg="${REG[u]}" d="${M.uf[u].d}"/>`).join('');
    /* a grade de paralelos e meridianos, de 5 em 5 graus: dá profundidade quando o mapa anda */
    let g = '';
    for (let lon = -130; lon <= 20; lon += 5) { const [x] = proj([0, lon]); g += `M${x.toFixed(1)} -2600V${(M.h + 2600).toFixed(0)}`; }
    for (let lat = 60; lat >= -90; lat -= 5) { const [, y] = proj([lat, 0]); g += `M-3200 ${y.toFixed(1)}H${(M.w + 3200).toFixed(0)}`; }
    gGrade.innerHTML = `<path d="${g}"/>`;
    /* por cima da terra, uma grade fina de 1 em 1 grau: de perto, o mapa continua com cara de mapa */
    let f = '';
    for (let lon = -75; lon <= -34; lon += 1) { const [x] = proj([0, lon]); f += `M${x.toFixed(1)} -40V${(M.h + 40).toFixed(0)}`; }
    for (let lat = 6; lat >= -34; lat -= 1) { const [, y] = proj([lat, 0]); f += `M-40 ${y.toFixed(1)}H${(M.w + 40).toFixed(0)}`; }
    $('#g-fina').innerHTML = `<path d="${f}"/>`;
  };

  /* ---------- pinos ---------- */
  /** Os pinos de um estado numa escala: cada cidade é um ponto com um rótulo ao lado. Pontos muito perto viram um só;
      o rótulo procura lugar livre (em cima, embaixo, à direita, à esquerda) e, se não achar, o ponto se junta ao vizinho. */
  const PERTO = 34;
  const agrupa = (lista, s) => {
    const porLugar = {};
    for (const o of lista) (porLugar[o.lugar] = porLugar[o.lugar] || { lugares: [o.lugar], membros: [], x: o.xy[0], y: o.xy[1] }).membros.push(o);
    const tam = Object.fromEntries(Object.entries(porLugar).map(([k, g]) => [k, g.membros.length]));
    let gs = Object.values(porLugar);
    const junta = (a, b) => { const na = a.membros.length, nb = b.membros.length;
      return { lugares: [...a.lugares, ...b.lugares], membros: [...a.membros, ...b.membros], x: (a.x * na + b.x * nb) / (na + nb), y: (a.y * na + b.y * nb) / (na + nb) }; };
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * s;
    const veste = (g) => { const n = g.membros.length;
      g.principal = [...g.lugares].sort((a, b) => tam[b] - tam[a] || a.localeCompare(b, 'pt'))[0];
      g.rotulo = n === 1 ? g.membros[0].escola : g.principal;                                        // o que vai escrito no pino
      g.texto = n === 1 ? g.membros[0].escola : g.lugares.length > 1 ? `${g.principal} e região` : g.lugares[0]; // o nome no cartão e na trilha
      g.w = 28 + g.rotulo.length * 8.8 + (n > 1 ? 28 : 0); g.h = 36; };
    for (;;) { // pontos muito perto
      let par = null, menor = PERTO;
      for (let i = 0; i < gs.length; i++) for (let j = i + 1; j < gs.length; j++) { const d = dist(gs[i], gs[j]); if (d < menor) { menor = d; par = [gs[i], gs[j]]; } }
      if (!par) break;
      gs = gs.filter((g) => g !== par[0] && g !== par[1]).concat(junta(par[0], par[1]));
    }
    for (;;) { // lugar dos rótulos
      gs.forEach(veste);
      gs.sort((a, b) => b.membros.length - a.membros.length || a.y - b.y || a.x - b.x);
      const postos = []; let sobrou = null;
      for (const g of gs) {
        const px = g.x * s, py = g.y * s;
        const cands = [['c', px - g.w / 2, py - 12 - g.h], ['b', px - g.w / 2, py + 12], ['d', px + 12, py - g.h / 2], ['e', px - 12 - g.w, py - g.h / 2]];
        const ok = cands.find(([, x, y]) => !postos.some((r) => x < r.x + r.w + 6 && r.x < x + g.w + 6 && y < r.y + r.h + 4 && r.y < y + g.h + 4)
          && !gs.some((o) => o !== g && o.x * s > x - 9 && o.x * s < x + g.w + 9 && o.y * s > y - 9 && o.y * s < y + g.h + 9));
        if (!ok) { sobrou = g; break; }
        g.pos = ok[0]; postos.push({ x: ok[1], y: ok[2], w: g.w, h: g.h });
      }
      if (!sobrou) break;
      if (gs.length === 1) { sobrou.pos = 'c'; break; }
      const viz = gs.filter((o) => o !== sobrou).sort((a, b) => dist(a, sobrou) - dist(b, sobrou))[0];
      gs = gs.filter((g) => g !== sobrou && g !== viz).concat(junta(sobrou, viz));
    }
    for (const g of gs) g.membros.sort((a, b) => a.escola.localeCompare(b.escola, 'pt'));
    return gs.sort((a, b) => a.y - b.y || a.x - b.x);
  };
  let grupos = [], ultima = '';
  /* onde o rótulo fica em relação ao ponto: em cima, embaixo, à direita, à esquerda */
  const POS = { c: 'translate(-50%, -100%) translateY(-7px)', b: 'translate(-50%, 7px)', d: 'translate(12px, -50%)', e: 'translate(-100%, -50%) translateX(-12px)' };
  const chaveGrupo = (g) => g.membros.map((o) => o.escola).join('|');
  const contem = (g, escola) => g.membros.some((o) => o.escola === escola);

  /** a câmera de cada nível */
  const camBrasil = () => enquadra([0, 0, M.w, M.h], true);
  const camUf = (uf) => { const b = M.uf[uf].b, fx = (b[2] - b[0]) * .06, fy = (b[3] - b[1]) * .06; return enquadra([b[0] - fx, b[1] - fy, b[2] + fx, b[3] + fy]); };
  const camZona = (g) => { const xs = g.membros.map((o) => o.xy[0]), ys = g.membros.map((o) => o.xy[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), f = Math.max(x1 - x0, y1 - y0, 1.2) * .55;
    return enquadra([x0 - f, y0 - f, x1 + f, y1 + f]); };
  const camAlvo = () => (st.zona ? camZona(st.zona) : st.uf ? camUf(st.uf) : camBrasil());

  const pintaPinos = (alvo) => {
    let h = '';
    if (!st.uf) {
      /* no Brasil inteiro: um selo com a quantidade em cada estado que tem prova */
      h = Object.keys(porUf).sort((a, b) => M.uf[a].c[1] - M.uf[b].c[1]).map((u) => { const n = porUf[u].length, c = M.uf[u].c;
        return `<button type="button" class="selo num" data-uf="${u}" data-reg="${REG[u]}" data-k="uf:${u}" data-x="${c[0]}" data-y="${c[1]}" aria-label="${esc(M.uf[u].n)}, ${quantos(n)}">${n}</button>`; }).join('');
      grupos = [];
    } else {
      grupos = agrupa(porUf[st.uf], alvo.s);
      h = grupos.map((g, i) => { const n = g.membros.length, sua = g.membros.some((o) => o.alvo >= 0);
        const marc = (st.prova && contem(g, st.prova)) || (st.lugar && chaveGrupo(st.lugar) === chaveGrupo(g));
        const fala = n === 1 ? `${g.membros[0].escola}, ${g.membros[0].onde}` : `${g.rotulo} ${quantos(n)}${g.lugares.length > 1 ? ', com as cidades vizinhas' : ''}`;
        const cls = `${n > 1 ? ' grupo' : ''}${sua ? ' sua' : ''}${marc ? ' sel' : ''}`, onde = `data-x="${g.x.toFixed(2)}" data-y="${g.y.toFixed(2)}" style="--i:${i}"`;
        return `<span class="ponto${cls}" ${onde} aria-hidden="true"></span><button type="button" class="pino${cls}" data-g="${i}" data-k="g:${esc(chaveGrupo(g))}" data-t="${POS[g.pos]}" data-p="${g.pos}" data-w="${Math.round(g.w)}" ${onde} aria-label="${esc(fala)}${sua ? ', sua prova' : ''}"${marc ? ' aria-current="true"' : ''}><span class="p-cx"><b>${esc(g.rotulo)}</b>${n > 1 ? `<em class="num">${n}</em>` : ''}</span></button>`; }).join('');
    }
    const assin = st.uf ? st.uf + ':' + grupos.map(chaveGrupo).join(',') : 'br';
    camada.classList.toggle('quieto', assin === ultima); ultima = assin;
    if (st.uf) camada.dataset.reg = REG[st.uf]; else delete camada.dataset.reg;
    camada.innerHTML = h;
  };

  /* ---------- o cartão ---------- */
  const sugestoes = () => {
    const ts = pedacos(st.busca); if (!ts.length) return null;
    const ufs = Object.keys(porUf).filter((u) => ts.every((t) => pedacos(M.uf[u].n + ' ' + u).some((p) => p.startsWith(t)))).map((u) => ({ tipo: 'uf', uf: u, t: M.uf[u].n, s: `estado · ${quantos(porUf[u].length)}` }));
    const cid = {}; for (const o of provas) if (o.lugar) (cid[o.lugar + '|' + o.uf] = cid[o.lugar + '|' + o.uf] || []).push(o);
    const cs = Object.entries(cid).filter(([k, l]) => l.length > 1 && ts.every((t) => pedacos(k.split('|')[0]).some((p) => p.startsWith(t)))).map(([k, l]) => ({ tipo: 'cidade', escola: l[0].escola, t: k.split('|')[0], s: `cidade · ${quantos(l.length)}` }));
    const ps = provas.filter((o) => ts.every((t) => o.palavras.some((p) => p.startsWith(t)))).map((o) => ({ tipo: 'prova', escola: o.escola, t: o.escola, s: o.onde, sua: o.alvo >= 0 }));
    /* primeiro a prova do aluno, depois quem começa pelo que foi digitado na sigla */
    ps.sort((a, b) => (b.sua - a.sua) || (semAcento(b.t).startsWith(ts[0]) - semAcento(a.t).startsWith(ts[0])) || a.t.localeCompare(b.t, 'pt'));
    const todas = [...ufs, ...cs, ...ps], linhas = todas.slice(0, 7); linhas.mais = todas.length - linhas.length;
    return linhas;
  };
  const atalho = (o) => `<button type="button" class="atalho" data-prova="${esc(o.escola)}" data-k="at:${esc(o.escola)}"><span class="a-txt"><b>${esc(o.escola)}</b><span>${esc(o.onde)}</span></span>${icone('direita', 20)}</button>`;
  /* no degrau da região o cartão já mostra o estado inteiro: a seta do cartão pula esse degrau, para todo toque mudar o cartão */
  const naRegiao = () => !!(st.zona && !st.lugar && !st.prova && !st.busca);
  const voltaCartao = () => { const tv = R24 && $('#t-volta'); return tv ? `<button type="button" class="c-volta" id="c-volta" data-k="c-volta" aria-label="${naRegiao() ? 'Voltar para Brasil' : esc(tv.getAttribute('aria-label'))}">${icone('esquerda', 20)}</button>` : ''; };
  const cabeca = (nome) => R24 ? `<div class="c-cab">${voltaCartao()}<h3 class="c-nome">${nome}</h3></div>` : `<h3 class="c-nome">${nome}</h3>`;
  const cartaoProva = (o) => {
    const s = escolhaDe(o), c = comecada(s.chave), e = st.escolhida;
    const anos = o.anos.length > 1 ? `<div class="c-grupo"><span class="c-rot" id="rot-ano">Ano</span><div class="chips" role="radiogroup" aria-labelledby="rot-ano">${o.anos.map((a) => `<button type="button" role="radio" class="chip num" data-ano="${a}" data-k="ano:${a}" aria-checked="${a === s.ano}" tabindex="${a === s.ano ? 0 : -1}">${a}</button>`).join('')}</div></div>` : '';
    let eds = '';
    if (s.partes) eds = `<div class="c-grupo"><span class="c-rot" id="rot-ed">Qual parte</span><div class="chips" role="radiogroup" aria-labelledby="rot-ed">${s.partes.map((p) => `<button type="button" role="radio" class="chip" data-parte="${p.id}" data-k="ed:${p.id}" aria-checked="${p.id === s.parte.id}" tabindex="${p.id === s.parte.id ? 0 : -1}">${p.nome}</button>`).join('')}</div></div>`;
    else if (s.doAno.length > 1) eds = `<div class="c-grupo"><span class="c-rot" id="rot-ed">Qual prova de ${s.ano}</span><div class="chips" role="radiogroup" aria-labelledby="rot-ed">${s.doAno.map((x, i) => `<button type="button" role="radio" class="chip" data-ed="${x.id}" data-k="ed:${x.id}" aria-checked="${x.id === s.e.id}" tabindex="${x.id === s.e.id ? 0 : -1}"><b>${ROMANOS[i]}</b>${s.nomes[i] ? `<span>${esc(s.nomes[i])}</span>` : ''}</button>`).join('')}</div></div>`;
    const nomeFalado = `${s.titulo}${s.detalhe ? ', ' + s.detalhe : ''}`;
    return `<div class="c-prova" data-escola="${esc(o.escola)}">
      <div class="c-cab">${voltaCartao()}<h3 class="c-nome">${esc(o.escola)}</h3>${o.alvo >= 0 ? '<span class="c-sua">Sua prova</span>' : ''}</div>
      <p class="c-sub">${o.nome !== o.escola ? esc(o.nome) + '<br>' : ''}${esc(o.onde)}</p>
      ${o.anos.length === 1 ? `<p class="c-um num">${s.ano}</p>` : ''}${anos}${eds}
      <div class="c-pe${e && e.onde === 'mapa' && e.chave === s.chave ? ' com-nota' : ''}"><p class="c-info num"><b>${s.q} questões</b><span aria-hidden="true">·</span>${s.h}</p>
      <button type="button" class="tecla lima c-ir" id="c-ir" data-k="c-ir" aria-label="${c ? 'Continuar' : 'Começar'} ${esc(nomeFalado)}">${c ? 'Continuar' : 'Começar'}${COR ? `<span class="seta" aria-hidden="true">${icone('seta', 18)}</span>` : ''}</button>
      ${e && e.onde === 'mapa' && e.chave === s.chave ? nota(e.texto) : ''}</div>
    </div>`;
  };
  const pintaCartao = () => {
    const sug = sugestoes(); let h = '';
    if (sug) h = sug.length ? `<ul class="sug" id="sug" aria-label="Resultados da busca">${sug.map((x, i) => `<li><button type="button" data-k="sug:${i}" ${x.tipo === 'uf' ? `data-uf="${x.uf}"` : x.tipo === 'cidade' ? `data-cidade="${esc(x.escola)}"` : `data-prova="${esc(x.escola)}"`}><b>${esc(x.t)}</b><span>${esc(x.s)}</span></button></li>`).join('')}</ul>${sug.mais ? `<p class="sug-mais">E mais ${sug.mais}. Continue digitando.</p>` : ''}`
      : '<p class="c-vazio">Não achamos essa prova.<span>Tente o nome da universidade, da cidade ou do estado.</span></p>';
    else if (st.prova) h = cartaoProva(porSigla[st.prova]);
    else if (st.lugar) { const g = st.lugar;
      h = `${cabeca(esc(g.texto))}<p class="c-sub">${quantos(g.membros.length)}</p><div class="sigs">${g.membros.map((o) => `<button type="button" class="sig${o.alvo >= 0 ? ' sua' : ''}" data-prova="${esc(o.escola)}" data-k="sig:${esc(o.escola)}"${o.alvo >= 0 ? ` aria-label="${esc(o.escola)}, sua prova"` : ''}>${esc(o.escola)}</button>`).join('')}</div>`; }
    else if (st.uf) { const suas = porUf[st.uf].filter((o) => o.alvo >= 0);
      h = `${cabeca(esc(M.uf[st.uf].n))}<p class="c-sub">${quantos(porUf[st.uf].length)}</p>${suas.length ? `<span class="c-rot c-rot2">Sua prova aqui</span><div class="atalhos">${suas.map(atalho).join('')}</div>` : ''}`; }
    else h = `<span class="c-rot">Suas provas</span><div class="atalhos">${ALVO.map((x) => atalho(porSigla[x])).join('')}</div>`;
    $('#c-corpo').innerHTML = h;
    $('#q-x').hidden = !$('#q').value;
    /* cartão alto (prova com muitas edições): a lista rola por dentro; uma sombra em cima do pé avisa, e a edição escolhida fica à vista */
    const corpo = $('#c-corpo'), pe = $('.c-pe', corpo), ed = $('[data-ed][aria-checked="true"]', corpo); corpo.classList.toggle('rola', corpo.scrollHeight > corpo.clientHeight + 1);
    if (pe && ed) { const sobra = ed.getBoundingClientRect().bottom - pe.getBoundingClientRect().top; if (sobra > -8) corpo.scrollTop += sobra + 8; }
  };

  /* ---------- trilha, dica e estados do mapa ---------- */
  const pintaTrilha = () => {
    const itens = [['br', 'Brasil']];
    if (st.uf) itens.push(['uf', M.uf[st.uf].n]);
    /* um degrau só entre o estado e a prova: a cidade (se a lista dela está aberta) ou a região */
    if (st.lugar) itens.push(['lugar', st.lugar.texto === M.uf[st.uf].n ? `${st.lugar.texto} (cidade)` : st.lugar.texto]); else if (st.zona) itens.push(['zona', st.zona.texto]);
    if (st.prova) itens.push(['prova', st.prova]);
    const volta = itens.length > 1 ? `<button type="button" class="t-volta" id="t-volta" data-k="volta" aria-label="Voltar para ${esc(itens[itens.length - 2][1])}">${icone('esquerda', 20)}</button>` : '';
    $('#trilha').innerHTML = itens.length < 2 ? '' : volta + `<ol>${itens.map(([k, t], i) => (i === itens.length - 1 ? `<li aria-current="location"><span>${esc(t)}</span></li>` : `<li><button type="button" data-ir="${k}" data-k="tr:${k}">${esc(t)}</button></li>`)).join('')}</ol>`;
  };
  const pintaMapa = () => {
    const enem = st.prova === 'ENEM';
    palco.dataset.nivel = st.uf ? 'uf' : 'br';
    palco.classList.toggle('enem', enem);
    for (const p of $$('.uf, .ufb', svg)) p.classList.toggle('sel', p.dataset.uf === st.uf);
    $('#dica').textContent = st.aviso || (enem ? 'O ENEM vale no Brasil inteiro.' : st.uf ? (st.prova ? '' : st.lugar ? 'Escolha a prova na lista ao lado.' : 'Toque num ponto para ver a prova.') : 'Toque num estado para chegar mais perto.');
  };
  const foca = (k) => { if (!k) return; const el = $(`[data-k="${CSS.escape(k)}"]`); if (el) el.focus({ preventScroll: true }); };

  /* ---------- bloco 2: simulado por conteúdo; bloco 3: seus simulados (iguais aos da proposta em blocos) ---------- */
  const desenhaB2 = () => { const b2 = $('#b2');
    if (st.materia) { b2.dataset.mat = st.materia; b2.style.setProperty('--mk', `var(--m-${st.materia})`); } else { delete b2.dataset.mat; b2.style.removeProperty('--mk'); }
    for (const b of $$('[data-m]', b2)) { const on = b.dataset.m === st.materia; b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (!st.materia && b === $('[data-m]', b2)) ? 0 : -1; }
    for (const b of $$('[data-n]', b2)) { const on = +b.dataset.n === st.qtd; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }
    const n = $('#b2-nota'), e = st.escolhida, texto = e && e.onde === 'b2' ? e.texto : st.faltaMateria ? 'Escolha a matéria primeiro.' : '';
    n.classList.toggle('nota', !!texto); n.innerHTML = texto ? (e && e.onde === 'b2' ? icone('check', 16) : '') + `<span>${texto}</span>` : '';
  };
  const historico = () => {
    if (aluno === 'novo') return [];
    const q = (id) => provas.flatMap((o) => o.eds).find((e) => e.id === id).q;
    const feita = (id, nome, ano, pct) => { const erradas = Math.round(q(id) * (100 - pct) / 100);
      return { chave: `erradas:${id}`, nome: `${nome} ${ano}`, sit: `${pct}% de acertos`, acao: 'Refazer erradas', titulo: `${nome} ${ano} · erradas`, texto: `Aqui você refaz as ${erradas} questões que errou.` }; };
    const c = COMECADA['enem-2025:d1'];
    if (RES) return [{ chave: 'enem-2025:d1', nome: 'ENEM 2025 · 1º dia', sit: `${c.feitas} de 90 respondidas`, acao: 'Continuar', principal: true, titulo: 'ENEM 2025', texto: `Aqui o simulado continua: questão ${c.questao}, com ${c.resta} no relógio.` },
      ...FEITAS.map(([id, nome, ano, pct]) => ({ chave: `res:${id}`, res: id, nome: `${nome} ${ano}`, sit: `${pct}% de acertos`, acao: 'Ver resultado' }))];
    return [{ chave: 'enem-2025:d1', nome: 'ENEM 2025 · 1º dia', sit: `${c.feitas} de 90 respondidas`, acao: 'Continuar', principal: true, titulo: 'ENEM 2025', texto: `Aqui o simulado continua: questão ${c.questao}, com ${c.resta} no relógio.` },
      feita('fuvest-2025', 'Fuvest', '2025', 64), feita('enem-2024', 'ENEM', '2024', 72), feita('famerp-2025', 'Famerp', '2025', 81)];
  };
  /* ---------- bloco 4: meus resultados (só depois de terminar um simulado). Os números são de exemplo, repartidos pelas questões de cada matéria da prova ---------- */
  /* id da prova, nome, ano, % de acertos, dia, tempo, dia curto e o que pesa para cima ou para baixo em cada matéria (só para o exemplo variar) */
  const FEITAS = [
    ['famerp-2025', 'Famerp', '2025', 81, '18 de dezembro', `4${NB}h${NB}31`, `18${NB}dez`, { qui: .78, mat: .86, fis: .95 }],
    ['enem-2024', 'ENEM', '2024', 72, '6 de dezembro', `9${NB}h${NB}05`, `6${NB}dez`, { fis: .72, qui: .84 }],
    ['fuvest-2025', 'Fuvest', '2025', 64, '22 de novembro', `4${NB}h${NB}12`, `22${NB}nov`, { fis: .7, mat: .8, bio: .9 }]];
  const JEITO = { por: 1.1, ing: 1.12, his: 1.08, geo: 1.05, fs: 1.08, bio: 1.02, mat: 1, qui: 1, fis: 1 };
  const MAX_EVO = 5;
  const resultado = ([id, nome, ano, pct, dia, tempo, , peso]) => {
    const e = (window.PROVAS || []).flatMap((o) => o.eds).find((x) => x.id === id), erradas = Math.round(e.q * (100 - pct) / 100), certas = e.q - erradas;
    const ids = MATS.map((m) => m[0]).filter((m) => e.a[m]);
    let v = ids.map((m) => Math.min(e.a[m], e.a[m] * pct / 100 * JEITO[m] * (peso[m] || 1))); const soma = v.reduce((x, y) => x + y, 0);
    v = v.map((x, i) => Math.min(e.a[ids[i]], x * certas / soma));
    const c = v.map(Math.floor); let falta = certas - c.reduce((x, y) => x + y, 0);
    const ordem = ids.map((m, i) => i).sort((i, j) => (v[j] - c[j]) - (v[i] - c[i]));
    for (let k = 0; falta > 0 && k < 6 * ids.length; k++) { const i = ordem[k % ids.length]; if (c[i] < e.a[ids[i]]) { c[i]++; falta--; } }
    const mats = ids.map((m, i) => ({ id: m, nome: MATS.find((x) => x[0] === m)[1], certas: c[i], total: e.a[m] }));
    /* as duas matérias com a menor parte de acertos (matéria com menos de 4 questões não entra) */
    const piores = mats.filter((m) => m.total >= 4).sort((a, b) => a.certas / a.total - b.certas / b.total).slice(0, 2);
    return { id, nome: `${nome} ${ano}`, pct, dia, tempo, q: e.q, certas, erradas, mats, piores };
  };
  const desenhaRes = () => { const b4 = $('#b4'); if (!RES) { b4.hidden = true; return; } b4.hidden = false;
    const area = $('#res-area'), feitas = aluno === 'novo' ? [] : FEITAS;
    b4.classList.toggle('sem-res', !feitas.length);
    if (!feitas.length) { st.res = null; area.innerHTML = '<p class="r-vazio" id="res-vazio">Termine um simulado e veja aqui a sua nota e os acertos por matéria.</p>'; return; }
    if (!feitas.some((f) => f[0] === st.res)) st.res = feitas[0][0];
    const r = resultado(feitas.find((f) => f[0] === st.res)), e = st.escolhida, fracas = r.piores.map((m) => m.id);
    /* a evolução vai do mais antigo ao mais novo e é onde se troca de simulado; cabem os MAX_EVO mais novos (os outros estão em "Seus simulados") */
    const evo = feitas.slice(0, MAX_EVO).reverse();
    b4.classList.toggle('solto', R25);
    if (R25) {
      /* os 3 mais novos, do mais novo ao mais antigo; a maior nota leva "a melhor"; tocar num ingresso abre o detalhe embaixo */
      const tres = feitas.slice(0, 3), top = Math.max(...tres.map((f) => f[3])), iTop = tres.findIndex((f) => f[3] === top), dif = tres[0][3] - tres[tres.length - 1][3];
      if (!tres.some((f) => f[0] === st.res)) { st.res = tres[0][0]; return desenhaRes(); }
      const sel = tres.findIndex((f) => f[0] === st.res);
      const sub = tres.length > 1 ? `Os últimos ${tres.length}, do mais novo ao mais antigo.${dif > 0 ? ` A nota subiu <b class="r-sobe">${dif} ${dif === 1 ? 'ponto' : 'pontos'}</b> desde o primeiro.` : ''}` : 'O seu primeiro resultado.';
      area.innerHTML = `<p class="r-sub num">${sub}</p>
        <div class="r-pilha num" role="radiogroup" aria-label="Seus últimos resultados">${tres.map(([id, nome, ano, pct, , tempo, curto], k) => `<button type="button" role="radio" class="r-bi${tres.length > 1 && k === iTop ? ' melhor' : ''}" data-r="${id}" data-k="res:${id}" aria-checked="${id === st.res}" tabindex="${id === st.res ? 0 : -1}" aria-label="${esc(nome)} ${ano}, ${pct}% de acertos${tres.length > 1 && k === iTop ? ', a sua melhor nota' : ''}, ${curto}"><span class="r-be"><b>${esc(nome)} ${ano}</b><span>Prova inteira, ${curto}, <i>em ${tempo} min</i></span></span><span class="r-bd"><span class="r-bn"><b>${pct}</b><small>%</small></span>${tres.length > 1 && k === iTop ? '<em>a melhor</em>' : ''}</span></button>`).join('')}</div>
        <div class="r-det" id="r-cartao" style="--sel:${sel};--n:${tres.length}">
          <div class="r-topo">
            <div class="r-dc"><h3 class="r-nome">${esc(r.nome)}</h3><p class="r-certas num"><b>${r.certas} de ${r.q}</b> questões certas</p></div>
            <div class="r-acoes"><button type="button" class="tecla lima r-ir" data-ri="erradas" data-k="ri:erradas">Refazer as ${r.erradas} erradas<span class="seta" aria-hidden="true">${icone('seta', 18)}</span></button>
              <button type="button" class="liso quieto" data-ri="correcao" data-k="ri:correcao">Ver correção</button></div>
          </div>
          ${e && e.onde === 'res' && e.chave === r.id ? nota(e.texto) : ''}
          <p class="r-frase">Suas matérias mais fracas: <b>${esc(r.piores[0].nome)}</b> e <b>${esc(r.piores[1].nome)}</b>.</p>
          <ul class="r-barras" aria-label="Acertos por matéria">${r.mats.map((m) => `<li${fracas.includes(m.id) ? ' class="fraca"' : ''} style="--m:var(--m-${m.id});--s:var(--s-${m.id})"><span class="r-m">${esc(m.nome)}</span><span class="r-v num">${m.certas} de ${m.total}</span><span class="r-trilho" aria-hidden="true"><i style="width:${Math.max(3, Math.round(m.certas / m.total * 100))}%"></i></span></li>`).join('')}</ul>
        </div>`;
      return;
    }
    area.innerHTML = `<div class="r-cartao" id="r-cartao">
        <div class="r-nota">
          <h3 class="r-nome">${esc(r.nome)}</h3>
          <p class="r-dia num">${r.dia}, em ${r.tempo}</p>
          <p class="r-pct num">${r.pct}<small>%</small></p>
          <p class="r-certas num"><b>${r.certas} de ${r.q}</b> questões certas</p>
          <div class="r-acoes"><button type="button" class="tecla lima r-ir" data-ri="erradas" data-k="ri:erradas">Refazer as ${r.erradas} erradas<span class="seta" aria-hidden="true">${icone('seta', 18)}</span></button>
            <button type="button" class="liso quieto" data-ri="correcao" data-k="ri:correcao">Ver correção</button></div>
          ${e && e.onde === 'res' && e.chave === r.id ? nota(e.texto) : ''}
        </div>
        <div class="r-mats">
          <p class="r-frase">Suas matérias mais fracas: <b>${esc(r.piores[0].nome)}</b> e <b>${esc(r.piores[1].nome)}</b>.</p>
          <ul class="r-barras" aria-label="Acertos por matéria">${r.mats.map((m) => `<li${fracas.includes(m.id) ? ' class="fraca"' : ''} style="--m:var(--m-${m.id});--s:var(--s-${m.id})"><span class="r-m">${esc(m.nome)}</span><span class="r-v num">${m.certas} de ${m.total}</span><span class="r-trilho" aria-hidden="true"><i style="width:${Math.max(3, Math.round(m.certas / m.total * 100))}%"></i></span></li>`).join('')}</ul>
          ${evo.length > 1 ? `<div class="r-evo"><span class="r-evo-t" id="r-evo-t">Sua evolução</span><div class="r-evo-l num" role="radiogroup" aria-labelledby="r-evo-t">${evo.map(([id, nome, ano, pct, , , curto]) => `<button type="button" role="radio" class="r-ev" data-r="${id}" data-k="res:${id}" aria-checked="${id === st.res}" tabindex="${id === st.res ? 0 : -1}" aria-label="${esc(nome)} ${ano}, ${pct}% de acertos, ${curto}"><b>${pct}%</b><span>${esc(nome)} ${ano}</span></button>`).join('')}</div></div>` : ''}
        </div>
      </div>`;
  };
  let hist = [];
  let histHtml = null;
  const desenhaHist = () => { hist = historico(); const e = st.escolhida;
    if (R25 && !$('#t3 .t2')) $('#t3').innerHTML = 'Seus <span class="t2">simulados</span>';
    if (RES && aluno !== 'novo' && !FEITAS.some((f) => f[0] === st.res)) st.res = FEITAS[0][0];
    const h = hist.length ? `<ul class="hist" id="hist">${hist.map((h) => `<li><div class="h-txt"><b>${h.nome}</b><span class="num">${h.sit}</span></div>
      <button type="button" class="${h.principal ? 'tecla lima' : 'liso'}" data-h="${h.chave}" data-k="h:${h.chave}"${h.res ? ` aria-pressed="${h.res === st.res}"` : ''} aria-label="${esc(h.acao)}: ${esc(h.nome)}">${h.acao}</button>${e && e.onde === 'hist' && e.chave === h.chave ? nota(e.texto) : ''}</li>`).join('')}</ul>`
      : R25 ? '<div class="h-cena"><p class="h-vazio h-fala" id="hist-vazio"><b>Aqui aparecem os seus simulados.</b> <span>Comece um e continue de onde parou.</span></p><span class="h-bil a" aria-hidden="true"></span><span class="h-bil b" aria-hidden="true"></span><span class="espia2" aria-hidden="true"></span></div>'
      : R24 ? '<div class="h-novo"><p class="h-vazio h-balao" id="hist-vazio">Os simulados que você começar aparecem aqui.</p><span class="espia" aria-hidden="true"></span></div>'
      : `<p class="h-vazio" id="hist-vazio">${RES ? 'O simulado que você começar fica aqui, para continuar de onde parou.' : 'Seu primeiro simulado aparece aqui, com a nota e as questões para refazer.'}</p>`;
    $('#b3').classList.toggle('novo', R24 && !hist.length);
    if (h !== histHtml) { histHtml = h; $('#hist-area').innerHTML = h; }
  };

  /* ---------- pinta tudo e anda entre os níveis ---------- */
  /** redesenha a tela pelo estado; com voo, a câmera vai até o nível novo */
  const pinta = (foco, comVoo = true) => {
    const alvo = camAlvo();
    pintaPinos(alvo); pintaMapa(); pintaTrilha(); pintaCartao(); desenhaB2(); desenhaHist(); desenhaRes();
    camada.classList.toggle('apos-voo', comVoo && !reduz.matches);
    if (comVoo) voa(alvo); else aplica();
    foca(foco);
  };
  const DE = { AC: 'do', AP: 'do', AM: 'do', CE: 'do', DF: 'do', ES: 'do', MA: 'do', MT: 'do', MS: 'do', PA: 'do', PR: 'do', PI: 'do', RJ: 'do', RN: 'do', RS: 'do', TO: 'do', BA: 'da', PB: 'da' };
  let relAviso = 0;
  const limpaEscolha = () => { st.escolhida = null; st.aviso = ''; clearTimeout(relAviso); };
  const apagaBusca = () => { st.busca = ''; $('#q').value = ''; };
  const vaiBrasil = (foco) => { limpaEscolha(); apagaBusca(); Object.assign(st, { uf: null, zona: null, lugar: null, prova: null }); pinta(foco); };
  const vaiUf = (uf, foco) => {
    limpaEscolha(); apagaBusca();
    if (!porUf[uf]) { st.aviso = `Ainda não temos provas ${DE[uf] || 'de'} ${M.uf[uf].n}.`; pintaMapa();
      clearTimeout(relAviso); relAviso = setTimeout(() => { st.aviso = ''; pintaMapa(); }, 4000); return; }
    Object.assign(st, { uf, zona: null, lugar: null, prova: null }); pinta(foco);
  };
  /** toque num pino: uma prova só abre a prova; cidades vizinhas, o mapa chega mais perto; uma cidade com várias provas, a lista vai para o cartão */
  const tocaGrupo = (g) => {
    limpaEscolha();
    if (g.membros.length === 1) { st.prova = g.membros[0].escola; st.lugar = null; pinta(`g:${chaveGrupo(g)}`, false); $('#c-ir').focus({ preventScroll: true }); return; }
    if (g.lugares.length > 1 && separa(g)) { st.zona = g; st.lugar = null; st.prova = null; pinta(null); focaPrimeiroPino(g); return; }
    st.lugar = g; st.prova = null; pinta(`g:${chaveGrupo(g)}`, false); const p = $('.sig'); if (p) p.focus({ preventScroll: true });
  };
  /** chegar mais perto separa os pontos deste grupo? */
  const separa = (g) => agrupa(porUf[g.membros[0].uf], camZona(g).s).find((x) => contem(x, g.membros[0].escola)).membros.length < g.membros.length;
  const focaPrimeiroPino = (g) => { const i = grupos.findIndex((x) => g.membros.some((o) => contem(x, o.escola))); const el = $(`.pino[data-g="${i}"]`); if (el) el.focus({ preventScroll: true }); };
  /** vai direto a uma prova (atalho, busca ou lista da cidade): o mapa voa até onde ela fica */
  const vaiProva = (escola, foco, soCidade = false) => {
    const o = porSigla[escola]; limpaEscolha(); apagaBusca();
    if (!o.uf) { Object.assign(st, { uf: null, zona: null, lugar: null, prova: escola }); pinta(foco); return; }
    st.uf = o.uf; st.prova = escola; st.zona = null; st.lugar = null;
    let g = agrupa(porUf[o.uf], camUf(o.uf).s).find((x) => contem(x, escola));
    for (let i = 0; i < 3 && g.lugares.length > 1; i++) { /* desce até a cidade dela */
      const perto = agrupa(porUf[o.uf], camZona(g).s).find((x) => contem(x, escola));
      if (perto.membros.length >= g.membros.length) break;
      st.zona = g; g = perto;
    }
    if (g.membros.length > 1) st.lugar = g;
    if (soCidade && st.lugar) st.prova = null; /* veio pela cidade: mostra a lista dela */
    pinta(foco);
  };
  const volta = () => {
    limpaEscolha();
    if (st.busca) { apagaBusca(); pinta('q', false); $('#q').focus({ preventScroll: true }); return true; }
    if (st.prova) { const era = st.prova; st.prova = null; pinta(null, !st.uf); if (st.lugar) foca(`sig:${era}`); else if (st.uf) { const i = grupos.findIndex((x) => contem(x, era)); const el = $(`.pino[data-g="${i}"]`); if (el) el.focus({ preventScroll: true }); } else foca(`at:${era}`); return true; }
    if (st.lugar) { const g = st.lugar; st.lugar = null; pinta(`g:${chaveGrupo(g)}`, false); return true; }
    if (st.zona) { const g = st.zona; st.zona = null; pinta(null); focaPrimeiroPino(g); return true; }
    if (st.uf) { const u = st.uf; st.uf = null; pinta(`uf:${u}`); return true; }
    return false;
  };
  const escolhe = (e, foco) => { st.escolhida = e; st.faltaMateria = false; pinta(foco, false); };

  /* ---------- liga tudo ---------- */
  const liga = () => {
    /* o mapa: passar o mouse levanta o estado e mostra o nome; o toque entra */
    const sobre = (uf, ev) => {
      for (const p of $$('.uf.sobe, .ufb.sobe', svg)) p.classList.remove('sobe');
      for (const b of $$('.selo.sobe', camada)) b.classList.remove('sobe');
      if (!uf || !porUf[uf] || uf === st.uf || st.prova === 'ENEM') { rotulo.hidden = true; return; }
      for (const p of $$(`[data-uf="${uf}"]`, svg)) p.classList.add('sobe');
      const selo = $(`.selo[data-uf="${uf}"]`, camada); if (selo) selo.classList.add('sobe');
      $('#rotulo-uf').dataset.reg = REG[uf];
      let [x, y] = tela(M.uf[uf].c);
      rotulo.innerHTML = `<b>${esc(M.uf[uf].n)}</b><span class="num">${quantos(porUf[uf].length)}</span>`; rotulo.hidden = false;
      const l = rotulo.offsetWidth, a = rotulo.offsetHeight, liv = livre(!st.uf);
      if (st.uf && ev && ev.clientX !== undefined) { const r = palco.getBoundingClientRect(); x = ev.clientX - r.left; y = ev.clientY - r.top + 6; }
      rotulo.style.left = Math.round(Math.max(liv.x - 14, Math.min(liv.x + liv.w + 14 - l, x - l / 2))) + 'px';
      rotulo.style.top = Math.round(Math.max(st.uf ? liv.y : 8, Math.min(liv.y + liv.h - a, y - 30 - a))) + 'px';
    };
    svg.addEventListener('pointermove', (ev) => { if (ev.pointerType === 'touch') return; const p = ev.target.closest('.uf'); sobre(p ? p.dataset.uf : null, ev); });
    svg.addEventListener('pointerleave', () => sobre(null));
    svg.addEventListener('click', (ev) => { const p = ev.target.closest('.uf'); sobre(null); if (!p || palco.classList.contains('voando')) return; if (p.dataset.uf === st.uf) return; vaiUf(p.dataset.uf); });
    const focaDepois = () => { const el = $('.pino', camada); if (el) el.focus({ preventScroll: true }); };
    camada.addEventListener('pointerover', (ev) => { const b = ev.target.closest('.selo'); if (b && ev.pointerType !== 'touch') sobre(b.dataset.uf); });
    camada.addEventListener('pointerout', (ev) => { if (ev.target.closest('.selo')) sobre(null); });
    camada.addEventListener('focusin', (ev) => { const b = ev.target.closest('.selo'); if (b && b.matches(':focus-visible')) sobre(b.dataset.uf); });
    camada.addEventListener('focusout', () => sobre(null));
    camada.addEventListener('click', (ev) => {
      if (palco.classList.contains('voando')) return;
      /* só quem veio pelo teclado (detail 0) ganha o foco no primeiro ponto */
      const s = ev.target.closest('.selo'); if (s) { sobre(null); vaiUf(s.dataset.uf); if (ev.detail === 0) focaDepois(); return; }
      const p = ev.target.closest('.pino'); if (p) tocaGrupo(grupos[+p.dataset.g]);
    });
    $('#trilha').addEventListener('click', (ev) => {
      if (ev.target.closest('#t-volta')) { volta(); const v = $('#t-volta'); if (v && !document.activeElement.closest('#palco')) v.focus({ preventScroll: true }); return; }
      const b = ev.target.closest('[data-ir]'); if (!b) return; const k = b.dataset.ir; limpaEscolha();
      if (k === 'br') vaiBrasil('tr:br');
      else if (k === 'uf') { Object.assign(st, { zona: null, lugar: null, prova: null }); pinta(null); }
      else if (k === 'zona') { Object.assign(st, { lugar: null, prova: null }); pinta(null); }
      else if (k === 'lugar') { st.prova = null; pinta(null, false); }
      const atual = $('#trilha [aria-current] span') || $('#t1'); atual.tabIndex = -1; atual.focus({ preventScroll: true });
    });

    /* a busca do cartão */
    const q = $('#q');
    q.addEventListener('input', () => { st.busca = q.value.trim(); limpaEscolha(); pintaCartao(); });
    q.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { const b = $('#sug button'); if (b) { ev.preventDefault(); b.click(); } } else if (ev.key === 'ArrowDown') { const b = $('#sug button'); if (b) { ev.preventDefault(); b.focus(); } } });
    $('#q-x').addEventListener('click', () => { apagaBusca(); pintaCartao(); q.focus(); });
    $('#c-busca').addEventListener('click', (ev) => { if (!ev.target.closest('button')) q.focus(); });
    $('#c-corpo').addEventListener('keydown', (ev) => { const b = ev.target.closest('#sug button'); if (!b || !['ArrowDown', 'ArrowUp'].includes(ev.key)) return; ev.preventDefault();
      const todos = $$('#sug button'), i = todos.indexOf(b) + (ev.key === 'ArrowDown' ? 1 : -1); if (i < 0) q.focus(); else if (todos[i]) todos[i].focus(); });
    $('#c-corpo').addEventListener('click', (ev) => {
      if (ev.target.closest('#c-volta')) { if (palco.classList.contains('voando')) return; if (naRegiao()) st.zona = null; volta(); const v = $('#c-volta') || $('#q'); if (!document.activeElement.closest('#palco')) v.focus({ preventScroll: true }); return; }
      const u = ev.target.closest('[data-uf]'); if (u) { vaiUf(u.dataset.uf); focaDepois(); return; }
      const c = ev.target.closest('[data-cidade]'); if (c) { vaiProva(c.dataset.cidade, null, true); const el = $('.sig') || $('#c-ir'); if (el) el.focus({ preventScroll: true }); return; }
      const p = ev.target.closest('[data-prova]'); if (p) { vaiProva(p.dataset.prova); $('#c-ir').focus({ preventScroll: true }); return; }
      const cx = ev.target.closest('.c-prova'); if (!cx) return;
      const o = porSigla[cx.dataset.escola], s = (sel[o.escola] = sel[o.escola] || {});
      const a = ev.target.closest('[data-ano]'); if (a) { s.ano = a.dataset.ano; s.ed = null; limpaEscolha(); pinta(a.dataset.k, false); return; }
      const e = ev.target.closest('[data-ed]'); if (e) { s.ano = escolhaDe(o).ano; s.ed = e.dataset.ed; limpaEscolha(); pinta(e.dataset.k, false); return; }
      const pt = ev.target.closest('[data-parte]'); if (pt) { s.ano = escolhaDe(o).ano; s.parte = pt.dataset.parte; limpaEscolha(); pinta(pt.dataset.k, false); return; }
      if (ev.target.closest('#c-ir')) { const x = escolhaDe(o), c = comecada(x.chave), nome = `${x.titulo}${x.detalhe ? ', ' + esc(x.detalhe) : ''}`;
        escolhe({ onde: 'mapa', chave: x.chave, titulo: x.titulo, texto: c ? `Aqui o simulado continua: ${nome}, questão ${c.questao}, com ${c.resta} no relógio.` : `Aqui o simulado começa: ${nome}, ${x.q} questões, ${x.h}.` }, 'c-ir'); }
    });
    /* setas dentro dos grupos de escolha única */
    document.addEventListener('keydown', (ev) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) return;
      const b = ev.target.closest && ev.target.closest('[role="radio"]'); if (!b) return;
      const grupo = $$('[role="radio"]', b.closest('[role="radiogroup"]')), i = grupo.indexOf(b), passo = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1;
      const alvo = grupo[(i + passo + grupo.length) % grupo.length]; ev.preventDefault(); alvo.click();
      const de = alvo.dataset.k ? $(`[data-k="${CSS.escape(alvo.dataset.k)}"]`) : alvo; if (de) de.focus({ preventScroll: true });
    });
    /* Esc: volta um nível do mapa */
    document.addEventListener('keydown', (ev) => { if (ev.key !== 'Escape') return;
      if (st.escolhida || st.faltaMateria) { const a = document.activeElement, k = a && a.dataset ? a.dataset.k : null; st.escolhida = null; st.faltaMateria = false; pinta(k, false); return; }
      const a = document.activeElement; if (!a || a === document.body || a.closest('#palco')) volta(); });

    /* bloco 2 */
    $('#b2').addEventListener('click', (ev) => {
      const m = ev.target.closest('[data-m]'); if (m) { st.materia = m.dataset.m; st.faltaMateria = false; st.escolhida = null; pinta(null, false); $(`[data-m="${st.materia}"]`).focus({ preventScroll: true }); return; }
      const n = ev.target.closest('[data-n]'); if (n) { st.qtd = +n.dataset.n; st.escolhida = null; pinta(null, false); $(`[data-n="${st.qtd}"]`).focus({ preventScroll: true }); return; }
      if (!ev.target.closest('#b2-ir')) return;
      if (!st.materia) { st.faltaMateria = true; st.escolhida = null; pinta(null, false); $('[data-m]', $('#b2')).focus(); return; }
      escolhe({ onde: 'b2', chave: `conteudo:${st.materia}:${st.qtd}`, titulo: `${NOME_MAT[st.materia]} · ${st.qtd} questões`, texto: `Aqui você escolhe os conteúdos: ${NOME_MAT[st.materia]}, ${st.qtd} questões.` }, 'b2-ir');
    });
    /* bloco 3 */
    $('#b3').addEventListener('click', (ev) => { const b = ev.target.closest('[data-h]'); if (!b) return; const h = hist.find((x) => x.chave === b.dataset.h);
      if (h.res) { st.res = h.res; st.escolhida = null; pinta(`res:${h.res}`, false); $('#b4').scrollIntoView({ block: 'nearest', behavior: reduz.matches ? 'auto' : 'smooth' }); return; }
      escolhe({ onde: 'hist', chave: h.chave, titulo: h.titulo, texto: h.texto }, b.dataset.k); });

    $('#b4').addEventListener('click', (ev) => {
      const a = ev.target.closest('[data-r]'); if (a) { st.res = a.dataset.r; st.escolhida = null; pinta(a.dataset.k, false); return; }
      const b = ev.target.closest('[data-ri]'); if (!b) return; const r = resultado(FEITAS.find((f) => f[0] === st.res));
      escolhe({ onde: 'res', chave: r.id, titulo: r.nome, texto: b.dataset.ri === 'erradas' ? `Aqui você refaz as ${r.erradas} questões que errou.` : 'Aqui abre a correção, questão por questão.' }, b.dataset.k); });

    /* o palco muda de tamanho: a câmera volta ao lugar do nível, sem voo */
    new ResizeObserver(() => { const r = palco.getBoundingClientRect(); if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return;
      W = r.width; H = r.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); cancelAnimationFrame(voo); palco.classList.remove('voando'); const alvo = camAlvo(); pintaPinos(alvo); Object.assign(cam, alvo); aplica(); }).observe(palco);
  };

  const inicia = () => {
    casca();
    if (COR) for (const el of $$('.no-escuro')) el.classList.remove('no-escuro');
    $('#q-ic').innerHTML = icone('busca', 20); $('#q-x').innerHTML = icone('fechar', 18);
    $('#mats').innerHTML = MATS.map(([id, n]) => `<button type="button" role="radio" data-m="${id}" aria-checked="false" style="--m:var(--m-${id});--s:var(--s-${id})"><i aria-hidden="true"></i>${icone('check', 16)}${n}</button>`).join('');
    const r = palco.getBoundingClientRect(); W = r.width; H = r.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    desenhaMapa(); liga(); Object.assign(cam, camBrasil()); pinta(null, false);
    const pronto = () => { document.documentElement.dataset.pronto = '1'; };
    const fontes = document.fonts && document.fonts.load ? Promise.all(['800 30px "Inter Tight"', '700 17px "Inter Tight"', '400 16px "Familjen Grotesk"', '600 15px "Familjen Grotesk"', '700 15px "Familjen Grotesk"'].map((f) => document.fonts.load(f))) : Promise.resolve();
    Promise.race([fontes, new Promise((ok) => setTimeout(ok, 2500))]).then(pronto, pronto);
  };

  /* ganchos para o teste e para a página de fora */
  window.__mapa21 = {
    estado: () => ({ uf: st.uf, zona: st.zona ? st.zona.texto : null, lugar: st.lugar ? st.lugar.texto : null, prova: st.prova, busca: st.busca, voando: palco.classList.contains('voando'),
      escala: Math.round(cam.s * 1000) / 1000, pinos: grupos.map((g) => ({ texto: g.texto, n: g.membros.length })), escolhida: st.escolhida ? { chave: st.escolhida.chave, titulo: st.escolhida.titulo } : null,
      materia: st.materia, quantidade: st.qtd, aluno, estados: Object.keys(porUf).length, total: provas.length }),
    uf: (u) => vaiUf(u), prova: (e) => vaiProva(e), volta, brasil: () => vaiBrasil(),
    limpa: () => { for (const k of Object.keys(sel)) delete sel[k]; Object.assign(st, { materia: null, qtd: 20, faltaMateria: false }); vaiBrasil(); },
    resultado: (id) => { if (id && FEITAS.some((f) => f[0] === id)) { st.res = id; pinta(null, false); } return RES && aluno !== 'novo' ? resultado(FEITAS.find((f) => f[0] === (st.res || FEITAS[0][0]))) : null; },
    cartoes: (n) => { if (R24 && ['1', '2', '3'].includes(String(n))) document.documentElement.dataset.cartoes = String(n); return document.documentElement.dataset.cartoes || null; },
    aluno: (a) => { if (a === 'novo' || a === 'ativo') { aluno = a; st.escolhida = null; pinta(null, false); } return aluno; },
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();

// "A matéria inteira" (Matemática): dados e peças comuns aos três desenhos.
// Lê window.INDICE (índice real da revisão), agrupa os capítulos em 6 áreas (rótulo de interface),
// une os nomes quase iguais e aplica um progresso de exemplo. Nada aqui é conteúdo de Matemática novo.
(function () {
  'use strict';
  const INDICE = window.INDICE || [];
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Cada capítulo exibido = um ou mais capítulos do índice (o primeiro nome é o que aparece).
  const AREAS = [
    { nome: 'Números e álgebra', caps: [['Conjuntos numéricos'], ['Radiciação'], ['Teoria elementar dos conjuntos'], ['Expressões numéricas e algébricas'], ['Matemática financeira'], ['Lógica e sistemas de numeração']] },
    { nome: 'Funções', caps: [['Introdução às funções'], ['Função do 1.º e do 2.º grau', 'Função do 1.º e 2.º grau'], ['Funções'], ['Exponenciais e logaritmos', 'Exponencial e logaritmo'], ['Sequências numéricas']] },
    { nome: 'Geometria plana e trigonometria', caps: [['Introdução à Geometria plana'], ['Triângulos'], ['Áreas e polígonos'], ['Trigonometria'], ['Razão de divisão de segmento'], ['Isometrias']] },
    { nome: 'Geometria espacial e analítica', caps: [['Geometria espacial'], ['Geometria posicional e poliedros'], ['Corpos redondos'], ['Geometria analítica'], ['Cônicas']] },
    { nome: 'Contagem e estatística', caps: [['Análise combinatória e probabilidade'], ['Probabilidade'], ['Análise combinatória'], ['Estatística']] },
    { nome: 'Álgebra avançada', caps: [['Álgebra linear'], ['Polinômios e números complexos'], ['Equações polinomiais'], ['Polinômios']] }
  ];
  // Progresso de exemplo: quantos tópicos (os primeiros) o aluno já estudou em cada capítulo.
  const FEITOS = { 'Conjuntos numéricos': 6, 'Radiciação': 1, 'Teoria elementar dos conjuntos': 1, 'Expressões numéricas e algébricas': 7, 'Matemática financeira': 3,
    'Introdução às funções': 2, 'Função do 1.º e do 2.º grau': 6, 'Funções': 2,
    'Introdução à Geometria plana': 5, 'Triângulos': 3, 'Áreas e polígonos': 4, 'Trigonometria': 3, 'Estatística': 2 };
  const ATUAL = 'Trigonometria', TOPICO_ATUAL = 'M10.4';
  const DESTINO = '../v2-unificada/index.html#mapa';

  const porNome = new Map(INDICE.map((c) => [c.capitulo, c]));
  const usados = new Set();
  const caps = [];
  const areas = AREAS.map((a, ai) => {
    const area = { n: ai + 1, nome: a.nome, classe: 'ar' + (ai + 1), caps: [] };
    a.caps.forEach((nomes) => {
      const tops = [];
      nomes.forEach((nm) => { const c = porNome.get(nm); if (!c) { console.error('Capítulo fora do índice: ' + nm); return; } usados.add(nm); c.topicos.forEach((t) => tops.push({ id: t.id, titulo: t.titulo, busca: t.busca || [] })); });
      const nome = nomes[0], f = Math.min(FEITOS[nome] || 0, tops.length);
      tops.forEach((t, i) => { t.feito = i < f; t.aqui = nome === ATUAL && t.id === TOPICO_ATUAL; });
      const cap = { n: caps.length + 1, nome, area, topicos: tops, feitos: f, total: tops.length, pct: tops.length ? f / tops.length : 0,
        estado: f === 0 ? 'novo' : f >= tops.length ? 'ok' : 'meio', atual: nome === ATUAL };
      area.caps.push(cap); caps.push(cap);
    });
    area.feitos = area.caps.filter((c) => c.estado === 'ok').length;
    return area;
  });
  INDICE.forEach((c) => { if (!usados.has(c.capitulo)) console.error('Capítulo sem área: ' + c.capitulo); });
  const atual = caps.find((c) => c.atual);
  const total = { caps: caps.length, topicos: caps.reduce((s, c) => s + c.total, 0), feitos: caps.reduce((s, c) => s + c.feitos, 0), completos: caps.filter((c) => c.estado === 'ok').length };

  function linhaEstado(c) {
    const t = c.total === 1 ? '1 tópico' : c.total + ' tópicos';
    if (c.atual) return 'Você está aqui. ' + c.feitos + ' de ' + t + ' estudados.';
    if (c.estado === 'ok') return 'Completo: ' + t + '.';
    if (c.estado === 'meio') return 'Começado: ' + c.feitos + ' de ' + t + '.';
    return 'Por fazer: ' + t + '.';
  }

  // realce do trecho achado, sem depender de acento
  function realca(texto, q) {
    const nq = norm(q); if (!nq) return esc(texto);
    let n = '', mapa = [];
    for (let i = 0; i < texto.length; i++) { const p = norm(texto[i]); for (let k = 0; k < p.length; k++) { n += p[k]; mapa.push(i); } }
    const at = n.indexOf(nq); if (at < 0) return esc(texto);
    const a = mapa[at], b = mapa[at + nq.length - 1] + 1;
    return esc(texto.slice(0, a)) + '<mark>' + esc(texto.slice(a, b)) + '</mark>' + esc(texto.slice(b));
  }

  // busca em capítulos e tópicos (título e palavras de busca do índice)
  function busca(q) {
    const nq = norm(q.trim()); const out = { q: q.trim(), caps: [], tops: [], conj: new Set() };
    if (nq.length < 2) return out;
    caps.forEach((c) => {
      if (norm(c.nome).includes(nq)) { out.caps.push(c); out.conj.add(c.n); }
      c.topicos.forEach((t) => {
        const noTitulo = norm(t.titulo).includes(nq);
        const termo = noTitulo ? null : t.busca.find((b) => (' ' + norm(b)).includes(' ' + nq));
        if (noTitulo || termo) { out.tops.push({ cap: c, top: t, termo, peso: noTitulo ? 0 : 1 }); out.conj.add(c.n); }
      });
    });
    out.tops.sort((a, b) => a.peso - b.peso);
    return out;
  }

  let avisoT = 0;
  function avisa(txt) {
    const el = document.getElementById('aviso'); if (!el) return;
    el.textContent = txt; el.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => { el.hidden = true; }, 4200);
  }
  // No protótipo só Trigonometria abre (no tópico Ciclo trigonométrico e arcos).
  function abrir(cap, top) {
    if (cap && cap.atual && (!top || top.aqui)) { window.location.href = DESTINO; return; }
    avisa('Neste protótipo só abre Trigonometria, no tópico Ciclo trigonométrico e arcos.');
  }

  const SETA = '<svg viewBox="0 0 9 16" aria-hidden="true"><path d="M1.5 1.5L7.5 8l-6 6.5"/></svg>';
  const CHECK = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.6 5.4l2.3 2.3 4.5-5.2"/></svg>';

  // lista de tópicos do capítulo em foco (mesma marcação nos três desenhos)
  function htmlTopicos(cap, achadoId) {
    return cap.topicos.map((t) => '<li><button type="button" class="tp' + (t.feito ? ' feito' : '') + (t.aqui ? ' aqui' : '') + (t.id === achadoId ? ' achado' : '') + '" data-top="' + t.id + '">' +
      '<span class="tp-m">' + CHECK + '</span><span><span class="tp-t">' + esc(t.titulo) + '</span>' + (t.aqui ? '<small>Você parou aqui</small>' : '') + '</span></button></li>').join('');
  }
  function ligaTopicos(raiz, cap) {
    raiz.querySelectorAll('.tp').forEach((b) => b.addEventListener('click', () => abrir(cap, cap.topicos.find((t) => t.id === b.dataset.top))));
  }

  // topo: tema e busca. op.foca(cap, topicoId) escolhe um capítulo; op.filtra(conjunto|null) apaga o que não bate.
  function topo(op) {
    const raiz = document.documentElement, btTema = document.getElementById('btTema');
    const mem = { get() { try { return localStorage.getItem('mapaMateria.tema'); } catch (e) { return null; } }, set(v) { try { localStorage.setItem('mapaMateria.tema', v); } catch (e) { /* segue sem guardar */ } } };
    const pinta = () => { btTema.textContent = raiz.getAttribute('data-theme') === 'dark' ? 'Dia' : 'Noite'; };
    if (mem.get() === 'escuro') raiz.setAttribute('data-theme', 'dark');
    btTema.addEventListener('click', () => { const esc0 = raiz.getAttribute('data-theme') === 'dark'; if (esc0) raiz.removeAttribute('data-theme'); else raiz.setAttribute('data-theme', 'dark'); mem.set(esc0 ? 'claro' : 'escuro'); });
    new MutationObserver(pinta).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] }); pinta();

    const q = document.getElementById('q'), res = document.getElementById('res'); let itens = [], sel = -1, ult = null;
    function fecha() { res.hidden = true; q.setAttribute('aria-expanded', 'false'); sel = -1; }
    function marca(i) { sel = i; itens.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false')); if (itens[i]) { itens[i].scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', itens[i].id); } }
    function escolhe(b) { const cap = caps[+b.dataset.cap - 1]; fecha(); q.value = ''; op.filtra(null); op.foca(cap, b.dataset.top || null); q.blur(); }
    function roda() {
      const r = busca(q.value); ult = r;
      if (r.q.length < 2) { fecha(); op.filtra(null); return; }
      op.filtra(r.conj);
      let h = '';
      if (!r.caps.length && !r.tops.length) h = '<p class="res-vazio">Nada com “' + esc(r.q) + '”. Tente outra palavra, como radiano ou juros.</p>';
      if (r.caps.length) { h += '<p class="res-g">Capítulos</p>'; r.caps.slice(0, 4).forEach((c) => { h += '<button type="button" class="res-i" role="option" data-cap="' + c.n + '"><span class="n">' + c.n + '</span><b>' + realca(c.nome, r.q) + '</b><small>' + esc(c.area.nome) + '</small></button>'; }); }
      if (r.tops.length) { h += '<p class="res-g">Tópicos</p>'; r.tops.slice(0, 6).forEach((x) => { h += '<button type="button" class="res-i top" role="option" data-cap="' + x.cap.n + '" data-top="' + x.top.id + '"><span class="n">' + x.cap.n + '</span><b>' + realca(x.top.titulo, r.q) + '</b><small>' + esc(x.cap.nome) + (x.termo ? ' · ' + realca(x.termo, r.q) : '') + '</small></button>'; }); }
      res.innerHTML = h; res.hidden = false; q.setAttribute('aria-expanded', 'true');
      itens = [...res.querySelectorAll('.res-i')]; itens.forEach((b, i) => { b.id = 'res-' + i; b.addEventListener('click', () => escolhe(b)); }); sel = -1;
    }
    q.addEventListener('input', roda);
    q.addEventListener('focus', () => { if (q.value.trim().length >= 2) roda(); });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (itens.length) marca((sel + 1) % itens.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (itens.length) marca((sel - 1 + itens.length) % itens.length); }
      else if (e.key === 'Enter') { if (!res.hidden && itens.length) { e.preventDefault(); escolhe(itens[Math.max(sel, 0)]); } }
      else if (e.key === 'Escape') { q.value = ''; fecha(); op.filtra(null); q.blur(); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); } });
    document.addEventListener('click', (e) => { if (!e.target.closest('.busca')) fecha(); });
  }

  window.MATERIA = { areas, caps, atual, total, norm, esc, realca, busca, abrir, avisa, topo, linhaEstado, htmlTopicos, ligaTopicos, SETA, CHECK, DESTINO };
})();

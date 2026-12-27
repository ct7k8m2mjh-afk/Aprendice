
// Rodada 28 (27/12/2026, pedido do Aaron): "todos os botões já com seus endereços". Cada botão leva ao destino que
// tem no site (os mesmos da rodada 27). O que é outra tela do site aparece como uma tela simples, "Aqui será…",
// com o que abre ali e o endereço. O ano da prova vai direto ao destino, sem abrir nada embaixo.
(() => {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const raiz = document.documentElement;
  if (!raiz.classList.contains('r28')) return;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const D = () => window.__d28 || {};
  // provas e anos que existem de verdade no site (app/public/conteudo/provas/indice.json, 27/12/2026)
  const PROVAS28 = /*ANOS*/{};
  const provaAtual = () => D().prova || 'Unesp';
  const ARTIGO = { ENEM: 'o', Einstein: 'o', ITA: 'o', IME: 'o' };
  const daProva = (p) => (ARTIGO[p] === 'o' ? 'do ' : 'da ') + p;
  window.anos28 = (p) => Object.keys((PROVAS28[p] || {}).anos || {}).map(Number).sort((a, b) => b - a);
  window.anoSug28 = (p) => { const a = window.anos28(p); return a.includes(2024) ? 2024 : a[0] || 0; };

  /* ---------- o que foi clicado: aparece no alto da tela de destino ---------- */
  let clicado = '', clicadoEm = 'em', ultimo28 = null;
  const nomeDe = (x) => {
    if (x.matches('.pf.res')) return ((x.querySelector('.pf-chip b') || {}).textContent || '').trim();
    let t = x.getAttribute('aria-label') || '';
    if (!t) { const forte = x.querySelector('.grande-tit, #ins20-rot'); const c = (forte || x).cloneNode(true); c.querySelectorAll('small, svg, .so-leitor, .ins20-sr').forEach((n) => n.remove()); t = c.textContent || x.getAttribute('title') || ''; }
    return t.replace(/\s+/g, ' ').trim().slice(0, 70);
  };
  document.addEventListener('click', (e) => {
    const x = e.target.closest && e.target.closest('a, button, [data-vai], .pf.res'); if (!x) return;
    if (x.closest('.t28')) { clicado = ''; return; }
    clicadoEm = x.matches('.pf.res') ? 'na bandeira' : 'em'; ultimo28 = x;
    // o link de inscrição sai do Aprendice: no protótipo, mostra para onde ele leva
    if (x.matches('a.ins20')) { e.preventDefault(); e.stopPropagation(); clicado = nomeDe(x); window.vai14('fora'); return; }
    clicado = nomeDe(x);
  }, true);

  /* ---------- as telas de destino ---------- */
  const monta = (o) => {
    const de = clicado ? `<p class="t28-de">Você clicou ${clicadoEm} <b>${esc(clicado)}</b></p>` : '';
    clicado = '';
    return { menu: o.menu, titulo: o.titulo, html: `<div class="t28 ${o.cls || 'pz-da-casa'}" data-rota28="${esc(o.rota)}">${de}
      <h1 class="t28-h">${o.h}</h1>
      <p class="t28-oque">${o.oque}</p>
      <p class="t28-end">${o.endRot || 'Endereço no site'} <b>${esc(o.end)}</b></p>
      <div class="t28-acoes pz-da-casa"><button type="button" class="pz-tecla pz-tecla-g t28-volta" data-vai="">Voltar ao Início</button></div></div>` };
  };
  const mat = (nome) => `<span class="t28-mat">${esc(nome)}</span>`;
  window.tela28 = (r) => {
    const [tipo, ...resto] = String(r).split('/'), d = D(), p = provaAtual();
    const cat = (id) => (d.CAT8 || []).find((x) => x.id === id);
    const base = { rota: r };
    if (tipo === 'm') { const m = cat(resto[0]); if (!m) return null;
      return monta({ ...base, menu: '#/m/' + m.id, cls: 'm-' + m.id, titulo: m.nome, h: 'Aqui será a aba de ' + mat(m.nome), oque: `Aqui você escolhe o tema e o conteúdo de ${esc(m.nome)} e treina do mais fácil ao mais difícil.`, end: '/m/' + m.id }); }
    if (tipo === 't') { const m = cat(resto[0]), t = m && m.temas.find((x) => x.id === resto[1]); if (!t) return null;
      return monta({ ...base, menu: '#/m/' + m.id, cls: 'm-' + m.id, titulo: t.nome, h: 'Aqui será o tema ' + esc(t.nome), oque: `Dentro de ${esc(m.nome)}: os conteúdos desse tema, cada um com as suas questões.`, end: `/m/${m.id}/tema/${t.id}` }); }
    if (tipo === 'q') { const k = resto.join('/');
      if (k === 'rev') return monta({ ...base, menu: '#/', titulo: 'Revisão do dia', h: 'Aqui será a revisão do dia', oque: 'As questões que você errou e que voltam hoje, uma de cada vez.', end: '/inicio/revisar' });
      if (k === 'cont') { const c = d.CONT14 || {};
        return monta({ ...base, menu: '#/m/bio', cls: c.cls || 'm-bio', titulo: c.titulo || 'Questões', h: 'Aqui será a tela de questões', oque: `${esc(c.mat)}, ${esc(c.titulo)}. Abre na questão ${c.de} de ${c.total}, onde você parou.`, end: '/m/bio/q/(a questão em que parou)' }); }
      const it = (d.IT8 || {})[k]; if (!it) return null;
      return monta({ ...base, menu: '#/m/' + it.matId, cls: 'm-' + it.matId, titulo: it.titulo, h: 'Aqui será a tela de questões', oque: `${esc(it.materia)}, ${esc(it.titulo)}. Abre na primeira questão que falta fazer.`, end: `/m/${it.matId}/q/(a próxima questão)` }); }
    if (tipo === 'sim') { const ano = resto[0], P = PROVAS28[p], lista = P && P.anos[ano]; if (!lista || !lista.length) return null;
      if (lista.length === 1) return monta({ ...base, menu: '#/simulados', titulo: lista[0][1], h: 'Aqui será a tela de começar o simulado', oque: `${esc(lista[0][1])}, a prova inteira, com cronômetro${p === 'ENEM' ? ' (dá para fazer um dia só)' : ''}. É só clicar em “Começar simulado”.`, end: '/simulados/prova/' + lista[0][0] });
      const nomes = lista.map((x) => esc(x[1])), juntos = nomes.length === 2 ? nomes.join(' e ') : nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1];
      return monta({ ...base, menu: '#/simulados', titulo: `Simulados: ${p} ${ano}`, h: `Aqui será a aba Simulados, já ${ARTIGO[p] === 'o' ? 'no' : 'na'} ${esc(p)} ${esc(ano)}`, oque: `Esse ano tem ${lista.length} provas: ${juntos}. Você escolhe qual fazer.`, end: `/simulados?prova=${P.id}&ano=${ano}` }); }
    if (r === 'simulados') return monta({ ...base, menu: '#/simulados', titulo: 'Simulados', h: 'Aqui será a aba Simulados', oque: 'O mapa do Brasil com as provas de cada estado, a busca de provas e o simulado por conteúdo.', end: '/simulados' });
    if (r === 'simulados/resultados') return monta({ ...base, menu: '#/simulados', titulo: 'Meus resultados', h: 'Aqui será a aba Simulados, em Meus resultados', oque: 'Todos os simulados que você já fez, com a nota de cada um.', end: '/simulados#meus-resultados' });
    if (tipo === 'res') { const f = $(`.pf.res[data-i="${resto[0]}"]`), t = f ? String(f.getAttribute('title') || '') : '', corte = t.lastIndexOf(': '), nome = corte > 0 ? t.slice(0, corte) : '', nota = corte > 0 ? t.slice(corte + 2).split(',')[0] : '';
      return monta({ ...base, menu: '#/simulados', titulo: 'Resultado do simulado', h: 'Aqui será o resultado do simulado', oque: `${nome ? esc(nome) + (nota ? ', com ' + esc(nota) + ' de acerto' : '') + '. ' : ''}Mostra a nota por matéria e a correção de cada questão.`, end: '/simulado/resultado/(esse simulado)' }); }
    if (r === 'flashcards') return monta({ ...base, menu: '#/flashcards', titulo: 'Flashcards', h: 'Aqui será a aba Flashcards', oque: 'Os cartões de memorização de todas as matérias, um de cada vez.', end: '/flashcards' });
    if (r === 'revisao') return monta({ ...base, menu: '#/revisao', titulo: 'Revisão', h: 'Aqui será a aba Revisão', oque: 'A teoria de cada matéria. As questões para revisar abrem pelo Início.', end: '/revisao' });
    if (r === 'config') return monta({ ...base, menu: '#/config', titulo: 'Configurações', h: 'Aqui será a tela de Configurações', oque: 'A sua conta, o tema, a prova escolhida e a meta da semana.', end: '/config' });
    if (tipo === 'provas') { const P = PROVAS28[p]; if (!P) return null;
      return monta({ ...base, menu: '#/simulados', titulo: 'Prova ' + p, h: 'Aqui será a página da prova ' + esc(p), oque: `As informações ${daProva(esc(p))}. Ela ainda não tem simulado pronto no site.`, end: '/provas/' + P.id }); }
    if (r === 'fora') { const a = $('#ins20'), site = a ? ($('#ins20-site', a) || {}).textContent || '' : '', href = a ? a.getAttribute('href') || '' : ''; if (!href) return null;
      return monta({ ...base, menu: '#/', titulo: 'Inscrição', h: 'Aqui você sai do Aprendice', oque: `Abre, em outra aba, o site de inscrição ${daProva(esc(p))}: ${esc(site)}.`, endRot: 'Endereço', end: href }); }
    return null;
  };

  /* ---------- os anos: só os que a prova tem; prova sem simulado pronto mostra os dois botões do site ---------- */
  const trilho = $('#pz-anos');
  const acerta = () => {
    if (!trilho) return;
    const tem = window.anos28(provaAtual());
    $$('.in2-anos2-ano[data-ano]', trilho).forEach((b) => { b.hidden = !tem.includes(+b.dataset.ano); });
    let acs = $$('.ac28', trilho);
    if (!acs.length) {
      [['Ver a prova', () => window.vai14('provas/' + provaAtual())], ['Simulado', () => window.vai14('simulados')]].forEach(([rot, ao]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'in2-anos2-ano ac28'; b.textContent = rot; b.addEventListener('click', ao); trilho.appendChild(b); });
      acs = $$('.ac28', trilho);
    }
    acs.forEach((b) => { b.hidden = tem.length > 0; });
    trilho.dataset.n = String(tem.length);
    // prova sem simulado pronto não leva a chamada “Faça um simulado”: no lugar dela, uma linha simples, da mesma altura
    const ch = document.querySelector('.in2-chamada');
    if (ch) {
      let sem = document.querySelector('.sem28');
      if (!sem) { sem = document.createElement('p'); sem.className = 'sem28'; sem.textContent = 'Esta prova ainda não tem simulado pronto.'; sem.hidden = true; ch.after(sem); }
      if (!ch.hidden && ch.offsetHeight) { sem.style.height = ch.offsetHeight + 'px'; sem.style.margin = getComputedStyle(ch).margin; }
      ch.hidden = !tem.length; sem.hidden = tem.length > 0;
    }
    trilho.setAttribute('aria-label', tem.length ? 'Provas anteriores, por ano' : 'Esta prova ainda não tem simulado');
    try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ }
  };

  /* ---------- ao voltar ao Início, o foco volta para o botão que foi clicado (os do menu ficam no menu) ---------- */
  window.foco28 = () => {
    const x = ultimo28; ultimo28 = null;
    if (!x || !x.isConnected || x.closest('.lado, .t28')) return null;
    if (x.matches('.pf.res')) return x.hasAttribute('tabindex') ? x : null;
    return x.getClientRects().length ? x : null;
  };

  /* ---------- as bandeiras da pista também pelo teclado: cada uma é um link com nome; Enter ou espaço abre ---------- */
  const bandeiras = () => $$('.pf.res').forEach((b) => {
    if (b.hasAttribute('tabindex')) return;
    // o título da bandeira já diz a prova e a nota ("Unesp 2023, 1ª fase: 61%")
    const nome = (b.getAttribute('title') || (b.querySelector('.pf-chip b') || {}).textContent || '').trim();
    b.tabIndex = 0; b.setAttribute('role', 'link'); b.setAttribute('aria-label', 'Resultado do simulado ' + nome);
  });
  bandeiras(); setInterval(bandeiras, 1200);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const b = e.target.closest && e.target.closest('.pf.res'); if (!b || e.target !== b) return;
    e.preventDefault(); clicado = nomeDe(b); clicadoEm = 'na bandeira'; ultimo28 = b; window.vai14('res/' + (b.dataset.i || 0));
  });

  window.acertaAnos28 = acerta;
  window.ano28 = (ano) => window.vai14('sim/' + ano);
  acerta();

  /* ---------- data da prova: Salvar sem data avisa, como no site ---------- */
  const form = $('#pz-data-form'), campo = $('#pz-data-campo');
  if (form && campo) {
    form.noValidate = true;
    const aviso = document.createElement('small'); aviso.className = 'erro28'; aviso.setAttribute('role', 'alert'); aviso.hidden = true;
    campo.insertAdjacentElement('afterend', aviso);
    window.avisoData28 = (t) => { aviso.textContent = t; aviso.hidden = false; campo.setAttribute('aria-invalid', 'true'); campo.focus(); try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };
    const limpa = () => { if (aviso.hidden) return; aviso.hidden = true; aviso.textContent = ''; campo.removeAttribute('aria-invalid'); };
    campo.addEventListener('input', limpa);
    ['#pz-data-cancela', '#pz-data-bt'].forEach((q) => { const b = $(q); if (b) b.addEventListener('click', limpa); });
    form.addEventListener('submit', () => { if (form.hidden) limpa(); });
  }

  /* ---------- Meta da semana: o visual vem do endereço ou do quadro de fora ---------- */
  const METAS = ['a', 'b', 'c'];
  window.mudaMeta28 = (v) => { if (METAS.includes(v)) raiz.dataset.meta28 = v; else delete raiz.dataset.meta28; };
  window.mudaMeta28(new URLSearchParams(location.search).get('meta28') || '');
  window.__r28 = { provas: PROVAS28, meta: () => raiz.dataset.meta28 || '' };
})();

// Rodada 18 (22/12/2026), ajustes finos do Aaron sobre a base da rodada 17: o cartão da prova ganha um campo de busca e
// texto novo; as boas-vindas ganham o camaleão; em "Meus resultados" o camaleão da pista chama para correr. A meta escura,
// o degradê dos cartões e os cartões fechados do plano são só CSS (r18.css).
// ?prova18=1|2|3 troca o título do cartão da prova.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement, q = new URLSearchParams(location.search);
  const op = $('#op'), pasta = $('.in2-pasta'), cont = $('.nv-cont');
  if (!op || !pasta || !cont || !window.__aluno17) return;
  const pv = $('.pv', op), prep = $('.p15', op);
  const novo = raiz.dataset.aluno17 === 'novo';
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fora = () => { try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };
  const semAcento = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  /* ---------- 1. o cartão da prova: título, busca e as mais procuradas ---------- */
  // n = nome da prova; d = o que aparece ao lado, sempre a cidade e o estado (só a cidade quando os dois têm o mesmo nome);
  // k = outras palavras que também acham a prova. Lista de exemplo: no site, a busca usa o banco inteiro.
  const PROVAS = [
    { n: 'ENEM', d: 'Todo o Brasil', k: 'exame nacional do ensino medio inep sisu' },
    { n: 'Fuvest', d: 'São Paulo', k: 'usp universidade de sao paulo' },
    { n: 'Unesp', d: 'São Paulo', k: 'vunesp universidade estadual paulista' },
    { n: 'Unicamp', d: 'Campinas, São Paulo', k: 'comvest universidade estadual de campinas' },
    { n: 'UFRGS', d: 'Porto Alegre, Rio Grande do Sul', k: 'federal' },
    { n: 'UFMG', d: 'Belo Horizonte, Minas Gerais', k: 'federal' },
    { n: 'UnB', d: 'Brasília, Distrito Federal', k: 'universidade de brasilia' },
    { n: 'UERJ', d: 'Rio de Janeiro', k: 'estadual do rio' },
    { n: 'UFPR', d: 'Curitiba, Paraná', k: 'federal' },
    { n: 'UFSC', d: 'Florianópolis, Santa Catarina', k: 'federal' },
    { n: 'UEL', d: 'Londrina, Paraná', k: 'estadual de londrina' },
    { n: 'UECE', d: 'Fortaleza, Ceará', k: 'estadual' },
    { n: 'UFRR', d: 'Boa Vista, Roraima', k: 'federal' },
    { n: 'Santa Casa', d: 'São Paulo', k: 'medicina' },
    { n: 'Einstein', d: 'São Paulo', k: 'medicina albert' },
    { n: 'Famema', d: 'Marília, São Paulo', k: 'medicina' },
    { n: 'São Camilo', d: 'São Paulo', k: 'medicina' },
    { n: 'ITA', d: 'São José dos Campos, São Paulo', k: 'instituto tecnologico de aeronautica' },
    { n: 'IME', d: 'Rio de Janeiro', k: 'instituto militar de engenharia' },
  ];
  const RAPIDAS = ['ENEM', 'Fuvest', 'Unesp', 'Unicamp', 'UFRGS', 'UFMG', 'UnB'];
  const ARTIGO = { ENEM: 'o', Einstein: 'o', ITA: 'o', IME: 'o' };
  const TITULOS = { 1: 'Comece pela sua prova', 2: 'Para qual prova você estuda?', 3: 'Escolha a sua prova' };
  let titulo = TITULOS[q.get('prova18')] ? q.get('prova18') : '1';
  window.mudaProva18 = (v) => { if (!TITULOS[v]) return; titulo = String(v); const t = $('#sp17-t', pasta); if (t) t.textContent = TITULOS[titulo]; fora(); };

  const escolhe18 = (nome, peloTeclado) => {
    pasta.classList.remove('sem-prova17'); $$('.sp17, .sp17-c', pasta).forEach((n) => n.remove());
    if (nome === 'Unesp') window.provaPista14('Unesp');
    else {
      // o mesmo caminho das abas da página: a aba nova, ao ser escolhida, troca o nome da prova na tela inteira
      const abas = $('.in2-abas-l', pasta), velha = $('#in2-aba-unesp', pasta), aba = document.createElement('button');
      aba.type = 'button'; aba.className = 'in2-aba'; aba.textContent = nome; aba.setAttribute('role', 'tab'); aba.setAttribute('aria-controls', 'in2-ingresso');
      abas.append(aba); aba.click();
      if (velha) velha.remove();
      aba.id = 'in2-aba-1'; $('#in2-ingresso').setAttribute('aria-labelledby', aba.id);
    }
    const t2 = $('#bq-t .t2', prep); if (t2) t2.textContent = `para ${ARTIGO[nome] || 'a'} ${nome}`;
    // o foco só segue para os anos quando a escolha veio do teclado; no clique ou no toque um contorno no 2026 pareceria ano já escolhido
    if (peloTeclado) { const ano = $('.in2-anos2-ano', pasta); if (ano) ano.focus({ preventScroll: true }); }
    fora();
  };

  const montaProva = () => {
    const sp = $('.sp17', pasta); if (!sp) return;
    sp.classList.add('sp18');
    sp.innerHTML = `<p class="sp18-t" role="heading" aria-level="1" id="sp17-t">${TITULOS[titulo]}</p>
      <div class="sp18-busca">
        <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5 18 18"/></svg>
        <input id="sp18-campo" type="text" role="combobox" aria-expanded="false" aria-controls="sp18-lista" aria-autocomplete="list" aria-label="Busque a prova ou a universidade" placeholder="Busque a prova ou a universidade" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button type="button" class="sp18-limpa" aria-label="Limpar a busca" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>
        <ul class="sp18-lista" id="sp18-lista" role="listbox" aria-label="Provas encontradas" hidden></ul>
        <p class="sp18-nada" hidden>Não achamos essa prova. Tente o nome da universidade ou da cidade.</p>
      </div>
      <p class="so-leitor" role="status" id="sp18-aviso"></p>
      <div class="sp17-lista" role="group" aria-label="Provas mais procuradas">${RAPIDAS.map((n) => `<button type="button" data-prova="${n}">${n}</button>`).join('')}</div>`;
    const frase = $('.sp17-c', pasta); if (frase) frase.textContent = 'O que mais cai na sua prova vem primeiro.';
    const campo = $('#sp18-campo', sp), lista = $('#sp18-lista', sp), limpa = $('.sp18-limpa', sp), aviso = $('#sp18-aviso', sp), nada = $('.sp18-nada', sp);
    let achados = [], ativo = -1;
    const marca = (i) => {
      ativo = i; $$('li[role="option"]', lista).forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
      if (i >= 0) campo.setAttribute('aria-activedescendant', 'sp18-o' + i); else campo.removeAttribute('aria-activedescendant');
    };
    const fecha = () => { nada.hidden = true; if (lista.hidden) return; lista.hidden = true; campo.setAttribute('aria-expanded', 'false'); marca(-1); fora(); };
    const desenha = () => {
      const t = semAcento(campo.value); limpa.hidden = !campo.value;
      if (!t) { aviso.textContent = ''; fecha(); return; }
      achados = PROVAS.filter((p) => semAcento(`${p.n} ${p.d} ${p.k || ''}`).includes(t));
      // primeiro o nome que começa pelo que foi digitado, depois a cidade que começa, depois o resto
      const peso = (p) => (semAcento(p.n).startsWith(t) ? 0 : semAcento(p.d).startsWith(t) ? 1 : 2);
      achados = achados.map((p, i) => [peso(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]).slice(0, 5);
      lista.innerHTML = achados.map((p, i) => `<li role="option" id="sp18-o${i}" data-prova="${esc(p.n)}" aria-selected="false"><b>${esc(p.n)}</b><span>${esc(p.d)}</span></li>`).join('');
      // sem resultado a lista fecha e a frase aparece no lugar dela (uma lista sem opções confunde o leitor de tela)
      lista.hidden = !achados.length; nada.hidden = !!achados.length; campo.setAttribute('aria-expanded', String(!!achados.length)); marca(achados.length ? 0 : -1);
      aviso.textContent = achados.length ? `${achados.length} ${achados.length === 1 ? 'prova encontrada' : 'provas encontradas'}.` : 'Nenhuma prova encontrada.';
      fora();
    };
    campo.addEventListener('input', desenha);
    campo.addEventListener('focus', () => { if (campo.value) desenha(); });
    campo.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (lista.hidden) { desenha(); return; }
        if (achados.length) marca((ativo + (e.key === 'ArrowDown' ? 1 : achados.length - 1)) % achados.length);
      } else if (e.key === 'Enter') { if (!lista.hidden && achados[ativo]) { e.preventDefault(); escolhe18(achados[ativo].n, true); } }
      else if (e.key === 'Escape') { if (!lista.hidden || !nada.hidden) { e.stopPropagation(); fecha(); } else if (campo.value) { campo.value = ''; desenha(); } }
    });
    campo.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== campo) fecha(); }, 160));
    // tocar numa prova da lista não tira o foco do campo antes do clique
    lista.addEventListener('pointerdown', (e) => e.preventDefault());
    lista.addEventListener('pointermove', (e) => { const li = e.target.closest('li[role="option"]'); if (li) { const i = +li.id.slice(6); if (i !== ativo) marca(i); } });
    lista.addEventListener('click', (e) => { const li = e.target.closest('li[role="option"]'); if (li) escolhe18(li.dataset.prova); });
    limpa.addEventListener('click', () => { campo.value = ''; desenha(); campo.focus({ preventScroll: true }); });
    $('.sp17-lista', sp).addEventListener('click', (e) => { const b = e.target.closest('button[data-prova]'); if (b) escolhe18(b.dataset.prova, e.detail === 0); });
  };

  /* ---------- 2. boas-vindas: o camaleão no lugar do objeto ---------- */
  // parado, ele pisca e olha em volta; com "reduzir movimento" ligado, fica a imagem parada
  const CAMALEAO = '<span class="bv18-esp" aria-hidden="true"></span><picture class="bv18-cm"><source media="(prefers-reduced-motion: reduce)" srcset="pista/cm-ola-parado.webp"><img src="pista/cm-ola.webp" alt="" width="640" height="338" draggable="false"></picture>';
  const vesteBoasVindas = () => {
    if (cont.dataset.estado17 !== 'boas-vindas') { cont.classList.remove('bv18'); return; }
    const faixa = $('.nv-cont-faixa', cont); if (!faixa || $('.bv18-cm', faixa)) return;
    const objeto = $(':scope > img', faixa); if (!objeto) return;
    cont.classList.add('bv18'); objeto.insertAdjacentHTML('afterend', CAMALEAO); objeto.remove();
    // um título comprido (o texto 3) desce um tamanho para continuar em uma linha
    const tit = $('#nv-cont-t', cont); cont.classList.toggle('bv18-longo', !!tit && tit.textContent.trim().length > 28); fora();
  };
  new MutationObserver(vesteBoasVindas).observe(cont, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-estado17'] });

  /* ---------- 4. Meus resultados sem simulado: o camaleão da largada chama para correr ---------- */
  const fala = () => {
    const janela = $('.pv-janela', pv), palco = janela && $('.pv-palco', janela); if (!palco) return;
    const vazia = novo && !$('.pf.res', janela) && !!$('.pv-c3', palco), tem = $('.fala18', janela);
    if (vazia && !tem) palco.insertAdjacentHTML('beforeend', '<p class="fala18" aria-hidden="true">Bora correr?</p>');
    else if (!vazia && tem) tem.remove();
  };
  if (pv) new MutationObserver(fala).observe(pv, { childList: true, subtree: true });

  // "Escolher a prova" (Preparação) leva ao campo de busca; com a página aberta sozinha, desconta a barra presa do alto
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.pe17-bt') || !pasta.classList.contains('sem-prova17')) return;
    const campo = $('#sp18-campo', pasta); if (campo) campo.focus({ preventScroll: true });
    let sozinha = true; try { sozinha = parent === window || !parent.irPara17; } catch (er) { sozinha = true; }
    if (sozinha) { const barra = $('.topo'); scrollTo({ top: Math.max(0, pasta.getBoundingClientRect().top + scrollY - (barra ? barra.offsetHeight : 0) - 12), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  });

  if (novo && pasta.classList.contains('sem-prova17')) montaProva();
  vesteBoasVindas(); fala(); fora();
  window.__r18 = { provas: PROVAS.map((p) => p.n), titulos: { ...TITULOS } };
})();

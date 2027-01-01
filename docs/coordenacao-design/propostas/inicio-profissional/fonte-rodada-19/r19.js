/* Rodada 19 (23/12/2026, pedido do Aaron): textos novos no cartão da prova, número livre na meta
   e a Preparação sem prova com a lista travada. Roda depois do programa da rodada 18. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const q = new URLSearchParams(location.search);
  const fora = () => { try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };
  const pasta = $('.in2-pasta');

  /* ---------- 1. cartão da prova: três títulos e três frases para a parte verde ---------- */
  const TITULOS = { 1: 'Onde você quer passar?', 2: 'Qual é a sua prova?', 3: 'Estude o que cai na sua prova' };
  /* cada frase em grupos de palavras que não se separam, para a quebra de linha nunca deixar um artigo pendurado */
  const GRUPOS = { 1: ['A prova manda', 'no seu estudo.'], 2: ['Primeiro, o que', 'mais cai', 'na sua prova.'], 3: ['Tudo aqui', 'se ajusta', 'à sua prova.'] };
  const VERDES = Object.fromEntries(Object.entries(GRUPOS).map(([k, g]) => [k, g.join(' ')]));
  let titulo = TITULOS[q.get('prova19')] ? q.get('prova19') : '1';
  let verde = VERDES[q.get('verde19')] ? q.get('verde19') : '1';
  const escreve = () => {
    if (!pasta) return;
    const t = $('#sp17-t', pasta), v = $('.sp17-c', pasta);
    if (t && t.textContent !== TITULOS[titulo]) t.textContent = TITULOS[titulo];
    if (v && (v.textContent !== VERDES[verde] || !v.querySelector('.nq19'))) v.innerHTML = GRUPOS[verde].map((g) => '<span class="nq19">' + g + '</span>').join(' ');
  };
  window.mudaProva19 = (v) => { if (!TITULOS[v]) return; titulo = String(v); escreve(); fora(); };
  window.mudaVerde19 = (v) => { if (!VERDES[v]) return; verde = String(v); escreve(); fora(); };
  /* os botões de título da rodada 18 deixam de valer aqui: quem manda no texto é esta rodada */
  window.mudaProva18 = () => {};
  escreve();
  if (pasta) new MutationObserver(escreve).observe(pasta, { childList: true, subtree: true });

  /* ---------- 2. meta da semana: o número que o aluno quiser ---------- */
  const meta = $('.m15');
  /* de onde veio o último gesto: no teclado e no mouse o foco pode ir para o campo; no toque, não (abriria o teclado da tela) */
  let gesto = 'mouse';
  document.addEventListener('keydown', () => { gesto = 'teclado'; }, true);
  document.addEventListener('pointerdown', (e) => { gesto = e.pointerType === 'touch' ? 'toque' : 'mouse'; }, true);
  const MIN = 1, MAX = 999;
  const vale = (t) => { const n = parseInt(t, 10); return /^\d{1,3}$/.test(t) && n >= MIN && n <= MAX ? n : null; };
  const poeOutro = () => {
    if (!meta) return;
    const ops = $('.mt17-ops', meta);
    if (!ops || $('.mt19-outro', meta)) return;
    const p = $('#mt17-p', meta);
    if (p) p.textContent = 'Quantas questões por semana?';
    const atual = (window.__aluno17 && window.__aluno17.estado().meta) || null;
    const livre = atual && !$('.mt17-op[aria-pressed="true"]', meta) ? String(atual) : '';
    ops.insertAdjacentHTML('afterend', `<form class="mt19-outro" novalidate>
      <label class="so-leitor" for="mt19-campo">Outro número de questões por semana, de ${MIN} a ${MAX}</label>
      <input class="mt19-campo" id="mt19-campo" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="Outro (até ${MAX})" value="${livre}">
      <button type="submit" class="mt19-ok"${vale(livre) ? '' : ' disabled'}>Definir</button></form>`);
    const form = $('.mt19-outro', meta), campo = $('.mt19-campo', form), ok = $('.mt19-ok', form);
    campo.addEventListener('input', () => {
      const limpo = campo.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 3);
      if (limpo !== campo.value) campo.value = limpo;
      ok.disabled = vale(campo.value) == null;
      /* com um número digitado, nenhuma das teclas fica marcada */
      $$('.mt17-op', meta).forEach((o) => { if (campo.value) o.setAttribute('aria-pressed', 'false'); });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = vale(campo.value);
      if (n == null) { campo.focus(); return; }
      /* a rodada 17 grava a meta pelo clique numa tecla: uma tecla de passagem, com o número digitado */
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'mt17-op'; t.dataset.n = String(n); t.hidden = true;
      meta.appendChild(t); t.click();
    });
    /* mudando uma meta digitada: nenhuma tecla está marcada, então o foco não fica na primeira tecla */
    if (livre && document.activeElement && document.activeElement.classList.contains('mt17-op')) {
      if (gesto === 'toque') document.activeElement.blur(); else { campo.focus({ preventScroll: true }); campo.select(); }
    }
  };
  poeOutro();
  if (meta) new MutationObserver(poeOutro).observe(meta, { childList: true, subtree: true });

  /* ---------- 3. Sua preparação sem prova: a lista fica travada (fora do teclado e do leitor de tela) ---------- */
  const prep = $('.p15');
  const CADEADO = '<svg class="pe19-ic" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="9" width="12" height="8.5" rx="2.2"></rect><path d="M6.8 9V6.6a3.2 3.2 0 0 1 6.4 0V9"></path></svg>';
  const trava = () => {
    if (!prep) return;
    const vazia = prep.classList.contains('vazia17');
    /* só a lista fica fora do teclado e do leitor de tela; o título "Por onde começar" continua valendo */
    $$('.bq-faltas', prep).forEach((n) => { n.inert = vazia; if (vazia) n.setAttribute('aria-hidden', 'true'); else n.removeAttribute('aria-hidden'); });
    const bt = $('.pe17-bt', prep);
    if (bt && !$('.pe19-ic', bt)) bt.insertAdjacentHTML('afterbegin', CADEADO);
  };
  trava();
  if (prep) new MutationObserver(trava).observe(prep, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });

  window.__r19 = { titulos: { ...TITULOS }, verdes: { ...VERDES }, meta: { min: MIN, max: MAX } };
  fora();
})();

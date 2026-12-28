/* ===================== rodada 36 (28/12/2026): o Continuar acompanha o que o aluno estava fazendo =====================
   No site o cartão já recebe a matéria, o conteúdo e a questão em que o aluno parou (app/src/ui/inicio/Continuar.tsx).
   Aqui o protótipo passa a mostrar isso: cada estudo guarda a questão em que parou, e o cartão (com a folha e o camaleão)
   mostra sempre o último estudo aberto. */
(() => {
  const raiz = document.documentElement, $ = (s, e) => (e || document).querySelector(s);
  const cont = $('.nv-cont'), D = window.__d28;
  if (!cont || !D || !window.tela28 || !window.vai14) return;
  raiz.classList.add('r36');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const C = D.CONT14 || {}, EX = /*EX36*/[];
  const PAROU = { 'q/cont': C.de || 1 }, TOTAL = { 'q/cont': C.total || 1, 'q/rev': 14 };
  let cartao = $('.nv-cont-onde', cont) ? 'q/cont' : '';   // o estudo que o cartão mostra ('' nas boas-vindas)
  let visitada = '';                                        // o último estudo aberto
  // o que foi estudado fica guardado enquanto a aba está aberta: recarregar a tela (sair e voltar) não volta ao exemplo
  const CHAVE = 'aprendice-onde36-' + (new URLSearchParams(location.search).get('aluno') || 'ativo');
  const guarda = () => {
    const t = JSON.stringify({ parou: PAROU, total: TOTAL, cartao });
    try { sessionStorage.setItem(CHAVE, t); } catch (e) { /* sem armazenamento: fica com a página de fora */ }
    try { if (parent !== window) parent.__estado36 = t; } catch (e) { /* aberta sozinha */ }
  };
  const guardado = () => {
    let t = null;
    try { t = sessionStorage.getItem(CHAVE); } catch (e) { t = null; }
    if (!t) { try { if (parent !== window) t = parent.__estado36 || null; } catch (e) { t = null; } }
    try { const o = t && JSON.parse(t); return o && typeof o === 'object' ? o : null; } catch (e) { return null; }
  };
  // a página de comparação marca o exemplo que está na tela (nenhum, quando o cartão já mudou)
  const avisaEx = () => { const i = EX.findIndex((x) => x.r === cartao && x.k === parou(cartao) && x.n === total(cartao)); try { if (parent !== window && parent.aoOnde36) parent.aoOnde36(i); } catch (e) { /* aberta sozinha */ } };
  const total = (r) => TOTAL[r] || ((D.IT8 || {})[r.slice(2)] || {}).nq || 10;
  const parou = (r) => Math.min(PAROU[r] || 1, total(r));
  const dado = (r) => {
    if (r === 'q/cont') return { cls: C.cls || 'm-bio', mat: C.mat, titulo: C.titulo, img: 'pro/celula.webp' };
    if (r === 'q/rev') return { cls: 'pz-da-casa', casa: true, mat: 'Revisão', titulo: 'Revisão do dia', img: 'pro/fichas.webp' };
    const it = (D.IT8 || {})[r.slice(2)];
    return it ? { cls: it.cls, mat: it.mat, titulo: it.titulo, img: `pro/${it.obj}.webp` } : null;
  };
  const le = () => { const o = $('.nv-cont-onde', cont), m = o && o.textContent.match(/(\d+)\D+(\d+)/); return m ? [+m[1], +m[2]] : null; };
  // o cartão desenhado para um estudo qualquer, no mesmo formato do cartão da tela
  const desenha = (r) => {
    const c = dado(r); if (!c) return false;
    cont.className = 'nv-cont ' + c.cls; cont.dataset.estado17 = 'continua'; cont.dataset.onde36 = r;
    cont.innerHTML = `<div class="nv-cont-faixa"><img src="${esc(c.img)}" alt="" width="420" height="420"><div class="nv-cont-txt"><h2 id="nv-cont-t" class="tt">Continue <span class="t2">de onde parou</span></h2><p class="nv-cont-linha"><span class="pz-mat">${esc(c.mat)}</span><span class="nv-cont-tema">${esc(c.titulo)}</span></p><p class="nv-cont-onde">Questão <b>${parou(r)}</b> de ${total(r)}</p></div><button type="button" class="pz-tecla ${c.casa ? 'bv17-bt ' : 'pz-tecla-mat '}nv-tecla-x">Continuar</button></div>`;
    cartao = r; guarda(); avisaEx(); return true;
  };
  // o número do cartão (e o da folha) acompanha a questão em que o aluno parou
  const poe = () => {
    if (!cartao) return;
    const m = le(), k = parou(cartao), n = total(cartao); guarda(); avisaEx(); if (!m || (m[0] === k && m[1] === n)) return;
    $('.nv-cont-onde', cont).innerHTML = `Questão <b>${k}</b> de ${n}`;
    if (window.mudaCont33) window.mudaCont33(raiz.dataset.cont33);
  };
  // de volta ao Início: o cartão passa a mostrar o último estudo aberto, na questão em que ele parou
  const acerta = () => {
    if (window.__rota14()) return;
    if (visitada && visitada !== cartao) desenha(visitada);
    poe();
  };
  // o cartão desenhado aqui leva ao estudo dele
  cont.addEventListener('click', (e) => {
    if (!cont.dataset.onde36 || !e.target.closest('.nv-tecla-x')) return;
    e.stopImmediatePropagation(); window.vai14(cont.dataset.onde36);
  }, true);
  // "Começar" num cartão do plano: a tela desenha o cartão; aqui só se anota qual estudo ele mostra
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.bp-bts .pz-tecla-g'); if (!b || b.disabled) return;
    const c = b.closest('.bp-p'); if (!c || !c.dataset.k) return;
    const r = 'q/' + c.dataset.k;
    setTimeout(() => {
      if (!String(window.__rota14()).startsWith('q/')) return;
      delete cont.dataset.onde36; cartao = r; visitada = r;
      const m = le(); if (m && !TOTAL[r]) TOTAL[r] = m[1];
      poe(); guarda(); avisaEx();
    }, 0);
  }, true);

  /* ---------- a tela de destino das questões ganha um teste: avançar as questões ---------- */
  const bloco = (r) => {
    const k = parou(r), n = total(r), fim = k >= n;
    return `<div class="sim36" data-r36="${esc(r)}"><p class="sim36-t">Para testar</p><p class="sim36-onde" aria-live="polite">Você está na <b>questão ${k}</b> de ${n}.</p>`
      + `<button type="button" class="s9-volta sim36-bt"${fim ? ' disabled' : ''}>${fim ? 'Esta é a última questão' : 'Passar para a questão ' + (k + 1)}</button>`
      + '<p class="sim36-nota">Avance algumas questões e volte ao Início: o cartão mostra a questão em que você parou.</p></div>';
  };
  const tela = window.tela28;
  window.tela28 = (r) => {
    r = String(r); const q = r.startsWith('q/');
    if (r === 'q/cont') C.de = parou(r);
    const t = tela(r); if (!t || !q || !dado(r)) return t;
    visitada = r;
    const c = dado(r), k = parou(r), n = total(r), nome = c.casa ? esc(c.titulo) : `${esc(c.mat)}, ${esc(c.titulo)}`;
    t.html = t.html.replace(/<p class="t28-oque">[^]*?<\/p>/, () => `<p class="t28-oque">${nome}. Abre na questão ${k} de ${n}${k > 1 ? ', onde você parou' : ''}.</p>`);
    t.html = t.html.replace('<p class="t28-end">', () => bloco(r) + '<p class="t28-end">');
    return t;
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.sim36-bt');
    if (b && !b.disabled) {
      const cx = b.closest('.sim36'), r = cx.dataset.r36;
      PAROU[r] = Math.min(parou(r) + 1, total(r)); guarda();
      const novo = document.createElement('div'); novo.innerHTML = bloco(r); cx.replaceWith(novo.firstChild);
      const bt = $('.sim36-bt'); (bt.disabled ? $('.t28-volta') : bt).focus({ preventScroll: true });
      return;
    }
    acerta(); setTimeout(acerta, 0);
  });

  /* ---------- os exemplos da página de comparação ---------- */
  window.mostraOnde36 = (i) => {
    const x = EX[i]; if (!x || !dado(x.r)) return false;
    PAROU[x.r] = x.k; TOTAL[x.r] = x.n;
    if (window.__rota14()) window.vai14('');
    desenha(x.r); visitada = x.r; return true;
  };
  window.__onde36 = () => ({ cartao, visitada, parou: cartao ? parou(cartao) : null, total: cartao ? total(cartao) : null });
  const i0 = new URLSearchParams(location.search).get('onde36'), g = guardado();
  if (i0 != null && i0 !== '' && EX[+i0]) window.mostraOnde36(+i0);
  else if (g && g.cartao && dado(g.cartao)) {
    Object.assign(PAROU, g.parou || {}); Object.assign(TOTAL, g.total || {});
    if (g.cartao === 'q/cont' && cartao === 'q/cont') poe(); else desenha(g.cartao);
    visitada = g.cartao;
  } else avisaEx();
})();

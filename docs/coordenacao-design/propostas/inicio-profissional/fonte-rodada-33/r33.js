/* ===================== rodada 33 (28/12/2026): a folha fica, o camaleão em outras posições, o link sem carimbo ===================== */
(() => {
  const raiz = document.documentElement, $ = (s, e) => (e || document).querySelector(s);
  raiz.classList.add('r33');
  delete raiz.dataset.ins29;   // os visuais antigos do link saem de cena
  const busca = new URLSearchParams(location.search);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const avisa = () => { try { if (parent !== window && parent.ajustaQuadros) parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };

  /* ---------- o link de inscrição: sem carimbo; 'c' linha (só o texto com a seta), 'a' cupom (a ponta do canhoto), 'o' botão vazado ---------- */
  window.mudaIns33 = (v) => { raiz.dataset.ins33 = ['a', 'o'].includes(v) ? v : 'c'; avisa(); };

  /* ---------- o "Continuar" ---------- */
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CAM = '<img class="c33-cam" src="pista/cm24-inicio.webp" alt="" width="704" height="352" draggable="false">';
  const cont = $('.nv-cont');
  const MODOS = ['b', 'c1', 'c2', 'c3'];

  const decora = () => {
    const faixa = cont && $('.nv-cont-faixa', cont); if (!faixa) return;
    faixa.querySelectorAll('.c33, .c33-solto').forEach((x) => x.remove());
    const velho = $('.nv-tecla-x.pz-tecla', faixa); if (!velho) return;   // boas-vindas: não há de onde continuar
    const modo = raiz.dataset.cont33 || 'b';
    const onde = $('.nv-cont-onde', faixa), m = onde && onde.textContent.match(/(\d+)\D+(\d+)/);
    const k = m ? +m[1] : 1, n = Math.max(m ? +m[2] : 1, k);
    const oque = [($('.pz-mat', faixa) || {}).textContent, ($('.nv-cont-tema', faixa) || {}).textContent].filter(Boolean).join(', ');
    const nome = (t) => `aria-label="${t}"`, fim = `questão ${k} de ${n}, ${esc(oque)}`;
    let alts = ''; for (const l of 'ABCDE') alts += `<i class="c33-alt"><em>${l}</em><span></span></i>`;
    const folha = `<span class="c33-solto c33-folha" aria-hidden="true"><span class="c33-papel"><i class="c33-cab"><small>Questão</small><b>${k}</b></i><i class="c33-ln"></i><i class="c33-ln c"></i>${alts}</span><span class="c33-adesivo">${SETA}</span></span>`;
    let h;
    if (modo === 'c1') {
      h = `<button type="button" class="c33 c33-vai c33-c1" data-nome28="Continuar" ${nome('Continuar da ' + fim)}></button>` + folha + `<span class="c33-solto c33-junto" aria-hidden="true">${CAM}</span>`;
    } else if (modo === 'c2') {
      h = `<button type="button" class="c33 c33-vai c33-c2" data-nome28="Continuar" ${nome(`Vamos para a questão ${k}? Continuar de onde parou: ` + fim)}><span class="c33-balao d" aria-hidden="true"><i>${SETA}</i><span>Vamos para a <b>questão ${k}?</b></span></span></button>`
        + `<span class="c33-solto c33-lado" aria-hidden="true">${CAM}</span>`;
    } else if (modo === 'c3') {
      h = `<button type="button" class="c33 c33-vai c33-c3" data-nome28="Continuar" ${nome('Continuar da ' + fim)}></button><span class="c33-solto c33-perto" aria-hidden="true">${CAM}<span class="c33-disco">${SETA}</span></span>`;
    } else {
      h = `<button type="button" class="c33 c33-vai c33-b" data-nome28="Continuar" ${nome('Continuar da ' + fim)}></button>` + folha;
    }
    velho.insertAdjacentHTML('afterend', h);
  };
  window.mudaCont33 = (v) => { raiz.dataset.cont33 = MODOS.includes(v) ? v : 'b'; decora(); avisa(); };
  if (cont) {
    new MutationObserver(decora).observe(cont, { childList: true });
    // o objeto novo aperta o botão antigo (escondido): é ele que sabe para onde levar, no começo e depois de um "Começar"
    // as partes do objeto que saem do cartão (o topo da folha) também levam
    cont.addEventListener('click', (e) => { if (!e.target.closest('.c33-vai, .c33-solto')) return; const velho = $('.nv-tecla-x.pz-tecla', cont); if (velho) velho.click(); });
  }

  window.mudaIns33(busca.get('ins33'));
  window.mudaCont33(busca.get('cont33'));
})();

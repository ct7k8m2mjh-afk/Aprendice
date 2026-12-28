
/* ===================== rodada 31 (28/12/2026): o "Continuar" e o link de inscrição, três formas de cada ===================== */
(() => {
  const raiz = document.documentElement, $ = (s, e) => (e || document).querySelector(s);
  raiz.classList.add('r31');
  delete raiz.dataset.ins29;   // os visuais antigos do link saem de cena: aqui valem os da rodada 31
  const busca = new URLSearchParams(location.search);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const avisa = () => { try { if (parent !== window && parent.ajustaQuadros) parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };

  /* ---------- o link de inscrição ---------- */
  // o carimbo escreve em círculo o mesmo texto do link (que muda com a prova escolhida)
  const carimbo = () => {
    const link = $('#ins20'), rot = link && $('#ins20-rot', link); if (!rot) return;
    let sv = $('.ins31-car', link);
    if (!sv) {
      // dois arcos, como num carimbo: "Inscrição" em cima e a banca embaixo, os dois de pé
      link.insertAdjacentHTML('beforeend', '<svg class="ins31-car" viewBox="0 0 128 128" aria-hidden="true" focusable="false"><circle class="a1" cx="64" cy="64" r="62"/><circle class="a2" cx="64" cy="64" r="56.5"/><circle class="a3" cx="64" cy="64" r="25"/><path id="ins31-cima" d="M 23.5 64 A 40.5 40.5 0 0 1 104.5 64" fill="none"/><path id="ins31-baixo" d="M 15 64 A 49 49 0 0 0 113 64" fill="none"/><text class="t1"><textPath href="#ins31-cima" startOffset="50%" text-anchor="middle"></textPath></text><text class="t2"><textPath href="#ins31-baixo" startOffset="50%" text-anchor="middle"></textPath></text><circle class="pt" cx="18" cy="64" r="2.4"/><circle class="pt" cx="110" cy="64" r="2.4"/><path class="st" d="M55 73 73 55M60 55h13v13"/></svg>');
      sv = $('.ins31-car', link);
      new MutationObserver(carimbo).observe(link, { childList: true, characterData: true, subtree: true });
    }
    // embaixo vai quem faz a inscrição ("pela Vunesp"); quando é a própria instituição, o nome da prova
    const t = (rot.textContent || 'Inscrição').trim(), prova = (($('#ins20-mais', link) || {}).textContent || '').replace(/^\(|,.*$/g, '').trim();
    const resto = t.replace(/^Inscrição\s*/, '') || prova;
    const [cima, baixo] = sv.querySelectorAll('textPath');
    if (cima.textContent !== 'Inscrição') cima.textContent = 'Inscrição';
    if (baixo.textContent !== resto) { baixo.textContent = resto; if (resto.length > 15) { baixo.setAttribute('textLength', '138'); baixo.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } else { baixo.removeAttribute('textLength'); baixo.removeAttribute('lengthAdjust'); } }
  };
  // o canhoto tem os furos recortados (máscara): o carimbo, que fica fora dele, mora no corpo do ingresso
  const mora = () => { const link = $('#ins20'), casa = $(raiz.dataset.ins31 === 'b' ? '.in2-pasta .in2-ing-a' : '.in2-pasta .pz-canhoto'); if (!link || !casa || link.parentElement === casa) return; const anos = raiz.dataset.ins31 === 'b' ? $('.in2-anos2', casa) : null; if (anos && anos.parentElement === casa) casa.insertBefore(link, anos); else casa.appendChild(link); };
  window.mudaIns31 = (v) => { raiz.dataset.ins31 = ['a', 'b', 'c'].includes(v) ? v : 'b'; carimbo(); mora(); avisa(); };

  /* ---------- o "Continuar" ---------- */
  const TOCA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.6v14.8a1 1 0 0 0 1.52.85l12.1-7.4a1 1 0 0 0 0-1.7L8.52 3.75A1 1 0 0 0 7 4.6Z" fill="currentColor"/></svg>';
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const DUAS = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 3.5 7.5 8 3 12.5M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const cont = $('.nv-cont');

  // deslizar: arrastar a tecla até o fim leva de volta; um toque no trilho ou Enter na tecla também
  const arma = (tr) => {
    const pino = $('.c31-pino', tr); let x0 = 0, x = 0, max = 0, id = null, moveu = false, libera = false, indo = false;
    const mede = () => { max = Math.max(0, tr.clientWidth - 10 - pino.offsetWidth); };
    const poe = (v) => { x = Math.max(0, Math.min(max, v)); tr.style.setProperty('--x', x.toFixed(1) + 'px'); tr.style.setProperty('--p', max ? (x / max).toFixed(3) : '0'); };
    let relogio = 0; const assenta = () => { clearTimeout(relogio); relogio = setTimeout(() => { if (!indo) tr.classList.remove('solta'); }, 420); };
    const vai = () => {
      if (indo) return; indo = true; mede(); tr.classList.add('solta'); poe(max);
      setTimeout(() => { libera = true; pino.click(); libera = false; setTimeout(() => { poe(0); indo = false; assenta(); }, 600); }, calmo ? 0 : 340);
    };
    tr.addEventListener('pointerdown', (e) => { if (e.button || indo) return; mede(); id = e.pointerId; moveu = false; x0 = e.clientX - x; tr.classList.remove('solta'); tr.classList.add('pega'); try { tr.setPointerCapture(id); } catch (er) { /* segue sem a captura */ } });
    tr.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const v = e.clientX - x0; if (!moveu && Math.abs(v - x) > 5) moveu = true; if (moveu) poe(v); });
    const solta = (e) => { if (e.pointerId !== id) return; id = null; tr.classList.remove('pega'); if (!moveu) return; tr.classList.add('solta'); if (x >= max * .8) vai(); else { poe(0); assenta(); } };
    tr.addEventListener('pointerup', solta); tr.addEventListener('pointercancel', solta);
    // o clique de verdade (o que leva) só passa quando a tecla chegou ao fim
    tr.addEventListener('click', (e) => { if (libera) return; e.stopPropagation(); e.preventDefault(); if (!moveu) vai(); moveu = false; });
  };

  const decora = () => {
    const faixa = cont && $('.nv-cont-faixa', cont); if (!faixa) return;
    faixa.querySelectorAll('.c31').forEach((x) => x.remove());
    const velho = $('.nv-tecla-x.pz-tecla', faixa); if (!velho) return;   // boas-vindas: não há de onde continuar
    const onde = $('.nv-cont-onde', faixa), m = onde && onde.textContent.match(/(\d+)\D+(\d+)/);
    const k = m ? +m[1] : 1, n = Math.max(m ? +m[2] : 1, k);
    const oque = [($('.pz-mat', faixa) || {}).textContent, ($('.nv-cont-tema', faixa) || {}).textContent].filter(Boolean).join(', ');
    const modo = raiz.dataset.cont31 || 'a';
    let h;
    if (modo === 'b') {
      const C = 2 * Math.PI * 37, f = Math.min((k - 1) / n, .93);   // perto do fim, o arco não chega a fechar a volta
      h = `<button type="button" class="c31 c31-vai c31-b" data-nome28="Continuar" aria-label="Continuar: ${esc(oque)}, questão ${k} de ${n}"><svg viewBox="0 0 84 84" aria-hidden="true" focusable="false"><circle class="tr" cx="42" cy="42" r="37"/>${f > 0 ? `<circle class="ar" cx="42" cy="42" r="37" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - f)).toFixed(1)}"/>` : ''}</svg><span class="c31-disco">${SETA}${SETA}</span></button>`;
    } else if (modo === 'c') {
      h = `<div class="c31 c31-c"><button type="button" class="c31-vai c31-pino" data-nome28="Continuar" aria-label="Deslize para continuar, ou aperte Enter: ${esc(oque)}, questão ${k} de ${n}">${SETA}</button><span class="c31-txt" aria-hidden="true">Deslize para continuar${DUAS}</span></div>`;
    } else {
      // uma conta por questão (até 20; com mais questões, as contas mostram a proporção)
      const tot = Math.min(n, 20), feitas = n <= 20 ? k - 1 : Math.round((k - 1) / n * (tot - 1));
      let contas = ''; for (let i = 0; i < feitas; i++) contas += `<i class="f" style="--i:${i}"></i>`;
      contas += `<span class="c31-no">${TOCA}</span>`; for (let i = feitas + 1; i < tot; i++) contas += '<i></i>';
      h = `<button type="button" class="c31 c31-vai c31-a" data-nome28="Continuar" aria-label="Continuar da questão ${k} de ${n}: ${esc(oque)}"><span class="c31-tr">${contas}</span><span class="c31-leg">Continuar da questão <b>${k}</b></span></button>`;
    }
    velho.insertAdjacentHTML('afterend', h);
    if (modo === 'c') arma($('.c31-c', faixa));
    legenda();
    // ao voltar de outra tela o cartão reaparece: a legenda é medida de novo
    const tri = $('.c31-a', faixa); if (tri) { try { new ResizeObserver(legenda).observe(tri); } catch (e) { /* fica centrada */ } }
  };
  // a legenda da trilha fica centrada embaixo da tecla; perto das pontas (ou em estudo curto) para na borda do botão
  const legenda = () => {
    const a = cont && $('.c31-a', cont), leg = a && $('.c31-leg', a), no = a && $('.c31-no', a); if (!leg) return;
    leg.style.marginLeft = '';
    const ba = a.getBoundingClientRect(), bn = no.getBoundingClientRect(), wl = leg.getBoundingClientRect().width, esq = parseFloat(getComputedStyle(a).paddingLeft) || 0;
    if (!ba.width || !wl) return;
    const livre = ba.width - 2 * esq - wl, x = bn.left + bn.width / 2 - ba.left - esq - wl / 2;
    leg.style.justifySelf = 'start'; leg.style.marginLeft = (Math.floor(Math.max(0, Math.min(livre, x)) * 10) / 10) + 'px';
  };
  addEventListener('resize', legenda);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(legenda);
  window.mudaCont31 = (v) => { raiz.dataset.cont31 = ['a', 'b', 'c'].includes(v) ? v : 'a'; decora(); avisa(); };
  if (cont) {
    new MutationObserver(decora).observe(cont, { childList: true });
    // a peça nova aperta o botão antigo (escondido): é ele que sabe para onde levar, no começo e depois de um "Começar"
    cont.addEventListener('click', (e) => { if (!e.target.closest('.c31-vai')) return; const velho = $('.nv-tecla-x.pz-tecla', cont); if (velho) velho.click(); });
  }

  window.mudaIns31(busca.get('ins31'));
  window.mudaCont31(busca.get('cont31'));
})();

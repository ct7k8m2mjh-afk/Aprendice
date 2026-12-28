
/* ===================== rodada 32 (28/12/2026): o "Continuar" como objeto e o carimbo no canhoto ===================== */
(() => {
  const raiz = document.documentElement, $ = (s, e) => (e || document).querySelector(s);
  raiz.classList.add('r32');
  delete raiz.dataset.ins29;   // os visuais antigos do link saem de cena: aqui vale o carimbo
  const busca = new URLSearchParams(location.search);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const avisa = () => { try { if (parent !== window && parent.ajustaQuadros) parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };

  /* ---------- o link de inscrição: o carimbo ---------- */
  // o carimbo escreve em círculo o mesmo texto do link (que muda com a prova escolhida)
  const carimbo = () => {
    const link = $('#ins20'), rot = link && $('#ins20-rot', link); if (!rot) return;
    let sv = $('.ins32-car', link);
    if (!sv) {
      // dois arcos, como num carimbo: "Inscrição" em cima e a banca embaixo, os dois de pé
      link.insertAdjacentHTML('beforeend', '<svg class="ins32-car" viewBox="0 0 128 128" aria-hidden="true" focusable="false"><circle class="a1" cx="64" cy="64" r="62"/><circle class="a2" cx="64" cy="64" r="56.5"/><circle class="a3" cx="64" cy="64" r="25"/><path id="ins32-cima" d="M 23.5 64 A 40.5 40.5 0 0 1 104.5 64" fill="none"/><path id="ins32-baixo" d="M 15 64 A 49 49 0 0 0 113 64" fill="none"/><text class="t1"><textPath href="#ins32-cima" startOffset="50%" text-anchor="middle"></textPath></text><text class="t2"><textPath href="#ins32-baixo" startOffset="50%" text-anchor="middle"></textPath></text><circle class="pt" cx="18" cy="64" r="2.4"/><circle class="pt" cx="110" cy="64" r="2.4"/><path class="st" d="M55 73 73 55M60 55h13v13"/></svg>');
      sv = $('.ins32-car', link);
      new MutationObserver(carimbo).observe(link, { childList: true, characterData: true, subtree: true });
    }
    // embaixo vai quem faz a inscrição ("pela Vunesp"); quando é a própria instituição, o nome da prova
    const t = (rot.textContent || 'Inscrição').trim(), prova = (($('#ins20-mais', link) || {}).textContent || '').replace(/^\(|,.*$/g, '').trim();
    const resto = t.replace(/^Inscrição\s*/, '') || prova;
    const [cima, baixo] = sv.querySelectorAll('textPath');
    if (cima.textContent !== 'Inscrição') cima.textContent = 'Inscrição';
    if (baixo.textContent !== resto) { baixo.textContent = resto; if (resto.length > 14) { baixo.setAttribute('textLength', '138'); baixo.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } else { baixo.removeAttribute('textLength'); baixo.removeAttribute('lengthAdjust'); } }
  };
  // 'g': o carimbo mora no canhoto verde, embaixo da data; 'p': no corpo escuro do ingresso, antes dos anos (como na rodada 31)
  const mora = () => {
    const link = $('#ins20'), preto = raiz.dataset.ins32 === 'p', casa = $(preto ? '.in2-pasta .in2-ing-a' : '.in2-pasta .pz-canhoto');
    if (!link || !casa || link.parentElement === casa) return;
    const anos = preto ? $('.in2-anos2', casa) : null;
    if (anos && anos.parentElement === casa) casa.insertBefore(link, anos); else casa.appendChild(link);
  };
  window.mudaIns32 = (v) => { raiz.dataset.ins32 = v === 'p' ? 'p' : 'g'; carimbo(); mora(); avisa(); };

  /* ---------- o "Continuar" ---------- */
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const RISCO = '<svg viewBox="0 0 50 26" aria-hidden="true" focusable="false"><path d="M2 20C13 8 27 5 45 12"/><path d="M36 4.5 46 12.5 35 19"/></svg>';   // a seta feita à mão
  const cont = $('.nv-cont');
  const MODOS = ['a', 'b', 'c', 'v'];

  const decora = () => {
    const faixa = cont && $('.nv-cont-faixa', cont); if (!faixa) return;
    faixa.querySelectorAll('.c32, .c32-solto').forEach((x) => x.remove());
    const velho = $('.nv-tecla-x.pz-tecla', faixa); if (!velho) return;   // boas-vindas: não há de onde continuar
    const modo = raiz.dataset.cont32 || 'a'; if (modo === 'v') return;      // 'v': o botão de antes, para comparar
    const onde = $('.nv-cont-onde', faixa), m = onde && onde.textContent.match(/(\d+)\D+(\d+)/);
    const k = m ? +m[1] : 1, n = Math.max(m ? +m[2] : 1, k);
    const oque = [($('.pz-mat', faixa) || {}).textContent, ($('.nv-cont-tema', faixa) || {}).textContent].filter(Boolean).join(', ');
    // o nome para leitor de tela começa pelo texto que aparece no objeto
    const nome = (t) => `aria-label="${t}"`, fim = `questão ${k} de ${n}, ${esc(oque)}`;
    let h;
    if (modo === 'b') {
      let alts = ''; for (const l of 'ABCDE') alts += `<i class="c32-alt"><em>${l}</em><span></span></i>`;
      h = `<button type="button" class="c32 c32-vai c32-b" data-nome28="Continuar" ${nome('Continuar da ' + fim)}></button>`
        + `<span class="c32-solto c32-folha" aria-hidden="true"><span class="c32-papel"><i class="c32-cab"><small>Questão</small><b>${k}</b></i><i class="c32-ln"></i><i class="c32-ln c"></i>${alts}</span><span class="c32-adesivo">${SETA}</span></span>`;
    } else if (modo === 'c') {
      h = `<button type="button" class="c32 c32-vai c32-c" data-nome28="Continuar" ${nome(`Vamos para a questão ${k}? Continuar de onde parou: ` + fim)}><img class="c32-cam" src="pista/cm24-inicio.webp" alt="" width="704" height="352" draggable="false"><span class="c32-balao" aria-hidden="true"><span>Vamos para a <b>questão ${k}?</b></span><i>${SETA}</i></span></button>`;
    } else {
      h = `<button type="button" class="c32 c32-vai c32-a" data-nome28="Continuar" ${nome('Continue daqui: ' + fim)}><span class="c32-mao" aria-hidden="true">Continue daqui${RISCO}</span></button>`
        + `<span class="c32-solto c32-fita" aria-hidden="true"><span class="c32-fita-p"><small>questão</small><b${String(k).length > 2 ? ' class="n3"' : String(k).length > 1 ? ' class="n2"' : ''}>${k}</b>${SETA}</span></span>`;
    }
    velho.insertAdjacentHTML('afterend', h);
  };
  window.mudaCont32 = (v) => { raiz.dataset.cont32 = MODOS.includes(v) ? v : 'a'; decora(); avisa(); };
  if (cont) {
    new MutationObserver(decora).observe(cont, { childList: true });
    // o objeto novo aperta o botão antigo (escondido): é ele que sabe para onde levar, no começo e depois de um "Começar"
    // as partes do objeto que saem do cartão (ponta da fita, topo da folha) também levam
    cont.addEventListener('click', (e) => { if (!e.target.closest('.c32-vai, .c32-solto')) return; const velho = $('.nv-tecla-x.pz-tecla', cont); if (velho) velho.click(); });
  }

  window.mudaIns32(busca.get('ins32'));
  window.mudaCont32(busca.get('cont32'));
})();

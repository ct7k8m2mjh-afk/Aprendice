// T2: tabuleiro. Monta os quatro lados com as casas 1 a 30 e a carta do capítulo em foco.
(function () {
  'use strict';
  const M = window.MATERIA, $ = (s) => document.querySelector(s);
  const tab = $('#tab'), carta = $('#carta');
  let emFoco = M.atual, achado = null;

  const SETA_T = '<svg viewBox="0 0 15 10" aria-hidden="true"><path d="M1 5h12M9 1l4 4-4 4"/></svg>';
  const PEAO = '<svg class="peao" viewBox="0 0 46 62" aria-hidden="true"><ellipse cx="25" cy="55" rx="17" ry="5" fill="rgba(10,11,14,.3)"/>' +
    '<path d="M23 4a10 10 0 0 1 6.300 17.800c1.300.6 2.200 1.500 2.200 2.600 0 1-.9 1.800-2.200 2.400L34.400 46c2.800 1.100 4.600 2.700 4.600 4.500C39 54.100 31.800 57 23 57S7 54.100 7 50.500c0-1.800 1.800-3.400 4.600-4.500l5.100-19.200c-1.300-.6-2.200-1.400-2.200-2.400 0-1.100.9-2 2.200-2.600A10 10 0 0 1 23 4Z" fill="var(--lima)" stroke="#17181C" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M17.500 10.500a7 7 0 0 1 4.500-2.700M15.500 44.500c2 .8 4.600 1.300 7.500 1.300" fill="none" stroke="#17181C" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function casa(c) {
    let pp = ''; for (let i = 0; i < c.total; i++) pp += '<i' + (i < c.feitos ? ' class="f"' : '') + '></i>';
    return '<button type="button" class="casa ' + c.estado + (c.atual ? ' atual' : '') + '" data-n="' + c.n + '" style="--w:' + (11 + c.total + (c.atual ? 5 : 0)) + '" aria-label="Casa ' + c.n + ': ' + M.esc(c.nome) + '. ' + M.esc(M.linhaEstado(c)) + '">' +
      (c.atual ? PEAO : '') + '<span class="c-pp" aria-hidden="true">' + pp + '</span><span class="c-tx" aria-hidden="true"><b class="c-n">' + c.n + '</b><span class="c-nm">' + M.esc(c.nome) + '</span></span></button>';
  }
  function territorio(a) {
    const peso = a.caps.reduce((s, c) => s + 11 + c.total, 0);
    return '<div class="terr ' + a.classe + '" style="--peso:' + peso + '"><p class="terr-n">' + M.esc(a.nome) + SETA_T + '</p><div class="terr-c">' + a.caps.map(casa).join('') + '</div></div>';
  }
  const A = M.areas;
  $('#lCima').innerHTML = territorio(A[0]) + territorio(A[1]);
  $('#lDir').innerHTML = territorio(A[2]);
  $('#lBaixo').innerHTML = territorio(A[3]) + territorio(A[4]);
  $('#lEsq').innerHTML = territorio(A[5]);
  const casas = [...tab.querySelectorAll('.casa')].sort((a, b) => a.dataset.n - b.dataset.n);
  casas.forEach((b) => b.addEventListener('click', () => foca(M.caps[+b.dataset.n - 1], null)));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = casas.indexOf(document.activeElement); if (i < 0) return;
    const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + casas.length) % casas.length; e.preventDefault(); casas[j].focus(); foca(M.caps[j], null);
  });

  // marcas de transferidor na arte do centro (só enfeite)
  let t = ''; for (let g = 0; g < 360; g += 10) { const r = g * Math.PI / 180, l = g % 30 === 0 ? 14 : 7; t += '<path d="M' + (430 + 215 * Math.cos(r)).toFixed(1) + ' ' + (270 + 215 * Math.sin(r)).toFixed(1) + 'L' + (430 + (215 + l) * Math.cos(r)).toFixed(1) + ' ' + (270 + (215 + l) * Math.sin(r)).toFixed(1) + '"/>'; }
  $('#arteTicos').innerHTML = t;

  $('#ondeEst').textContent = 'Casa ' + M.atual.n + ' de ' + M.total.caps + '. ' + M.total.completos + ' capítulos completos.';

  function pintaCarta(animar) {
    const c = emFoco;
    casas.forEach((b) => b.classList.toggle('sel', +b.dataset.n === c.n));
    carta.className = 'carta ' + c.area.classe + (c.total > 6 ? ' muitos' : '');
    carta.innerHTML = '<p class="ct-cab"><span>' + M.esc(c.area.nome) + '</span><b>Casa ' + c.n + '</b></p><h2>' + M.esc(c.nome) + '</h2><p class="est">' + M.esc(M.linhaEstado(c)) + '</p>' +
      '<ol>' + M.htmlTopicos(c, achado) + '</ol>' +
      (c.atual ? '' : '<p class="ct-pe"><button type="button" class="bt-2" id="abre">Abrir capítulo</button><button type="button" class="lk" id="volta">Voltar para Trigonometria</button></p>');
    M.ligaTopicos(carta, c);
    if (!c.atual) { $('#abre').addEventListener('click', () => M.abrir(c, null)); $('#volta').addEventListener('click', () => foca(M.atual, null)); }
    if (animar) { carta.classList.remove('troca'); void carta.offsetWidth; carta.classList.add('troca'); }
  }
  function foca(cap, topId) { emFoco = cap; achado = topId; pintaCarta(true); }
  function filtra(conj) { tab.classList.toggle('filtrando', !!conj); casas.forEach((b) => b.classList.toggle('acha', !!conj && conj.has(+b.dataset.n))); }

  M.topo({ foca, filtra });
  pintaCarta(false);
})();

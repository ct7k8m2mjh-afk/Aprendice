// Figura única do ciclo trigonométrico (um motor só para todas as telas).
// Uso: const c = Ciclo.cria(elemento, {arrastar: true});  c.cena('reducao');  c.angulo(150, 800);  c.aoMudar(fn);  c.para();
// Cenas: giro, radiano, arco, quadrantes, coordenadas, sinais, notaveis, reducao, voltas, pitagoras, livre.
// aoMudar recebe {graus, cos, sen, quadrante (1 a 4; 0 quando o ponto está em cima de um eixo), cena}.
// Cores por variável CSS: --sen (seno), --cos (cosseno), --tinta, --lapis, --linha, --p (cor da matéria).
(function () {
  const NS = 'http://www.w3.org/2000/svg', C = 210, RAIO = 150, rad = (g) => g * Math.PI / 180;
  const mk = (t, a, pai) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (pai) pai.appendChild(e); return e; };
  const NOT = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };
  const fr = (s) => { if (!s.includes('/')) return s; const m = s[0] === '−', [a, b] = (m ? s.slice(1) : s).split('/'); return (m ? '−' : '') + `<span class="fr"><span>${a}</span><span>${b}</span></span>`; };
  function exato(g) { // [cos, sen] exatos para múltiplos de 30 e 45, senão null
    const n = ((g % 360) + 360) % 360, q = Math.floor(n / 90), esp = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n;
    if (!(esp in NOT)) return null; const [c, s] = NOT[esp], neg = (v, m) => (m && v !== '0' ? '−' : '') + v;
    return [neg(c, n > 90 && n < 270), neg(s, n > 180 && n < 360)];
  }
  function emPi(g) { const m = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' }; return m[g] || null; }
  function cria(el, op = {}) {
    el.classList.add('ciclo'); el.innerHTML = '';
    const svg = mk('svg', { viewBox: '0 0 420 420', role: 'group', 'aria-label': 'Ciclo trigonométrico' }, el);
    const g0 = mk('g', {}, svg);
    const quad = [0, 1, 2, 3].map((q) => mk('path', { d: `M${C},${C} L${C + RAIO * Math.cos(rad(q * 90))},${C - RAIO * Math.sin(rad(q * 90))} A${RAIO},${RAIO} 0 0 0 ${C + RAIO * Math.cos(rad(q * 90 + 90))},${C - RAIO * Math.sin(rad(q * 90 + 90))} Z`, class: 'c-quad' }, g0));
    mk('line', { x1: 20, y1: C, x2: 400, y2: C, class: 'c-eixo' }, g0); mk('line', { x1: C, y1: 20, x2: C, y2: 400, class: 'c-eixo' }, g0);
    mk('circle', { cx: C, cy: C, r: RAIO, class: 'c-circ' }, g0);
    const tx = (x, y, t, cl) => { const e = mk('text', { x, y, class: 'c-t ' + (cl || '') }, svg); e.textContent = t; return e; };
    tx(396, C - 8, 'cos', 'c-cos'); tx(C + 8, 30, 'sen', 'c-sen');
    const qRot = ['1.º', '2.º', '3.º', '4.º'].map((t, q) => tx(C + 62 * Math.cos(rad(q * 90 + 45)), C - 62 * Math.sin(rad(q * 90 + 45)) + 5, t, 'c-q'));
    const gNot = mk('g', { class: 'c-not' }, svg);
    [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330].forEach((a) => { mk('circle', { cx: C + RAIO * Math.cos(rad(a)), cy: C - RAIO * Math.sin(rad(a)), r: 3 }, gNot); const t = mk('text', { x: C + (RAIO + 20) * Math.cos(rad(a)), y: C - (RAIO + 20) * Math.sin(rad(a)) + 4, class: 'c-t c-n' }, gNot); t.textContent = a + '°'; });
    const arco = mk('path', { class: 'c-arco' }, svg), arcoR = mk('path', { class: 'c-arco c-arcoR' }, svg);
    const esp = mk('g', { class: 'c-esp' }, svg), espR = mk('line', {}, esp), espP = mk('circle', { r: 5 }, esp), espL = mk('line', { class: 'c-liga' }, esp);
    const tri = mk('path', { class: 'c-tri' }, svg);
    const lcos = mk('line', { class: 'c-lcos' }, svg), lsen = mk('line', { class: 'c-lsen' }, svg), raio = mk('line', { class: 'c-raio' }, svg);
    const pj1 = mk('line', { class: 'c-pj' }, svg), pj2 = mk('line', { class: 'c-pj' }, svg);
    mk('circle', { cx: C + RAIO, cy: C, r: 4, class: 'c-A' }, svg); tx(C + RAIO + 8, C + 18, 'A', 'c-n');
    const P = mk('circle', { r: 8, class: 'c-P' }, svg), rotP = tx(0, 0, 'P', 'c-rp'), um = tx(0, 0, '1', 'c-um');
    const leg = document.createElement('div'); leg.className = 'c-leg'; el.appendChild(leg);
    let ang = 40, cenaAt = 'livre', raf = 0, ouv = [], f = {};
    const FLAGS = { giro: { arco: 1 }, radiano: { arco: 1, rad1: 1 }, arco: { arco: 1, compr: 1 }, quadrantes: { quad: 1, arco: 1 }, coordenadas: { proj: 1, tri: 1, arco: 1, vals: 1 }, sinais: { proj: 1, quad: 1, sinal: 1, vals: 1 }, notaveis: { proj: 1, not: 1, vals: 1 }, reducao: { proj: 1, esp: 1, vals: 1, arco: 1 }, voltas: { arco: 1, voltas: 1, vals: 1, proj: 1 }, pitagoras: { tri: 1, proj: 1, pit: 1, vals: 1 }, livre: { proj: 1, arco: 1, vals: 1, tri: 1 } };
    function arcD(a, r) { const n = Math.min(Math.abs(a), 359.99) * Math.sign(a || 1), x = C + r * Math.cos(rad(n)), y = C - r * Math.sin(rad(n)); return `M${C + r},${C} A${r},${r} 0 ${Math.abs(n) > 180 ? 1 : 0} ${n > 0 ? 0 : 1} ${x},${y}`; }
    function des() {
      const n = ((ang % 360) + 360) % 360, c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), x = C + RAIO * c, y = C - RAIO * s, q = Math.min(3, Math.floor(n / 90)), noEixo = Math.abs(n / 90 - Math.round(n / 90)) < 0.004;
      el.dataset.cena = cenaAt; P.setAttribute('cx', x); P.setAttribute('cy', y); rotP.setAttribute('x', x + 12 * (c >= 0 ? 1 : -2.2)); rotP.setAttribute('y', y - 10 * (s >= 0 ? 1 : -2));
      raio.setAttribute('x1', C); raio.setAttribute('y1', C); raio.setAttribute('x2', x); raio.setAttribute('y2', y);
      um.setAttribute('x', C + RAIO * c / 2 - 12 * s); um.setAttribute('y', C - RAIO * s / 2 - 12 * c); um.style.display = f.tri ? '' : 'none';
      arco.setAttribute('d', arcD(Math.abs(ang) >= 360 ? 359.99 * Math.sign(ang) : ang, f.compr ? RAIO : 34)); arco.style.display = f.arco ? '' : 'none'; arco.classList.toggle('c-grosso', !!f.compr);
      arcoR.setAttribute('d', arcD(180 / Math.PI, RAIO)); arcoR.style.display = f.rad1 ? '' : 'none';
      const sh = (e, on) => { e.style.display = on ? '' : 'none'; };
      [lcos, lsen, pj1, pj2].forEach((e) => sh(e, f.proj));
      lcos.setAttribute('x1', C); lcos.setAttribute('y1', C); lcos.setAttribute('x2', x); lcos.setAttribute('y2', C);
      lsen.setAttribute('x1', f.tri ? x : C); lsen.setAttribute('y1', C); lsen.setAttribute('x2', f.tri ? x : C); lsen.setAttribute('y2', y);
      pj1.setAttribute('x1', x); pj1.setAttribute('y1', y); pj1.setAttribute('x2', x); pj1.setAttribute('y2', C); pj2.setAttribute('x1', x); pj2.setAttribute('y1', y); pj2.setAttribute('x2', C); pj2.setAttribute('y2', y); sh(pj2, f.proj && !f.tri);
      tri.setAttribute('d', `M${C},${C} L${x},${C} L${x},${y} Z`); sh(tri, f.tri);
      quad.forEach((p, k) => { sh(p, f.quad); p.classList.toggle('on', k === q && !noEixo); }); qRot.forEach((t) => sh(t, f.quad)); sh(gNot, f.not);
      const al = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n, ex = C + RAIO * Math.cos(rad(al)), ey = C - RAIO * Math.sin(rad(al));
      sh(esp, f.esp && q > 0 && !noEixo); espR.setAttribute('x1', C); espR.setAttribute('y1', C); espR.setAttribute('x2', ex); espR.setAttribute('y2', ey); espP.setAttribute('cx', ex); espP.setAttribute('cy', ey); espL.setAttribute('x1', ex); espL.setAttribute('y1', ey); espL.setAttribute('x2', x); espL.setAttribute('y2', y);
      const g = Math.round(ang), e = exato(g), pi = emPi(g), gt = String(g).replace('-', '−'), g360 = ((g % 360) + 360) % 360, num = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
      const sg = (v) => Math.abs(v) < 0.0005 ? '0' : v > 0 ? '+' : '−';
      let h = `<span class="c-ang"><b>${gt}°</b>${pi ? ` = ${fr(pi)} rad` : ''}</span>`;
      if (f.rad1) h += `<span>arco destacado = 1 raio = <b>1 rad</b> ≈ 57,3°</span>`;
      if (f.compr) h += `<span>arco = <b>${num(rad(Math.abs(ang)))}</b> raio(s)</span>`;
      if (f.voltas) h += g < 0 ? `<span>termina no mesmo ponto que <b>${g360}°</b></span>` : `<span>${Math.floor(g / 360)} volta(s) inteira(s) + <b>${g360}°</b></span>`;
      if (f.esp && q > 0 && !noEixo) h += `<span>ângulo espelho: <b>${Math.round(al)}°</b></span>`;
      if (f.vals) h += `<span class="c-cos">cos = <b>${e ? fr(e[0]) : num(c)}</b>${f.sinal ? ` (${sg(c)})` : ''}</span><span class="c-sen">sen = <b>${e ? fr(e[1]) : num(s)}</b>${f.sinal ? ` (${sg(s)})` : ''}</span>`;
      if (f.sinal) h += `<span>tg: <b>${Math.abs(c) < 0.0005 ? 'não existe' : sg(s / c)}</b></span>`;
      if (f.pit) h += `<span>sen² + cos² = ${num(s * s)} + ${num(c * c)} = <b>1</b></span>`;
      leg.innerHTML = h; P.setAttribute('aria-valuemin', '0'); P.setAttribute('aria-valuemax', '360'); P.setAttribute('aria-valuenow', String(g360)); P.setAttribute('aria-valuetext', `${gt} graus, cosseno ${num(c)}, seno ${num(s)}`); ouv.forEach((fn) => fn({ graus: g, cos: c, sen: s, quadrante: noEixo ? 0 : q + 1, cena: cenaAt }));
    }
    function anima(ate, ms, fim) { cancelAnimationFrame(raf); const de = ang, t0 = performance.now(); if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ms) { ang = ate; des(); fim && fim(); return; }
      const passo = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ang = de + (ate - de) * e; des(); if (k < 1) raf = requestAnimationFrame(passo); else fim && fim(); }; raf = requestAnimationFrame(passo); }
    const ROT = { giro: [[0, 0], [150, 1600], [210, 1100], [330, 1200]], radiano: [[0, 0], [57.3, 1800]], arco: [[0, 0], [120, 1800]], quadrantes: [[20, 0], [110, 900], [200, 900], [290, 900]], coordenadas: [[0, 0], [50, 1400]], sinais: [[40, 0], [140, 1000], [220, 1000], [320, 1000]], notaveis: [[0, 0], [30, 800], [45, 700], [60, 700]], reducao: [[30, 0], [150, 1300], [210, 1100], [300, 1300]], voltas: [[0, 0], [1110, 4200]], pitagoras: [[0, 0], [143, 1800]], livre: [[40, 0]] };
    function cena(nome, semTocar) { cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt]; const r = ROT[cenaAt]; let i = 0; cancelAnimationFrame(raf); clearTimeout(cena.t);
      if (semTocar) { ang = r[r.length - 1][0]; des(); return api; }
      const prox = () => { if (i >= r.length) return; const [a, ms] = r[i++]; anima(a, ms, () => { cena.t = setTimeout(prox, i === 1 ? 250 : 900); }); }; prox(); return api; }
    function arrasta(ev) { const b = svg.getBoundingClientRect(), k = 420 / b.width, x = (ev.clientX - b.left) * k - C, y = C - (ev.clientY - b.top) * k; let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
      for (const n of [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]) if (Math.abs(a - n) < 3) a = n; cancelAnimationFrame(raf); clearTimeout(cena.t); ang = a === 360 ? 0 : a; des(); }
    if (op.arrastar !== false) { let pega = false; svg.style.touchAction = 'none'; el.classList.add('arrastavel');
      svg.addEventListener('pointerdown', (e) => { pega = true; svg.setPointerCapture(e.pointerId); arrasta(e); }); svg.addEventListener('pointermove', (e) => pega && arrasta(e)); svg.addEventListener('pointerup', () => { pega = false; });
      P.setAttribute('tabindex', '0'); P.setAttribute('role', 'slider'); P.setAttribute('aria-label', 'Ângulo'); P.addEventListener('keydown', (e) => { const d = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); cancelAnimationFrame(raf); clearTimeout(cena.t); ang = Math.round(ang / 5) * 5 + d; des(); } }); }
    const api = { cena, angulo: (g, ms) => { clearTimeout(cena.t); anima(g, ms || 0); return api; }, aoMudar: (fn) => { ouv.push(fn); return api; }, para: () => { cancelAnimationFrame(raf); clearTimeout(cena.t); }, valor: () => ang, cenas: Object.keys(FLAGS) };
    cena(op.cena || 'livre', true); return api;
  }
  window.Ciclo = { cria, exato, emPi };
})();

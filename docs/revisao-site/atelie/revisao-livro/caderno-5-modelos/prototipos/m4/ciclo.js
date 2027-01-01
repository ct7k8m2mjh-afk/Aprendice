// Figura do ciclo trigonométrico do Modelo 4 (Bloco de cima).
// Cópia do motor comum (../comum/ciclo.js), refeita para a pauta: a figura é desenhada em pixels (1 unidade = 1px),
// o eixo horizontal cai em cima de uma linha do caderno, o ciclo encosta em duas linhas e TODO rótulo senta numa linha.
// Uso: const c = Ciclo.cria(el, {R: 120, cena: 'coordenadas'});  c.cena('reducao');  c.angulo(150, 800);  c.para();
//   R = raio em px (múltiplo da pauta: 90, 120 ou 150). As linhas ficam em y = BASE + PAUTA × j, contadas do alto do desenho.
(function () {
  const NS = 'http://www.w3.org/2000/svg', PAUTA = 30, BASE = 22, rad = (g) => g * Math.PI / 180;
  const mk = (t, a, pai) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (pai) pai.appendChild(e); return e; };
  const pauta = (y) => BASE + PAUTA * Math.round((y - BASE) / PAUTA); // a linha mais próxima
  const NOT = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };
  const raiz = (s) => s.replace(/√(\d+)/g, '<span class="rz"><svg class="rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L2.8 11.5 L5.2 19 L9.6 0.8"/></svg><span>$1</span></span>');
  const fr = (s) => { if (!s.includes('/')) return raiz(s); const m = s[0] === '−', [a, b] = (m ? s.slice(1) : s).split('/'); return (m ? '−' : '') + `<span class="fr" data-frac><span>${raiz(a)}</span><span>${b}</span></span>`; };
  function exato(g) { // [cos, sen] exatos para múltiplos de 30 e 45, senão null
    const n = ((g % 360) + 360) % 360, q = Math.floor(n / 90), esp = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n;
    if (!(esp in NOT)) return null; const [c, s] = NOT[esp], neg = (v, m) => (m && v !== '0' ? '−' : '') + v;
    return [neg(c, n > 90 && n < 270), neg(s, n > 180 && n < 360)];
  }
  function emPi(g) { const m = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' }; return m[g] || null; }
  const FLAGS = { giro: { arco: 1 }, radiano: { arco: 1, rad1: 1 }, arco: { arco: 1, compr: 1 }, quadrantes: { quad: 1, arco: 1 }, coordenadas: { proj: 1, tri: 1, arco: 1, vals: 1 }, sinais: { proj: 1, quad: 1, sinal: 1, vals: 1 }, notaveis: { proj: 1, not: 1, vals: 1 }, reducao: { proj: 1, esp: 1, vals: 1, arco: 1 }, voltas: { arco: 1, voltas: 1, vals: 1, proj: 1 }, pitagoras: { tri: 1, proj: 1, pit: 1, vals: 1 }, livre: { proj: 1, arco: 1, vals: 1, tri: 1 } };
  const ROT = { giro: [[0, 0], [150, 1600], [210, 1100], [330, 1200]], radiano: [[0, 0], [57.3, 1800]], arco: [[0, 0], [120, 1800]], quadrantes: [[20, 0], [110, 900], [200, 900], [290, 900]], coordenadas: [[0, 0], [50, 1400]], sinais: [[40, 0], [140, 1000], [220, 1000], [320, 1000]], notaveis: [[0, 0], [30, 800], [45, 700], [60, 700]], reducao: [[30, 0], [150, 1300], [210, 1100], [300, 1300]], voltas: [[0, 0], [1110, 4200]], pitagoras: [[0, 0], [143, 1800]], livre: [[40, 0]] };
  // quantas linhas de legenda cada cena pode usar (a altura fica reservada: nada pula quando o ponto anda). A linha que tem
  // fração ocupa duas pautas (o ângulo em radianos e os valores exatos de cos e sen), as outras uma.
  const LEG = { giro: 2, radiano: 3, arco: 3, quadrantes: 2, coordenadas: 4, sinais: 5, notaveis: 4, reducao: 5, voltas: 5, pitagoras: 5, livre: 4 };
  // sinais que as fontes do site não têm: desenhados no traço da letra (DESIGN: "em traço de caneta")
  const GLS = { '≈': ['0 0 12 12', 'M1 4.5c1.7-1.8 3.4-1.8 5 0s3.3 1.8 5 0M1 8.5c1.7-1.8 3.4-1.8 5 0s3.3 1.8 5 0', 'aproximadamente'],
    '≠': ['0 0 12 12', 'M1.4 4.4h9.2M1.4 8h9.2M8.3 1.3 3.7 11', 'diferente de'], '→': ['0 0 13 10', 'M1 5h10.6M8 1.5 11.6 5 8 8.5', 'seta para a direita'] };
  const glifo = (ch) => { const g = GLS[ch]; return `<svg class="gl" viewBox="${g[0]}" role="img" aria-label="${g[2]}"><path d="${g[1]}"/></svg>`; };
  window.Glifos = { glifo, troca: (h) => String(h).replace(/[≈≠→]/g, glifo) };

  function cria(el, op = {}) {
    const R = op.R || 120, LADO = 46, W = 2 * R + 2 * LADO, cx = LADO + R, topo = BASE + PAUTA, cy = topo + R; // o ciclo encosta nas linhas 1 e 1 + 2R/30
    let cenaAt = FLAGS[op.cena] ? op.cena : 'livre', f = FLAGS[cenaAt];
    const linhasSvg = () => 2 * R / PAUTA + 2 + (cenaAt === 'notaveis' ? 1 : 0);
    el.classList.add('ciclo'); el.innerHTML = '';
    const svg = mk('svg', { width: W, role: 'group', 'aria-label': 'Ciclo trigonométrico' }, el);
    const tam = () => { const H = linhasSvg() * PAUTA; svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); eixoV.setAttribute('y2', H - (cenaAt === 'notaveis' ? 6 : 2)); leg.style.minHeight = LEG[cenaAt] * PAUTA + 'px'; fix = null; };
    const g0 = mk('g', {}, svg);
    const quad = [0, 1, 2, 3].map((q) => mk('path', { d: `M${cx},${cy} L${cx + R * Math.cos(rad(q * 90))},${cy - R * Math.sin(rad(q * 90))} A${R},${R} 0 0 0 ${cx + R * Math.cos(rad(q * 90 + 90))},${cy - R * Math.sin(rad(q * 90 + 90))} Z`, class: 'c-quad' }, g0));
    mk('line', { x1: 6, y1: cy, x2: W - 2, y2: cy, class: 'c-eixo' }, g0);
    const eixoV = mk('line', { x1: cx, y1: 6, x2: cx, y2: 0, class: 'c-eixo' }, g0);
    mk('circle', { cx, cy, r: R, class: 'c-circ' }, g0);
    const tx = (x, y, t, cl, pai) => { const e = mk('text', { x, y, class: 'c-t ' + (cl || '') }, pai || svg); e.textContent = t; return e; };
    // rótulos fixos: "sen" na linha de cima, ao lado do eixo; "A" e "cos" sentados no próprio eixo (que é uma linha do caderno)
    const senT = tx(cx + 8, BASE, 'sen', 'c-sen c-ini'), cosT = tx(W - 1, cy, 'cos', 'c-cos c-fim');
    const rotA = tx(cx + R + 7, cy + PAUTA, 'A', 'c-ini c-A-t');
    // nome dos quadrantes nos cantos da figura, fora do ciclo e longe do raio (DESIGN), sentado na linha de cima do ciclo
    // (1.º e 2.º) e na de baixo (3.º e 4.º)
    const qRot = ['1.º', '2.º', '3.º', '4.º'].map((t, q) => tx(q === 0 || q === 3 ? W - 2 : 2, q < 2 ? topo : cy + R, t, 'c-q ' + (q === 0 || q === 3 ? 'c-fim' : 'c-ini')));
    // ângulos notáveis. 0°, 90°, 180° e 270° têm lugar fixo; os outros doze ficam do lado de fora, colados ao seu ponto, cada
    // um numa linha do caderno. Em cada quadrante, os três rótulos seguem a ordem dos pontos de cima para baixo, e entre as
    // escolhas possíveis de linha fica a que põe cada rótulo mais perto do seu ponto do que de qualquer outro (nunca na linha
    // do eixo nem na 1.ª linha, a de "sen", "90°", "Arraste o ponto P." e "Tocar de novo"; na de "A 0°" ou de "270°" só com
    // folga, e de preferência não).
    const gNot = mk('g', { class: 'c-not' }, svg), NOTS = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
    const pts = NOTS.map((a) => ({ a, x: cx + R * Math.cos(rad(a)), y: cy - R * Math.sin(rad(a)) }));
    pts.forEach((p) => mk('circle', { cx: p.x, cy: p.y, r: 3 }, gNot));
    const fixosNot = [tx(cx + R + 20, cy + PAUTA, '0°', 'c-n c-ini', gNot), tx(cx - R - 12, cy, '180°', 'c-n c-fim', gNot), tx(cx - 8, BASE, '90°', 'c-n c-fim', gNot), tx(cx - 8, cy + R + PAUTA, '270°', 'c-n c-fim', gNot)];
    const ultima = cy + R + PAUTA; // a linha do "270°" (a figura dos notáveis ganha essa linha a mais)
    const caixa = (t) => { try { const b = t.getBBox(); return b.width ? { x1: b.x, x2: b.x + b.width, y1: b.y, y2: b.y + b.height } : null; } catch (e) { return null; } };
    const ocupado = [senT, cosT, rotA, ...fixosNot].map(caixa).filter(Boolean);
    // medidas reais da letra dos rótulos: largura de cada um e onde fica o meio da caixa em relação à linha de base
    const mede = (txt) => { const t = tx(0, 0, txt, 'c-n', gNot); let w = 0, m = -4.6; try { const b = t.getBBox(); w = b.width; if (b.height) m = b.y + b.height / 2; } catch (e) { /* fora da tela */ } t.remove(); return { w: w || txt.length * 7.6, m }; };
    for (const dir of [1, -1]) for (const cima of [true, false]) {
      const grupo = pts.filter((p) => p.a % 90 && Math.sign(p.x - cx) === dir && (p.y < cy) === cima).sort((p, q) => p.y - q.y);
      const linhas = []; for (let y = BASE + PAUTA; y <= ultima; y += PAUTA) {
        if (y === cy || (cima ? y > cy : y < cy)) continue; linhas.push(y); }
      const ms = grupo.map((p) => mede(p.a + '°'));
      const poe = (p, y, { w, m }) => { // o rótulo colado ao ponto, do lado de fora do ciclo, longe o bastante do traço para o
        // ponto P (9,5px de raio) passar por ele sem cobrir o rótulo
        const dyp = Math.max(0, y - 11 - p.y, p.y - (y + 2)); let dx = Math.abs(p.x - cx) + (dyp < 11.5 ? Math.sqrt(11.5 * 11.5 - dyp * dyp) : 4);
        for (let yy = y - 10; yy <= y + 1; yy += 1) { const d = yy - cy; if (Math.abs(d) < R + 11) dx = Math.max(dx, Math.sqrt((R + 11) * (R + 11) - d * d)); }
        const x1 = dir > 0 ? cx + dx : cx - dx - w; return { x1, x2: x1 + w, y1: y - 11, y2: y + 2, mx: x1 + w / 2, my: y + m };
      };
      let melhor = null;
      const tenta = (k0, i, esc) => {
        if (i === grupo.length) {
          let custo = 0;
          for (let j = 0; j < grupo.length; j++) { const b = esc[j], p = grupo[j], dono = Math.hypot(b.mx - p.x, b.my - p.y); custo += dono;
            for (const o of ocupado) if (b.y1 < o.y2 && b.y2 > o.y1) custo += b.x1 < o.x2 + 12 && b.x2 > o.x1 - 12 ? 1e6 : 12; // na linha de um rótulo fixo, só com folga
            for (const q of pts) if (q !== p) { const d = Math.hypot(b.mx - q.x, b.my - q.y); if (d < dono + 1) custo += 1e3 * (dono + 1 - d); } }
          if (!melhor || custo < melhor.custo) melhor = { custo, esc: esc.slice() }; return;
        }
        for (let k = k0; k <= linhas.length - (grupo.length - i); k++) { esc[i] = poe(grupo[i], linhas[k], ms[i]); esc[i].y = linhas[k]; tenta(k + 1, i + 1, esc); }
      };
      tenta(0, 0, []);
      if (melhor) melhor.esc.forEach((b, j) => tx(dir > 0 ? b.x1 : b.x2, b.y, grupo[j].a + '°', 'c-n ' + (dir > 0 ? 'c-ini' : 'c-fim'), gNot));
    }
    const arco = mk('path', { class: 'c-arco' }, svg), arcoR = mk('path', { class: 'c-arco c-arcoR' }, svg);
    const esp = mk('g', { class: 'c-esp' }, svg), espR = mk('line', {}, esp), espP = mk('circle', { r: 5 }, esp), espL = mk('line', { class: 'c-liga' }, esp);
    const tri = mk('path', { class: 'c-tri' }, svg);
    const lcos = mk('line', { class: 'c-lcos' }, svg), lsen = mk('line', { class: 'c-lsen' }, svg), raio = mk('line', { class: 'c-raio' }, svg);
    const pj1 = mk('line', { class: 'c-pj' }, svg), pj2 = mk('line', { class: 'c-pj' }, svg);
    mk('circle', { cx: cx + R, cy, r: 4, class: 'c-A' }, svg);
    const P = mk('circle', { r: 8, class: 'c-P' }, svg), rotP = tx(0, 0, 'P', 'c-rp'), um = tx(0, 0, '1', 'c-um');
    const leg = document.createElement('div'); leg.className = 'c-leg'; el.appendChild(leg);
    let ang = 40, raf = 0, ouv = [], fix = null;
    // caixas dos rótulos fixos que estão à mostra (o "P" não pode cair em cima deles)
    const fixos = () => { if (fix) return fix; const ls = [senT, cosT, rotA, ...(f.not ? [...gNot.querySelectorAll('text')] : []), ...(f.quad ? qRot : [])];
      fix = ls.map((t) => { try { const b = t.getBBox(); return { x1: b.x - 3, x2: b.x + b.width + 3, y1: b.y - 1, y2: b.y + b.height + 1 }; } catch (e) { return null; } }).filter((b) => b && b.x2 > b.x1); return fix; };
    function arcD(a, r) { const n = Math.min(Math.abs(a), 359.99) * Math.sign(a || 1), x = cx + r * Math.cos(rad(n)), y = cy - r * Math.sin(rad(n)); return `M${cx + r},${cy} A${r},${r} 0 ${Math.abs(n) > 180 ? 1 : 0} ${n > 0 ? 0 : 1} ${x},${y}`; }
    function des() {
      const n = ((ang % 360) + 360) % 360, c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), x = cx + R * c, y = cy - R * s, q = Math.min(3, Math.floor(n / 90)), noEixo = Math.abs(n / 90 - Math.round(n / 90)) < 0.004;
      el.dataset.cena = cenaAt; P.setAttribute('cx', x); P.setAttribute('cy', y);
      // "P": ao lado do ponto, na linha mais próxima; se ali já houver um rótulo (um ângulo notável, o "A"), pula uma linha
      // para fora ou troca de lado
      const py0 = pauta(y + (s >= 0 ? -8 : 18)), dv = s >= 0 ? -PAUTA : PAUTA, lado = c >= 0 ? 1 : -1, cands = [];
      for (const ld of [lado, -lado]) for (const dy of [0, dv, -dv]) { const py = py0 + dy, perto = Math.abs(py - 6 - y) < 15; cands.push([x + (ld > 0 ? (perto ? 14 : 9) : (perto ? -25 : -20)), py]); }
      // também a legenda de cima da figura ("Arraste o ponto P.") e o botão "Tocar de novo", quando dividem a 1.ª linha com ela
      const sv = svg.getBoundingClientRect(), html = el.parentElement ? [...el.parentElement.querySelectorAll(':scope > .cap, :scope > .bt-mini')].map((e) => { const r = e.getBoundingClientRect(); return { x1: r.left - sv.left - 3, x2: r.right - sv.left + 3, y1: r.top - sv.top - 1, y2: r.bottom - sv.top + 1 }; }).filter((b) => b.x2 > b.x1) : [];
      // (com 8px de folga dos lados: "P" encostado num "45°" se leria como o nome daquele ponto)
      const bate = ([px, py]) => [...fixos(), ...html].some((q) => px - 9 < q.x2 && px + 21 > q.x1 && py - 13 < q.y2 && py + 1 > q.y1);
      const [pX, pY] = cands.find((k) => !bate(k)) || cands[0];
      rotP.setAttribute('x', pX); rotP.setAttribute('y', pY);
      raio.setAttribute('x1', cx); raio.setAttribute('y1', cy); raio.setAttribute('x2', x); raio.setAttribute('y2', y);
      // "1" do raio: numa linha, do lado de fora do triângulo
      const my = cy - R * s / 2; let uy, ux;
      if (Math.abs(s) > 0.32) { uy = pauta(my + 6); if (uy === cy) uy += s > 0 ? -PAUTA : PAUTA; const yc = uy - 6; ux = cx + (cy - yc) * (c / s) - Math.sign(c || 1) * Math.min(26, 11 / Math.abs(s)); }
      else { uy = cy + (s >= 0 ? -PAUTA : PAUTA); ux = cx + R * c * 0.5; }
      um.setAttribute('x', ux); um.setAttribute('y', uy); um.style.display = f.tri ? '' : 'none';
      arco.setAttribute('d', arcD(Math.abs(ang) >= 360 ? 359.99 * Math.sign(ang) : ang, f.compr ? R : Math.round(R * 0.23))); arco.style.display = f.arco ? '' : 'none'; arco.classList.toggle('c-grosso', !!f.compr);
      arcoR.setAttribute('d', arcD(180 / Math.PI, R)); arcoR.style.display = f.rad1 ? '' : 'none';
      const sh = (e, on) => { e.style.display = on ? '' : 'none'; };
      [lcos, lsen, pj1, pj2].forEach((e) => sh(e, f.proj));
      lcos.setAttribute('x1', cx); lcos.setAttribute('y1', cy); lcos.setAttribute('x2', x); lcos.setAttribute('y2', cy);
      lsen.setAttribute('x1', f.tri ? x : cx); lsen.setAttribute('y1', cy); lsen.setAttribute('x2', f.tri ? x : cx); lsen.setAttribute('y2', y);
      pj1.setAttribute('x1', x); pj1.setAttribute('y1', y); pj1.setAttribute('x2', x); pj1.setAttribute('y2', cy); pj2.setAttribute('x1', x); pj2.setAttribute('y1', y); pj2.setAttribute('x2', cx); pj2.setAttribute('y2', y); sh(pj2, f.proj && !f.tri);
      tri.setAttribute('d', `M${cx},${cy} L${x},${cy} L${x},${y} Z`); sh(tri, f.tri);
      quad.forEach((p, k) => { sh(p, f.quad); p.classList.toggle('on', k === q && !noEixo); }); qRot.forEach((t) => sh(t, f.quad)); sh(gNot, f.not);
      const al = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n, ex = cx + R * Math.cos(rad(al)), ey = cy - R * Math.sin(rad(al));
      sh(esp, f.esp && q > 0 && !noEixo); espR.setAttribute('x1', cx); espR.setAttribute('y1', cy); espR.setAttribute('x2', ex); espR.setAttribute('y2', ey); espP.setAttribute('cx', ex); espP.setAttribute('cy', ey); espL.setAttribute('x1', ex); espL.setAttribute('y1', ey); espL.setAttribute('x2', x); espL.setAttribute('y2', y);
      // legenda: cada informação numa linha do caderno
      const g = Math.round(ang), e = exato(g), pi = emPi(g), gt = String(g).replace('-', '−'), g360 = ((g % 360) + 360) % 360, num = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
      const sg = (v) => Math.abs(v) < 0.0005 ? '0' : v > 0 ? '+' : '−', L1 = [], L2 = [], L3 = [];
      L1.push(`<span class="c-ang"><b>${gt}°</b>${pi ? ` = ${fr(pi)} rad` : ''}</span>`);
      if (f.rad1) L2.push(`<span>arco destacado = 1 raio = <b>1 rad</b> ${glifo('≈')} 57,3°</span>`);
      if (f.compr) L2.push(`<span>arco = <b>${num(rad(Math.abs(ang)))}</b> raio(s)</span>`);
      if (f.voltas) L3.push(g < 0 ? `<span>termina no mesmo ponto que <b>${g360}°</b></span>` : `<span>${Math.floor(g / 360)} volta(s) inteira(s) + <b>${g360}°</b></span>`);
      if (f.esp) L3.push(q > 0 && !noEixo ? `<span>ângulo espelho: <b>${Math.round(al)}°</b></span>` : `<span class="c-fraco">${noEixo ? 'ponto em cima do eixo' : 'no 1.º quadrante, o espelho é o próprio ângulo'}</span>`);
      if (f.vals) L2.push(`<span class="c-v c-vcos"><i></i>cos = <b>${e ? fr(e[0]) : num(c)}</b>${f.sinal ? ` (${sg(c)})` : ''}</span>`, `<span class="c-v c-vsen"><i></i>sen = <b>${e ? fr(e[1]) : num(s)}</b>${f.sinal ? ` (${sg(s)})` : ''}</span>`);
      if (f.sinal) L3.push(`<span>tg: <b>${Math.abs(c) < 0.0005 ? 'não existe' : sg(s / c)}</b></span>`);
      if (f.pit) L3.push(`<span>sen² + cos² = ${num(s * s)} + ${num(c * c)} = <b>1</b></span>`);
      const lin = [L1, L2, L3].filter((l) => l.length);
      leg.innerHTML = lin.map((l) => `<p class="t c-l">${l.join('')}</p>`).join('');
      P.setAttribute('aria-valuemin', '0'); P.setAttribute('aria-valuemax', '360'); P.setAttribute('aria-valuenow', String(g360)); P.setAttribute('aria-valuetext', `${gt} graus, cosseno ${num(c)}, seno ${num(s)}`); ouv.forEach((fn) => fn({ graus: g, cos: c, sen: s, quadrante: noEixo ? 0 : q + 1, cena: cenaAt }));
    }
    function anima(ate, ms, fim) { cancelAnimationFrame(raf); const de = ang, t0 = performance.now(); if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ms) { ang = ate; des(); fim && fim(); return; }
      const passo = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ang = de + (ate - de) * e; des(); if (k < 1) raf = requestAnimationFrame(passo); else fim && fim(); }; raf = requestAnimationFrame(passo); }
    function cena(nome, semTocar) { cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt]; tam(); const r = ROT[cenaAt]; let i = 0; cancelAnimationFrame(raf); clearTimeout(cena.t);
      // com movimento reduzido, "Tocar de novo" vai direto à última posição (DESIGN)
      if (semTocar || matchMedia('(prefers-reduced-motion: reduce)').matches) { ang = r[r.length - 1][0]; des(); return api; }
      const prox = () => { if (i >= r.length) return; const [a, ms] = r[i++]; anima(a, ms, () => { cena.t = setTimeout(prox, i === 1 ? 250 : 900); }); }; prox(); return api; }
    function arrasta(ev) { const b = svg.getBoundingClientRect(), x = ev.clientX - b.left - cx, y = cy - (ev.clientY - b.top); let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
      for (const n of [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]) if (Math.abs(a - n) < 3) a = n; cancelAnimationFrame(raf); clearTimeout(cena.t); ang = a === 360 ? 0 : a; des(); }
    if (op.arrastar !== false) { let pega = false; svg.style.touchAction = 'none'; el.classList.add('arrastavel');
      svg.addEventListener('pointerdown', (e) => { e.preventDefault(); pega = true; svg.setPointerCapture(e.pointerId); el.classList.add('pegando'); arrasta(e); }); svg.addEventListener('pointermove', (e) => pega && arrasta(e));
      const solta = () => { pega = false; el.classList.remove('pegando'); }; svg.addEventListener('pointerup', solta); svg.addEventListener('pointercancel', solta);
      P.setAttribute('tabindex', '0'); P.setAttribute('role', 'slider'); P.setAttribute('aria-label', 'Ângulo do ponto P');
      P.addEventListener('keydown', (e) => { const d = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(raf); clearTimeout(cena.t); ang = Math.round(ang / 5) * 5 + d; des(); } }); }
    const api = { cena, angulo: (g, ms) => { clearTimeout(cena.t); anima(g, ms || 0); return api; }, aoMudar: (fn) => { ouv.push(fn); return api; }, para: () => { cancelAnimationFrame(raf); clearTimeout(cena.t); }, valor: () => ang, cenas: Object.keys(FLAGS), largura: W };
    cena(cenaAt, true); return api;
  }
  window.Ciclo = { cria, exato, emPi, linhas: (R, cena) => 2 * R / PAUTA + 2 + (cena === 'notaveis' ? 1 : 0) + (LEG[cena] || 2), larg: (R) => 2 * R + 92 };
})();

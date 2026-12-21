// Figuras do Modelo 5 (Caderno de geometria), construídas NA GRADE da página milimetrada.
// Unidade: 1 quadro forte = 30px. O SVG não é escalado: 1 unidade do SVG = 1px da página, e a origem do SVG fica na 1.ª
// linha forte (y = 0 é a linha 0 da pauta; x = 0 é o fio do meio). Por isso todo ponto em múltiplo de 30 cai num cruzamento
// e todo <text> com y múltiplo de 30 senta numa linha.
// Mesma Matemática do motor comum (comum/ciclo.js): raio 1, cosseno no eixo horizontal, seno no vertical, valores exatos
// para múltiplos de 30° e 45°.
//   const c = Figura.ciclo(el, {cols, rows, cx, cy, R, parar});  c.toca('coordenadas');  c.aoMudar(fn);  c.angulo(150, 800);
//   const b = Figura.barra(el, {cols, rows, x0, l0, rotulos});   b.toca();
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', U = 30, rad = (g) => g * Math.PI / 180;
  const mk = (t, a, pai) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (pai) pai.appendChild(e); return e; };
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (x) => Math.max(0, Math.min(1, x));
  const suave = (k) => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const mostra = (e, on) => { e.style.display = on ? '' : 'none'; };

  const NOT = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };
  function exato(g) { // [cos, sen] exatos para múltiplos de 30 e 45, senão null
    const n = ((g % 360) + 360) % 360, q = Math.floor(n / 90), esp = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n;
    if (!(esp in NOT)) return null; const [c, s] = NOT[esp], neg = (v, m) => (m && v !== '0' ? '−' : '') + v;
    return [neg(c, n > 90 && n < 270), neg(s, n > 180 && n < 360)];
  }
  function emPi(g) { const m = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' }; return m[g] || null; }

  // ---------- instrumentos (traço fino) ----------
  function fazLapis(pai) {
    const g = mk('g', { class: 'i-lapis' }, pai);
    mk('path', { d: 'M0,0 L11,-3.6 L11,3.6 Z', class: 'ponta' }, g); mk('path', { d: 'M0,0 L3.6,-1.2 L3.6,1.2 Z', class: 'graf' }, g);
    mk('rect', { x: 11, y: -3.6, width: 42, height: 7.2, class: 'corpo' }, g); mk('rect', { x: 53, y: -3.6, width: 5, height: 7.2, rx: 1.4, class: 'graf' }, g);
    return { g, poe: (x, y) => g.setAttribute('transform', `translate(${x} ${y}) rotate(-58)`) };
  }
  function fazRegua(pai, x0, x1, y) { // régua deitada, com a borda de cima em y; marcas a cada 6px e a cada 30px, nas linhas da grade
    const g = mk('g', { class: 'i-regua' }, pai);
    const r = mk('rect', { x: x0, y: y + 1.5, width: x1 - x0, height: 25, rx: 2 }, g), m = mk('path', {}, g);
    // comp(x): muda a ponta direita (quando a régua fica em pé, essa ponta é a de cima e não pode passar da legenda)
    g.comp = (xa) => { if (g.__x1 === xa) return; g.__x1 = xa; r.setAttribute('width', xa - x0); let d = ''; for (let x = Math.ceil((x0 + 3) / 6) * 6; x < xa - 2; x += 6) d += `M${x},${y + 1.5}v${x % 30 === 0 ? 10 : x % 15 === 0 ? 7 : 4.5}`; m.setAttribute('d', d); };
    g.comp(x1); return g;
  }
  function trapezio(ax, ay, bx, by, wa, wb) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    return `M${ax + nx * wa},${ay + ny * wa} L${bx + nx * wb},${by + ny * wb} L${bx - nx * wb},${by - ny * wb} L${ax - nx * wa},${ay - ny * wa} Z`;
  }

  // ====================== CICLO TRIGONOMÉTRICO NA GRADE ======================
  function ciclo(host, op) {
    const R = op.R || 5, RAIO = R * U, C = { x: op.cx * U, y: op.cy * U }, LW = op.cols * U, LH = op.rows * U;
    host.innerHTML = ''; host.classList.add('ciclo'); host.classList.toggle('arrasta', op.arrastar !== false);
    const svg = mk('svg', { width: LW, height: LH, viewBox: `0 0 ${LW} ${LH}`, role: 'group', 'aria-label': `Ciclo trigonométrico construído na grade. O raio 1 mede ${R} quadros.` }, host);
    const g = mk('g', { transform: 'translate(.5 .5)' }, svg); // traços no meio do pixel da linha da grade
    const quad = [0, 1, 2, 3].map((q) => mk('path', { d: `M${C.x},${C.y} L${C.x + RAIO * Math.cos(rad(q * 90))},${C.y - RAIO * Math.sin(rad(q * 90))} A${RAIO},${RAIO} 0 0 0 ${C.x + RAIO * Math.cos(rad(q * 90 + 90))},${C.y - RAIO * Math.sin(rad(q * 90 + 90))} Z`, class: 'f-quad' }, g));
    // eixos sobre as linhas fortes; seta só no lado positivo
    const X0 = C.x - RAIO - 18, X1 = C.x + (R + 3) * U, Y0 = C.y + RAIO + 18, Y1 = C.y - (R + 1) * U - 10; // do lado negativo o eixo passa 3 quadradinhos
    const eixoX = mk('path', { d: `M${X0},${C.y} L${X1},${C.y}`, class: 'f-eixo', pathLength: 1 }, g), setaX = mk('path', { d: `M${X1 - 8},${C.y - 4.5} L${X1},${C.y} L${X1 - 8},${C.y + 4.5}`, class: 'f-eixo' }, g);
    const eixoY = mk('path', { d: `M${C.x},${Y0} L${C.x},${Y1}`, class: 'f-eixo', pathLength: 1 }, g), setaY = mk('path', { d: `M${C.x - 4.5},${Y1 + 8} L${C.x},${Y1} L${C.x + 4.5},${Y1 + 8}`, class: 'f-eixo' }, g);
    // circunferência: sai de A(1, 0) e gira no sentido anti-horário, como o compasso
    const circ = mk('path', { d: `M${C.x + RAIO},${C.y} A${RAIO},${RAIO} 0 1 0 ${C.x - RAIO},${C.y} A${RAIO},${RAIO} 0 1 0 ${C.x + RAIO},${C.y}`, class: 'f-circ', pathLength: 1 }, g);
    [eixoX, eixoY, circ].forEach((e) => { e.style.strokeDasharray = 1; });
    const gDin = mk('g', {}, g);
    const gNot = mk('g', { class: 'f-not' }, gDin);
    const arco = mk('path', { class: 'f-arco' }, gDin), arcoR = mk('path', { class: 'f-arcoR' }, gDin);
    const esp = mk('g', { class: 'f-esp' }, gDin), espR = mk('line', {}, esp), espP = mk('circle', { r: 5 }, esp), espL = mk('line', { class: 'liga' }, esp);
    const tri = mk('path', { class: 'f-tri' }, gDin);
    const lcos = mk('line', { class: 'f-lcos' }, gDin), lsen = mk('line', { class: 'f-lsen' }, gDin), raio = mk('line', { class: 'f-raio' }, gDin);
    const pj1 = mk('line', { class: 'f-pj' }, gDin), pj2 = mk('line', { class: 'f-pj' }, gDin);
    const aDot = mk('circle', { cx: C.x + RAIO, cy: C.y, r: 4, class: 'f-A' }, g), centro = mk('circle', { cx: C.x, cy: C.y, r: 2.4, class: 'f-A' }, g);
    const P = mk('circle', { r: 8, class: 'f-P' }, g);
    // textos: sem o deslocamento de meio pixel, para a linha de base cair exatamente na linha (y múltiplo de 30)
    const gt = mk('g', { class: 'f-txt' }, svg);
    const tx = (x, y, t, cl, anc) => { const e = mk('text', { x, y, class: cl || '', 'text-anchor': anc || 'start' }, gt); e.textContent = t; return e; };
    const semHalo = (e) => { e.style.stroke = 'none'; return e; };
    const tCos = semHalo(tx(X1 - 13, C.y, 'cos', 'cos', 'end')), tSen = tx(C.x + 10, C.y - (R + 1) * U, 'sen', 'sen'), tA = semHalo(tx(C.x + RAIO + 8, C.y, 'A', 'nt'));
    // nome dos quadrantes nos cantos, do lado de fora do ciclo e longe do raio (DESIGN.md): meio quadro para dentro da borda do raio,
    // na linha forte R−1 acima (ou abaixo) do eixo; a linha de base continua na grade. Com o raio de 4 quadros (janela baixa), esse
    // lugar fica colado no ponto P a 40°, 140°, 220° e 320°: o nome vai para o canto do quadrado do ciclo, (±R; ±R) quadros (M25)
    const qx = op.quadCantos ? R : R - 0.5, qy = op.quadCantos ? R : R - 1;
    const qRot = ['1.º', '2.º', '3.º', '4.º'].map((t, q) => { const dir = q === 0 || q === 3; return tx(C.x + (dir ? 1 : -1) * qx * U, C.y + (q < 2 ? -qy : qy) * U, t, 'q', dir ? 'start' : 'end'); });
    // ângulos notáveis: o ponto fica na circunferência; o rótulo procura a linha forte mais próxima, do lado de fora
    const gNotT = mk('g', {}, gt);
    [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330].forEach((a) => {
      const c = Math.cos(rad(a)), s = Math.sin(rad(a)), px = C.x + RAIO * c, py = C.y - RAIO * s, w = (String(a).length + .6) * 7.4, h = 11;
      mk('circle', { cx: px, cy: py, r: 3 }, gNot);
      if (a === 0) return; // em 0° está o ponto A
      let x, y, anc;
      if (a === 90) { x = C.x - 9; y = C.y - (R + 1) * U; anc = 'end'; }
      else if (a === 270) { x = C.x - 9; y = C.y + (R + 1) * U; anc = 'end'; }
      else if (a === 180) { x = C.x - RAIO - 8; y = C.y; anc = 'end'; }
      else {
        anc = c > 0 ? 'start' : 'end'; let melhor = 1e9;
        const base = Math.round((py - (s > 0 ? 6 : -16)) / U) * U;
        for (const by of [base, base - U, base + U]) for (let d = 6; d <= 70; d += 2) {
          const x0 = c > 0 ? px + d : px - d - w, cantos = [[x0, by - h], [x0 + w, by - h], [x0, by], [x0 + w, by]];
          if (cantos.some(([cx2, cy2]) => Math.hypot(cx2 - C.x, cy2 - C.y) < RAIO + 6)) continue;
          if (Math.abs(by - C.y) < 2) continue; // não escreve em cima do eixo horizontal
          const dist = Math.hypot(x0 + w / 2 - px, by - h / 2 - py); if (dist < melhor) { melhor = dist; x = c > 0 ? x0 : x0 + w; y = by; } break;
        }
      }
      const e = mk('text', { x, y, class: 'nt', 'text-anchor': anc }, gNotT); e.textContent = a + '°'; if (a === 180) e.style.stroke = 'none';
    });
    const tP = tx(0, 0, 'P', 'pt'), tUm = tx(0, 0, '1', 'um', 'middle');
    // instrumentos
    const gInst = mk('g', { class: 'f-inst', transform: 'translate(.5 .5)', 'aria-hidden': 'true' }, svg);
    const regua = fazRegua(gInst, X0 - 14, X1 + 14, C.y), lapis = fazLapis(gInst), RV = C.x + (C.y - Y1) + 14; // em pé, a ponta de cima para 14px acima do eixo
    const gComp = mk('g', { class: 'i-comp' }, gInst), ALT = Math.round(RAIO * 1.08);
    const perna1 = mk('path', { class: 'perna' }, gComp), perna2 = mk('path', { class: 'perna' }, gComp), grafite = mk('path', { class: 'graf' }, gComp);
    const cabo = mk('line', { class: 'cabo' }, gComp), rosca = mk('circle', { r: 6.5, class: 'eixo' }, gComp), miolo = mk('circle', { r: 1.8, class: 'graf' }, gComp);
    const seca = mk('circle', { cx: C.x, cy: C.y, r: 2, class: 'graf' }, gComp);
    function poeCompasso(a) { // compasso em pé: ponta seca no centro, grafite na circunferência, articulação acima do meio
      const tx2 = C.x + RAIO * Math.cos(rad(a)), ty2 = C.y - RAIO * Math.sin(rad(a)), hx = (C.x + tx2) / 2, hy = (C.y + ty2) / 2 - ALT;
      const k = .9, mx = hx + (tx2 - hx) * k, my = hy + (ty2 - hy) * k;
      perna1.setAttribute('d', trapezio(hx, hy, C.x, C.y, 3.6, .5)); perna2.setAttribute('d', trapezio(hx, hy, mx, my, 3.6, 2.8)); grafite.setAttribute('d', trapezio(mx, my, tx2, ty2, 2.8, .4));
      cabo.setAttribute('x1', hx); cabo.setAttribute('y1', hy - 8); cabo.setAttribute('x2', hx); cabo.setAttribute('y2', hy - 24);
      rosca.setAttribute('cx', hx); rosca.setAttribute('cy', hy); miolo.setAttribute('cx', hx); miolo.setAttribute('cy', hy);
    }

    let ang = 40, cenaAt = 'livre', raf = 0, tmr = 0, ouv = [], f = {}, kR = 1, kP = 1, kF = 1, construindo = false;
    const FLAGS = { giro: { arco: 1 }, radiano: { arco: 1, rad1: 1 }, arco: { arco: 1, compr: 1 }, quadrantes: { quad: 1, arco: 1 }, coordenadas: { proj: 1, tri: 1, arco: 1, vals: 1 }, sinais: { proj: 1, quad: 1, sinal: 1, vals: 1 }, notaveis: { proj: 1, not: 1, vals: 1 }, reducao: { proj: 1, esp: 1, vals: 1, arco: 1 }, voltas: { arco: 1, voltas: 1, vals: 1, proj: 1 }, pitagoras: { tri: 1, proj: 1, pit: 1, vals: 1 }, livre: { proj: 1, arco: 1, vals: 1, tri: 1 } };
    const ROT = { giro: [[0, 0], [150, 1600], [210, 1100], [330, 1200]], radiano: [[0, 0], [57.3, 1800]], arco: [[0, 0], [120, 1800]], quadrantes: [[20, 0], [110, 900], [200, 900], [290, 900]], coordenadas: [[0, 0], [50, 1400]], sinais: [[40, 0], [140, 1000], [220, 1000], [320, 1000]], notaveis: [[0, 0], [30, 800], [45, 700], [60, 700]], reducao: [[30, 0], [150, 1300], [210, 1100], [300, 1300]], voltas: [[0, 0], [1110, 4200]], pitagoras: [[0, 0], [143, 1800]], livre: [[40, 0]] };
    function arcD(a, r) { const n = Math.min(Math.abs(a), 359.99) * Math.sign(a || 1), x = C.x + r * Math.cos(rad(n)), y = C.y - r * Math.sin(rad(n)); return `M${C.x + r},${C.y} A${r},${r} 0 ${Math.abs(n) > 180 ? 1 : 0} ${n > 0 ? 0 : 1} ${x},${y}`; }
    const linha = (e, x1, y1, x2, y2) => { e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', x2); e.setAttribute('y2', y2); };
    const naLinha = (y) => Math.round(y / U) * U;

    // rótulo "1" do raio: do lado de fora do triângulo, a 15px do raio, com a linha de base numa linha forte
    function poeUm(c, s) {
      const d = 15, lado = s * c >= 0 ? 1 : -1, nx = -s * lado, ny = -c * lado, alto = 5.5; let x = C.x + RAIO * c / 2 + nx * d, yb;
      const ideal = C.y - RAIO * s / 2 + ny * d + alto, cands = [Math.floor(ideal / U) * U, Math.ceil(ideal / U) * U]; let melhor = null;
      if (Math.abs(s) > 0.2) for (const y of cands) { const t = (C.y + ny * d - (y - alto)) / (RAIO * s); if (t >= 0.22 && t <= 0.86 && (!melhor || Math.abs(t - .5) < Math.abs(melhor.t - .5))) melhor = { t, y }; }
      if (melhor) { x = C.x + RAIO * c * melhor.t + nx * d; yb = melhor.y; }
      else yb = ny < 0 ? Math.floor((C.y - RAIO * s / 2 - 9) / U) * U : Math.ceil((C.y - RAIO * s / 2 + 21) / U) * U; // raio quase deitado: uma linha acima ou abaixo
      tUm.setAttribute('x', x); tUm.setAttribute('y', yb);
    }
    // rótulo de P: entre as linhas fortes vizinhas e os dois lados do ponto, o lugar mais perto que não cruza o raio, as
    // projeções, os eixos, a circunferência nem outro rótulo (a linha de base fica sempre numa linha forte)
    let wP = 0;
    const caixa = (e) => { const x0 = +e.getAttribute('x'), y0 = +e.getAttribute('y'), w = e.__w || (e.__w = e.getComputedTextLength() || 10), an = e.getAttribute('text-anchor'); const xa = an === 'end' ? x0 - w : an === 'middle' ? x0 - w / 2 : x0; return [xa - 1, y0 - 11, xa + w + 1, y0 + 1]; };
    function poeP(x, y, c, s) {
      if (!wP) wP = tP.getComputedTextLength() || 10.5;
      const segs = [[X0, C.y, X1, C.y], [C.x, Y0, C.x, Y1], [C.x, C.y, x, y]];
      if (f.proj) { segs.push([C.x, C.y, x, C.y]); segs.push(f.tri ? [x, C.y, x, y] : [C.x, C.y, C.x, y], [x, y, x, C.y]); if (!f.tri) segs.push([x, y, C.x, y]); }
      if (f.esp && esp.style.display !== 'none') segs.push([+espR.getAttribute('x2'), +espR.getAttribute('y2'), x, y], [C.x, C.y, +espR.getAttribute('x2'), +espR.getAttribute('y2')]);
      // folga: 4px dos outros rótulos; 12px dos graus dos notáveis (colado, o "P" parece pertencer a outro grau: "P 240°")
      const cresce = (b, dx, dy) => [b[0] - dx, b[1] - dy, b[2] + dx, b[3] + dy];
      const graus = f.not ? [...gNotT.children].map(caixa) : [];
      const outros = [...[tA, tCos, tSen, ...(f.tri ? [tUm] : []), ...(f.quad ? qRot : [])].map(caixa).map((b) => cresce(b, 4, 3)), ...graus.map((b) => cresce(b, 12, 8))];
      const grauAoLado = graus.some((g) => Math.hypot(Math.max(g[0] - x, 0, x - g[2]), Math.max(g[1] - y, 0, y - g[3])) < 34);
      const dentro = (px, py, b) => px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3];
      const cruza = (b, [x1, y1, x2, y2]) => { const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2)); for (let i = 0; i <= n; i++) { const t = i / n; if (dentro(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, b)) return true; } return false; };
      let melhor = null; const L0 = Math.floor(y / U) * U;
      for (const by of [L0 - 2 * U, L0 - U, L0, L0 + U, L0 + 2 * U]) {
        if (Math.abs(by - 6 - y) > 58) continue;
        for (const lado of [1, -1]) for (const dx of [11, 15, 21, 28, 36]) {
          const xa = lado > 0 ? x + dx : x - dx - wP, b = [xa - 2, by - 14, xa + wP + 2, by + 2];
          let pena = Math.hypot(xa + wP / 2 - x, by - 6 - y);
          if (Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])) < 9) pena += 1000; // em cima do ponto
          for (const sg of segs) if (cruza([b[0] - 4, b[1] - 4, b[2] + 4, b[3] + 4], sg)) pena += 1000; // nunca encostado num traço
          for (const o of outros) if (Math.min(b[2], o[2]) - Math.max(b[0], o[0]) > 0 && Math.min(b[3], o[3]) - Math.max(b[1], o[1]) > 0) pena += 1000;
          for (const g of graus) if (Math.abs(g[3] - (by + 1)) < 3 && Math.max(g[0] - b[2], b[0] - g[2]) < 24) pena += 80; // na mesma linha de um grau, lê-se junto ("P 240°")
          const ds = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]], [(b[0] + b[2]) / 2, b[1]], [(b[0] + b[2]) / 2, b[3]]].map(([px, py]) => Math.hypot(px - C.x, py - C.y));
          if (Math.min(...ds) < RAIO + 2 && Math.max(...ds) > RAIO - 2) pena += 300; // em cima da circunferência
          if (Math.max(...ds) < RAIO && !(f.not && grauAoLado)) pena += 25; // fora do ciclo lê melhor, no sentido do raio
          if (Math.min(...ds) > RAIO && f.not && grauAoLado) pena += 60; // nos notáveis, com o grau do ponto ao lado, o "P" vai para dentro
          if (!melhor || pena < melhor.pena) melhor = { pena, xa, by };
        }
      }
      tP.setAttribute('text-anchor', 'start'); tP.setAttribute('x', melhor.xa); tP.setAttribute('y', melhor.by);
    }
    function des() {
      const n = ((ang % 360) + 360) % 360, c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), x = C.x + RAIO * c, y = C.y - RAIO * s, q = Math.min(3, Math.floor(n / 90)), noEixo = Math.abs(n / 90 - Math.round(n / 90)) < 0.004;
      host.dataset.cena = cenaAt;
      const rx = C.x + (x - C.x) * kR, ry = C.y + (y - C.y) * kR;
      P.setAttribute('cx', rx); P.setAttribute('cy', ry); P.setAttribute('r', 8 * Math.min(1, kR * 2.5)); P.style.opacity = kR > 0 ? 1 : 0;
      linha(raio, C.x, C.y, rx, ry); raio.style.opacity = kR > 0 ? 1 : 0;
      poeUm(c, s); mostra(tUm, f.tri); tUm.style.opacity = kF;
      poeP(x, y, c, s); tP.style.opacity = kR >= 1 ? 1 : 0;
      arco.setAttribute('d', arcD(Math.abs(ang) >= 360 ? 359.99 * Math.sign(ang) : ang, f.compr ? RAIO : U)); mostra(arco, f.arco); arco.classList.toggle('grosso', !!f.compr); arco.style.opacity = kF;
      arcoR.setAttribute('d', arcD(180 / Math.PI, RAIO)); mostra(arcoR, f.rad1); arcoR.style.opacity = kF;
      [lcos, lsen, pj1, pj2].forEach((e) => mostra(e, f.proj)); lcos.style.opacity = kF; lsen.style.opacity = kF;
      linha(lcos, C.x, C.y, x, C.y); linha(lsen, f.tri ? x : C.x, C.y, f.tri ? x : C.x, y);
      linha(pj1, x, y, x, y + (C.y - y) * kP); linha(pj2, x, y, x + (C.x - x) * kP, y); mostra(pj1, f.proj && !f.tri); mostra(pj2, f.proj && !f.tri); pj1.style.opacity = kP > 0 ? 1 : 0; pj2.style.opacity = kP > 0 ? 1 : 0;
      tri.setAttribute('d', `M${C.x},${C.y} L${x},${C.y} L${x},${y} Z`); mostra(tri, f.tri); tri.style.opacity = kF;
      quad.forEach((p, k) => { mostra(p, f.quad); p.classList.toggle('on', k === q && !noEixo && kF >= 1); }); qRot.forEach((t) => { mostra(t, f.quad); t.style.opacity = kF; }); mostra(gNot, f.not); mostra(gNotT, f.not); gNot.style.opacity = kF; gNotT.style.opacity = kF;
      const al = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n, ex = C.x + RAIO * Math.cos(rad(al)), ey = C.y - RAIO * Math.sin(rad(al)), temEsp = !!f.esp && q > 0 && !noEixo;
      mostra(esp, temEsp); esp.style.opacity = kF; linha(espR, C.x, C.y, ex, ey); espP.setAttribute('cx', ex); espP.setAttribute('cy', ey); linha(espL, ex, ey, x, y);
      // os números (tabela, aria) saem do ângulo inteiro que a tabela mostra: o aluno confere na calculadora e bate
      const gr = Math.round(ang), g360 = ((gr % 360) + 360) % 360, cg = Math.cos(rad(gr)), sg = Math.sin(rad(gr));
      P.setAttribute('aria-valuemin', '0'); P.setAttribute('aria-valuemax', '360'); P.setAttribute('aria-valuenow', String(g360));
      const num = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
      P.setAttribute('aria-valuetext', `${String(gr).replace('-', '−')} graus, cosseno ${num(cg)}, seno ${num(sg)}`);
      const info = { graus: gr, g360, ang: gr, cos: cg, sen: sg, quadrante: noEixo ? 0 : q + 1, cena: cenaAt, flags: f, exato: exato(gr), pi: emPi(gr), espelho: temEsp ? Math.round(al) : null, pronto: !construindo };
      ouv.forEach((fn) => fn(info));
    }

    // ---------- construção com régua e compasso (cerca de 2,7s) ----------
    const T = 2.7, T_MEIO = 1.64; // em T_MEIO o compasso está a meio caminho (180°)
    function construcao(t) {
      const k = (a, b) => lim((t - a) / (b - a));
      const px = suave(k(.10, .46)), py = suave(k(.66, 1.0)), pc = suave(k(1.22, 2.06));
      eixoX.style.strokeDashoffset = 1 - px; eixoY.style.strokeDashoffset = 1 - py; circ.style.strokeDashoffset = 1 - pc;
      mostra(eixoX, px > 0); mostra(eixoY, py > 0); mostra(circ, pc > 0);
      setaX.style.opacity = px >= 1 ? 1 : 0; setaY.style.opacity = py >= 1 ? 1 : 0; tCos.style.opacity = k(.44, .56); tSen.style.opacity = k(.98, 1.1);
      const ro = Math.min(k(0, .1), 1 - k(1.04, 1.16)), gira = suave(k(.5, .66)); regua.style.opacity = ro; mostra(regua, ro > 0);
      regua.comp(X1 + 14 + (RV - X1 - 14) * gira); regua.setAttribute('transform', `rotate(${-90 * gira} ${C.x} ${C.y})`);
      const lx = t > .08 && t < .5, ly = t >= .64 && t < 1.06; mostra(lapis.g, lx || ly);
      if (lx) lapis.poe(X0 + (X1 - X0) * px, C.y); else if (ly) lapis.poe(C.x, Y0 + (Y1 - Y0) * py);
      const co = Math.min(k(1.1, 1.22), 1 - k(2.06, 2.18)); gComp.style.opacity = co; mostra(gComp, co > 0); if (co > 0) poeCompasso(360 * pc);
      aDot.style.opacity = pc >= 1 ? 1 : 0; tA.style.opacity = k(2.06, 2.18); centro.style.opacity = t >= 1.0 ? 1 : 0;
      kR = suave(k(2.14, 2.34)); kP = suave(k(2.34, 2.6)); kF = k(2.5, 2.7); construindo = t < T;
    }
    function para() { cancelAnimationFrame(raf); clearTimeout(tmr); }
    function anima(ate, ms, fim) { cancelAnimationFrame(raf); const de = ang, t0 = performance.now(); if (reduz() || !ms) { ang = ate; des(); fim && fim(); return; }
      const passo = (t) => { const k = Math.min(1, (t - t0) / ms); ang = de + (ate - de) * suave(k); des(); if (k < 1) raf = requestAnimationFrame(passo); else fim && fim(); }; raf = requestAnimationFrame(passo); }
    function roteiro() { const r = ROT[cenaAt]; let i = 0; const prox = () => { if (i >= r.length) return; const [a, ms] = r[i++]; anima(a, ms, () => { tmr = setTimeout(prox, i === 1 ? 250 : 900); }); }; prox(); }
    function pronta(nome) { para(); cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt]; const r = ROT[cenaAt]; construcao(T); ang = r[r.length - 1][0]; des(); return api; }
    // toca(nome): constrói com régua e compasso e depois roda o roteiro da cena. {meio: true} para no meio da construção.
    function toca(nome, o) {
      para(); cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt]; const r = ROT[cenaAt];
      if (o && o.meio) { ang = r[0][0]; construcao(T_MEIO); des(); return api; }
      if (reduz()) return pronta(nome);
      ang = r[0][0]; const t0 = performance.now();
      const passo = (t) => { const dt = (t - t0) / 1000; construcao(Math.min(dt, T)); des(); if (dt < T) raf = requestAnimationFrame(passo); else roteiro(); };
      construcao(0); des(); raf = requestAnimationFrame(passo); return api;
    }
    function termina() { if (construindo) { para(); construcao(T); } }
    function arrasta(ev) {
      const b = svg.getBoundingClientRect(), x = ev.clientX - b.left - C.x, y = C.y - (ev.clientY - b.top); let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
      for (const n of [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]) if (Math.abs(a - n) < 3) a = n;
      a = Math.round(a); para(); termina(); ang = a >= 360 ? 0 : a; des();
    }
    if (op.arrastar !== false) {
      let pega = false;
      svg.addEventListener('pointerdown', (e) => { const r = svg.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - C.x, e.clientY - r.top - C.y) > RAIO + 48) return; e.preventDefault(); P.focus({ preventScroll: true }); pega = true; try { svg.setPointerCapture(e.pointerId); } catch (er) {} arrasta(e); });
      svg.addEventListener('pointermove', (e) => pega && arrasta(e)); svg.addEventListener('pointerup', () => { pega = false; }); svg.addEventListener('pointercancel', () => { pega = false; });
      P.setAttribute('tabindex', '0'); P.setAttribute('role', 'slider'); P.setAttribute('aria-label', 'Ângulo do ponto P');
      // padrão de controle deslizante: → e ↑ aumentam 5°, ← e ↓ diminuem 5°; Home vai a 0° e End a 355°
      P.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key], fixo = { Home: 0, End: 355 }[e.key];
        if (!d && fixo == null) return; e.preventDefault(); e.stopPropagation(); para(); termina(); ang = fixo != null ? fixo : Math.round(ang / 5) * 5 + d; des();
      });
    }
    const api = { toca, pronta, angulo: (gr, ms) => { para(); termina(); anima(gr, ms || 0); return api; }, aoMudar: (fn) => { ouv.push(fn); return api; }, para, valor: () => ang, cena: () => cenaAt, cenas: Object.keys(FLAGS), R };
    pronta(op.cena || 'livre'); return api;
  }

  // ====================== BARRA DE FRAÇÕES NA GRADE (tópico "Frações e decimais") ======================
  // 1 inteiro = 12 quadros de largura; cada quadro é 1 parte. 1/2 = 6 partes, 1/3 = 4, 1/4 = 3; 1/2 + 1/3 = 10 partes = 5/6.
  // Linhas (a partir de l0): inteiro [0,2] · 1/2 [2,4] · 1/3 [4,6] · 1/4 [6,8] · soma [9,11]. Cada barra tem 2 pautas de altura
  // e a linha do meio é a linha onde a fração do rótulo senta.
  function barra(host, op) {
    const X = op.x0 * U, L12 = 12 * U, yy = (k) => (op.l0 + k) * U, LW = op.cols * U, LH = op.rows * U, rot = op.rotulos || {};
    host.querySelectorAll('svg').forEach((s) => s.remove());
    const svg = mk('svg', { width: LW, height: LH, viewBox: `0 0 ${LW} ${LH}`, role: 'img', 'aria-label': 'Barra de 1 inteiro dividida em 12 partes iguais. A metade ocupa 6 partes, um terço ocupa 4 partes e um quarto ocupa 3 partes. A metade mais um terço ocupam 10 das 12 partes, que é cinco sextos.' });
    host.insertBefore(svg, host.firstChild);
    const defs = mk('defs', {}, svg), id = 'risco' + Math.random().toString(36).slice(2, 7), pat = mk('pattern', { id, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    mk('line', { x1: 0, y1: 0, x2: 0, y2: 6, class: 'g-risco' }, pat);
    const g = mk('g', { transform: 'translate(.5 .5)' }, svg);
    const divs = (y, den, cls) => { const gg = mk('g', {}, g); for (let i = 1; i < den; i++) mk('line', { x1: X + i * L12 / den, y1: y, x2: X + i * L12 / den, y2: y + 2 * U, class: cls || 'g-div' }, gg); return gg; };
    // inteiro
    const uBorda = mk('path', { d: `M${X},${yy(0)} h${L12} v${2 * U} h${-L12} Z`, class: 'g-borda', pathLength: 1 }, g); uBorda.style.strokeDasharray = 1;
    const uDiv = divs(yy(0), 12);
    // metade, terço e quarto: a fila inteira em traço leve, com as divisões da fração, e a 1.ª peça pintada
    const fila = (k, den, n, cls, risco) => { const gg = mk('g', {}, g); mk('rect', { x: X, y: yy(k), width: L12, height: 2 * U, class: 'g-fila' }, gg); const dv = divs(yy(k), den); gg.appendChild(dv);
      const pc = mk('rect', { x: X, y: yy(k), width: n * U, height: 2 * U, class: cls }, gg); const rs = risco ? mk('rect', { x: X, y: yy(k), width: n * U, height: 2 * U, fill: `url(#${id})`, stroke: 'none' }, gg) : null; return { gg, pc, rs, n }; };
    const fa = fila(2, 2, 6, 'g-a'), fb = fila(4, 3, 4, 'g-b', true), fc = fila(6, 4, 3, 'g-c');
    // soma: as duas peças lado a lado, em cima das 12 partes
    const gs = mk('g', {}, g); mk('rect', { x: X, y: yy(9), width: L12, height: 2 * U, class: 'g-fila' }, gs); gs.appendChild(divs(yy(9), 12));
    const sa = mk('rect', { x: X, y: yy(9), width: 6 * U, height: 2 * U, class: 'g-a' }, g), sb = mk('rect', { x: X + 6 * U, y: yy(9), width: 4 * U, height: 2 * U, class: 'g-b' }, g), sbr = mk('rect', { x: X + 6 * U, y: yy(9), width: 4 * U, height: 2 * U, fill: `url(#${id})`, stroke: 'none' }, g);
    const sBorda = mk('rect', { x: X, y: yy(9), width: L12, height: 2 * U, class: 'g-borda' }, g);
    const gInst = mk('g', { class: 'f-inst', transform: 'translate(.5 .5)', 'aria-hidden': 'true' }, svg), regua = fazRegua(gInst, X - 14, X + L12 + 14, yy(0)), lapis = fazLapis(gInst);
    const op1 = (els, v) => (els || []).forEach((e) => { e.style.opacity = v; });
    let raf = 0; const T = 2.7, T_MEIO = 1.32;
    function construcao(t) {
      const k = (a, b) => lim((t - a) / (b - a));
      const pu = suave(k(.08, .5)); uBorda.style.strokeDashoffset = 1 - pu; mostra(uBorda, pu > 0);
      const ro = Math.min(k(0, .08), 1 - k(.5, .6)); regua.style.opacity = ro; mostra(regua, ro > 0);
      const lp = t > .06 && t < .3; mostra(lapis.g, lp); if (lp) lapis.poe(X + L12 * lim(pu * 3.6), yy(0));
      [...uDiv.children].forEach((ln, i) => { ln.style.opacity = k(.5 + i * .022, .56 + i * .022); }); op1(rot.u, k(.6, .8));
      [[fa, .8, rot.a], [fb, 1.15, rot.b], [fc, 1.5, rot.c]].forEach(([fl, t0, r]) => { fl.gg.style.opacity = k(t0, t0 + .1); const w = suave(k(t0 + .08, t0 + .33)) * fl.n * U; fl.pc.setAttribute('width', w); if (fl.rs) fl.rs.setAttribute('width', w); op1(r, k(t0 + .05, t0 + .25)); });
      gs.style.opacity = k(1.85, 2.0); sBorda.style.opacity = k(1.85, 2.0); op1(rot.s, k(1.9, 2.1));
      const ma = suave(k(2.0, 2.3)), mb = suave(k(2.24, 2.54));
      sa.style.opacity = ma > 0 ? 1 : 0; sa.setAttribute('y', yy(2) + (yy(9) - yy(2)) * ma);
      [sb, sbr].forEach((e) => { e.style.opacity = mb > 0 ? 1 : 0; e.setAttribute('y', yy(4) + (yy(9) - yy(4)) * mb); e.setAttribute('x', X + 6 * U * mb); });
      op1(rot.fim, k(2.5, 2.7));
    }
    function toca(o) { cancelAnimationFrame(raf); if (o && o.meio) { construcao(T_MEIO); return api; } if (reduz()) { construcao(T); return api; }
      const t0 = performance.now(); const passo = (t) => { const dt = (t - t0) / 1000; construcao(Math.min(dt, T)); if (dt < T) raf = requestAnimationFrame(passo); }; construcao(0); raf = requestAnimationFrame(passo); return api; }
    const api = { toca, pronta: () => { cancelAnimationFrame(raf); construcao(T); return api; }, para: () => cancelAnimationFrame(raf) };
    construcao(T); return api;
  }

  window.Figura = { ciclo, barra, exato, emPi };
})();

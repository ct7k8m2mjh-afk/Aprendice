// Figura do ciclo trigonométrico do Modelo 1 (caderno de espiral). Cópia adaptada de ../comum/ciclo.js:
// - 1 unidade do desenho = 1 px da tela (o viewBox tem o tamanho da caixa), para os rótulos poderem sentar na pauta;
// - TODO rótulo (sen, cos, A, P, 1, quadrantes, ângulos notáveis) tem a linha de base numa linha da folha: o motor recebe
//   as posições das linhas (op.linhas) e prende cada rótulo à linha mais próxima; quem se mexe (P, 1) pula de linha em linha;
// - a legenda (ângulo, cos, sen...) não é desenhada aqui: aoMudar entrega as frases (as mesmas do motor comum) e a página
//   escreve cada uma numa linha.
// Uso: const c = Ciclo.cria(caixa, {linhas: () => [y...], arrastar: true}); c.cena('reducao'); c.aoMudar(fn); c.toca();
// Correção 1 (20/12/2026): "P" e "1" procuram uma linha onde não cobrem outro rótulo nem traço (A6); perto de um ângulo
// notável, o rótulo dele sai e o "P" entra; na cena dos notáveis o ciclo reserva a largura dos rótulos (M1); as setas do
// teclado ficam entre 0° e 359° (M8); arrastar não seleciona texto (M7); a raiz da legenda é desenhada (M5).
// Correção 2 (20/12/2026, revisão r2): nome dos quadrantes nos cantos, fora do ciclo (M8); o "1" não encosta na circunferência
// (M7); sem tracejado por cima do seno no triângulo (B4); → e ↑ aumentam o ângulo (B5); legendas sem "=" ou "+ N°" partidos (B2).
(function () {
  const NS = 'http://www.w3.org/2000/svg', rad = (g) => g * Math.PI / 180;
  const mk = (t, a, pai) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (pai) pai.appendChild(e); return e; };
  const NOT = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };
  // fração sempre empilhada (numerador, barra, denominador)
  const frac = (a, b) => `<span class="fr" data-frac><span><span class="fr-i">${a}</span></span><span>${b}</span></span>`;
  // a raiz é desenhada (traço por cima), como na tabela: nenhuma fonte do site tem o "√"
  const raiz = (t) => t.replace(/√(\d+)/g, (_, d) => (window.R ? window.R(d) : '√' + d));
  const fr = (s) => { if (!s.includes('/')) return raiz(s); const m = s[0] === '−', [a, b] = (m ? s.slice(1) : s).split('/'); return (m ? '−' : '') + frac(raiz(a), b); };
  function exato(g) { // [cos, sen] exatos para múltiplos de 30 e 45, senão null
    const n = ((g % 360) + 360) % 360, q = Math.floor(n / 90), esp = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n;
    if (!(esp in NOT)) return null; const [c, s] = NOT[esp], neg = (v, m) => (m && v !== '0' ? '−' : '') + v;
    return [neg(c, n > 90 && n < 270), neg(s, n > 180 && n < 360)];
  }
  function emPi(g) { const m = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' }; return m[g] || null; }
  const FLAGS = { giro: { arco: 1 }, radiano: { arco: 1, rad1: 1 }, arco: { arco: 1, compr: 1 }, quadrantes: { quad: 1, arco: 1 }, coordenadas: { proj: 1, tri: 1, arco: 1, vals: 1 }, sinais: { proj: 1, quad: 1, sinal: 1, vals: 1 }, notaveis: { proj: 1, not: 1, vals: 1 }, reducao: { proj: 1, esp: 1, vals: 1, arco: 1 }, voltas: { arco: 1, voltas: 1, vals: 1, proj: 1 }, pitagoras: { tri: 1, proj: 1, pit: 1, vals: 1 }, livre: { proj: 1, arco: 1, vals: 1, tri: 1 } };
  const ROT = { giro: [[0, 0], [150, 1600], [210, 1100], [330, 1200]], radiano: [[0, 0], [57.3, 1800]], arco: [[0, 0], [120, 1800]], quadrantes: [[20, 0], [110, 900], [200, 900], [290, 900]], coordenadas: [[0, 0], [50, 1400]], sinais: [[40, 0], [140, 1000], [220, 1000], [320, 1000]], notaveis: [[0, 0], [30, 800], [45, 700], [60, 700]], reducao: [[30, 0], [150, 1300], [210, 1100], [300, 1300]], voltas: [[0, 0], [1110, 4200]], pitagoras: [[0, 0], [143, 1800]], livre: [[40, 0]] };

  function cria(el, op = {}) {
    el.innerHTML = '';
    const W = Math.round(el.clientWidth), H = Math.round(el.clientHeight);
    const LIN = (op.linhas ? op.linhas() : []).filter((y) => y > 8 && y < H - 2).sort((a, b) => a - b);
    const perto = (y) => LIN.length ? LIN.reduce((m, v) => (Math.abs(v - y) < Math.abs(m - y) ? v : m), LIN[0]) : y;
    // geometria: o maior raio que cabe; o eixo horizontal fica 15 px acima de uma linha (o rótulo "A" senta logo abaixo dele).
    // Margens: à esquerda 20 px, à direita 38 px ("cos", "A"); com os notáveis, 38 e 44 px (os rótulos "180°", "0°" ficam por fora).
    const NOTV = op.cena === 'notaveis', ML = NOTV ? 38 : 20, MR = NOTV ? 44 : 38;
    let R = Math.floor(Math.min((W - ML - MR) / 2, (H - 58) / 2));
    let cy = H / 2;
    for (let t = 0; t < 40; t++) {
      const cand = LIN.map((y) => y - 15).filter((y) => y >= R + 36 && y <= H - R - 20);
      if (cand.length) { cy = cand.reduce((m, v) => (Math.abs(v - (H / 2 + 6)) < Math.abs(m - (H / 2 + 6)) ? v : m), cand[0]); break; }
      R -= 3;
    }
    const cx = Math.round(ML + R + Math.max(0, (W - ML - MR - 2 * R) / 2));
    const svg = mk('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Ciclo trigonométrico' }, el);
    const g0 = mk('g', {}, svg);
    const quad = [0, 1, 2, 3].map((q) => mk('path', { d: `M${cx},${cy} L${cx + R * Math.cos(rad(q * 90))},${cy - R * Math.sin(rad(q * 90))} A${R},${R} 0 0 0 ${cx + R * Math.cos(rad(q * 90 + 90))},${cy - R * Math.sin(rad(q * 90 + 90))} Z`, class: 'c-quad' }, g0));
    // rótulos fixos, cada um numa linha da folha
    const ySen = LIN.filter((y) => y <= cy - R - 5).pop() ?? (cy - R - 8), yCos = cy - 15, yA = cy + 15, yTopo = Math.min(cy - R - 14, ySen - 1);
    mk('line', { x1: cx - R - 16, y1: cy, x2: cx + R + 18, y2: cy, class: 'c-eixo' }, g0);
    mk('line', { x1: cx, y1: yTopo, x2: cx, y2: cy + R + 16, class: 'c-eixo' }, g0);
    mk('circle', { cx, cy, r: R, class: 'c-circ' }, g0);
    const tx = (x, y, t, cl, anc) => { const e = mk('text', { x, y, class: 'c-t ' + (cl || ''), 'text-anchor': anc || 'start' }, svg); e.textContent = t; return e; };
    const rotCos = tx(cx + R + 7, yCos, 'cos', 'c-cos'), rotSen = tx(cx + 8, ySen, 'sen', 'c-sen');
    // nome dos quadrantes nos cantos, fora do ciclo e longe do raio (DESIGN.md, figura do livro) (r2-M8): em cada canto, a linha
    // da folha mais perto do canto em que o rótulo fica inteiro por fora da circunferência, dentro da etiqueta e longe dos outros rótulos
    const qRot = ['1.º', '2.º', '3.º', '4.º'].map((t) => tx(0, 0, t, 'c-q', 'middle'));
    // ângulos notáveis: um ponto em cada um; rótulo (preso à linha) nos do 1.º quadrante e nos eixos
    const gNot = mk('g', { class: 'c-not' }, svg);
    [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330].forEach((a) => mk('circle', { cx: cx + R * Math.cos(rad(a)), cy: cy - R * Math.sin(rad(a)), r: 3 }, gNot));
    const rotNot = {};
    (function rotulosNotaveis() {
      const poe = (a, x, y, anc) => { if (x < 4 || x > W - 4 || y > H - 2 || y < 10) return; const t = mk('text', { x, y, class: 'c-t c-n', 'text-anchor': anc }, gNot); t.textContent = a + '°'; rotNot[a] = t;
        // nunca fora da etiqueta: se o rótulo passar da borda, entra o que passou
        const bb = t.getBBox(); if (bb.x < 3) t.setAttribute('x', x + 3 - bb.x); else if (bb.x + bb.width > W - 3) t.setAttribute('x', x - (bb.x + bb.width - W + 3));
        // nem embaixo da fita do canto: passa para depois dela
        const b2 = t.getBBox(); if (b2.x < 40 && b2.y < 24) t.setAttribute('x', +t.getAttribute('x') + (40 - b2.x)); };
      // em cada quarto, os três ângulos ocupam três linhas seguidas, da mais próxima do eixo para fora; o rótulo fica por fora da circunferência
      [[[30, 45, 60], 1, -1], [[150, 135, 120], -1, -1], [[210, 225, 240], -1, 1], [[330, 315, 300], 1, 1]].forEach(([angs, lado, sentido]) => {
        let ult = null;
        angs.forEach((a) => {
          const py = cy - R * Math.sin(rad(a)); let yb = perto(py + (sentido < 0 ? -2 : 13));
          if (sentido < 0) { yb = Math.min(yb, yCos - 30); if (ult != null && yb >= ult) yb = ult - 30; } else { yb = Math.max(yb, yA + 30); if (ult != null && yb <= ult) yb = ult + 30; }
          ult = yb; const yc = yb - 5, dy = Math.abs(yc - cy), fora = dy < R + 9 ? Math.sqrt((R + 9) * (R + 9) - dy * dy) : 0, px = cx + R * Math.cos(rad(a));
          poe(a, lado > 0 ? Math.max(cx + fora + 3, px + 5) : Math.min(cx - fora - 3, px - 5), yb, lado > 0 ? 'start' : 'end');
        });
      });
      poe(180, cx - R - 6, yCos, 'end'); poe(270, cx - 8, perto(cy + R + 17), 'end'); poe(90, cx - 8, ySen, 'end'); poe(0, cx + R + 22, yA, 'start');
    })();
    const arco = mk('path', { class: 'c-arco' }, svg), arcoR = mk('path', { class: 'c-arco c-arcoR' }, svg);
    const esp = mk('g', { class: 'c-esp' }, svg), espR = mk('line', {}, esp), espP = mk('circle', { r: 5 }, esp), espL = mk('line', { class: 'c-liga' }, esp);
    const tri = mk('path', { class: 'c-tri' }, svg);
    const lcos = mk('line', { class: 'c-lcos' }, svg), lsen = mk('line', { class: 'c-lsen' }, svg), raio = mk('line', { class: 'c-raio' }, svg);
    const pj1 = mk('line', { class: 'c-pj' }, svg), pj2 = mk('line', { class: 'c-pj' }, svg);
    mk('circle', { cx: cx + R, cy, r: 4, class: 'c-A' }, svg); const rotA = tx(cx + R + 7, yA, 'A', 'c-n');
    const P = mk('circle', { r: 8, class: 'c-P' }, svg), rotP = tx(0, 0, 'P', 'c-rp', 'middle'), um = tx(0, 0, '1', 'c-um', 'middle');
    let ang = 40, cenaAt = 'livre', raf = 0, tmo = 0, ouv = [], f = {};
    // caixas dos rótulos e teste de choque (unidades do desenho = px)
    const caixa = (t) => { if (!t || t.style.display === 'none' || t.parentNode.style.display === 'none' || !t.textContent) return null; const b = t.getBBox(); return { x: b.x, y: b.y + 2, w: b.width, h: b.height - 4 }; };
    const bate = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
    const cruza = (bx, x1, y1, x2, y2, m) => { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.ceil(L / 2)); for (let i = 0; i <= n; i++) { const px = x1 + (x2 - x1) * i / n, py = y1 + (y2 - y1) * i / n; if (px > bx.x - m && px < bx.x + bx.w + m && py > bx.y - m && py < bx.y + bx.h + m) return true; } return false; };
    // a fita da etiqueta prende o canto de cima, à esquerda: ninguém senta ali
    const FITA = { x: -20, y: -30, w: 58, h: 52 };
    const dentro = (bx) => bx.x >= 3 && bx.x + bx.w <= W - 3 && bx.y >= 1 && bx.y + bx.h <= H - 1;
    // distância do centro do ciclo ao ponto mais perto e ao mais longe de uma caixa
    const dist = (bx) => { const dx = Math.max(bx.x - cx, 0, cx - bx.x - bx.w), dy = Math.max(bx.y - cy, 0, cy - bx.y - bx.h);
      return { min: Math.hypot(dx, dy), max: Math.max(...[[bx.x, bx.y], [bx.x + bx.w, bx.y], [bx.x, bx.y + bx.h], [bx.x + bx.w, bx.y + bx.h]].map(([x, y]) => Math.hypot(x - cx, y - cy))) }; };
    // a caixa não encosta na circunferência: fica inteira por dentro ou por fora, com folga de `m` px (meia letra)
    const longeDoCirc = (bx, m) => { const d = dist(bx); return d.max < R - m || d.min > R + m; };
    (function cantos() {
      const eixosQ = (bx) => (bx.y < cy + 3 && bx.y + bx.h > cy - 3) || (bx.x < cx + 3 && bx.x + bx.w > cx - 3);
      const fixosQ = [rotCos, rotSen].map((t) => { const b = t.getBBox(); return { x: b.x, y: b.y + 2, w: b.width, h: b.height - 4 }; }).concat([{ x: -20, y: -30, w: 58, h: 52 }]);
      const postos = [];
      qRot.forEach((t, q) => {
        const sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? -1 : 1, ix = cx + sx * R * 0.93, iy = cy + sy * R * 0.93; let melhor = null;
        for (const yb of LIN) for (const dx of [8, 0, 16, -8, 24]) {
          t.setAttribute('text-anchor', sx > 0 ? 'end' : 'start'); t.setAttribute('x', cx + sx * (R + dx)); t.setAttribute('y', yb);
          const b0 = t.getBBox(), bx = { x: b0.x, y: b0.y + 2, w: b0.width, h: b0.height - 4 };
          if (!dentro(bx) || dist(bx).min < R + 5 || eixosQ(bx) || fixosQ.concat(postos).some((o) => bate(bx, o, 5))) continue;
          const custo = Math.hypot(bx.x + bx.w / 2 - ix, bx.y + bx.h / 2 - iy);
          if (!melhor || custo < melhor.custo) melhor = { custo, x: t.getAttribute('x'), y: yb, a: t.getAttribute('text-anchor'), bx };
        }
        if (melhor) { t.setAttribute('x', melhor.x); t.setAttribute('y', melhor.y); t.setAttribute('text-anchor', melhor.a); postos.push(melhor.bx); }
        else { t.setAttribute('text-anchor', 'middle'); t.setAttribute('x', ix); t.setAttribute('y', perto(iy + 5)); }
      });
    })();
    function arcD(a, r) { const n = Math.min(Math.abs(a), 359.99) * Math.sign(a || 1), x = cx + r * Math.cos(rad(n)), y = cy - r * Math.sin(rad(n)); return `M${cx + r},${cy} A${r},${r} 0 ${Math.abs(n) > 180 ? 1 : 0} ${n > 0 ? 0 : 1} ${x},${y}`; }
    const sh0 = (e, on) => { e.style.display = on ? '' : 'none'; };
    function des() {
      const n = ((ang % 360) + 360) % 360, c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), x = cx + R * c, y = cy - R * s, q = Math.min(3, Math.floor(n / 90)), noEixo = Math.abs(n / 90 - Math.round(n / 90)) < 0.004;
      el.dataset.cena = cenaAt; P.setAttribute('cx', x); P.setAttribute('cy', y);
      // nos ângulos notáveis, o rótulo do próprio ângulo faz as vezes do "P"; perto de um notável (até 12°), o rótulo dele sai e o "P" entra
      const gn = Math.round(n), emNot = f.not && rotNot[gn] && Math.abs(n - gn) < 0.5; rotP.style.display = emNot ? 'none' : '';
      let viz = null; if (f.not && !emNot) for (const k in rotNot) { const dd = Math.abs((((n - k) % 360) + 540) % 360 - 180); if (dd < 12 && (!viz || dd < viz.d)) viz = { k: +k, d: dd }; }
      for (const k in rotNot) { rotNot[k].classList.toggle('aqui', emNot && +k === gn); rotNot[k].style.display = viz && viz.k === +k ? 'none' : ''; }
      raio.setAttribute('x1', cx); raio.setAttribute('y1', cy); raio.setAttribute('x2', x); raio.setAttribute('y2', y);
      sh0(gNot, f.not);
      // rótulos dos quadrantes: parados nos cantos, fora do ciclo (o raio e as projeções ficam sempre por dentro)
      qRot.forEach((t, k) => { sh0(t, f.quad); t.classList.toggle('on', !!f.quad && k === q && !noEixo); });
      // os outros rótulos, para "P" e "1" não caírem em cima deles
      const fixos = [rotCos, rotSen, rotA].concat(qRot, Object.values(rotNot)).map(caixa).filter(Boolean).concat([FITA]);
      const eixos = (bx, m) => cruza(bx, cx - R - 16, cy, cx + R + 18, cy, m) || cruza(bx, cx, yTopo, cx, cy + R + 16, m);
      // rótulo "P": numa linha da folha, por fora da circunferência; entre as posições livres, a mais perto do ponto
      if (!emNot) {
        const cands = [];
        for (const yb of LIN) { if (Math.abs(yb - 5 - y) > 52) continue; const dy = Math.abs(yb - 5 - cy), fora = dy < R + 13 ? Math.sqrt((R + 13) * (R + 13) - dy * dy) : 0;
          for (const lado of (Math.abs(c) < 0.3 ? [c >= 0 ? 1 : -1, c >= 0 ? -1 : 1] : [c >= 0 ? 1 : -1])) for (const mais of [0, 12, 24, 36]) {
            const px = lado > 0 ? Math.max(cx + fora + 4, x + 6) + mais : Math.min(cx - fora - 4, x - 6) - mais;
            cands.push({ px, yb, custo: Math.hypot(px - x, yb - 5 - y) + mais * 0.6 + (lado * c < 0 ? 18 : 0) }); } }
        cands.sort((a, b) => a.custo - b.custo); const pto = { x: x - 10, y: y - 10, w: 20, h: 20 }; let ok = null;
        for (const k of cands) { rotP.setAttribute('x', k.px); rotP.setAttribute('y', k.yb); const bx = caixa(rotP); if (!dentro(bx) || bate(bx, pto, 1) || fixos.some((o) => bate(bx, o, 7)) || eixos(bx, 2)) continue; ok = k; break; }
        if (!ok && cands.length) { rotP.setAttribute('x', Math.max(8, Math.min(W - 8, cands[0].px))); rotP.setAttribute('y', cands[0].yb); }
      }
      // rótulo "1" (o raio): ao lado do raio, numa linha; não cobre o seno, o cosseno, os eixos nem outro rótulo (A6)
      um.style.display = f.tri ? '' : 'none';
      if (f.tri) {
        const obst = fixos.concat([caixa(rotP)].filter(Boolean)), segs = [[cx, cy, x, y], [x, cy, x, y], [cx, cy, x, cy]];
        let ok = false;
        // nem encosta na circunferência (r2-M7): a caixa fica a meia letra (5 px) do traço, por dentro ou por fora
        const tenta = (folgaC) => { for (const t of [0.5, 0.6, 0.4, 0.7, 0.32, 0.8, 0.25, 0.9]) for (const lado of [1, -1]) for (const d of [13, 19, 25]) {
          const mx = cx + t * R * c - lado * d * s, my = cy - t * R * s - lado * d * c, yb = perto(my + 5);
          um.setAttribute('x', mx); um.setAttribute('y', yb); const bx = caixa(um);
          if (!dentro(bx) || !longeDoCirc(bx, folgaC) || obst.some((o) => bate(bx, o, 2)) || segs.some((g) => cruza(bx, g[0], g[1], g[2], g[3], 2.5)) || eixos(bx, 1.5)) continue;
          return true; } return false; };
        ok = tenta(5) || tenta(2.5);
        if (!ok) { const nx = cx + R * c / 2 - 13 * s, ny = cy - R * s / 2 - 13 * c; um.setAttribute('x', nx); um.setAttribute('y', perto(ny + 5)); }
      }
      arco.setAttribute('d', arcD(Math.abs(ang) >= 360 ? 359.99 * Math.sign(ang) : ang, f.compr ? R : Math.max(20, R * 0.23))); arco.style.display = f.arco ? '' : 'none'; arco.classList.toggle('c-grosso', !!f.compr);
      arcoR.setAttribute('d', arcD(180 / Math.PI, R)); arcoR.style.display = f.rad1 ? '' : 'none';
      const sh = sh0;
      [lcos, lsen, pj1, pj2].forEach((e) => sh(e, f.proj));
      lcos.setAttribute('x1', cx); lcos.setAttribute('y1', cy); lcos.setAttribute('x2', x); lcos.setAttribute('y2', cy);
      lsen.setAttribute('x1', f.tri ? x : cx); lsen.setAttribute('y1', cy); lsen.setAttribute('x2', f.tri ? x : cx); lsen.setAttribute('y2', y);
      // com o triângulo, o próprio traço do seno é a projeção de P: o tracejado não passa por cima dele (r2-B4)
      pj1.setAttribute('x1', x); pj1.setAttribute('y1', y); pj1.setAttribute('x2', x); pj1.setAttribute('y2', cy); pj2.setAttribute('x1', x); pj2.setAttribute('y1', y); pj2.setAttribute('x2', cx); pj2.setAttribute('y2', y); sh(pj1, f.proj && !f.tri); sh(pj2, f.proj && !f.tri);
      tri.setAttribute('d', `M${cx},${cy} L${x},${cy} L${x},${y} Z`); sh(tri, f.tri);
      quad.forEach((p, k) => { sh(p, f.quad); p.classList.toggle('on', k === q && !noEixo); });
      const al = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n, ex = cx + R * Math.cos(rad(al)), ey = cy - R * Math.sin(rad(al));
      sh(esp, f.esp && q > 0 && !noEixo); espR.setAttribute('x1', cx); espR.setAttribute('y1', cy); espR.setAttribute('x2', ex); espR.setAttribute('y2', ey); espP.setAttribute('cx', ex); espP.setAttribute('cy', ey); espL.setAttribute('x1', ex); espL.setAttribute('y1', ey); espL.setAttribute('x2', x); espL.setAttribute('y2', y);
      // legenda: as mesmas frases do motor comum, uma por linha
      const g = Math.round(ang), e = exato(g), pi = emPi(g), gt = String(g).replace('-', '−'), gm = gt.replace(/(\d)(?=(\d{3})+$)/, '$1\u00A0'), g360 = ((g % 360) + 360) % 360, num = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
      const sg = (v) => Math.abs(v) < 0.0005 ? '0' : v > 0 ? '+' : '−';
      const leg = [{ k: 'ang', h: `<b>${gm}°</b>` }]; /* o milhar como no texto: "1 110°" (r3-B4) */ if (pi) leg.push({ k: 'v', h: `= <b>${fr(pi)}</b> rad` });
      // quebra só antes de um "=" ou do "≈" (r2-B2: o "=" não fica pendurado no fim da linha)
      if (f.rad1) leg.push({ k: 'v', h: `<span class="nw">arco destacado</span> <span class="nw">= 1&nbsp;raio</span> <span class="nw">= <b>1&nbsp;rad</b></span> <span class="nw">≈&nbsp;57,3°</span>` });
      if (f.compr) leg.push({ k: 'v', h: `arco = <b>${num(rad(Math.abs(ang)))}</b> raio(s)` });
      // "+ 30°" nunca se parte (r2-B2); "3 volta(s) inteira(s)" também não (r3-B4): a única quebra fica antes do "+"
      if (f.voltas) leg.push({ k: 'v', h: g < 0 ? `termina no mesmo ponto que <b>${g360}°</b>` : `<span class="nw">${Math.floor(g / 360)}&nbsp;volta(s) inteira(s)</span> <span class="nw">+&nbsp;<b>${g360}°</b></span>` });
      if (f.esp && q > 0 && !noEixo) leg.push({ k: 'v', h: `<span class="nw">ângulo espelho: <b>${Math.round(al)}°</b></span>` });
      if (f.vals) { leg.push({ k: 'v c-cos', h: `cos = <b>${e ? fr(e[0]) : num(c)}</b>${f.sinal ? ` (${sg(c)})` : ''}` }); leg.push({ k: 'v c-sen', h: `sen = <b>${e ? fr(e[1]) : num(s)}</b>${f.sinal ? ` (${sg(s)})` : ''}` }); }
      if (f.sinal) leg.push({ k: 'v', h: `tg: <b>${Math.abs(c) < 0.0005 ? 'não existe' : sg(s / c)}</b>` });
      // a igualdade só quebra antes de um "=" (r2-B2)
      if (f.pit) leg.push({ k: 'v', h: `<span class="nw">sen² + cos²</span> <span class="nw">= ${num(s * s)} + ${num(c * c)}</span> <span class="nw">= <b>1</b></span>` });
      P.setAttribute('aria-valuemin', '0'); P.setAttribute('aria-valuemax', '360'); P.setAttribute('aria-valuenow', String(g360)); P.setAttribute('aria-valuetext', `${gt} graus, cosseno ${num(c)}, seno ${num(s)}`);
      ouv.forEach((fn) => fn({ graus: g, cos: c, sen: s, quadrante: noEixo ? 0 : q + 1, cena: cenaAt, legenda: leg }));
    }
    function anima(ate, ms, fim) { cancelAnimationFrame(raf); const de = ang, t0 = performance.now(); if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ms) { ang = ate; des(); fim && fim(); return; }
      const passo = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ang = de + (ate - de) * e; des(); if (k < 1) raf = requestAnimationFrame(passo); else fim && fim(); }; raf = requestAnimationFrame(passo); }
    function cena(nome, semTocar) { cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt]; const r = ROT[cenaAt]; let i = 0; cancelAnimationFrame(raf); clearTimeout(tmo);
      if (semTocar || matchMedia('(prefers-reduced-motion: reduce)').matches) { ang = r[r.length - 1][0]; des(); return api; }
      const prox = () => { if (i >= r.length) return; const [a, ms] = r[i++]; anima(a, ms, () => { tmo = setTimeout(prox, i === 1 ? 250 : 900); }); }; prox(); return api; }
    function arrasta(ev) { const b = svg.getBoundingClientRect(), k = W / b.width, x = (ev.clientX - b.left) * k - cx, y = cy - (ev.clientY - b.top) * k; let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
      for (const n of [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]) if (Math.abs(a - n) < 3) a = n; cancelAnimationFrame(raf); clearTimeout(tmo); ang = a === 360 ? 0 : a; des(); }
    if (op.arrastar !== false) { let pega = false; el.classList.add('arr');
      svg.addEventListener('pointerdown', (e) => { e.preventDefault(); pega = true; svg.setPointerCapture(e.pointerId); arrasta(e); }); svg.addEventListener('pointermove', (e) => pega && arrasta(e)); svg.addEventListener('pointerup', () => { pega = false; }); svg.addEventListener('pointercancel', () => { pega = false; });
      P.setAttribute('tabindex', '0'); P.setAttribute('role', 'slider'); P.setAttribute('aria-label', 'Ângulo'); P.addEventListener('keydown', (e) => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; /* → e ↑ aumentam, como num controle deslizante (r2-B5) */ if (d) { e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(raf); clearTimeout(tmo); ang = Math.round(ang / 5) * 5 + d; if (cenaAt !== 'voltas') ang = ((ang % 360) + 360) % 360; des(); } }); }
    const api = { cena, toca: () => cena(cenaAt), angulo: (g, ms) => { clearTimeout(tmo); anima(g, ms || 0); return api; }, aoMudar: (fn) => { ouv.push(fn); des(); return api; }, para: () => { cancelAnimationFrame(raf); clearTimeout(tmo); }, valor: () => ang, cenas: Object.keys(FLAGS), geo: { cx, cy, R, W, H } };
    cena(op.cena || 'livre', true); return api;
  }
  window.Ciclo = { cria, exato, emPi, frac };
})();

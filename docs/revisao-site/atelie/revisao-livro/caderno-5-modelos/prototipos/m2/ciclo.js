// Figura do ciclo trigonométrico NA PAUTA (Modelo 2, Fichário). Cópia alterada de ../comum/ciclo.js.
// O que mudou em relação ao motor comum:
// - 1 unidade do SVG = 1px da tela, e o alto do SVG é o alto de uma linha da folha (pauta de 32px, base a 22px);
// - o eixo do cosseno é uma linha da pauta; o raio vale 32·n − 16, para sobrar uma linha para "sen" acima do círculo;
// - todo rótulo (<text>) recebe o y de uma linha da pauta. "P" e o "1" do raio pulam de linha quando o ponto anda;
// - as leituras (ângulo, cos, sen) são linhas de texto da folha: embaixo da figura grande ou ao lado da pequena.
// Uso: const c = Ciclo.cria(el, {n: 4, lado: false, cena: 'coordenadas', linhasLeg: 1});  c.cena('reducao');  c.angulo(150, 800);
// Cenas (as mesmas): giro, radiano, arco, quadrantes, coordenadas, sinais, notaveis, reducao, voltas, pitagoras, livre.
// Correção 1 (revisão independente de 20/12/2026):
// - "P" nunca na linha do nome dos quadrantes (A3); nomes dos ângulos notáveis ao lado do próprio ponto, sem cair (A4, B11);
// - leitura ao lado da figura pequena quebra em pontos certos, sem passar da folha (A2); ≈ e √ desenhados, nunca na fonte do sistema (M6);
// - com "reduzir movimento" a cena vai direto ao fim (M1); a fila da cena sobrevive quando a figura é refeita (M2);
// - arrastar não seleciona texto (M3); anel de foco no ponto P (M9); → e ↑ aumentam o ângulo (B8).
// Correção 2 (rodada 2 da revisão):
// - ao lado da figura, cos e sen numa linha só (B13) e a leitura pula a linha do eixo, onde ficam "A" e "cos" (B12);
// - nomes dos quadrantes 13px fora do círculo, e o nome que fica sob o ponto P esmaece enquanto ele passa (B15).
(function () {
  const NS = 'http://www.w3.org/2000/svg', PA = 32, BASE = 22, rad = (g) => g * Math.PI / 180;
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk = (t, a, pai) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (pai) pai.appendChild(e); return e; };
  const NOT = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };
  // raiz com traço por cima (o "√" não existe nas fontes do site) e "≈" no traço da letra do texto
  const raiz = (x) => `<span class="rz" role="img" aria-label="raiz de ${x}"><svg class="rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L2.8 11.5 L5.2 19 L9.6 0.8"/></svg><span aria-hidden="true">${x}</span></span>`;
  const comRaiz = (s) => s.replace(/√(\d+)/g, (_, x) => raiz(x));
  const APROX = '<span class="aprox" role="img" aria-label="aproximadamente"></span>';
  const fr = (s) => { if (!s.includes('/')) return comRaiz(s); const m = s[0] === '−', [a, b] = (m ? s.slice(1) : s).split('/'); return (m ? '−' : '') + `<span class="fr" data-frac><span>${comRaiz(a)}</span><span>${b}</span></span>`; };
  function exato(g) { // [cos, sen] exatos para múltiplos de 30 e 45, senão null
    const n = ((g % 360) + 360) % 360, q = Math.floor(n / 90), esp = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n;
    if (!(esp in NOT)) return null; const [c, s] = NOT[esp], neg = (v, m) => (m && v !== '0' ? '−' : '') + v;
    return [neg(c, n > 90 && n < 270), neg(s, n > 180 && n < 360)];
  }
  function emPi(g) { const m = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' }; return m[g] || null; }
  const FLAGS = { giro: { arco: 1 }, radiano: { arco: 1, rad1: 1 }, arco: { arco: 1, compr: 1 }, quadrantes: { quad: 1, arco: 1 }, coordenadas: { proj: 1, tri: 1, arco: 1, vals: 1 }, sinais: { proj: 1, quad: 1, sinal: 1, vals: 1 }, notaveis: { proj: 1, not: 1, vals: 1 }, reducao: { proj: 1, esp: 1, vals: 1, arco: 1 }, voltas: { arco: 1, voltas: 1, vals: 1, proj: 1 }, pitagoras: { tri: 1, proj: 1, pit: 1, vals: 1 }, livre: { proj: 1, arco: 1, vals: 1, tri: 1 } };
  const ROT = { giro: [[0, 0], [150, 1600], [210, 1100], [330, 1200]], radiano: [[0, 0], [57.3, 1800]], arco: [[0, 0], [120, 1800]], quadrantes: [[20, 0], [110, 900], [200, 900], [290, 900]], coordenadas: [[0, 0], [50, 1400]], sinais: [[40, 0], [140, 1000], [220, 1000], [320, 1000]], notaveis: [[0, 0], [30, 800], [45, 700], [60, 700]], reducao: [[30, 0], [150, 1300], [210, 1100], [300, 1300]], voltas: [[0, 0], [1110, 4200]], pitagoras: [[0, 0], [143, 1800]], livre: [[40, 0]] };
  // quantas linhas de leitura cada cena pede embaixo da figura grande
  const LINHAS_LEG = { sinais: 2, pitagoras: 2, reducao: 2, voltas: 2 };
  // e ao lado da figura pequena (uma leitura por linha; as compridas quebram em duas)
  const LINHAS_LADO = { giro: 1, radiano: 3, arco: 2, quadrantes: 1, coordenadas: 3, sinais: 4, notaveis: 3, reducao: 4, voltas: 5, pitagoras: 5, livre: 3 };
  const NOTAVEIS = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];

  function cria(el, op = {}) {
    const n = Math.max(2, Math.min(6, op.n || 4)), lado = !!op.lado, R = PA * n - 16, H = (2 * n + 1) * PA;
    el.className = 'ciclo' + (lado ? ' lado' : '') + (op.arrastar !== false ? ' arrastavel' : '') + (op.semDica ? ' sem-dica' : ''); el.innerHTML = '';
    const W = lado ? 2 * R + 104 : Math.max(2 * R + 150, Math.floor(op.largura || el.clientWidth));
    const C = lado ? R + 42 : Math.round(W / 2), CY = BASE + PA * n + .5, Y = (j) => BASE + PA * j;
    // meia largura do círculo na faixa ocupada por uma letra sentada na linha de base yb
    const meia = (yb) => { const a = yb - 13 - CY, b = yb + 3 - CY; if (a <= 0 && b >= 0) return R; const d = Math.min(Math.abs(a), Math.abs(b)); return d >= R ? 0 : Math.sqrt(R * R - d * d); };
    const svg = mk('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Ciclo trigonométrico' }, el);
    const g0 = mk('g', {}, svg);
    const quad = [0, 1, 2, 3].map((q) => mk('path', { d: `M${C},${CY} L${C + R * Math.cos(rad(q * 90))},${CY - R * Math.sin(rad(q * 90))} A${R},${R} 0 0 0 ${C + R * Math.cos(rad(q * 90 + 90))},${CY - R * Math.sin(rad(q * 90 + 90))} Z`, class: 'c-quad' }, g0));
    mk('line', { x1: C - R - 24, y1: CY, x2: C + R + 24, y2: CY, class: 'c-eixo' }, g0); mk('line', { x1: C, y1: Y(0) - 15, x2: C, y2: CY + R + 11, class: 'c-eixo' }, g0);
    mk('circle', { cx: C, cy: CY, r: R, class: 'c-circ' }, g0);
    const tx = (x, y, t, cl, anc, pai) => { const e = mk('text', { x, y, class: cl, 'text-anchor': anc || 'start' }, pai || svg); e.textContent = t; return e; };
    const tSen = tx(C + 8, Y(0), 'sen', 'c-t c-sen'); tx(C + R + 30, Y(n), 'cos', 'c-t c-cos');
    // quadrantes: o nome fica nos cantos, fora do círculo, em linha da pauta; 13px longe do traço, fora do alcance do ponto P
    // (8px e o anel) quando ele é arrastado por ali (B15)
    const qRot = [[1, 1, '1.º'], [-1, 1, '2.º'], [-1, 2 * n - 1, '3.º'], [1, 2 * n - 1, '4.º']].map(([d, j, t]) => tx(C + d * (meia(Y(j)) + 13), Y(j), t, 'c-q', d > 0 ? 'start' : 'end'));

    // ângulos notáveis. Cada nome fica numa linha da pauta, ao lado do próprio ponto, fora do círculo, sem encostar em outro
    // ponto nem em outro rótulo. Figura grande (n ≥ 4): os 16. Média (n = 3): os eixos e o 1.º quadrante, numa coluna com
    // fio de chamada (não cabem três linhas junto aos pontos de 30°, 45° e 60°). Pequena (n = 2): só os eixos.
    const gNot = mk('g', { class: 'c-not' }, svg);
    const ponto = (a) => [C + R * Math.cos(rad(a)), CY - R * Math.sin(rad(a))];
    NOTAVEIS.forEach((a) => { const [x, y] = ponto(a); mk('circle', { cx: x, cy: y, r: 3 }, gNot); });
    {
      const larg = (t) => { const e = tx(0, -99, t, 'c-n', 'start', gNot); const w = e.getComputedTextLength() || t.length * 7.4; e.remove(); return w; };
      const ocup = []; // caixas já ocupadas: {j, x0, x1}
      const livre = (j, x0, x1) => !ocup.some((o) => o.j === j && x0 < o.x1 + 6 && x1 > o.x0 - 6);
      const reg = (j, x0, x1) => ocup.push({ j, x0, x1 });
      const wSen = tSen.getComputedTextLength() || 24; reg(0, C + 8, C + 8 + wSen);
      reg(n, C + R + 9, C + R + 60); // "A" e "cos"
      const fixo = (a, j, x, anc) => { const t = tx(x, Y(j), a + '°', 'c-n', anc, gNot), w = larg(a + '°'); const x0 = anc === 'end' ? x - w : anc === 'middle' ? x - w / 2 : x; reg(j, x0, x0 + w); return t; };
      fixo(90, 0, C - 8, 'end'); fixo(270, 2 * n, C + 6, 'start');
      fixo(0, n + 1, C + meia(Y(n + 1)) + 7, 'start'); fixo(180, n + 1, C - meia(Y(n + 1)) - 7, 'end');
      if (n === 3) {
        // coluna à direita: 60°, 45° e 30° nas três linhas de cima, cada um ligado ao seu ponto por um fio fino
        const xc = C + R + 12;
        [[60, 0], [45, 1], [30, 2]].forEach(([a, j]) => {
          const [px, py] = ponto(a), w = larg(a + '°'); tx(xc, Y(j), a + '°', 'c-n', 'start', gNot); reg(j, xc, xc + w);
          const ux = Math.cos(rad(a)), uy = -Math.sin(rad(a));
          mk('path', { class: 'c-cham', d: `M${(px + ux * 5).toFixed(1)} ${(py + uy * 5).toFixed(1)}L${xc - 4} ${Y(j) - 5}` }, gNot);
        });
      } else if (n >= 4) {
        const caixa = (a, j) => { // onde o nome de a fica na linha j (ou null)
          const [px, py] = ponto(a), d = px >= C ? 1 : -1, yb = Y(j), w = larg(a + '°'), cy = yb - 5, m = meia(yb);
          let x0;
          if (m > 0) { let off = m + 7; if (Math.abs(cy - py) < 19) off = Math.max(off, Math.abs(px - C) + 13); x0 = d > 0 ? C + off : C - off - w; }
          else { x0 = px - w / 2; if (d > 0) x0 = Math.max(x0, C + 6); else x0 = Math.min(x0, C - 6 - w); }
          // passa à frente de um rótulo fixo na mesma linha, se continuar perto do ponto
          for (const o of ocup) if (o.j === j && x0 < o.x1 + 6 && x0 + w > o.x0 - 6) x0 = d > 0 ? o.x1 + 8 : o.x0 - 8 - w;
          if (Math.abs(x0 + w / 2 - px) > Math.max(30, Math.abs(px - C) * .5 + 16)) return null;
          if (x0 < 1 || x0 + w > W - 1) return null;
          // não encosta em outro ponto
          for (const b of NOTAVEIS) { if (b === a) continue; const [qx, qy] = ponto(b); if (x0 - 3 < qx + 5 && x0 + w + 3 > qx - 5 && yb - 14 < qy + 5 && yb + 4 > qy - 5) return null; }
          return { j, x0, x1: x0 + w, custo: Math.abs(cy - py) + .25 * Math.abs(x0 + w / 2 - px) };
        };
        // por quadrante, de cima para baixo: escolhe a combinação de linhas de menor custo (linhas em ordem, uma por nome)
        [[60, 45, 30], [120, 135, 150], [330, 315, 300], [210, 225, 240]].forEach((grupo) => {
          const cima = grupo[0] < 180, js = []; for (let j = 0; j <= 2 * n; j++) if (j !== n && (cima ? j < n : j > n)) js.push(j);
          let melhor = null;
          const tenta = (k, ult, esc, custo) => {
            if (k === grupo.length) { if (!melhor || custo < melhor.custo) melhor = { esc: esc.slice(), custo }; return; }
            for (const j of js) { if (j <= ult) continue; const c = caixa(grupo[k], j); if (!c || !livre(j, c.x0, c.x1)) continue; esc.push(c); tenta(k + 1, j, esc, custo + c.custo); esc.pop(); }
            tenta(k + 1, ult, esc.concat([null]).slice(0, k + 1), custo + 400); // sem lugar: fica sem nome (custo alto)
          };
          tenta(0, -1, [], 0);
          if (melhor) melhor.esc.forEach((c, k) => { if (!c) return; tx(c.x0, Y(c.j), grupo[k] + '°', 'c-n', 'start', gNot); reg(c.j, c.x0, c.x1); });
        });
      }
    }
    // um nome de ângulo ou de quadrante que fica sob o ponto P (ao arrastar) esmaece, em vez de ficar coberto pela metade (B15)
    const rotAng = [...gNot.querySelectorAll('text'), ...qRot], cxRot = new Map();
    const caixaRot = (t) => { if (cxRot.has(t)) return cxRot.get(t); let bb = null; try { bb = t.getBBox(); } catch (_) {} if (bb && bb.width) { cxRot.set(t, bb); return bb; } return null; };
    const arco = mk('path', { class: 'c-arco' }, svg), arcoR = mk('path', { class: 'c-arco c-arcoR' }, svg);
    const esp = mk('g', { class: 'c-esp' }, svg), espR = mk('line', {}, esp), espP = mk('circle', { r: 5 }, esp), espL = mk('line', { class: 'c-liga' }, esp);
    const tri = mk('path', { class: 'c-tri' }, svg);
    const lcos = mk('line', { class: 'c-lcos' }, svg), lsen = mk('line', { class: 'c-lsen' }, svg), raio = mk('line', { class: 'c-raio' }, svg);
    const pj1 = mk('line', { class: 'c-pj' }, svg), pj2 = mk('line', { class: 'c-pj' }, svg);
    mk('circle', { cx: C + R, cy: CY, r: 4, class: 'c-A' }, svg); tx(C + R + 9, Y(n), 'A', 'c-n');
    const rP = n > 2 ? 8 : 7, P = mk('circle', { r: rP, class: 'c-P' }, svg), anel = mk('circle', { r: rP + 5.5, class: 'c-Panel' }, svg), rotP = tx(0, 0, 'P', 'c-rp'), um = tx(0, 0, '1', 'c-um');
    // leituras: linhas de texto da folha
    const leg = document.createElement('div');
    if (lado) { leg.className = 'c-leg'; } else { leg.className = 'l c-leg centro'; }
    el.appendChild(leg);
    let ang = op.ang != null ? op.ang : 40, cenaAt = 'livre', raf = 0, ouv = [], f = {}, tm = 0, fila = [], emCurso = null;
    const rArco = () => (f.compr ? R : Math.max(18, Math.round(R * .22)));
    function arcD(a, r) { const m = Math.min(Math.abs(a), 359.99) * Math.sign(a || 1), x = C + r * Math.cos(rad(m)), y = CY - r * Math.sin(rad(m)); return `M${C + r},${CY} A${r},${r} 0 ${Math.abs(m) > 180 ? 1 : 0} ${m > 0 ? 0 : 1} ${x},${y}`; }
    const nw = (h) => `<span class="nw">${h}</span>`;
    function des() {
      const m = ((ang % 360) + 360) % 360, c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), x = C + R * c, y = CY - R * s, q = Math.min(3, Math.floor(m / 90)), noEixo = Math.abs(m / 90 - Math.round(m / 90)) < 0.004;
      el.dataset.cena = cenaAt; P.setAttribute('cx', x); P.setAttribute('cy', y); anel.setAttribute('cx', x); anel.setAttribute('cy', y);
      // "P": na linha mais próxima, do lado de fora do círculo. Nunca na linha do eixo do lado de "A" e "cos", e nunca na linha do
      // nome de um quadrante quando os nomes estão à vista: das linhas permitidas, fica a que deixa o "P" mais perto do ponto.
      { const cima = s >= 0, j0 = Math.round(((cima ? y - 11 : y + 22) - BASE) / PA);
        const pos = (j, d0) => { let d = d0; if (j === 0 && d > 0 && x - C < 46) d = -1; if (j === 0 && d < 0 && C - x < 12) d = -1;
          const yb = Y(j), fora = C + d * (meia(yb) + 8); let xr = x + d * 13; xr = d > 0 ? Math.max(xr, fora) : Math.min(xr, fora);
          return { j, d, xr, dist: Math.hypot(xr + d * 5 - x, yb - 6 - y) }; };
        let melhor = null;
        for (let j = j0 - 2; j <= j0 + 2; j++) {
          if (j < 0 || j > 2 * n) continue; const d0 = c >= 0 ? 1 : -1;
          if (j === n && d0 > 0) continue; if (j === n && f.not) continue; if (f.quad && (j === 1 || j === 2 * n - 1)) continue;
          const p = pos(j, d0); if (j === n && Math.abs(s) > .5) continue;
          if (!melhor || p.dist < melhor.dist - .01) melhor = p;
        }
        if (!melhor) melhor = pos(Math.max(0, Math.min(2 * n, j0 === n ? (cima ? n - 1 : n + 1) : j0)), c >= 0 ? 1 : -1);
        rotP.setAttribute('x', melhor.xr); rotP.setAttribute('y', Y(melhor.j)); rotP.setAttribute('text-anchor', melhor.d > 0 ? 'start' : 'end'); rotP.style.display = f.not ? 'none' : ''; }
      { const m0 = rP + 2; for (const t of rotAng) { const bb = caixaRot(t); t.classList.toggle('sob-p', !!bb && x + m0 > bb.x && x - m0 < bb.x + bb.width && y + m0 > bb.y && y - m0 < bb.y + bb.height); } }
      raio.setAttribute('x1', C); raio.setAttribute('y1', CY); raio.setAttribute('x2', x); raio.setAttribute('y2', y);
      // "1" do raio: perto do meio da hipotenusa, do lado de fora do triângulo, numa linha da pauta
      { const fora = c * s > 0 ? [-s, -c] : [s, c], D = 14; let ux, uy;
        if (Math.abs(s) > .3) { const j = Math.round((CY - R * s / 2 + D * fora[1] + 5 - BASE) / PA); uy = Y(j); const t = Math.max(.24, Math.min(.8, (CY + D * fora[1] - (uy - 5)) / (R * s))); ux = C + R * c * t + D * fora[0]; }
        else { uy = Y(s >= 0 ? n - 1 : n + 1); ux = C + R * c / 2; }
        um.setAttribute('x', ux); um.setAttribute('y', uy); um.style.display = f.tri && n > 2 ? '' : 'none'; }
      arco.setAttribute('d', arcD(Math.abs(ang) >= 360 ? 359.99 * Math.sign(ang) : ang, rArco())); arco.style.display = f.arco ? '' : 'none'; arco.classList.toggle('c-grosso', !!f.compr);
      arcoR.setAttribute('d', arcD(180 / Math.PI, R)); arcoR.style.display = f.rad1 ? '' : 'none';
      const sh = (e, on) => { e.style.display = on ? '' : 'none'; };
      [lcos, lsen, pj1, pj2].forEach((e) => sh(e, f.proj));
      lcos.setAttribute('x1', C); lcos.setAttribute('y1', CY); lcos.setAttribute('x2', x); lcos.setAttribute('y2', CY);
      lsen.setAttribute('x1', f.tri ? x : C); lsen.setAttribute('y1', CY); lsen.setAttribute('x2', f.tri ? x : C); lsen.setAttribute('y2', y);
      pj1.setAttribute('x1', x); pj1.setAttribute('y1', y); pj1.setAttribute('x2', x); pj1.setAttribute('y2', CY); pj2.setAttribute('x1', x); pj2.setAttribute('y1', y); pj2.setAttribute('x2', C); pj2.setAttribute('y2', y); sh(pj2, f.proj && !f.tri);
      tri.setAttribute('d', `M${C},${CY} L${x},${CY} L${x},${y} Z`); sh(tri, f.tri);
      quad.forEach((p, k) => { sh(p, f.quad); p.classList.toggle('on', k === q && !noEixo); }); qRot.forEach((t) => sh(t, f.quad)); sh(gNot, f.not);
      const al = q === 0 ? m : q === 1 ? 180 - m : q === 2 ? m - 180 : 360 - m, ex = C + R * Math.cos(rad(al)), ey = CY - R * Math.sin(rad(al));
      sh(esp, f.esp && q > 0 && !noEixo); espR.setAttribute('x1', C); espR.setAttribute('y1', CY); espR.setAttribute('x2', ex); espR.setAttribute('y2', ey); espP.setAttribute('cx', ex); espP.setAttribute('cy', ey); espL.setAttribute('x1', ex); espL.setAttribute('y1', ey); espL.setAttribute('x2', x); espL.setAttribute('y2', y);
      const g = Math.round(ang), e = exato(g), pi = emPi(g), gt = String(g).replace('-', '−'), g360 = ((g % 360) + 360) % 360, num = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
      const sg = (v) => Math.abs(v) < 0.0005 ? '0' : v > 0 ? '+' : '−';
      // uma leitura por item; ao lado da figura pequena, as compridas quebram entre os dois pedaços (nunca dentro deles)
      const hs = [`<span class="c-ang"><b>${gt}°</b>${pi ? `<span class="c-eq"> = </span>${fr(pi)} rad` : ''}</span>`];
      if (f.rad1) hs.push(`<span>${nw('arco destacado = 1 raio')} ${nw(`= <b>1 rad</b> ${APROX} 57,3°`)}</span>`);
      if (f.compr) hs.push(`<span>arco = <b>${num(rad(Math.abs(ang)))}</b> raio(s)</span>`);
      if (f.voltas) hs.push(g < 0 ? `<span>${nw('termina no mesmo ponto')} ${nw(`que <b>${g360}°</b>`)}</span>` : `<span>${nw(`${Math.floor(g / 360)} volta(s) inteira(s)`)} ${nw(`+ <b>${g360}°</b>`)}</span>`);
      if (f.esp && q > 0 && !noEixo) hs.push(`<span>ângulo espelho: <b>${Math.round(al)}°</b></span>`);
      // ao lado da figura pequena, cos e sen vêm logo depois do ângulo e numa linha só (as frações não ficam uma sobre a outra:
      // B13); se a coluna for estreita, a linha quebra entre os dois. A última linha da leitura fica sem fração (não encosta na ficha)
      const lCos = `<span class="c-cos">cos = <b>${e ? fr(e[0]) : num(c)}</b>${f.sinal ? ` (${sg(c)})` : ''}</span>`, lSen = `<span class="c-sen">sen = <b>${e ? fr(e[1]) : num(s)}</b>${f.sinal ? ` (${sg(s)})` : ''}</span>`;
      if (f.vals) { if (lado) hs.splice(1, 0, `<span class="c-cs">${lCos} ${lSen}</span>`); else hs.push(lCos, lSen); }
      if (f.sinal) hs.push(`<span>tg: <b>${Math.abs(c) < 0.0005 ? 'não existe' : sg(s / c)}</b></span>`);
      if (f.pit) hs.push(`<span>${nw('sen² + cos²')} ${nw(`= ${num(s * s)} + ${num(c * c)} = <b>1</b>`)}</span>`);
      leg.innerHTML = lado ? hs.map((h) => `<div class="l">${h}</div>`).join('') : hs.join('');
      // ao lado da figura, a linha do eixo horizontal fica só com "A" e "cos": a leitura pula essa linha, para não se ler
      // "A cos cos = ½" (B12). A leitura nunca passa da altura da figura nos tamanhos usados, então a folha não muda ao arrastar
      if (lado && leg.isConnected) { const t0 = svg.getBoundingClientRect().top;
        for (const li of leg.children) { const r = li.getBoundingClientRect(); if (!r.height) continue; const j0 = Math.round((r.top - t0) / PA), j1 = j0 + Math.round(r.height / PA) - 1;
          if (j0 > n) break; if (j1 < n) continue;
          const pula = document.createElement('div'); pula.className = 'l c-pula'; pula.setAttribute('aria-hidden', 'true'); pula.style.minHeight = (n + 1 - j0) * PA + 'px'; leg.insertBefore(pula, li); break; } }
      P.setAttribute('aria-valuemin', '0'); P.setAttribute('aria-valuemax', '360'); P.setAttribute('aria-valuenow', String(g360)); P.setAttribute('aria-valuetext', `${gt} graus, cosseno ${num(c)}, seno ${num(s)}`);
      ouv.forEach((fn) => fn({ graus: g, cos: c, sen: s, quadrante: noEixo ? 0 : q + 1, cena: cenaAt }));
    }
    function anima(ate, ms, fim) { cancelAnimationFrame(raf); const de = ang, t0 = performance.now(); if (reduz() || !ms) { ang = ate; des(); fim && fim(); return; }
      const passo = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ang = de + (ate - de) * e; des(); if (k < 1) raf = requestAnimationFrame(passo); else fim && fim(); }; raf = requestAnimationFrame(passo); }
    // a fila de movimentos ([ângulo, ms], ...): fica guardada para a figura refeita continuar de onde a anterior parou
    function prox(primeiro) { if (!fila.length) { emCurso = null; return; } const [a, ms] = fila.shift(); emCurso = [a, ms, performance.now()]; anima(a, ms, () => { emCurso = null; if (fila.length) tm = setTimeout(prox, primeiro && !ms ? 250 : 900); }); }
    function toca(lista) { cancelAnimationFrame(raf); clearTimeout(tm); fila = (lista || []).slice(); emCurso = null;
      if (reduz() && fila.length) { ang = fila[fila.length - 1][0]; fila = []; des(); return api; }
      prox(true); return api; }
    function cena(nome, semTocar) { cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt]; const r = ROT[cenaAt]; cancelAnimationFrame(raf); clearTimeout(tm); fila = []; emCurso = null;
      // a leitura embaixo da figura grande reserva as linhas da cena (não pula ao arrastar) e cresce se o texto pedir mais
      if (!lado) { leg.style.height = ''; leg.style.minHeight = (op.linhasLeg || LINHAS_LEG[cenaAt] || 1) * PA + 'px'; }
      if (!semTocar && reduz()) semTocar = true; // com "reduzir movimento", a figura vai direto ao último ponto
      if (semTocar) { if (semTocar !== 'fica') ang = r[r.length - 1][0]; des(); return api; }
      return toca(r); }
    function arrasta(ev) { const b = svg.getBoundingClientRect(), k = W / b.width, x = (ev.clientX - b.left) * k - C, y = CY - (ev.clientY - b.top) * k; let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
      for (const v of [...NOTAVEIS, 360]) if (Math.abs(a - v) < 3) a = v; cancelAnimationFrame(raf); clearTimeout(tm); fila = []; emCurso = null; ang = a === 360 ? 0 : a; des(); }
    if (op.arrastar !== false) { let pega = false;
      svg.addEventListener('pointerdown', (e) => { e.preventDefault(); pega = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} arrasta(e); }); svg.addEventListener('pointermove', (e) => pega && arrasta(e)); svg.addEventListener('pointerup', () => { pega = false; }); svg.addEventListener('pointercancel', () => { pega = false; });
      P.setAttribute('tabindex', '0'); P.setAttribute('role', 'slider'); P.setAttribute('aria-label', 'Ângulo');
      // padrão de controle deslizante: → e ↑ aumentam o ângulo, ← e ↓ diminuem
      P.addEventListener('keydown', (e) => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(raf); clearTimeout(tm); fila = []; emCurso = null; ang = Math.round(ang / 5) * 5 + d; des(); } }); }
    const api = { cena, toca, angulo: (g, ms) => { clearTimeout(tm); fila = []; emCurso = ms && !reduz() ? [g, ms, performance.now()] : null; anima(g, ms || 0, () => { emCurso = null; }); return api; },
      // o que falta: o movimento em curso (só o tempo que sobrava) e os seguintes
      pendente: () => (emCurso ? [[emCurso[0], Math.max(160, emCurso[1] - (performance.now() - emCurso[2]))]] : []).concat(fila), aoMudar: (fn) => { ouv.push(fn); return api; }, para: () => { cancelAnimationFrame(raf); clearTimeout(tm); }, valor: () => ang, cenaAtual: () => cenaAt, cenas: Object.keys(FLAGS), n, lado, R };
    cena(op.cena || 'livre', op.ang != null ? 'fica' : true); return api;
  }
  window.Ciclo = { cria, exato, emPi, ROT, linhasLeg: (c) => LINHAS_LEG[c] || 1, linhasLado: (c) => LINHAS_LADO[c] || 3 };
})();

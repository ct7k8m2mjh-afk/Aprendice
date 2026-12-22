// Figuras do livro, desenhadas em cima da pauta: o eixo deitado cai numa linha, e os nomes sentam nelas.
(function () {
  const PA = 30, B = 23, rad = (g) => g * Math.PI / 180, linha = (y) => B + PA * Math.round((y - B) / PA);
  const cru = (x, y, s, c = '', a = 'middle') => `<text class="f-t ${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}">${s}</text>`;
  const t = (x, y, s, c, a) => cru(x, linha(y), s, c, a);
  const L = (x1, y1, x2, y2, c) => `<line class="${c}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  // fração pequena, com a barra em y
  const fra = (x, y, a, b, c = '', m = 12) => cru(x, y - 6, a, c) + `<line class="f-r" style="stroke-width:1.8" x1="${x - m}" y1="${y}" x2="${x + m}" y2="${y}"/>` + cru(x, y + 19, b, c);
  function seta(x, y, dir) { const a = rad(dir), p = (d, l) => `${(x + l * Math.cos(a + d)).toFixed(1)},${(y - l * Math.sin(a + d)).toFixed(1)}`; return `<polygon class="f-seta" points="${p(0, 7)} ${p(2.5, 8)} ${p(-2.5, 8)}"/>`; }
  function barra(W, H) {
    const cw = 62, x0 = 96, h = 30, Y = (j) => -5 + PA * (1 + 2 * j) - 15 + 15, x1 = x0 + 6 * cw + 14;
    const fr = (j, a, b) => fra(58, Y(j) + h / 2, a, b);
    const lin = (j, f) => Array.from({ length: 6 }, (_, k) => `<rect class="${f(k)}" x="${x0 + k * cw}" y="${Y(j) + 1.5}" width="${cw - 4}" height="${h - 3}" rx="4"/>`).join('');
    return [[1, 2, (k) => k < 3 ? 'b1' : 'b0', '3 de 6'], [1, 3, (k) => k < 2 ? 'b2' : 'b0', '2 de 6'], [5, 6, (k) => k < 3 ? 'b1' : k < 5 ? 'b2' : 'b0', '5 de 6']].map((v, j) => lin(j, v[2]) + fr(j, v[0], v[1]) + t(x1, Y(j) + 23, v[3], j === 2 ? 'm' : '', 'start')).join('');
  }
  window.ALTURA = (f) => f.barra ? 180 : f.parab ? 330 : f.trig ? 360 : f.barras ? 330 : f.quarto ? 390 : 450;
  window.figura = function (f, W, H) {
    const svg = (o, rot) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${rot}">${o}</svg>`;
    if (f.barra) return svg(barra(W, H), 'Barras de 6 partes: 1/2 são 3 partes, 1/3 são 2 partes e juntas são 5 partes, 5/6.');
    if (f.parab) { const e = 75, x0 = W / 2 - 2.6 * e, y0 = 25 + PA * Math.round((H * .68 - 25) / PA), px = (x) => x0 + x * e, py = (v) => y0 - v * 66, top = Math.min(2.6, (y0 - 20) / 66), s = Math.sqrt(top + .25); let d = ''; for (let i = 0; i <= 60; i++) { const x = 2.5 - s + i / 60 * 2 * s; d += (i ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py((x - 2) * (x - 3)).toFixed(1); }
      return svg(L(px(-.5), y0, px(5.6), y0, 'f-ax') + L(px(0), y0 + 40, px(0), Math.max(8, y0 - 180), 'f-ax') + `<path class="f-c" d="${d}"/>` + [2, 3].map((x) => `<circle class="f-P" cx="${px(x)}" cy="${y0}" r="8"/>` + t(px(x) + (x === 2 ? -15 : 15), y0 + 28, x, 'm p')).join('') + cru(px(5.6) + 10, y0 - 2, 'x', 'l', 'start') + t(px(2.5), y0 + 58, 'raízes: onde a curva corta o eixo x', 'p'), 'Parábola que corta o eixo x em 2 e em 3.'); }
    if (f.trig) { const e = 30 * Math.floor(Math.min((H - 60) / 3, (W - 260) / 4) / 10) / 3, x0 = W / 2 - 2 * e, y1 = 25, y0 = y1 + 3 * e, x1 = x0 + 4 * e;
      return svg(`<polygon class="f-tri" points="${x0},${y0} ${x1},${y0} ${x0},${y1}"/><path class="f-r" style="fill:none" d="M${x0} ${y0 - 24}h24v24"/>` + L(x0, y0, x1, y0, 'f-cos') + L(x0, y0, x0, y1, 'f-cos') + L(x0, y1, x1, y0, 'f-sen') + t((x0 + x1) / 2, y0 + 28, 'cateto b', 'm cos') + t(x0 - 16, (y0 + y1) / 2 + 6, 'cateto c', 'm cos', 'end') + t((x0 + x1) / 2 + 24, (y0 + y1) / 2 - 2, 'hipotenusa a', 'm sen', 'start') + `<text class="f-t l semh" x="${x0 + 34}" y="${linha(y0 - 20)}">90°</text>`, 'Triângulo retângulo com os nomes dos lados.'); }
    if (f.barras) { const v = [2, 2, 3, 6, 7], lw = 62, g = 22, x0 = 58, u = H < 300 ? 20 : 30, y0 = 25 + PA * Math.floor((H - 60) / PA), X2 = (i) => x0 + i * (lw + g);
      return svg(v.map((n, i) => `<rect class="${i < 2 ? 'b2' : i === 2 ? 'b1' : 'b0'}" x="${X2(i)}" y="${y0 - n * u}" width="${lw}" height="${n * u}" rx="4"/>` + cru(X2(i) + lw / 2, y0 - n * u - 9, n, 'm')).join('') + L(x0 - 14, y0, X2(4) + lw + 14, y0, 'f-ax') + `<line class="f-pj" x1="${x0 - 14}" x2="${X2(4) + lw + 14}" y1="${y0 - 4 * u}" y2="${y0 - 4 * u}"/>` + cru(X2(4) + lw + 22, y0 - 4 * u + 7, 'média 4', 'm', 'start') + t(X2(0) + lw + g / 2, y0 + 28, 'moda 2', 'm cos') + t(X2(2) + lw / 2, y0 + 28, 'mediana 3', 'm p'), 'Barras 2, 2, 3, 6 e 7: moda 2, mediana 3, média 4.'); }
    if (f.quarto) { const Rr = PA * Math.floor((H - 70) / PA), x0 = Math.round(W / 2 - Rr / 2 + 10), y0 = 25 + PA * Math.floor((H - 60) / PA), X = (g, r = Rr) => x0 + r * Math.cos(rad(g)), Y = (g, r = Rr) => y0 - r * Math.sin(rad(g)), rz = (n) => '√' + n; let o = `<path class="f-tri" d="M${x0} ${y0}L${x0 + Rr} ${y0}A${Rr} ${Rr} 0 0 0 ${x0} ${y0 - Rr}Z"/>` + L(x0 - 8, y0, x0 + Rr + 24, y0, 'f-ax') + L(x0, y0 + 8, x0, y0 - Rr - 14, 'f-ax') + `<path class="f-c" d="M${x0 + Rr} ${y0}A${Rr} ${Rr} 0 0 0 ${x0} ${y0 - Rr}"/>`;
      [[30, '1', rz(3)], [45, rz(2), rz(2)], [60, rz(3), '1']].forEach(([g, s, c]) => { o += L(x0, Y(g), X(g), Y(g), 'f-pj') + L(X(g), y0, X(g), Y(g), 'f-pj') + L(x0, y0, X(g), Y(g), 'f-r') + `<circle class="f-P" cx="${X(g)}" cy="${Y(g)}" r="7"/>` + cru(X(g, Rr + 16), Y(g, Rr + 16) + 6, g + '°', 'm', 'start'); });
      const dy = { 30: 0, 45: 0, 60: 0 }; [[30, '1'], [45, rz(2)], [60, rz(3)]].forEach(([g, n]) => { if (Rr < 170) return; o += fra(x0 - 30 - (g === 45 ? 46 : 0), Y(g), n, '2', 'sen') + (g === 45 ? L(x0 - 58, Y(g), x0 - 4, Y(g), 'f-pj') : ''); }); [[60, '1'], [45, rz(2)], [30, rz(3)]].forEach(([g, n]) => { if (Rr < 170) return; o += fra(X(g), y0 + 29, n, '2', 'cos', Rr < 200 ? 9 : 12); });
      return svg(o + cru(x0 - 30, y0 - Rr - 4, 'sen', 'sen') + cru(x0 + Rr + 32, y0 + 7, 'cos', 'cos', 'start'), 'Os ângulos 30°, 45° e 60° no 1.º quadrante, com os senos no eixo em pé e os cossenos no eixo deitado.'); }
    // o ciclo: centro numa linha da pauta, raio de um número inteiro de linhas
    const cx = W / 2 - (f.sentido ? 40 : f.esp ? 30 : 0), cy = 25 + PA * Math.round((H / 2 - 25) / PA), Rr = PA * Math.floor(Math.min(cy - 20, H - cy - (f.sentido ? 32 : 4), (W - 190) / 2) / PA), X = (g, r = Rr) => cx + r * Math.cos(rad(g)), Y = (g, r = Rr) => cy - r * Math.sin(rad(g));
    const arc = (a, b, r, c = 'f-arco', s = true) => { const q = s ? 6 / r * 57.3 * Math.sign(b - a) : 0, e = b - q, n = Math.max(2, Math.ceil(Math.abs(e - a) / 4)); let d = ''; for (let i = 0; i <= n; i++) { const g = a + (e - a) * i / n; d += (i ? 'L' : 'M') + X(g, r).toFixed(1) + ' ' + Y(g, r).toFixed(1); } return `<path class="${c}" d="${d}"/>` + (s ? seta(X(b - q * 1.1, r), Y(b - q * 1.1, r), b - q + (b > a ? 90 : -90)) : ''); };
    const rot = 'Ciclo trigonométrico'; let o = '';
    if (f.quad) o += [0, 2].map((q) => `<path class="f-q" d="M${cx} ${cy}L${X(q * 90)} ${Y(q * 90)}A${Rr} ${Rr} 0 0 0 ${X(q * 90 + 90)} ${Y(q * 90 + 90)}Z"/>`).join('');
    const c = Math.cos(rad(f.ang || 0)), s = Math.sin(rad(f.ang || 0)), px = cx + Rr * c, py = cy - Rr * s;
    if (f.tri) o += `<polygon class="f-tri" points="${cx},${cy} ${px},${cy} ${px},${py}"/>`;
    o += L(cx - Rr - 24, cy, cx + Rr + 24, cy, 'f-ax') + L(cx, cy - Rr - 16, cx, cy + Rr + 14, 'f-ax') + `<circle class="f-c" cx="${cx}" cy="${cy}" r="${Rr}"/>`;
    const eixoCos = cru(cx + Rr + 32, cy - 2, 'cos', 'cos', 'start'), eixoSen = cru(cx + 10, cy - Rr - 6, 'sen', 'sen', 'start');
    if (f.quad) { ['1.º', '2.º', '3.º', '4.º'].forEach((n, q) => { const g = 45 + 90 * q, x = X(g, Rr * .56), y = q < 2 ? cy - PA * (f.sinais ? 4 : 2) : cy + PA * (f.sinais ? 2 : 3); o += cru(x, y - 2 + (f.sinais ? 0 : 0), n, 'm semh'); if (f.sinais) { const sg = [['+', '+'], ['+', '−'], ['−', '−'], ['−', '+']][q]; o += cru(x, y + 28, 'sen ' + sg[0], 'm sen semh') + cru(x, y + 58, 'cos ' + sg[1], 'm cos semh'); } });
      if (f.sinais) return svg(o + eixoCos + eixoSen, rot);
      o += cru(cx + Rr - 10, cy - 2, '0°', 'l semh', 'end') + cru(cx + 9, cy - Rr - 6, '90°', 'l', 'start') + cru(cx - Rr - 10, cy - 2, '180°', 'l', 'end') + cru(cx + 9, cy + Rr + 24, '270°', 'l', 'start');
      return svg(o + arc(5, 38, Rr + 18) + arc(-5, -38, Rr + 18) + t(X(22, Rr + 34), Y(22, Rr + 34) + 6, 'positivo', 'p', 'start') + t(X(-22, Rr + 34), Y(-22, Rr + 34) + 6, 'negativo', 'p', 'start') + `<circle class="f-A" cx="${cx + Rr}" cy="${cy}" r="6"/>` + cru(cx + Rr + 34, cy - 2, 'A (1, 0)', 'm', 'start') + `<circle class="f-A" cx="${cx}" cy="${cy}" r="4"/>` + cru(cx + Rr / 2, cy + 28, 'raio 1', 'semh'), rot); }
    if (f.voltas) { let d = ''; for (let g = 0; g <= 384; g += 4) { const r = 36 + g / 390 * 36; d += (g ? 'L' : 'M') + X(g, r).toFixed(1) + ' ' + Y(g, r).toFixed(1); } o += `<path class="f-arco" d="${d}"/>` + seta(X(383, 71.5), Y(383, 71.5), 115); }
    if (f.esp || f.dois) { const e = f.esp ? 180 - f.ang : 45; o += L(X(f.ang), Y(f.ang), X(e), Y(e), 'f-pj') + L(cx, cy, X(e), Y(e), 'f-pj') + `<circle class="f-esp" cx="${X(e)}" cy="${Y(e)}" r="7"/>` + t(X(e) + 15, Y(e) - 4, 'espelho: ' + e + '°', 'l', 'start');
      if (f.esp) o += arc(180, f.ang, 46, 'f-arco', false) + arc(0, e, 46, 'f-arco', false) + cru(X(165, 68), cy - 7, 'α', 'm p') + cru(X(15, 68), cy - 7, 'α', 'm p') + L(cx, cy, cx, Y(f.ang), 'f-sen') + eixoSen;
      if (f.dois) return svg(o + [135, 225].map((g) => L(cx, cy, X(g), Y(g), 'f-r') + L(X(g), Y(g), X(g), cy, 'f-pj') + `<circle class="f-P" cx="${X(g)}" cy="${Y(g)}" r="8"/>` + t(X(g) - (g < 180 ? 15 : 26), Y(g) + (g < 180 ? -2 : 14), g + '°', 'm', 'end')).join('') + L(cx, cy, X(135), cy, 'f-cos') + eixoCos, rot); }
    if (f.proj) { o += L(cx, cy, px, cy, 'f-cos') + L(px, cy, px, py, 'f-sen') + cru((cx + px) / 2, cy + 28, f.sem ? 'cos x' : 'cos θ', 'm cos') + t(px + 12, c > 0 ? (cy + py) / 2 + 6 : cy - 34, f.sem ? 'sen x' : 'sen θ', 'm sen' + (c > 0 ? '' : ' semh'), 'start'); }
    if (f.rad1 || f.grosso) o += arc(0, f.ang, Rr, 'f-arco g', false) + arc(0, f.ang, 42) + L(cx, cy, cx + Rr, cy, 'f-r'); else if (f.arco) o += arc(0, f.ang, 48); else if (f.tri && !f.sem) o += arc(0, f.ang, 40);
    if (f.rad1) o += cru(cx + Rr / 2, cy + 28, 'raio', 'm') + t(X(28, Rr + 14), Y(28, Rr + 14) + 6, 'arco = raio', 'm p', 'start');
    if (f.rotArco) o += t(X(60, Rr + 18), Y(60, Rr + 18), f.rotArco, 'm p', 'start') + cru(cx + Rr / 2, cy + 28, f.rotRaio, 'm');
    o += L(cx, cy, px, py, 'f-r');
    if (f.um) o += t((cx + px) / 2 + (c > 0 ? -18 : 16), (cy + py) / 2 - 2, '1', 'm');
    if (f.rotAng && !f.voltas) { const am = f.ang / 2, rr = f.rad1 ? 58 : f.grosso ? 60 : f.tri ? 60 : 62; o += cru(X(am, rr) + (f.arco && !f.rad1 && !f.grosso ? 14 : 0), f.rad1 || f.tri ? cy - 9 : Y(am, rr) + 5, f.rotAng, 'm' + (f.tri ? ' semh' : ''), f.rad1 ? 'start' : 'middle'); }
    if (f.voltas) o += t(px + 15, py + 12, '30° e 390°', 'm p', 'start');
    o += `<circle class="f-A" cx="${cx + Rr}" cy="${cy}" r="6"/><circle class="f-P" cx="${px}" cy="${py}" r="8"/>` + (f.esp ? t(px - 15, py - 2, 'P: ' + f.ang + '°', 'm', 'end') : f.voltas ? t(px + 15, py - 18, 'P', 'm', 'start') : t(px + (c >= 0 ? 14 : -14), py - 10, 'P', 'm', c >= 0 ? 'start' : 'end'));
    return svg(o, rot);
  };
})();

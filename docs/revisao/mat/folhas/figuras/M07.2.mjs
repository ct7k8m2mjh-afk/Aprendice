import { texto, ret, caminho, ponta } from './ferramentas.mjs';
export const desc = 'Quatro quadrados de lados 3, 6, 12 e 24, em fila. De um para o outro, o lado dobra: a seta diz vezes 2.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const u = H >= 360 ? 9.5 : H >= 300 ? 8.6 : 7.8, y0 = H - 65, l = [3, 6, 12, 24], g = (548 - 45 * u) / 3;
  let x = 46, o = ''; const c = [];
  l.forEach((n, i) => { const w = n * u; o += ret(x, y0 - w, w, w, i === 3 ? 'f-tri' : 'f-tri', 0).replace('class="f-tri"', 'class="f-tri" style="stroke:var(--lv-p);stroke-width:2.4"') + texto(x + w / 2, y0 + 28, n, { c: 'm', solto: true }) + `<text class="f-t t-l" x="${x + w / 2}" y="${y0 + 58}" text-anchor="middle">a<tspan dy="5" style="font-size:12px">${i + 1}</tspan></text>`; c.push([x + w / 2, y0 - w, w]); x += w + g; });
  for (let i = 0; i < 3; i++) {
    const [xa, ya] = c[i], [xb, yb, wb] = c[i + 1], x1 = xa + 2, y1 = ya - 8, x2 = xb - wb / 2 - 7, y2 = yb + Math.min(26, wb * .3), k = Math.min(y1, y2) - 26;
    o += caminho(`M${x1} ${y1}Q${x1 + (x2 - x1) * .2} ${y2} ${x2 - 6} ${y2}`, 'f-cos').replace('fill:none', 'fill:none;stroke-width:3') + ponta(x2 - 6, y2, 0, 'f-b2') + texto((x1 + x2) / 2 - 10, y2 - 14, '× 2', { c: 'm cos', solto: true });
  }
  return o;
};

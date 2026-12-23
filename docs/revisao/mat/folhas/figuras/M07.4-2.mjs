import { texto, caminho } from './ferramentas.mjs';
export const desc = 'Quadrados de lados 1, 1, 2, 3, 5 e 8 encaixados. O lado de cada um é a soma dos lados dos dois anteriores. Uma espiral passa por todos.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const u = Math.min(42.4, (H - 16) / 8), x0 = 320 - 6.5 * u, y0 = 8, X = (v) => x0 + v * u, Y = (v) => y0 + v * u;
  const q = [[0, 0, 8], [8, 0, 5], [10, 5, 3], [8, 6, 2], [8, 5, 1], [9, 5, 1]];
  let o = q.map(([x, y, l], i) => `<rect class="${i % 2 ? 'f-b0' : 'f-tri'}" style="stroke:var(--lv-p);stroke-width:2" x="${X(x).toFixed(1)}" y="${Y(y).toFixed(1)}" width="${(l * u).toFixed(1)}" height="${(l * u).toFixed(1)}"/>`).join('');
  const a = [[0, 8, 8, 8, 0], [8, 0, 5, 13, 5], [13, 5, 3, 10, 8], [10, 8, 2, 8, 6], [8, 6, 1, 9, 5], [9, 5, 1, 10, 6]];
  o += caminho('M' + X(0).toFixed(1) + ' ' + Y(8).toFixed(1) + a.map(([, , r, x, y]) => `A${(r * u).toFixed(1)} ${(r * u).toFixed(1)} 0 0 1 ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(''), 'f-cos').replace('fill:none', 'fill:none;stroke-width:3');
  const n = (x, y, s, t) => `<text class="f-t t-m t-semh" style="font-size:${t}px" x="${X(x).toFixed(1)}" y="${(Y(y) + t * .36).toFixed(1)}" text-anchor="middle">${s}</text>`;
  return o + n(5, 5, 8, 34) + n(9.6, 3.2, 5, 28) + n(11.1, 6.1, 3, 24) + n(9.3, 6.75, 2, 21) + n(8.62, 5.6, 1, 16) + n(9.42, 5.62, 1, 16);
};

/** Os cinco poliedros regulares com faces, arestas e vértices contados, e a relação de Euler dando 2 em todos. */
import { texto, seg } from './ferramentas.mjs';
import { poliedro, cav, caixa } from './M11.1.mjs';
export const desc = 'Os cinco poliedros de Platão. Tetraedro: 4 faces, 6 arestas, 4 vértices. Cubo: 6, 12, 8. Octaedro: 8, 12, 6. Dodecaedro: 12, 30, 20. Icosaedro: 20, 30, 12. Em todos, vértices menos arestas mais faces dá 2.';
export const alturas = [300, 270];
const F = (1 + Math.sqrt(5)) / 2;
const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
/** vista de frente, um pouco de cima e girada: gira = graus em torno do eixo de pé, inclina = graus de cima */
const vista = (cx, cy, s, gira, inclina) => {
  const a = gira * Math.PI / 180, b = inclina * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  return { P: (x, y, z) => { const X = ca * x - sa * y, Y = sa * x + ca * y; return [cx + s * X, cy - s * (z * cb + Y * sb)]; }, visao: [-sa * cb, -ca * cb, sb] };
};
/** as faces de um poliedro regular: os planos que têm `n` vértices à distância `dmin` */
const faces = (V, centros, n) => centros.map((c) => {
  const o = V.map((v, i) => [i, c[0] * v[0] + c[1] * v[1] + c[2] * v[2]]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
  const u = unit(c), e = unit([V[o[0]][0] - u[0] * (V[o[0]][0] * u[0] + V[o[0]][1] * u[1] + V[o[0]][2] * u[2]), V[o[0]][1] - u[1] * (V[o[0]][0] * u[0] + V[o[0]][1] * u[1] + V[o[0]][2] * u[2]), V[o[0]][2] - u[2] * (V[o[0]][0] * u[0] + V[o[0]][1] * u[1] + V[o[0]][2] * u[2])]), w = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]];
  const ang = (i) => Math.atan2(V[i][0] * w[0] + V[i][1] * w[1] + V[i][2] * w[2], V[i][0] * e[0] + V[i][1] * e[1] + V[i][2] * e[2]);
  return o.sort((a, b) => ang(a) - ang(b));
});
const pm = (f) => [1, -1].flatMap((a) => [1, -1].map((b) => f(a, b)));
const ICO = [...pm((a, b) => [0, b * F, a]), ...pm((a, b) => [b * F, a, 0]), ...pm((a, b) => [a, 0, b * F])];
const DOD = [...[1, -1].flatMap((a) => pm((b, c) => [a, b, c])), ...pm((a, b) => [0, a / F, b * F]), ...pm((a, b) => [a / F, b * F, 0]), ...pm((a, b) => [b * F, 0, a / F])];
const OCT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], CUB = [1, -1].flatMap((a) => pm((b, c) => [a, b, c]));
export const desenho = (H) => {
  const cx = [152, 254, 356, 458, 560], cy = H >= 300 ? 76 : 66, R = H >= 300 ? 47 : 43;
  let o = '';
  const ot = { cor: 'f-tri' };
  // tetraedro com a base no chão
  { const r = 1 / Math.sqrt(3), h = Math.sqrt(2 / 3), V = [90, 210, 330].map((g) => [r * Math.cos(g * Math.PI / 180), r * Math.sin(g * Math.PI / 180), 0]).concat([[0, 0, h]]), v = vista(cx[0], cy + R * .78, R * 1.75, 22, 14); o += poliedro(v.P, V, [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]], { ...ot, visao: v.visao }).tudo; }
  { const a = R * 1.42; o += caixa(cav(cx[1] - a * 1.383 / 2, cy + a * 1.321 / 2, a), 1, 1, 1, ot).tudo; }
  { const v = vista(cx[2], cy, R * 1.04, 24, 16); o += poliedro(v.P, OCT, CUB.map((c) => OCT.map((p, i) => i).filter((i) => c[0] * OCT[i][0] + c[1] * OCT[i][1] + c[2] * OCT[i][2] > 0)), { ...ot, visao: v.visao }).tudo; }
  { const v = vista(cx[3], cy, R / Math.sqrt(3), 14, 20); o += poliedro(v.P, DOD, faces(DOD, ICO, 5), { ...ot, visao: v.visao }).tudo; }
  { const v = vista(cx[4], cy, R / Math.hypot(1, F), 14, 14); o += poliedro(v.P, ICO, faces(ICO, DOD, 3), { ...ot, visao: v.visao }).tudo; }
  const y0 = H >= 300 ? 173 : 143, nomes = ['tetraedro', 'cubo', 'octaedro', 'dodecaedro', 'icosaedro'], N = [[4, 6, 4], [6, 12, 8], [8, 12, 6], [12, 30, 20], [20, 30, 12]];
  nomes.forEach((n, i) => { o += texto(cx[i], y0, n, { c: 'p' }); });
  ['faces', 'arestas', 'vértices'].forEach((n, j) => { const y = y0 + 30 * (j + 1); o += seg(44, y - 21, 604, y - 21, 'f-ax') + texto(44, y, n, { c: 'l', a: 'start' }); N.forEach((v, i) => { o += texto(cx[i], y, v[j], { c: 'm' }); }); });
  return o;
};

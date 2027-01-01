import { texto, seg, ponto, caminho, ponta } from './ferramentas.mjs';
export const desc = 'Hipérbole de dois ramos, com o centro C, as pontas A1 e A2 do eixo real e os focos F1 e F2, que ficam dentro de cada ramo. Do ponto P saem um segmento até F1 e outro até F2: 12 menos 4 dá 8, que é 2a. A medida a vai de C até A2, e c vai de C até F2.';
export const alturas = [390, 360, 330, 300, 270];
const nome = (x, y, s, op) => texto(x, y, s, { c: 'm', solto: true, ...op }).replace(/§(\d)/g, '<tspan dx="1" dy="5" font-size="14" stroke="none">$1</tspan>'), n = (x) => Math.round(x * 10) / 10;
export const desenho = (H) => {
  // a = 4, b = 3, c = 5
  const ym = 4.5, u = Math.min(35, (H - 40) / (2 * ym)), cx = 320, cy = 14 + ym * u, X = (x) => cx + x * u, Y = (y) => cy - y * u;
  const ramo = (s) => { let d = ''; const t = Math.asinh(ym / 3); for (let i = 0; i <= 60; i++) { const k = -t + 2 * t * i / 60; d += (i ? 'L' : 'M') + n(X(s * 4 * Math.cosh(k))) + ' ' + n(Y(3 * Math.sinh(k))); } return caminho(d); };
  const g = (a, b, c) => `<line class="${c}" style="stroke-width:4.5" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"/>`;
  const P = [X(6.4), Y(3 * Math.sqrt(1.56))], F1 = [X(-5), cy], F2 = [X(5), cy], A1 = [X(-4), cy], A2 = [X(4), cy];
  const cota = (x1, x2, y, s) => { const m = (x1 + x2) / 2; return seg(x1 + 7, y, m - 16, y, 'f-ax') + seg(m + 16, y, x2 - 7, y, 'f-ax') + ponta(x1 + 6, y, 180, 'f-setax') + ponta(x2 - 6, y, 0, 'f-setax') + texto(m, y + 7, s, { c: 'm', solto: true }); };
  const y1 = cy + 1.45 * u, y2 = cy + 2.6 * u;
  return seg(X(-7.4), cy, X(7.4), cy, 'f-ax') + ramo(1) + ramo(-1) + g(P, F1, 'f-sen') + g(P, F2, 'f-cos')
    + seg(cx, cy + 6, cx, y2 + 8, 'f-pj') + seg(A2[0], cy + 6, A2[0], y1 + 8, 'f-pj') + seg(F2[0], cy + 6, F2[0], y2 + 8, 'f-pj') + cota(cx, A2[0], y1, 'a') + cota(cx, F2[0], y2, 'c')
    + [A1, A2, [cx, cy]].map((p) => ponto(...p, 'f-A', 5)).join('') + ponto(...F1, 'f-P', 7) + ponto(...F2, 'f-P', 7) + ponto(...P, 'f-P', 7)
    + texto((P[0] + F1[0]) / 2, (P[1] + F1[1]) / 2 - 14, '12', { c: 'm sen', a: 'end', solto: true }) + texto((P[0] + F2[0]) / 2 + 12, (P[1] + F2[1]) / 2 + 12, '4', { c: 'm cos', a: 'start', solto: true }) + texto(X(-1.6), Y(3.5), '12 − 4 = 8 = 2a', { c: 'm', solto: true }).replace('12 − 4', '<tspan style="fill:var(--lv-sen)">12</tspan> − <tspan style="fill:var(--lv-cos)">4</tspan>')
    + nome(P[0] - 6, P[1] - 14, 'P', { a: 'end' }) + nome(F1[0] - 4, cy + 28, 'F§1', { c: 'm p' }) + nome(F2[0] + 14, cy + 28, 'F§2', { c: 'm p', a: 'start' }) + nome(A1[0] + 12, cy + 26, 'A§1', { a: 'start' }) + nome(A2[0] - 10, cy - 11, 'A§2', { a: 'end' }) + nome(cx - 10, cy + 26, 'C', { a: 'end' });
};

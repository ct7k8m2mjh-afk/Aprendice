import { texto, seg, area, ponto, caminho } from './ferramentas.mjs';
export const desc = 'Hipérbole de a igual a 4 e b igual a 3, com o retângulo de lados 2a e 2b no meio. As diagonais do retângulo, prolongadas, são as assíntotas. A metade da diagonal mede c, igual a 5.';
export const alturas = [360, 330, 300, 270, 240];
const n = (x) => Math.round(x * 10) / 10;
export const desenho = (H) => {
  const ym = 5.2, u = Math.min(33, (H - 24) / (2 * ym)), cx = 320, cy = 12 + ym * u, X = (x) => cx + x * u, Y = (y) => cy - y * u, xm = ym * 4 / 3;
  const ramo = (s) => { let d = ''; const t = Math.asinh(ym / 3); for (let i = 0; i <= 60; i++) { const k = -t + 2 * t * i / 60; d += (i ? 'L' : 'M') + n(X(s * 4 * Math.cosh(k))) + ' ' + n(Y(3 * Math.sinh(k))); } return caminho(d, 'f-c'); };
  const g = (a, b, c) => `<line class="${c}" style="stroke-width:5" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"/>`;
  const Q = [X(4), Y(3)], B = [cx, Y(3)], C = [cx, cy];
  return area([[X(-4), Y(3)], Q, [X(4), Y(-3)], [X(-4), Y(-3)]], 'f-tri') + seg(X(-7.6), cy, X(7.6), cy, 'f-ax') + seg(cx, Y(4.6), cx, Y(-4.6), 'f-ax')
    + seg(X(-xm), Y(-ym), X(xm), Y(ym), 'f-pj') + seg(X(-xm), Y(ym), X(xm), Y(-ym), 'f-pj') + ramo(1) + ramo(-1)
    + g(C, B, 'f-cos') + g(B, Q, 'f-cos') + g(C, Q, 'f-sen') + ponto(...C, 'f-A', 5)
    + texto(X(2), Y(3) - 11, 'a = 4', { c: 'm cos', solto: true }) + texto(cx - 12, Y(1.95), 'b = 3', { c: 'm cos semh', a: 'end', solto: true }) + texto(X(2.15), Y(.75), 'c = 5', { c: 'm sen semh', a: 'start', solto: true })
    + texto(X(4.6), Y(4.75), 'assíntota', { c: 'l', a: 'end', solto: true });
};

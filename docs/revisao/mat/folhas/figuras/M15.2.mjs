import { texto, seg, seta } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'Matriz com 5 e 3 na primeira linha e 2 e 4 na segunda. A diagonal que desce, 5 vezes 4, dá 20. A que sobe, 2 vezes 3, dá 6. O determinante é 20 menos 6, 14.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const ch = Math.min(88, (H - 90) / 2.4), cw = 100, y = (H - 2 * ch) / 2 - 6, m = matriz({ x: 100, y, lin: [[5, 3], [2, 4]], tipo: 'd', cw, ch, fs: 34 }), a = [m.X(0), m.Y(0)], b = [m.X(1), m.Y(1)], c = [m.X(0), m.Y(1)], d = [m.X(1), m.Y(0)];
  const q = (p, r, t) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t], X = 418, g = (yy, l, c2, r, s) => texto(X, yy, l, { c: 'm ' + c2, a: 'start', solto: true }).replace('<text ', '<text style="font-size:26px" ');
  return seg(...q(a, b, 0.24), ...q(a, b, 0.76), 'f-sen') + seg(...q(c, d, 0.24), ...q(c, d, 0.76), 'f-cos') + m.svg
    + g(m.meio - 40, '5 · 4 = 20', 'sen') + g(m.meio + 6, '2 · 3 = 6', 'cos') + seg(X, m.meio + 24, X + 130, m.meio + 24) + g(m.meio + 58, '# − @ = 14', '').replace('#', '<tspan style="fill:var(--lv-sen)">20</tspan>').replace('@', '<tspan style="fill:var(--lv-cos)">6</tspan>');
};

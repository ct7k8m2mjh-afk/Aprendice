import { texto, seg, ponto } from './ferramentas.mjs';
export const desc = 'Três retas paralelas cortadas por duas transversais. Na da esquerda ficam os pedaços a, em cima, e b, embaixo. Na da direita ficam c, em cima, e d, embaixo.';
export const alturas = [360, 330, 300, 270, 240];
/** a = 6, b = 9, c = 8 e d = 12, como no exemplo: os comprimentos do desenho estão nessa razão */
export const desenho = (H) => {
  const alt = H === 360 ? 300 : H - 45, y0 = 25, y1 = y0 + alt * 0.4, y2 = y0 + alt, e1 = alt * 1.02 / 15, L2 = 20 * e1, dx1 = Math.sqrt((15 * e1) ** 2 - alt * alt), dx2 = Math.sqrt(L2 * L2 - alt * alt);
  const xa = 166, xb = 300, P = (x, dx, t) => [x + dx * t, y0 + alt * t], ex = (x, dx, t0, t1) => seg(...P(x, dx, t0), ...P(x, dx, t1));
  const esq = [0, 0.4, 1].map((t) => P(xa, -dx1, t)), dir = [0, 0.4, 1].map((t) => P(xb, dx2, t));
  return [y0, y1, y2].map((y) => seg(44, y, 604, y)).join('') + ex(xa, -dx1, -0.06, 1.06) + ex(xb, dx2, -0.06, 1.06)
    + seg(...esq[0], ...esq[1], 'f-cos') + seg(...esq[1], ...esq[2], 'f-cos') + seg(...dir[0], ...dir[1], 'f-sen') + seg(...dir[1], ...dir[2], 'f-sen')
    + [...esq, ...dir].map((p) => ponto(...p, 'f-A', 6)).join('')
    + texto(esq[0][0] - 20, (y0 + y1) / 2 + 8, 'a = 6', { c: 'm cos', a: 'end', solto: true }) + texto(esq[1][0] - 30, (y1 + y2) / 2 + 8, 'b = 9', { c: 'm cos', a: 'end', solto: true })
    + texto((dir[0][0] + dir[1][0]) / 2 + 20, (y0 + y1) / 2 + 4, 'c = 8', { c: 'm sen', a: 'start', solto: true }) + texto((dir[1][0] + dir[2][0]) / 2 + 20, (y1 + y2) / 2 + 4, 'd', { c: 'm sen', a: 'start', solto: true });
};

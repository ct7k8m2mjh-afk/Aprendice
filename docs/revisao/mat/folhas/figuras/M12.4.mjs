import { texto, seg, area, ponto, reto, circulo, plano } from './ferramentas.mjs';
export const desc = 'Circunferência de centro C e raio r no plano. Um ponto P da linha forma com C um triângulo de 90 graus, com catetos x menos x do centro e y menos y do centro.';
export const alturas = [390, 360, 330, 300, 270];
/** nome com índice: "x − x" + "C" pequeno embaixo */
const ind = (x, y, s, i, c, a = 'middle') => texto(x, y, s, { c, a, solto: true }).replace('</text>', `<tspan dy="5" style="font-size:.7em">${i}</tspan></text>`);
export const desenho = (H) => {
  const e = (H - 52) / 11.3, p = plano({ x0: 320 - 6.6 * e, y0: H - 40, ex: e, ey: e, de: -0.5, ate: 12.4, baixo: -0.4, cima: 11.1 }), { X, Y } = p;
  const C = [X(6.2), Y(5.6)], P = [X(10.2), Y(8.6)], Q = [X(10.2), Y(5.6)];
  return area([C, Q, P]) + p.eixos + seg(C[0], C[1], C[0], Y(0), 'f-pj') + seg(X(0), C[1], C[0], C[1], 'f-pj') + circulo(...C, 5 * e)
    + seg(X(6.2), Y(0) - 5, X(6.2), Y(0) + 5, 'f-ax') + seg(X(0) - 5, Y(5.6), X(0) + 5, Y(5.6), 'f-ax') + ind(X(6.2), Y(0) + 26, 'x', 'C') + ind(X(0) - 12, Y(5.6) + 6, 'y', 'C', '', 'end')
    + seg(...C, ...Q, 'f-cos') + seg(...Q, ...P, 'f-cos') + seg(...C, ...P, 'f-sen') + reto(...Q, 90, 180, 13) + ponto(...C, 'f-A') + ponto(...P, 'f-A')
    + texto(C[0] - 10, C[1] - 12, 'C', { c: 'm', a: 'end', solto: true }) + texto(P[0] + 14, P[1] - 4, 'P = (x, y)', { c: 'm', a: 'start', solto: true })
    + texto(X(7.95), Y(7.15) - 8, 'r', { c: 'm sen', a: 'end', solto: true }) + ind((C[0] + Q[0]) / 2 + 4, Q[1] + 26, 'x − x', 'C', 'm cos') + ind(X(11.2) + 14, Y(7) + 6, 'y − y', 'C', 'm cos', 'start');
};

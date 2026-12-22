import { texto, seg, area, ponto, reto, plano } from './ferramentas.mjs';
export const desc = 'Reta 3x + 4y − 12 = 0, que corta os eixos em (4, 0) e (0, 3), e o ponto P = (5, 3). O caminho de P até a reta forma 90 graus com ela e mede 3.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const e = Math.min((H - 80) / 4, 72), p = plano({ x0: 320 - 2.7 * e, y0: H - 40 - 0.35 * e, ex: e, ey: e, de: -0.7, ate: 6.1, baixo: -0.45, cima: 3.75 }), { X, Y } = p;
  const P = [X(5), Y(3)], Q = [X(3.2), Y(0.6)], a = [X(4), Y(0)], b = [X(0), Y(3)], f = (x) => 3 - 0.75 * x;
  return area([a, b, P]) + p.eixos + seg(...b, ...P, 'f-pj') + seg(...a, ...P, 'f-pj') + seg(X(-0.7), Y(f(-0.7)), X(4.6), Y(f(4.6)))
    + p.marcaX(4) + p.marcaY(3) + reto(...Q, 53.13, 143.13, 16) + seg(...P, ...Q, 'f-sen') + ponto(...P, 'f-A') + ponto(...a, 'f-A') + ponto(...b, 'f-A')
    + texto(P[0] + 14, P[1] - 4, 'P = (5, 3)', { c: 'm', a: 'start', solto: true }) + texto((P[0] + Q[0]) / 2 - 10, (P[1] + Q[1]) / 2 - 8, 'd = 3', { c: 'm sen', a: 'end', solto: true })
    + texto(X(1.6) - 14, Y(1.8) + 26, 'base = 5', { c: 'm', a: 'end', solto: true });
};

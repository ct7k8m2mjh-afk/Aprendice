import { texto, seg, area, areaLivre, circulo, ponto, plano } from './ferramentas.mjs';
export const desc = 'Círculo de raio 4 com centro na origem e a reta x + y = 4, que o corta em (4, 0) e (0, 4). Os dois raios e a reta formam um triângulo; entre a reta e a circunferência fica a ponta, o segmento circular.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const e = Math.min((H - 24) / 9.1, 42), p = plano({ x0: 300, y0: H / 2 + 10, ex: e, ey: e, de: -4.7, ate: 6.5, baixo: -4.4, cima: 4.8 }), { X, Y } = p, A = [X(4), Y(0)], B = [X(0), Y(4)], O = [X(0), Y(0)], R = (4 * e).toFixed(1), m = 4 * Math.SQRT1_2, f = (n) => n.toFixed(1);
  return area([O, A, B]) + areaLivre(`M${f(A[0])} ${f(A[1])}A${R} ${R} 0 0 0 ${f(B[0])} ${f(B[1])}Z`, 'f-tc') + p.eixos + circulo(...O, 4 * e)
    + seg(X(-0.9), Y(4.9), X(4.9), Y(-0.9)) + seg(...O, ...A, 'f-sen') + seg(...O, ...B, 'f-sen') + ponto(...A, 'f-A') + ponto(...B, 'f-A')
    + texto(A[0] + 14, A[1] - 12, '(4, 0)', { a: 'start', solto: true }) + texto(B[0] - 11, B[1] + (e < 33 ? 38 : 30), '(0, 4)', { a: 'end', solto: true }) + (e >= 33 ? texto(X(1.5), Y(0.75) + 6, 'triângulo', { c: 'sen semh', solto: true }) : seg(X(0.9), Y(1.1), X(-0.2), Y(1.1), 'f-pj') + texto(X(-0.2) - 4, Y(1.1) + 6, 'triângulo', { c: 'sen', a: 'end', solto: true }))
    + seg(X(m * 0.88), Y(m * 0.88), X(m + 0.75), Y(m + 0.25), 'f-pj') + texto(X(m + 0.75) + 8, Y(m + 0.25) + 2, 'ponta', { c: 'm cos', a: 'start', solto: true })
    + texto(X(4.9) + 12, Y(-0.9) + 14, 'x + y = 4', { a: 'start', solto: true });
};

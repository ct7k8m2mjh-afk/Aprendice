import { texto, seg, area, ponto, reto, plano } from './ferramentas.mjs';
export const desc = 'Quadrilátero ABCD cortado pela diagonal AC, que mede 10. De um lado, a altura até B mede 4; do outro, a altura até D mede 3.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const e = Math.min((H - 50) / 6.6, 48), p = plano({ x0: 320 - 4.1 * e, y0: H - 34, ex: e, ey: e, de: -0.4, ate: 9.1, baixo: -0.3, cima: 6.9 }), { X, Y } = p, P = (x, y) => [X(x), Y(y)];
  const A = P(0, 0), B = P(8, 1), C = P(8, 6), D = P(3, 6), Fb = P(5.6, 4.2), Fd = P(4.8, 3.6), g = Math.atan(0.75) * 180 / Math.PI;
  return area([A, B, C]) + area([A, C, D], 'f-tc') + p.eixos + [3, 8].map((v) => p.marcaX(v)).join('') + [1, 6].map((v) => p.marcaY(v)).join('')
    + seg(X(0), Y(6), ...D, 'f-pj') + seg(...D, X(3), Y(0), 'f-pj') + seg(X(0), Y(1), ...B, 'f-pj') + seg(...B, X(8), Y(0), 'f-pj')
    + seg(...A, ...B) + seg(...B, ...C) + seg(...C, ...D) + seg(...D, ...A) + seg(...A, ...C)
    + seg(...B, ...Fb, 'f-sen') + seg(...D, ...Fd, 'f-cos') + reto(...Fb, g - 90, g, 13) + reto(...Fd, g + 90, g + 180, 13) + [A, B, C, D].map((q) => ponto(...q, 'f-A')).join('')
    + texto(A[0] - 12, A[1] - 12, 'A', { c: 'm', a: 'end', solto: true }) + texto(B[0] + 14, B[1] + 7, 'B', { c: 'm', a: 'start', solto: true }) + texto(C[0] + 14, C[1] + 4, 'C', { c: 'm', a: 'start', solto: true }) + texto(D[0] - 12, D[1] - 8, 'D', { c: 'm', a: 'end', solto: true })
    + texto(X(6.95) + 6, Y(2.6) + 2, '4', { c: 'm sen semh', a: 'start', solto: true }) + texto(X(3.85) + 6, Y(4.95) + 2, '3', { c: 'm cos semh', a: 'start', solto: true }) + texto(X(3) + 12, Y(1.62) + 7, 'AC = 10', { c: 'm semh', a: 'start', solto: true });
};

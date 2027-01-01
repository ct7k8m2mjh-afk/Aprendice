import { texto, seg, area, ponto, plano } from './ferramentas.mjs';
export const desc = 'Triângulo de cantos A = (1, 1), B = (7, 3) e C = (4, 5). O meio de AB é M = (4, 2), e o baricentro G = (4, 3) fica na mediana que vai de C até M.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const e = Math.min((H - 55) / 5.6, 72), x0 = 320 - 3.9 * e, p = plano({ x0, y0: H - 40, ex: e, ey: e, de: -0.35, ate: 7.7, baixo: -0.3, cima: 5.5 }), { X, Y } = p;
  const A = [X(1), Y(1)], B = [X(7), Y(3)], C = [X(4), Y(5)], M = [X(4), Y(2)], G = [X(4), Y(3)], N = [X(5.5), Y(4)], O = [X(2.5), Y(3)];
  // o risquinho igual nas duas metades de AB
  const risco = (P, Q) => { const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[1] - P[1]) / L * 8, -(Q[0] - P[0]) / L * 8]; return seg(mx - u[0], my - u[1], mx + u[0], my + u[1]); };
  return area([A, B, C]) + p.eixos + [1, 4, 7].map((v) => p.marcaX(v)).join('') + [1, 2, 3, 5].map((v) => p.marcaY(v)).join('')
    + seg(M[0], M[1], M[0], Y(0), 'f-pj') + seg(X(0), M[1], M[0], M[1], 'f-pj')
    + seg(...A, ...N, 'f-pj') + seg(...B, ...O, 'f-pj') + seg(...C, ...M, 'f-cos')
    + seg(...A, ...B) + seg(...B, ...C) + seg(...C, ...A) + risco(A, M) + risco(M, B)
    + [A, B, C].map((q) => ponto(...q, 'f-A')).join('') + ponto(...M, 'f-P', 8) + ponto(...G, 'f-P', 8)
    + texto(A[0] - 14, A[1] - 10, 'A', { c: 'm', a: 'end', solto: true }) + texto(B[0] + 15, B[1] + 6, 'B', { c: 'm', a: 'start', solto: true }) + texto(C[0] + 15, C[1] + 2, 'C', { c: 'm', a: 'start', solto: true })
    + texto(M[0] + 10, M[1] + 27, 'M: meio de AB', { c: 'm p', a: 'start', solto: true }) + texto(G[0] + 18, G[1] + 2, 'G', { c: 'm p', a: 'start', solto: true });
};

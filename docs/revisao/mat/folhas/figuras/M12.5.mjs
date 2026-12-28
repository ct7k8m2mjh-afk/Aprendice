import { texto, seg, area, ponto, reto, plano } from './ferramentas.mjs';
import { sarrus } from './M15.1.mjs';
export const desc = 'Triângulo de vértices A = (1, 1), B = (5, 1) e C = (2, 4), com base 4 e altura 3, área 6. Ao lado, o determinante dos vértices com as diagonais: as que descem dão 1, 2 e 20, e as que sobem dão 2, 4 e 5.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const e = 44, topo = Math.round((H - 250) / 2), p = plano({ x0: 62, y0: topo + 215, ex: e, ey: e, de: -0.3, ate: 5.7, baixo: -0.3, cima: 4.8 }), { X, Y } = p, A = [X(1), Y(1)], B = [X(5), Y(1)], C = [X(2), Y(4)], F = [X(2), Y(1)];
  return area([A, B, C]) + p.eixos + [1, 2, 5].map((v) => p.marcaX(v)).join('') + [1, 4].map((v) => p.marcaY(v)).join('')
    + seg(X(0), Y(4), ...C, 'f-pj') + seg(X(0), Y(1), ...A, 'f-pj') + [A, B, F].map((q) => seg(...q, q[0], Y(0), 'f-pj')).join('')
    + seg(...B, ...C) + seg(...C, ...A) + seg(...A, ...B, 'f-cos') + seg(...F, ...C, 'f-sen') + reto(...F, 0, 90, 12)
    + [A, B, C].map((q) => ponto(...q, 'f-A')).join('')
    + texto(A[0] - 8, A[1] - 13, 'A', { c: 'm', a: 'end', solto: true }) + texto(B[0] + 6, B[1] - 13, 'B', { c: 'm', a: 'start', solto: true }) + texto(C[0] + 13, C[1] - 2, 'C', { c: 'm', a: 'start', solto: true })
    + texto(X(3.45), A[1] + 25, 'base 4', { c: 'cos', solto: true }) + texto(F[0] + 11, Y(1.7) + 6, 'altura 3', { c: 'sen semh', a: 'start', solto: true })
    + sarrus({ x: 390, y: topo + 64, M: [[1, 1, 1], [5, 1, 1], [2, 4, 1]], sobe: [2, 4, 5], desce: [1, 2, 20], nomes: ['A', 'B', 'C'] });
};

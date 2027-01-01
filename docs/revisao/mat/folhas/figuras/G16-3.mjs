import { texto, seg, area, ponto, pauta, arco } from './ferramentas.mjs';
export const desc = 'À esquerda, um triângulo ABC em que a bissetriz de A divide o ângulo em dois iguais e corta BC em Z. À direita, outro triângulo com três linhas dos vértices aos lados opostos, que passam pelo mesmo ponto e cortam os lados em P, M e N.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const y0 = pauta(H - 65), rad = 180 / Math.PI, em = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], g = (p, q) => (Math.atan2(p[1] - q[1], q[0] - p[0]) * rad + 360) % 360;
  // AB = 6, AC = 9, BC = 10: BZ = 4 e CZ = 6, como no exemplo
  const u = Math.min(27, (y0 - 30) / 5.333), B = [44, y0], C = [44 + 10 * u, y0], A = [44 + 2.75 * u, y0 - Math.sqrt(36 - 2.75 ** 2) * u], Z = [44 + 4 * u, y0];
  const x = 346, k = 25, B2 = [x, y0], C2 = [x + 10 * k, y0], A2 = [x + 4 * k, y0 - Math.min(190, y0 - 30)], M = em(B2, C2, 0.4), P = em(A2, B2, 0.5); // ponto comum: AP/PB = 1, BM/MC = 2/3, então CN/NA = 3/2
  const N = em(C2, A2, 0.6);
  const cruza = (p, q, r, s) => { const d = (p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0]), a = p[0] * q[1] - p[1] * q[0], b = r[0] * s[1] - r[1] * s[0]; return [(a * (r[0] - s[0]) - (p[0] - q[0]) * b) / d, (a * (r[1] - s[1]) - (p[1] - q[1]) * b) / d]; };
  const I = cruza(A2, M, B2, N), gb = g(A, B), gz = g(A, Z), gc = g(A, C);
  return area([A, B, C]) + arco(...A, 34, gb, gc) + [[gb, gz], [gz, gc]].map(([i, j]) => texto(A[0] + 54 * Math.cos((i + j) / 2 / rad), A[1] - 54 * Math.sin((i + j) / 2 / rad) + 5, 'x', { c: 'p semh', solto: true })).join('') + seg(...B, ...C) + seg(...A, ...B, 'f-cos') + seg(...B, ...Z, 'f-cos') + seg(...A, ...C, 'f-sen') + seg(...Z, ...C, 'f-sen') + seg(...A, ...Z) + ponto(...Z, 'f-A', 6)
    + texto(A[0], A[1] - 12, 'A', { c: 'm', solto: true }) + texto(B[0] + 2, y0 + 28, 'B', { c: 'm' }) + texto(C[0] - 2, y0 + 28, 'C', { c: 'm' }) + texto(Z[0], y0 + 28, 'Z', { c: 'm' }) + texto(44 + 5 * u, y0 + 58, 'bissetriz de A')
    + area([A2, B2, C2]) + seg(...A2, ...B2) + seg(...B2, ...C2) + seg(...C2, ...A2) + seg(...A2, ...M, 'f-arco') + seg(...B2, ...N, 'f-arco') + seg(...C2, ...P, 'f-arco') + [P, M, N].map((q) => ponto(...q, 'f-A', 5)).join('') + ponto(...I, 'f-b2', 8)
    + texto(A2[0], A2[1] - 12, 'A', { c: 'm', solto: true }) + texto(B2[0] + 2, y0 + 28, 'B', { c: 'm' }) + texto(C2[0] - 2, y0 + 28, 'C', { c: 'm' }) + texto(M[0], y0 + 28, 'M', { c: 'm' }) + texto(P[0] - 14, P[1] + 2, 'P', { c: 'm', a: 'end', solto: true }) + texto(N[0] + 12, N[1] - 4, 'N', { c: 'm', a: 'start', solto: true }) + texto(x + 5 * k, y0 + 58, 'Ceva: três linhas num ponto');
};

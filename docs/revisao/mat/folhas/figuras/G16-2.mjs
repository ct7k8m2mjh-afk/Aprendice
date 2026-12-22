import { texto, seg, area, ponto, pauta } from './ferramentas.mjs';
export const desc = 'À esquerda, um triângulo com M e N no meio de dois lados: MN é paralela ao lado a e mede a metade dele. À direita, um trapézio de bases B e b, com a base média MN; as duas diagonais cortam essa base média nos pontos P e Q.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  const y0 = pauta(H - 35), h = Math.min(210, y0 - 34), y1 = y0 - h, ym = y0 - h / 2, md = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const A = [138, y1], B = [50, y0], C = [264, y0], M = md(A, B), N = md(A, C);
  // trapézio de bases 14 e 6, como no exemplo
  const u = 19, x = 326, E = [x, y0], F = [x + 14 * u, y0], G = [x + 9 * u, y1], K = [x + 3 * u, y1], M2 = md(E, K), N2 = md(F, G), P = md(K, F), Q = md(E, G), [p, q] = P[0] < Q[0] ? [P, Q] : [Q, P];
  return area([A, B, C]) + seg(...A, ...B) + seg(...A, ...C) + seg(...B, ...C, 'f-cos') + seg(...M, ...N, 'f-sen') + [M, N].map((k) => ponto(...k, 'f-esp', 6)).join('')
    + texto((B[0] + C[0]) / 2, y0 + 28, 'a', { c: 'm cos' }) + texto(M[0] - 14, ym + 7, 'M', { c: 'm sen', a: 'end', solto: true }) + texto(N[0] + 14, ym + 7, 'N', { c: 'm sen', a: 'start', solto: true })
    + area([E, F, G, K]) + seg(...E, ...K) + seg(...F, ...G) + seg(...E, ...G, 'f-pj') + seg(...F, ...K, 'f-pj') + seg(...E, ...F, 'f-cos') + seg(...K, ...G, 'f-cos') + seg(...M2, ...N2, 'f-sen') + [M2, N2, p, q].map((k) => ponto(...k, 'f-esp', 6)).join('')
    + texto(x + 7 * u, y0 + 28, 'B', { c: 'm cos' }) + texto(x + 6 * u, y1 - 12, 'b', { c: 'm cos', solto: true }) + texto(M2[0] - 14, ym + 7, 'M', { c: 'm sen', a: 'end', solto: true }) + texto(N2[0] + 14, ym + 7, 'N', { c: 'm sen', a: 'start', solto: true }) + texto(p[0] - 4, ym + 30, 'P', { c: 'm semh', solto: true }) + texto(q[0] + 4, ym + 30, 'Q', { c: 'm semh', solto: true });
};

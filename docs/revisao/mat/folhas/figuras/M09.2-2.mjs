import { texto, seg, area, ponto, pauta } from './ferramentas.mjs';
export const desc = 'Triângulo ABC com uma reta DE paralela ao lado BC. AD mede 4, DB mede 2, AE mede 6 e EC é o que se procura. Por A passa outra reta tracejada, também paralela a BC.';
export const alturas = [360, 330, 300, 270];
/** AB = 6, AC = 9 e BC = 10; D e E a dois terços de A, como no exemplo */
export const desenho = (H) => {
  const y0 = pauta(H - 35), h = Math.sqrt(36 - 2.75 ** 2), u = Math.min(50, (y0 - 34) / h), x0 = 320 - 5 * u, A = [x0 + 2.75 * u, y0 - h * u], B = [x0, y0], C = [x0 + 10 * u, y0], em = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], D = em(A, B, 2 / 3), E = em(A, C, 2 / 3);
  return area([A, B, C]) + seg(A[0] - 150, A[1], A[0] + 300, A[1], 'f-pj') + seg(...B, ...C) + seg(D[0] - 34, D[1], E[0] + 34, E[1]) + seg(...A, ...B, 'f-cos') + seg(...A, ...C, 'f-sen') + [A, B, C, D, E].map((p) => ponto(...p, 'f-A', 6)).join('')
    + texto(A[0] + 4, A[1] - 13, 'A', { c: 'm', solto: true }) + texto(B[0] - 4, y0 + 28, 'B', { c: 'm' }) + texto(C[0] + 4, y0 + 28, 'C', { c: 'm' }) + texto(D[0] - 26, D[1] - 10, 'D', { c: 'm', solto: true }) + texto(E[0] + 26, E[1] - 10, 'E', { c: 'm', solto: true })
    + texto(em(A, B, 0.33)[0] - 16, em(A, B, 0.33)[1] + 6, '4', { c: 'm cos', a: 'end', solto: true }) + texto(em(A, B, 0.85)[0] - 16, em(A, B, 0.85)[1] + 6, '2', { c: 'm cos', a: 'end', solto: true })
    + texto(em(A, C, 0.33)[0] + 14, em(A, C, 0.33)[1] - 4, '6', { c: 'm sen', a: 'start', solto: true }) + texto(em(A, C, 0.85)[0] + 14, em(A, C, 0.85)[1] - 2, 'EC', { c: 'm sen', a: 'start', solto: true });
};

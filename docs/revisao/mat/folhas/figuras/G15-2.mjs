import { texto, seg, area, ponto, pauta } from './ferramentas.mjs';
export const desc = 'Triângulo com as três medianas. Elas se cruzam em G. Na mediana AM, o pedaço de A até G vale 2 partes, e o de G até M vale 1 parte.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const y0 = pauta(H - 35), y1 = 34, x0 = 50, x1 = 590, xa = 226, A = [xa, y1], B = [x0, y0], C = [x1, y0], M = [(x0 + x1) / 2, y0], N = [(xa + x1) / 2, (y0 + y1) / 2], L = [(xa + x0) / 2, (y0 + y1) / 2], G = [(xa + x0 + x1) / 3, (y1 + 2 * y0) / 3];
  const meio = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  return area([A, B, C]) + seg(...B, ...N, 'f-pj') + seg(...C, ...L, 'f-pj') + seg(...A, ...B) + seg(...B, ...C) + seg(...A, ...C)
    + seg(...A, ...G, 'f-cos') + seg(...G, ...M, 'f-sen') + ponto(...meio(A, G, 0.5), 'f-esp', 6) + ponto(...G, 'f-A', 8) + ponto(...M, 'f-esp', 6)
    + texto(meio(A, G, 0.6)[0] + 14, meio(A, G, 0.6)[1] + 6, '2 partes', { c: 'cos semh', a: 'start', solto: true }) + texto(meio(G, M, 0.6)[0] + 14, meio(G, M, 0.6)[1] + 6, '1 parte', { c: 'sen semh', a: 'start', solto: true })
    + texto(xa - 20, y1 + 10, 'A', { c: 'm', solto: true }) + texto(M[0], y0 + 28, 'M', { c: 'm' }) + texto(G[0] - 16, G[1] - 14, 'G', { c: 'm semh', a: 'end', solto: true });
};

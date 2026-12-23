import { texto, seg, area, reto, pauta } from './ferramentas.mjs';
export const desc = 'Triângulo retângulo com a hipotenusa a deitada. A altura h sai do ângulo de 90 graus e divide a hipotenusa em m e n. O cateto b e a projeção m, do mesmo lado, estão em terracota; o cateto c e a projeção n estão em azul.';
export const alturas = [360, 330, 300, 270];
/** m = 9, n = 16, h = 12, b = 15 e c = 20, como no exemplo */
export const desenho = (H) => {
  const y0 = pauta(H - 95), u = Math.min(21.6, (y0 - 14) / 12), x0 = 320 - 12.5 * u, x1 = x0 + 25 * u, A = [x0, y0], B = [x1, y0], C = [x0 + 9 * u, y0 - 12 * u], P = [C[0], y0], g = Math.atan2(12, 9) * 180 / Math.PI, ya = y0 + 50;
  return area([A, B, C]) + reto(...C, 180 + g, 270 + g, 18) + reto(...P, 0, 90, 16) + seg(...C, ...P) + seg(...A, ...C, 'f-cos') + seg(...B, ...C, 'f-sen') + seg(...A, ...P, 'f-cos') + seg(...P, ...B, 'f-sen')
    + texto((A[0] + C[0]) / 2 - 16, (A[1] + C[1]) / 2, 'b', { c: 'm cos', a: 'end', solto: true }) + texto((B[0] + C[0]) / 2 + 16, (B[1] + C[1]) / 2 - 2, 'c', { c: 'm sen', a: 'start', solto: true }) + texto(P[0] + 14, y0 - 5.4 * u, 'h', { c: 'm semh', a: 'start', solto: true })
    + texto((A[0] + P[0]) / 2, y0 + 28, 'm', { c: 'm cos' }) + texto((B[0] + P[0]) / 2, y0 + 28, 'n', { c: 'm sen' })
    + seg(x0, ya, x1, ya, 'f-ax') + seg(x0, ya - 8, x0, ya + 8, 'f-ax') + seg(x1, ya - 8, x1, ya + 8, 'f-ax') + texto(320, ya + 8, 'a', { c: 'm', solto: true });
};

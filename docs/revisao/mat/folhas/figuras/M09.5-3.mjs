import { texto, seg, circulo, ponto } from './ferramentas.mjs';
export const desc = 'Do ponto P, fora da circunferência, saem duas retas que a cortam: a de cima em A e B, a de baixo em C e D. PA mede 4, PB mede 9, PC mede 3 e PD mede 12: 4 vezes 9 é igual a 3 vezes 12, que dá 36. A tangente PT mede 6. O arco de A a C mede cerca de 36 graus, e o de B a D, 136 graus.';
export const alturas = [390, 360, 330, 300, 270, 240];
const rad = (g) => g * Math.PI / 180, n = (x) => Math.round(x * 10) / 10;
const grosso = (a, b, c) => `<line class="${c}" style="stroke-width:4" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"/>`;
export const desenho = (H) => {
  // circunferência de raio 5; a potência de P é 36, então OP² = 36 + 25
  const d = Math.sqrt(61), u = Math.min((H - 56) / 10, 40), cy = 40 + 5 * u, larg = (d + 5) * u, px = 320 - larg / 2 + 6;
  const g1 = Math.acos(6.5 / d), g2 = -Math.acos(7.5 / d), gt = -Math.asin(5 / d);
  const q = (r, g) => [px + r * u * Math.cos(g), cy - r * u * Math.sin(g)], P = [px, cy];
  const A = q(4, g1), B = q(9, g1), C = q(3, g2), D = q(12, g2), T = q(6, gt);
  const fora = (g, x, s, k, c) => { const m = q(x, g); return texto(m[0] - k * Math.sin(g), m[1] - k * Math.cos(g) + 7, s, { c, solto: true }); };
  return circulo(px + d * u, cy, 5 * u) + seg(...P, ...T, 'f-pj') + grosso(P, B, 'f-cos') + grosso(P, D, 'f-sen')
    + [A, B].map((v) => ponto(...v, 'f-A', 6)).join('') + [C, D].map((v) => ponto(...v, 'f-A', 6)).join('') + ponto(...T, 'f-esp', 6) + ponto(...P, 'f-P', 7)
    + texto(P[0] - 16, P[1] + 7, 'P', { c: 'm', solto: true })
    + texto(A[0] - 10, A[1] - 12, 'A', { c: 'm', solto: true }) + texto(B[0] + 6, B[1] - 12, 'B', { c: 'm', solto: true })
    + texto(C[0] + 18, C[1] - 12, 'C', { c: 'm', solto: true }) + texto(D[0] + 18, D[1] + 10, 'D', { c: 'm', solto: true }) + texto(T[0] - 12, T[1] + 24, 'T', { c: 'm', solto: true })
    + texto(px + d * u - 5 * u * .8 * Math.cos(rad(8.4)), cy - 5 * u * .8 * Math.sin(rad(8.4)) + 5, '36°', { c: 'l', solto: true }) + texto(px + d * u + 5 * u * .8 * Math.cos(rad(26)), cy - 5 * u * .8 * Math.sin(rad(26)) + 5, '136°', { c: 'l', solto: true })
    + fora(g1, 2, '4', 20, 'm cos') + fora(g1, 6.5, '5', -24, 'm cos') + fora(g2, 1.7, '3', 18, 'm sen') + fora(g2, 7.5, '9', 20, 'm sen') + fora(gt, 3.4, '6', -22, 'l');
};

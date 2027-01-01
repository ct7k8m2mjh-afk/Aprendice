import { texto, seg, area, areaLivre, ponto, pauta } from './ferramentas.mjs';
export const desc = 'Dois triângulos com o mesmo ângulo A, de 30 graus, o mesmo lado b e o mesmo lado a, de 6. Da ponta C, o lado a chega à base em dois lugares: num deles, o ângulo B mede 60 graus; no outro, 120 graus.';
export const alturas = [330, 300, 270, 240, 210];
const rad = (g) => g * Math.PI / 180, n = (x) => Math.round(x * 10) / 10;
const cunha = (cx, cy, r, a, b, azul) => {
  const p = (g) => `${n(cx + r * Math.cos(rad(g)))} ${n(cy - r * Math.sin(rad(g)))}`, arc = `A${r} ${r} 0 0 0 ${p(b)}`;
  return areaLivre(`M${n(cx)} ${n(cy)}L${p(a)}${arc}Z`, azul ? 'f-tri' : 'f-tc') + `<path class="${azul ? 'f-arco' : 'f-cos'}" style="fill:none;stroke-width:3" d="M${p(a)}${arc}"/>`;
};
const linha = (P, S, c) => `<line class="${c}" style="stroke-width:5" x1="${n(P[0])}" y1="${n(P[1])}" x2="${n(S[0])}" y2="${n(S[1])}"/>`;
export const desenho = (H) => {
  // A = 30°, b = 6√3, a = 6: a ponta C fica a 3√3 da base, e B cai a 6 ou a 12 de A
  const y0 = pauta(H - 32), h = 3 * Math.sqrt(3), u = Math.min(41, (y0 - 34) / h), x0 = 324 - 6 * u, q = (x, y = 0) => [x0 + x * u, y0 - y * u];
  const A = q(0), C = q(9, h), B1 = q(6), B2 = q(12), r = Math.min(34, u);
  return area([A, B2, C], 'f-q') + area([A, B1, C], 'f-tri') + cunha(...A, r + 14, 0, 30, true) + cunha(...B1, r, 60, 180, false) + cunha(...B2, r, 120, 180, false)
    + seg(...A, ...B2, 'f-r') + linha(A, C, 'f-cos') + linha(C, B1, 'f-sen') + linha(C, B2, 'f-sen') + ponto(...C, 'f-A', 5)
    + texto(A[0] + (r + 34) * Math.cos(rad(14)), A[1] - (r + 34) * Math.sin(rad(14)) + 6, '30°', { c: 'm p semh', solto: true }) + texto(C[0], C[1] - 13, 'C', { c: 'm', solto: true }) + texto(A[0] - 4, y0 + 28, 'A', { c: 'm p' })
    + texto((A[0] + C[0]) / 2 - 12, (A[1] + C[1]) / 2 - 12, 'b = 6√3', { c: 'm cos', a: 'end', solto: true })
    + texto((B1[0] + C[0]) / 2 - 12, (B1[1] + C[1]) / 2 - 2, 'a = 6', { c: 'm sen semh', a: 'end', solto: true }) + texto((B2[0] + C[0]) / 2 + 12, (B2[1] + C[1]) / 2 - 2, 'a = 6', { c: 'm sen', a: 'start', solto: true })
    + texto(B1[0], y0 + 28, 'B = 120°', { c: 'm cos' }) + texto(B2[0] - 8, y0 + 28, 'B = 60°', { c: 'm cos' });
};

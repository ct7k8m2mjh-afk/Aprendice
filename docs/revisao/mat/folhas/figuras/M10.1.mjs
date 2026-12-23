import { texto, seg, area, areaLivre, reto, pauta } from './ferramentas.mjs';
export const desc = 'Triângulo retângulo de lados 6, 8 e 10. O ângulo alfa está embaixo, à esquerda: o cateto de 8 encosta nele e é o adjacente; o cateto de 6 fica em frente a ele e é o oposto; o lado de 10, em frente ao ângulo de 90 graus, é a hipotenusa. O outro ângulo é beta.';
export const alturas = [330, 300, 270, 240, 210];
const rad = (g) => g * Math.PI / 180, n = (x) => Math.round(x * 10) / 10;
/** fatia de a até b graus, com a borda na cor */
const cunha = (cx, cy, r, a, b, azul) => {
  const p = (g) => `${n(cx + r * Math.cos(rad(g)))} ${n(cy - r * Math.sin(rad(g)))}`, arc = `A${r} ${r} 0 0 0 ${p(b)}`;
  return areaLivre(`M${n(cx)} ${n(cy)}L${p(a)}${arc}Z`, azul ? 'f-tri' : 'f-tc') + `<path class="${azul ? 'f-arco' : 'f-cos'}" style="fill:none;stroke-width:3" d="M${p(a)}${arc}"/>`;
};
const dir = (Q, S) => Math.atan2(Q[1] - S[1], S[0] - Q[0]) * 180 / Math.PI;
/** ângulo do vértice V entre as pontas U e W */
const angulo = (V, U, W, r, azul) => { let a = dir(V, U), b = dir(V, W); let d = ((b - a) % 360 + 360) % 360; if (d > 180) { [a, b] = [b, a]; d = 360 - d; } return cunha(V[0], V[1], r, a, a + d, azul); };
const meioAng = (V, U, W, r) => { const u = [U[0] - V[0], U[1] - V[1]], w = [W[0] - V[0], W[1] - V[1]], lu = Math.hypot(...u), lw = Math.hypot(...w), m = [u[0] / lu + w[0] / lw, u[1] / lu + w[1] / lw], l = Math.hypot(...m); return [V[0] + m[0] / l * r, V[1] + m[1] / l * r]; };
const s2 = (a, b, c) => seg(a[0], a[1], b[0], b[1], c);
export const desenho = (H) => {
  const y0 = pauta(H - 32), u = Math.min(43, (y0 - 14) / 6), x0 = 300 - 4 * u, A = [x0, y0], C = [x0 + 8 * u, y0], B = [x0 + 8 * u, y0 - 6 * u];
  const ga = Math.atan2(6, 8) * 180 / Math.PI;
  return area([A, C, B], 'f-tri') + cunha(...A, 56, 0, ga, true) + reto(...C, 90, 180, 18) + angulo(B, A, C, 40, false)
    + s2(A, B, 'f-r') + s2(A, C, 'f-cos') + s2(C, B, 'f-sen')
    + texto(...((p) => [p[0], p[1] + 7])(meioAng(A, B, C, 78)), 'α', { c: 'm p semh', solto: true }) + texto(...((p) => [p[0], p[1] + 7])(meioAng(B, A, C, 60)), 'β', { c: 'm cos semh', solto: true })
    + texto(x0 + 4 * u, y0 + 28, 'cateto adjacente: 8', { c: 'm cos' }) + texto(C[0] + 16, y0 - 3 * u - 8, 'cateto', { c: 'm sen', a: 'start', solto: true }) + texto(C[0] + 16, y0 - 3 * u + 20, 'oposto: 6', { c: 'm sen', a: 'start', solto: true })
    + texto(x0 + 4 * u - 16, y0 - 3 * u - 14, 'hipotenusa: 10', { c: 'm', a: 'end', solto: true });
};

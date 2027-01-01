import { texto, seg, area, areaLivre, pauta } from './ferramentas.mjs';
export const desc = 'Triângulo com o ângulo A de 60 graus embaixo, à esquerda. Os lados b, de 5, e c, de 8, formam o ângulo A. O lado a, em frente ao ângulo, mede 7.';
export const alturas = [360, 330, 300, 270, 240, 210];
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
  const y0 = pauta(H - 32), hb = 5 * Math.sin(rad(60)), u = Math.min(64, (y0 - 14) / hb), x0 = 320 - 4 * u, A = [x0, y0], B = [x0 + 8 * u, y0], C = [x0 + 2.5 * u, y0 - hb * u];
  const r = Math.min(62, u * 1.1);
  return area([A, B, C], 'f-q') + cunha(...A, r, 0, 60, true) + s2(A, B, 'f-cos') + s2(A, C, 'f-cos') + s2(B, C, 'f-sen')
    + texto(A[0] + (r + 22) * Math.cos(rad(30)), A[1] - (r + 22) * .5 + 6, '60°', { c: 'm p semh', solto: true })
    + texto(A[0] - 16, A[1] + 8, 'A', { c: 'm p', solto: true })
    + texto((A[0] + C[0]) / 2 - 18, (A[1] + C[1]) / 2, 'b = 5', { c: 'm cos', a: 'end', solto: true }) + texto((A[0] + B[0]) / 2, y0 + 28, 'c = 8', { c: 'm cos' })
    + texto((B[0] + C[0]) / 2 + 14, (B[1] + C[1]) / 2 - 12, 'a = ?', { c: 'm sen', a: 'start', solto: true });
};

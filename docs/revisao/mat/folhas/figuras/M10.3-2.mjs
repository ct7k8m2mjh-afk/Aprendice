import { texto, seg, area, areaLivre, arco, pauta } from './ferramentas.mjs';
export const desc = 'Triângulo de lados 3, 5 e 7. O ângulo A, entre os lados 3 e 5, é maior que 90 graus e fica em frente ao lado 7, o maior. Do outro lado da reta de baixo, o ângulo que falta para 180 graus é o espelho, de 60 graus.';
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
  // o lado 3 deitado; o lado 5 sobe com 60° do outro lado: entre eles, 120°
  const y0 = pauta(H - 32), h = 5 * Math.sin(rad(60)), u = Math.min(64, (y0 - 14) / h), x0 = 312 - 2.9 * u, A = [x0 + 3 * u, y0], C = [x0, y0], B = [x0 + 5.5 * u, y0 - h * u];
  const r = Math.min(42, u * .72), m = [A[0] + (r + 20) * Math.cos(rad(120)), A[1] - (r + 20) * Math.sin(rad(120)) + 7];
  return area([A, B, C], 'f-q') + cunha(...A, r, 60, 180, true) + s2(A, [A[0] + 2.9 * u, y0], 'f-pj') + arco(A[0], y0, r + 12, 0, 60, 'f-pj')
    + s2(B, C, 'f-sen') + s2(C, A, 'f-cos') + s2(A, B, 'f-cos')
    + texto(m[0], m[1], '?', { c: 'm p semh', solto: true }) + texto(A[0], y0 + 28, 'A', { c: 'm p' })
    + texto(x0 + 1.5 * u, y0 + 28, 'b = 3', { c: 'm cos' }) + texto((A[0] + B[0]) / 2 + 16, (A[1] + B[1]) / 2 + 2, 'c = 5', { c: 'm cos', a: 'start', solto: true })
    + texto((B[0] + C[0]) / 2 - 14, (B[1] + C[1]) / 2 - 12, 'a = 7', { c: 'm sen', a: 'end', solto: true })
    + texto(A[0] + (r + 22) * Math.cos(rad(26)), y0 - (r + 22) * Math.sin(rad(26)) + 5, 'espelho: 60°', { c: 'l', a: 'start', solto: true });
};

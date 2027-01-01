import { texto, seg, area, areaLivre, arco, reto, pauta } from './ferramentas.mjs';
export const desc = 'À esquerda, a metade de um triângulo de lados 2: a base mede 1, a altura mede raiz de 3 e os ângulos são 60 e 30 graus. À direita, a metade de um quadrado de lado 1: a diagonal mede raiz de 2 e os ângulos são de 45 graus.';
export const alturas = [270, 240, 210, 180];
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
  const y0 = pauta(H - 32), h = Math.min(y0 - 14, 200), k = h / Math.sqrt(3), xa = 180, A = [xa - k, y0], M = [xa, y0], T = [xa, y0 - h], Z = [xa + k, y0];
  let o = area([A, M, T], 'f-tri') + s2(T, Z, 'f-pj') + s2(M, Z, 'f-pj') + cunha(...A, 30, 0, 60, true) + angulo(T, A, M, 46, false) + reto(...M, 90, 180, 13);
  o += s2(A, M, 'f-r') + s2(M, T, 'f-r') + s2(A, T, 'f-r');
  o += texto(A[0] + 45 * Math.cos(rad(28)) + 6, y0 - 12, '60°', { c: 'p semh', solto: true }) + texto(T[0] - 19, T[1] + 70, '30°', { c: 'cos semh', solto: true });
  o += texto(xa - k / 2, y0 + 28, '1', { c: 'm' }) + texto(xa + 12, y0 - h * .42, '√3', { c: 'm', a: 'start', solto: true }) + texto(xa - k / 2 - 14, y0 - h / 2, '2', { c: 'm', a: 'end', solto: true });
  const q = Math.min(h, 176), xb = 372, P = [xb, y0], Q = [xb + q, y0], R = [xb + q, y0 - q], S = [xb, y0 - q];
  o += area([P, Q, R], 'f-tri') + s2(P, S, 'f-pj') + s2(S, R, 'f-pj') + arco(...P, 38, 0, 45, 'f-c') + arco(...R, 38, 225, 270, 'f-c') + reto(...Q, 90, 180, 13);
  o += s2(P, Q, 'f-r') + s2(Q, R, 'f-r') + s2(P, R, 'f-r');
  o += texto(P[0] + 58, y0 - 12, '45°', { c: 'semh', solto: true }) + texto(R[0] - 20, R[1] + 62, '45°', { c: 'semh', solto: true });
  o += texto(xb + q / 2, y0 + 28, '1', { c: 'm' }) + texto(xb + q + 12, y0 - q / 2 + 7, '1', { c: 'm', a: 'start', solto: true }) + texto(xb + q / 2 - 12, y0 - q / 2 - 10, '√2', { c: 'm', a: 'end', solto: true });
  return o;
};

import { texto, seg, area, areaLivre, arco, circulo, ponto } from './ferramentas.mjs';
export const desc = 'Triângulo ABC dentro de uma circunferência que passa pelas três pontas. O lado a, em azul, fica em frente ao ângulo A, também em azul; o lado b, em terracota, fica em frente ao ângulo B, em terracota; o lado c fica em frente a C. O raio R vai do centro até a circunferência.';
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
  // ângulos de 45°, 60° e 75°: cada um é a metade do arco em frente
  const R = H / 2 - 14, cx = 320, cy = H / 2, pt = (g) => [cx + R * Math.cos(rad(g)), cy - R * Math.sin(rad(g))];
  const A = pt(195), B = pt(345), C = pt(75), O = [cx, cy], Q = pt(290), k = H < 270 ? .78 : 1;
  const lado = (P, S, d) => { const m = [(P[0] + S[0]) / 2, (P[1] + S[1]) / 2], L = Math.hypot(m[0] - cx, m[1] - cy); return [m[0] + (m[0] - cx) / L * d, m[1] + (m[1] - cy) / L * d + 7]; };
  const linha = (P, S, c) => `<line class="${c}" style="stroke-width:5" x1="${n(P[0])}" y1="${n(P[1])}" x2="${n(S[0])}" y2="${n(S[1])}"/>`;
  const nome = (V, U, W, s, c, r) => { const m = meioAng(V, U, W, r); return texto(m[0], m[1] + 7, s, { c, solto: true }); };
  const da = dir(C, A) + 360, db = dir(C, B) + 360;
  return circulo(cx, cy, R) + area([A, B, C], 'f-q') + angulo(A, B, C, 50 * k, true) + angulo(B, A, C, 46 * k, false) + arco(C[0], C[1], 38 * k, da, db, 'f-c')
    + s2(O, Q, 'f-pj') + ponto(cx, cy, 'f-A', 4) + linha(A, B, 'f-r') + linha(B, C, 'f-sen') + linha(C, A, 'f-cos')
    + nome(A, B, C, 'A', 'm sen semh', 72 * k) + nome(B, A, C, 'B', 'm cos semh', 68 * k) + nome(C, A, B, 'C', 'm semh', 58 * k)
    + texto(...lado(B, C, H < 270 ? 16 : 24), 'a', { c: 'm sen', solto: true }) + texto(...lado(C, A, 26), 'b', { c: 'm cos', solto: true }) + texto(cx - R * .42, lado(A, B, 24)[1], 'c', { c: 'm', solto: true })
    + texto(cx + R * .2 + 18, cy + R * .7, 'R', { c: 'm l', solto: true });
};

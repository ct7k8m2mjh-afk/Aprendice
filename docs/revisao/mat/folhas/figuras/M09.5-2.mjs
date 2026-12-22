import { texto, seg, areaLivre, circulo, ponto, arco } from './ferramentas.mjs';
export const desc = 'Circunferência de centro O com o arco AB de 100 graus em destaque. O ângulo central AOB mede 100 graus; o ângulo inscrito APB, com a ponta na circunferência, mede 50 graus. O ângulo entre a tangente em A e a corda AB também mede 50 graus.';
export const alturas = [420, 390, 360, 330, 300];
const rad = (g) => g * Math.PI / 180, n = (x) => Math.round(x * 10) / 10;
const cunha = (cx, cy, r, a, b, azul) => {
  const p = (g) => `${n(cx + r * Math.cos(rad(g)))} ${n(cy - r * Math.sin(rad(g)))}`, arc = `A${r} ${r} 0 0 0 ${p(b)}`;
  return areaLivre(`M${n(cx)} ${n(cy)}L${p(a)}${arc}Z`, azul ? 'f-tri' : 'f-tc') + `<path class="${azul ? 'f-arco' : 'f-cos'}" style="fill:none;stroke-width:3" d="M${p(a)}${arc}"/>`;
};
const grosso = (x1, y1, x2, y2, cos) => `<line class="${cos ? 'f-cos' : 'f-sen'}" style="stroke-width:3.4" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`;
export const desenho = (H) => {
  const R = (H - 84) / 2, cx = 320, cy = 30 + R, pt = (g) => [cx + R * Math.cos(rad(g)), cy - R * Math.sin(rad(g))];
  const A = pt(220), B = pt(320), P = pt(72);
  const dir = (Q, S) => Math.atan2(Q[1] - S[1], S[0] - Q[0]) * 180 / Math.PI;
  const pa = dir(P, A) + 360, pb = dir(P, B) + 360;
  let o = cunha(cx, cy, 44, 220, 320, false) + cunha(P[0], P[1], 62, pa, pb, true);
  o += circulo(cx, cy, R) + arco(cx, cy, R, 220, 320, 'f-arco f-g');
  o += grosso(P[0], P[1], A[0], A[1]) + grosso(P[0], P[1], B[0], B[1]) + grosso(cx, cy, A[0], A[1], 1) + grosso(cx, cy, B[0], B[1], 1);
  o += ponto(cx, cy, 'f-A', 5) + ponto(...A, 'f-A', 6) + ponto(...B, 'f-A', 6) + ponto(...P, 'f-P', 7);
  o += texto(cx, cy - 14, 'O', { c: 'm', solto: true }) + texto(A[0] - 18, A[1] + 12, 'A', { c: 'm', solto: true }) + texto(B[0] + 18, B[1] + 12, 'B', { c: 'm', solto: true }) + texto(P[0] + 16, P[1] - 6, 'P', { c: 'm', solto: true });
  o += texto(cx, cy + 68, '100°', { c: 'm cos', solto: true });
  const mp = rad((pa + pb) / 2);
  o += texto(P[0] + 86 * Math.cos(mp), P[1] - 86 * Math.sin(mp) + 7, '50°', { c: 'm p', solto: true });
  o += texto(cx, cy + R + 34, 'arco AB = 100°', { c: 'm p', solto: true });
  return o;
};

import { texto, ret, circulo, areaLivre } from './ferramentas.mjs';
export const desc = 'Três círculos: inglês, com 20, espanhol, com 18, e francês, com 15. No centro 3. Nos pares 4, 3 e 2. Só em um: 10, 9 e 7. Fora dos círculos: 12.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const t = 6, b = H - 10, n = (x) => x.toFixed(1), r = Math.min(103, (b - t - 34) / (2 + .62 * Math.sqrt(3))), l = r * .62, k = l * Math.sqrt(3), y1 = (t + b) / 2 - l * Math.sqrt(3) / 2, y2 = y1 + k, cx = 318, A = [cx - l, y1], B = [cx + l, y1], C = [cx, y2], z = Math.max(20, Math.min(27, r * .27));
  let s = ret(48, t, 544, b - t, 'f-b0', 14);
  // região central: interseção dos três
  const corta = (P, Q, longe) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], D = Math.hypot(dx, dy), h = Math.sqrt(r * r - D * D / 4), mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, c = [[mx - dy * h / D, my + dx * h / D], [mx + dy * h / D, my - dx * h / D]]; return c.sort((u, v) => Math.hypot(u[0] - longe[0], u[1] - longe[1]) - Math.hypot(v[0] - longe[0], v[1] - longe[1]))[0]; };
  const ab = corta(A, B, C), ac = corta(A, C, B), bc = corta(B, C, A), p = (q) => `${n(q[0])} ${n(q[1])}`, R = `A${n(r)} ${n(r)} 0 0 1 `;
  const fora = (P, Q, longe) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], D = Math.hypot(dx, dy), h = Math.sqrt(r * r - D * D / 4), mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, c = [[mx - dy * h / D, my + dx * h / D], [mx + dy * h / D, my - dx * h / D]]; return c.sort((u, v) => Math.hypot(v[0] - longe[0], v[1] - longe[1]) - Math.hypot(u[0] - longe[0], u[1] - longe[1]))[0]; };
  const lente = (P, Q, longe) => { const u = corta(P, Q, longe), v = fora(P, Q, longe); return `M${p(u)}${R}${p(v)}${R}${p(u)}Z`; };
  s += areaLivre(lente(A, B, C), 'f-tc') + areaLivre(lente(A, C, B), 'f-tc') + areaLivre(lente(B, C, A), 'f-tc');
  // no sentido horário: ac (à esquerda), ab (em cima?), bc (à direita)
  const pts = [ab, ac, bc].sort((u, v) => Math.atan2(u[1] - (y1 + k / 3), u[0] - cx) - Math.atan2(v[1] - (y1 + k / 3), v[0] - cx));
  s += areaLivre(`M${p(pts[0])}${R}${p(pts[1])}${R}${p(pts[2])}${R}${p(pts[0])}Z`, 'f-b1') + circulo(A[0], A[1], r) + circulo(B[0], B[1], r) + circulo(C[0], C[1], r);
  const g = [cx, y1 + k / 3], num = (x, y, v, est) => texto(x, y + z * .36, v, { c: 'm semh', solto: true }).replace('<text ', `<text style="font-size:${z.toFixed(1)}px;${est}" `), dir = (P, f) => [g[0] + (P[0] - g[0]) * f, g[1] + (P[1] - g[1]) * f];
  s += num(g[0], g[1], '3', 'fill:var(--lv-p-ink)');
  for (const [P, v] of [[A, '10'], [B, '9'], [C, '7']]) { const q = dir(P, 1.95); s += num(q[0], q[1], v, 'fill:var(--lv-p)'); }
  for (const [P, v] of [[C, '4'], [B, '3'], [A, '2']]) { const q = dir(P, -1.02); s += num(q[0], q[1], v, 'fill:var(--lv-cos)'); }
  const nx = r * .52 + 14, ny = y1 - r * .92 + 7;
  s += texto(A[0] - nx, ny, 'inglês: 20', { c: 'm semh', a: 'end', solto: true }) + texto(B[0] + nx, ny, 'espanhol: 18', { c: 'm semh', a: 'start', solto: true }) + texto(cx - r - 8, y2 + r * .55, 'francês: 15', { c: 'm semh', a: 'end', solto: true });
  return s + texto(568, y2 + r * .55, 'nenhum: 12', { c: 'm semh', a: 'end', solto: true });
};

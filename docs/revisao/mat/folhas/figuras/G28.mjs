import { texto, seg, area, areaLivre, reto, ponto, pauta } from './ferramentas.mjs';
export const desc = 'Um segmento de tamanho 1 sai de O com o ângulo a + b e termina em P. A altura de P é o seno de a + b. Ela é a soma de dois pedaços: seno de a vezes cosseno de b, em azul, e seno de b vezes cosseno de a, em terracota.';
export const alturas = [330, 300, 270, 240];
const rad = (g) => g * Math.PI / 180, n = (x) => Math.round(x * 10) / 10;
/** fatia de a até b graus, com a borda na cor */
const cunha = (cx, cy, r, a, b, azul) => {
  const p = (g) => `${n(cx + r * Math.cos(rad(g)))} ${n(cy - r * Math.sin(rad(g)))}`, arc = `A${r} ${r} 0 0 0 ${p(b)}`;
  return areaLivre(`M${n(cx)} ${n(cy)}L${p(a)}${arc}Z`, azul ? 'f-tri' : 'f-tc') + `<path class="${azul ? 'f-arco' : 'f-cos'}" style="fill:none;stroke-width:3" d="M${p(a)}${arc}"/>`;
};
const s2 = (a, b, c) => seg(a[0], a[1], b[0], b[1], c);
export const desenho = (H) => {
  // a = 45° embaixo, b = 30° em cima, OP = 1
  const y0 = pauta(H - 14), u = (y0 - 44) / Math.sin(rad(75)), x0 = 190, p = (r, g) => [x0 + r * u * Math.cos(rad(g)), y0 - r * u * Math.sin(rad(g))];
  const O = [x0, y0], M_ = p(Math.cos(rad(30)), 45), P = p(1, 75), F = [M_[0], y0], K = [M_[0], P[1]], xb = M_[0] + 46;
  const fora = (A, B, d) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); return [(A[0] + B[0]) / 2 + (B[1] - A[1]) / L * d, (A[1] + B[1]) / 2 - (B[0] - A[0]) / L * d + 7]; };
  const c1 = fora(O, M_, -20);
  return seg(x0 - 20, y0, xb + 24, y0, 'f-ax') + area([O, M_, P], 'f-tri') + s2(P, [xb, P[1]], 'f-pj') + s2(M_, [xb, M_[1]], 'f-pj') + s2(M_, F, 'f-pj') + s2(M_, K, 'f-pj')
    + cunha(x0, y0, 58, 0, 45, true) + cunha(x0, y0, 74, 45, 75, false) + reto(M_[0], M_[1], 135, 225, 14)
    + s2(O, P, 'f-r') + s2(O, M_, 'f-r') + s2(M_, P, 'f-r') + ponto(...P, 'f-P', 7)
    + s2([xb, y0], [xb, M_[1]], 'f-sen') + s2([xb, M_[1]], [xb, P[1]], 'f-cos')
    + texto(x0 + 36 * Math.cos(rad(20)), y0 - 36 * Math.sin(rad(20)) + 6, 'a', { c: 'm p semh', solto: true }) + texto(x0 + 54 * Math.cos(rad(60)), y0 - 54 * Math.sin(rad(60)) + 5, 'b', { c: 'm cos semh', solto: true })
    + texto(x0 - 14, y0 + 6, 'O', { c: 'm', a: 'end', solto: true }) + texto(P[0] - 14, P[1] - 2, 'P', { c: 'm', a: 'end', solto: true })
    + texto(...((q) => q)(fora(O, P, 18)), '1', { c: 'm', solto: true, a: 'end' }) + texto(c1[0], c1[1], 'cos b', { solto: true, a: 'start' }) + texto(...fora(M_, P, -14), 'sen b', { solto: true, a: 'start' })
    + texto(P[0] + 20, P[1] - 12, 'altura de P = sen (a + b)', { c: 'm', a: 'start', solto: true })
    + texto(xb + 14, (y0 + M_[1]) / 2 + 7, 'sen a · cos b', { c: 'm sen', a: 'start', solto: true }) + texto(xb + 14, (P[1] + M_[1]) / 2 + 7, 'sen b · cos a', { c: 'm cos', a: 'start', solto: true });
};

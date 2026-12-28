import { texto, seg, area, areaLivre, arco, ponto, pauta } from './ferramentas.mjs';
export const desc = 'Um quarto do ciclo com um ponto em 75 graus e outro em 15 graus. M é o meio dos dois e fica na direção de 45 graus. A altura de M é a média das duas alturas: por isso seno de 75 mais seno de 15 é 2 vezes a altura de M, que é 2 vezes seno de 45 vezes cosseno de 30.';
export const alturas = [330, 300, 270, 240];
const rad = (g) => g * Math.PI / 180, n = (x) => Math.round(x * 10) / 10;
/** fatia de a até b graus, com a borda na cor */
const cunha = (cx, cy, r, a, b, azul) => {
  const p = (g) => `${n(cx + r * Math.cos(rad(g)))} ${n(cy - r * Math.sin(rad(g)))}`, arc = `A${r} ${r} 0 0 0 ${p(b)}`;
  return areaLivre(`M${n(cx)} ${n(cy)}L${p(a)}${arc}Z`, azul ? 'f-tri' : 'f-tc') + `<path class="${azul ? 'f-arco' : 'f-cos'}" style="fill:none;stroke-width:3" d="M${p(a)}${arc}"/>`;
};
const s2 = (a, b, c) => seg(a[0], a[1], b[0], b[1], c);
export const desenho = (H) => {
  const y0 = pauta(H - 32), R = y0 - 26, x0 = 70, p = (g, r = 1) => [x0 + r * R * Math.cos(rad(g)), y0 - r * R * Math.sin(rad(g))], P = p(75), Q = p(15), M_ = p(45, Math.cos(rad(30))), O = [x0, y0];
  const pe = (A) => [A[0], y0], linha = (A, B, c, w) => `<line class="${c}" style="stroke-width:${w}" x1="${n(A[0])}" y1="${n(A[1])}" x2="${n(B[0])}" y2="${n(B[1])}"/>`;
  return seg(x0 - 18, y0, x0 + R + 26, y0, 'f-ax') + seg(x0, y0 + 14, x0, y0 - R - 14, 'f-ax') + arco(x0, y0, R, 0, 90, 'f-c')
    + s2(O, P, 'f-pj') + s2(O, Q, 'f-pj') + s2(O, M_, 'f-pj') + s2(P, Q, 'f-r')
    + linha(P, pe(P), 'f-sen', 5) + linha(Q, pe(Q), 'f-sen', 5) + linha(M_, pe(M_), 'f-cos', 6)
    + ponto(...P, 'f-P', 7) + ponto(...Q, 'f-P', 7) + ponto(...M_, 'f-b2', 7)
    + texto(P[0] + 10, P[1] - 10, '75°', { c: 'm', a: 'start', solto: true }) + texto(Q[0] + 12, Q[1] - 4, '15°', { c: 'm', a: 'start', solto: true }) + texto(M_[0] - 13, M_[1] + 8, 'M', { c: 'm cos', a: 'end', solto: true })
    + texto(P[0], y0 + 28, 'sen 75°', { c: 'm sen' }) + texto(Q[0], y0 + 28, 'sen 15°', { c: 'm sen' }) + texto(M_[0], y0 + 28, 'média', { c: 'm cos' })
    // as partes de cada conta na cor da barra: os dois senos em azul, a altura de M em terracota
    + [['§', '<tspan style="fill:var(--lv-sen)">sen 75°</tspan> + <tspan style="fill:var(--lv-sen)">sen 15°</tspan>'], ['= 2 · §', '<tspan style="fill:var(--lv-cos)">altura de M</tspan>'], ['= 2 · §', '<tspan style="fill:var(--lv-cos)">sen 45° · cos 30°</tspan>']].map(([t, cor], i) => texto(x0 + R * .97 + 26, y0 - R * .8 + 30 * i, t, { c: 'm', a: 'start', solto: true }).replace('§', cor)).join('');
};

import { texto, seg, area, areaLivre, arco, ponto, pauta } from './ferramentas.mjs';
export const desc = 'Um quarto do ciclo com o ângulo de 30 graus e o dobro dele, 60 graus. A altura de 30 graus é 0,5. A altura de 60 graus é perto de 0,87, e não 1, que seria o dobro.';
export const alturas = [330, 300, 270, 240, 210];
const rad = (g) => g * Math.PI / 180, n = (x) => Math.round(x * 10) / 10;
/** fatia de a até b graus, com a borda na cor */
const cunha = (cx, cy, r, a, b, azul) => {
  const p = (g) => `${n(cx + r * Math.cos(rad(g)))} ${n(cy - r * Math.sin(rad(g)))}`, arc = `A${r} ${r} 0 0 0 ${p(b)}`;
  return areaLivre(`M${n(cx)} ${n(cy)}L${p(a)}${arc}Z`, azul ? 'f-tri' : 'f-tc') + `<path class="${azul ? 'f-arco' : 'f-cos'}" style="fill:none;stroke-width:3" d="M${p(a)}${arc}"/>`;
};
const s2 = (a, b, c) => seg(a[0], a[1], b[0], b[1], c);
export const desenho = (H) => {
  const y0 = pauta(H - 32), R = y0 - 26, x0 = 150, p = (g) => [x0 + R * Math.cos(rad(g)), y0 - R * Math.sin(rad(g))], P = p(30), Q = p(60);
  const xl = x0 + Math.max(R + 40, R / 2 + 160), ra = Math.min(62, R / 2 - 30), rl = ra + 20; // o arco e o nome dele cabem antes da altura de 60°
  return seg(x0 - 18, y0, xl + 14, y0, 'f-ax') + seg(x0, y0 + 14, x0, y0 - R - 14, 'f-ax') + arco(x0, y0, R, 0, 90, 'f-c')
    + s2([x0 - 8, y0 - R], [xl, y0 - R], 'f-pj') + cunha(x0, y0, ra, 0, 30, true) + cunha(x0, y0, ra, 30, 60, true)
    + s2([x0, y0], P, 'f-r') + s2([x0, y0], Q, 'f-r') + s2(P, [P[0], y0], 'f-sen') + s2(Q, [Q[0], y0], 'f-cos') + ponto(...P, 'f-P', 7) + ponto(...Q, 'f-b2', 7)
    + texto(x0 + rl * Math.cos(rad(15)), y0 - rl * Math.sin(rad(15)) + 7, 'a', { c: 'm p', solto: true }) + texto(x0 + rl * Math.cos(rad(43)), y0 - rl * Math.sin(rad(43)) + 7, 'a', { c: 'm p', solto: true })
    + texto(P[0] + 16, P[1] + 4, 'sen 30° = 0,5', { c: 'm sen', a: 'start', solto: true }) + texto(Q[0] + 16, Q[1] + 2, 'sen 60° ≈ 0,87', { c: 'm cos', a: 'start', solto: true })
    + texto(xl + 8, y0 - R + 6, 'o dobro seria 1', { c: 'l', a: 'start', solto: true }) + texto(x0 - 16, y0 - R + 7, '1', { c: 'l', a: 'end', solto: true });
};

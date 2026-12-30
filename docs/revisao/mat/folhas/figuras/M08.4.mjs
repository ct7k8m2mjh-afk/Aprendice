import { texto, seg, area, areaLivre, ponto } from './ferramentas.mjs';
export const desc = 'Hexágono regular. As três diagonais que saem de um vértice dividem o hexágono em 4 triângulos: 4 vezes 180 graus é 720 graus. Em outro vértice, o lado continua e forma com o lado seguinte o ângulo externo, de 60 graus.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const R = Math.min((H - 30) / 1.7321, 158), cx = 52 + R, cy = R * 0.866 + 12, rad = (g) => g * Math.PI / 180, V = [240, 300, 0, 60, 120, 180].map((g) => [cx + R * Math.cos(rad(g)), cy - R * Math.sin(rad(g))]);
  const cen = (...p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], T = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]], xt = cx + R + 44, E = V[3], r = 40;
  let f = `M${E[0].toFixed(1)} ${E[1].toFixed(1)}`; for (let i = 0; i <= 12; i++) f += `L${(E[0] + r * Math.cos(rad(-5 * i))).toFixed(1)} ${(E[1] + r * Math.sin(rad(5 * i))).toFixed(1)}`;
  return area(V) + areaLivre(f + 'Z', 'f-b2') + seg(...E, E[0] + 96, E[1], 'f-pj') + V.map((p, i) => seg(...p, ...V[(i + 1) % 6])).join('') + [2, 3, 4].map((i) => seg(...V[0], ...V[i], 'f-arco')).join('') + ponto(...V[0], 'f-P', 7)
    + T.map((t, i) => { const c = cen(...t.map((j) => V[j])), k = [1.02, 1.12, 1.12, 1.02][i]; return texto(V[0][0] + (c[0] - V[0][0]) * k, V[0][1] + (c[1] - V[0][1]) * k + 7, i + 1, { c: 'm semh', solto: true }); }).join('')
    + texto(E[0] + r + 14, E[1] + 28, 'externo: 60°', { c: 'm cos', a: 'start', solto: true })
    + texto(xt, cy - 2, '6 lados', { c: 'm', a: 'start' }) + texto(xt, cy + 28, '4 triângulos', { c: 'm p', a: 'start' }) + texto(xt, cy + 58, '# · 180° = 720°', { c: 'm', a: 'start' }).replace('#', '<tspan style="fill:var(--lv-sen)">4</tspan>');
};

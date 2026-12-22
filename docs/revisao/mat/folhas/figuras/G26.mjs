import { texto, seg, area } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'Quatro matrizes e o paralelogramo que tem as linhas de cada uma como lados. A primeira tem área 2. Com uma linha vezes 2, a área é 4. Com a matriz toda vezes 2, a área é 8. Somando a linha 1 à linha 2, o paralelogramo inclina, mas a base e a altura são as mesmas, e a área continua 2.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const e = Math.min(44, (H - 110) / 4.4), h = H / 2, C = [[44, 0], [340, 0], [44, 1], [340, 1]];
  const q = [['A', [[2, 0], [0, 1]], 'det 2'], ['uma linha vezes 2', [[4, 0], [0, 1]], 'det 4'], ['A vezes 2', [[4, 0], [0, 2]], 'det 8'], ['linha 2 + linha 1', [[2, 0], [2, 1]], 'det 2']];
  return q.map(([nome, lin, det], k) => {
    const [x, l] = C[k], base = l * h + h - 24, m = matriz({ x, y: base - 62, lin, cw: 25, ch: 31 }), x0 = m.dir + 14, [u, v] = lin, P = (a, b) => [x0 + (a * u[0] + b * v[0]) * e, base - (a * u[1] + b * v[1]) * e];
    let s = area([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], k ? 'f-tri' : 'f-tri');
    if (k < 3) { for (let i = 1; i < u[0]; i++) s += seg(...P(i / u[0], 0), ...P(i / u[0], 1), 'f-pj'); for (let i = 1; i < v[1]; i++) s += seg(...P(0, i / v[1]), ...P(1, i / v[1]), 'f-pj'); } else s += seg(x0 + 2 * e, base, x0 + 2 * e, base - e, 'f-pj');
    s += seg(...P(0, 0), ...P(1, 0), 'f-sen') + seg(...P(0, 0), ...P(0, 1), 'f-cos') + seg(...P(1, 0), ...P(1, 1)) + seg(...P(0, 1), ...P(1, 1));
    const topo = base - Math.max(62, (l ? 2 : 1) * e) - 16;
    return m.svg + s + texto(x, topo, nome, { a: 'start', solto: true }) + texto(x + 252, topo, det, { c: 'm p', a: 'end', solto: true });
  }).join('');
};

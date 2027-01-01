import { texto, seg, area, reto, pauta, seta } from './ferramentas.mjs';
export const desc = 'Paralelogramo de base b e altura h. O triângulo da ponta esquerda, em terracota, é levado para a direita e completa um retângulo de mesma base e mesma altura.';
export const alturas = [330, 300, 270, 240];
/** base 8, altura 4 e lado inclinado 5, como no exemplo */
export const desenho = (H) => {
  const u = Math.min(50, (H - 48) / 4), x0 = 320 - 5.5 * u, y0 = pauta((H + 4 * u) / 2 - 14), y1 = y0 - 4 * u, X = (n) => x0 + n * u;
  return area([[X(3), y0], [X(8), y0], [X(11), y1], [X(3), y1]]) + area([[X(0), y0], [X(3), y0], [X(3), y1]], 'f-tc') + area([[X(8), y0], [X(11), y0], [X(11), y1]], 'f-tc') + `<path class="f-pj" style="fill:none" d="M${X(8)} ${y0}H${X(11)}V${y1}"/>`
    + seg(X(0), y0, X(3), y1) + seg(X(3), y1, X(11), y1) + seg(X(8), y0, X(11), y1) + seg(X(0), y0, X(8), y0, 'f-cos') + seg(X(3), y0, X(3), y1, 'f-sen') + reto(X(3), y0, 0)
    + seta(X(2.1), y0 - 1.2 * u, X(9.9), y0 - 1.2 * u)
    + texto(X(3) + 16, y0 - 2.6 * u, 'altura h', { c: 'm sen semh', a: 'start' }) + texto(X(4), y0 + 28, 'base b', { c: 'm cos' });
};

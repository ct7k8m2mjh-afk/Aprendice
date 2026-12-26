import { texto, fracao, seg, area, ponto, reto, ponta, arco } from './ferramentas.mjs';
export const desc = 'A reta r anda 2 para a direita e sobe 1. Girada 90 graus, ela vira a reta s, que anda 1 para trás e sobe 2. As duas formam um ângulo de 90 graus.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const e = Math.min((H - 40) / 3.7, 96), O = [268, H - 20 - 0.75 * e], P = (x, y) => [O[0] + x * e, O[1] - y * e];
  const A = P(2, 1), Ab = P(2, 0), B = P(-1, 2), Bb = P(-1, 0), Bt = P(0, 2);
  const g = 26.565, R = 1.25 * e;
  return area([O, Ab, A]) + area([O, Bt, B], 'f-tri')
    + arco(...O, R, g + 5, g + 82, 'f-pj') + ponta(O[0] + R * Math.cos((g + 82) * Math.PI / 180), O[1] - R * Math.sin((g + 82) * Math.PI / 180), g + 90 + 84 - 0, 'f-setax')
    + seg(...P(-1.05, -0.525), ...P(3.05, 1.525)) + seg(...P(0.32, -0.64), ...P(-1.38, 2.76))
    + seg(...O, ...Ab, 'f-cos') + seg(...Ab, ...A, 'f-sen') + seg(...O, ...Bt, 'f-cos') + seg(...Bt, ...B, 'f-sen')
    + reto(...O, g, g + 90, 20) + reto(...Ab, 90, 180, 13) + reto(...Bt, 180, 270, 13) + ponto(...O, 'f-A')
    + texto(O[0] + e, O[1] + 27, 'anda 2', { c: 'm cos', solto: true }) + texto(Ab[0] + 12, Ab[1] - e / 2 + 7, 'sobe 1', { c: 'm sen', a: 'start', solto: true })
    + texto(O[0] + 12, O[1] - 1.55 * e, 'sobe 2', { c: 'm cos', a: 'start', solto: true }) + texto(Bt[0] - e / 2 + 6, Bt[1] - 14, 'volta 1', { c: 'm sen', solto: true })
    + texto(P(2.05, 0)[0], P(0, 1.72)[1] + 7, 'r: m =', { c: 'm', a: 'end', solto: true }) + fracao(P(2.05, 0)[0] + 20, P(0, 1.72)[1], 1, 2)
    + texto(...P(-1.42, 2.3), 's: m = −2', { c: 'm', a: 'end', solto: true });
};

/**
 * O corte pelo eixo. À esquerda, o cilindro: um retângulo de base 2r e altura h. À direita, o cone de r = 6, h = 8 e g = 10
 * com a esfera inscrita (R = 3): o corte é um triângulo com um círculo dentro, e VTC e VOB são triângulos semelhantes.
 */
import { texto, seg, area, circulo, areaLivre, ponto } from './ferramentas.mjs';
import { cilindro, cone, lin, EL } from './M11.1.mjs';
export const desc = 'Dois sólidos cortados ao meio, em pé, pelo eixo. No cilindro, o corte é um retângulo de base 2r e altura h. No cone, é um triângulo de base 2r e altura h. Dentro do cone há uma esfera que toca a base e a lateral. O raio R vai do centro C ao ponto T da lateral e faz 90 graus com ela. O triângulo pequeno VTC e o grande VOB têm o mesmo ângulo em V.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const s = (H - 96) / (8 + 6 * EL), r = 6 * s, h = 8 * s, yc = H - 35 - r * EL, X = 588 - r, R = 3 * s; let o = '';
  // cilindro
  const rc = Math.min(66, r * .62), X1 = 52 + rc, y1 = H - 35 - rc * EL, hc = h * .8;
  o += cilindro(X1, y1, rc, hc, { cor: 'f-tri' }) + area([[X1 - rc, y1], [X1 + rc, y1], [X1 + rc, y1 - hc], [X1 - rc, y1 - hc]], 'f-tc') + cilindro(X1, y1, rc, hc, { cor: '' }) + lin([[X1 - rc, y1], [X1 + rc, y1], [X1 + rc, y1 - hc], [X1 - rc, y1 - hc]], 'f-r', true);
  o += texto(X1, y1 - hc * .5 + 7, '2r · h', { c: 'm cos semh', solto: true }) + texto(X1, H - 7, '2r', { c: 'm' }) + texto(X1 + rc + 12, y1 - hc * .5 + 7, 'h', { c: 'm', a: 'start', solto: true });
  // cone com a esfera
  const V = [X, yc - h], O = [X, yc], B = [X + r, yc], C = [X, yc - R], k = 8 / 10, T = [X + R * k, C[1] - R * .6];
  o += cone(X, yc, r, h, { cor: 'f-tri' }) + area([[X - r, yc], B, V], 'f-tc') + areaLivre(`M${(X - R).toFixed(1)} ${C[1].toFixed(1)}a${R} ${R} 0 1 1 ${2 * R} 0a${R} ${R} 0 1 1 ${-2 * R} 0Z`, 'f-tri') + cone(X, yc, r, h, { cor: '' }) + circulo(...C, R) + seg(X - r, yc, ...B) + seg(...V, ...O, 'f-pj');
  // os dois triângulos: VOB e VTC
  const u = [.6, .8], m = 11; // direção de V para B
  o += seg(...C, ...T, 'f-sen') + seg(...V, ...C).replace('class', 'style="stroke-width:5" class') + lin([[T[0] - u[0] * m, T[1] - u[1] * m], [T[0] - u[0] * m - u[1] * m, T[1] - u[1] * m + u[0] * m], [T[0] - u[1] * m, T[1] + u[0] * m]]) + lin([[X + m, yc], [X + m, yc - m], [X, yc - m]]);
  o += ponto(...C, 'f-A', 4) + ponto(...T, 'f-A', 4);
  const N = (x, y, n, c = 'm', a = 'middle') => texto(x, y, n, { c, a, solto: true });
  o += N(X, V[1] - 9, 'V') + N(C[0] - 14, C[1] + 14, 'C', 'm semh') + N(T[0] + 10, T[1] - 4, 'T', 'm', 'start') + N(C[0] + R * .5, C[1] + R * .02 + 4, 'R', 'm sen semh') + N(X - r * (h - R) / h * .5 - 14, V[1] + (C[1] - V[1]) * .5 + 6, 'h − R', 'm', 'end') + N(X, yc + 21, 'O', 'm semh') + N(B[0] + 12, yc + 7, 'B', 'm', 'start') + N(X, H - 7, 'raio r = 6, altura h = 8', '') + N(X + r * .78 + 12, yc - h * .24, 'g = 10', '', 'start');
  return o;
};

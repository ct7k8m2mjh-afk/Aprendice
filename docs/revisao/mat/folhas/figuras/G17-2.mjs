/** Tetraedro regular em medida: VO perpendicular à base, OM perpendicular a AB, e por isso VM perpendicular a AB. */
import { texto, area } from './ferramentas.mjs';
import { cav, poliedro, lig, reto3 } from './M11.1.mjs';
export const desc = 'Tetraedro regular de vértice V e base ABC. A altura VO faz 90 graus com a base no centro O. O segmento OM vai do centro ao meio M do lado AB e faz 90 graus com ele. O segmento VM também faz 90 graus com AB.';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const s = (H - 62) / 5.86, r = Math.sqrt(3), h = 2 * Math.sqrt(6), P = cav(48 + 3.464 * s, H - 35 - .96 * s, s);
  const q = poliedro(P, [[r, -3, 0], [r, 3, 0], [-2 * r, 0, 0], [0, 0, h]], [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]], { cor: '' }), [A, B, C, V] = q.p, O = P(0, 0, 0), M = P(r, 0, 0), k = 17 / s, d = Math.hypot(r, h), m = Math.hypot(r, 3);
  const T = (p, dx, dy, n, c = 'm') => texto(p[0] + dx, p[1] + dy, n, { c, solto: true });
  let o = area([V, O, M], 'f-tri') + q.tras + lig(O, A, 'f-pj') + lig(C, O, 'f-pj') + lig(V, M) + q.frente + lig(O, M, 'f-cos') + lig(V, O, 'f-sen');
  o += reto3(P, [0, 0, 0], [1, 0, 0], [0, 0, 1], k) + reto3(P, [0, 0, 0], [r / m, -3 / m, 0], [0, 0, 1], k) + reto3(P, [r, 0, 0], [0, 1, 0], [-r / d, 0, h / d], k * 1.1);
  o += T(V, 0, -12, 'V') + T(A, -4, 26, 'A') + T(B, 16, 6, 'B') + T(C, -4, 26, 'C') + T(O, -16, 6, 'O', 'm semh') + T(M, 16, 18, 'M');
  const x = 372, y = 53;
  o += texto(x, y, 'VO faz 90° com a base.', { c: 'sen', a: 'start' }) + texto(x, y + 30, 'OM faz 90° com AB.', { c: 'cos', a: 'start' }) + texto(x, y + 60, 'Então VM faz 90° com AB.', { a: 'start' }) + texto(x + 28, y + 120, 'As 4 faces são triângulos', { a: 'start', c: 'l' }) + texto(x + 28, y + 150, 'equiláteros iguais.', { a: 'start', c: 'l' });
  return o;
};

/** Pirâmide regular de base 6 e altura 4: a altura h, o apótema da base a e o apótema da pirâmide g formam um triângulo retângulo. */
import { texto, area, ponto } from './ferramentas.mjs';
import { cav, poliedro, lig, meio, reto3 } from './M11.1.mjs';
export const desc = 'Pirâmide de base quadrada. A altura h, do vértice ao centro da base, e o apótema a, do centro ao meio do lado, são os catetos de um triângulo retângulo. A hipotenusa é o apótema g da pirâmide, que é a altura da face. Do outro lado, h e a distância d, do centro ao canto da base, são os catetos, e a hipotenusa é a aresta lateral L.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const s = Math.min((H - 70) / 4.964, 60), P = cav(320 - 4.15 * s - 20, H - 35, s);
  const q = poliedro(P, [[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0], [3, 3, 4]], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], { cor: '' }), V = q.p[4], O = P(3, 3, 0), M = P(6, 3, 0), k = 16 / s;
  let o = area([V, O, M], 'f-tri') + q.tras + q.frente + lig(O, q.p[0], 'f-pj') + lig(O, M, 'f-cos') + lig(V, O, 'f-cos') + lig(V, M, 'f-sen') + reto3(P, [3, 3, 0], [1, 0, 0], [0, 0, 1], k) + reto3(P, [6, 3, 0], [0, -1, 0], [-.6, 0, .8], k) + ponto(O[0], O[1], 'f-A', 4);
  const m = meio(V, O), a = meio(O, M), e = meio(V, q.p[2], .42), L = meio(V, q.p[0], .55), d = meio(O, q.p[0], .5);
  o += texto(m[0] - 12, m[1] + 30, 'h = 4', { c: 'm cos', a: 'end', solto: true }) + texto(O[0] + s * .82, a[1] + 26, 'a = 3', { c: 'm cos', solto: true }) + texto(e[0] + 16, e[1] - 4, 'g = 5', { c: 'm sen', a: 'start', solto: true }) + texto(L[0] - 12, L[1] - 2, 'L', { c: 'm', a: 'end', solto: true }) + texto(d[0] - 2, d[1] - 8, 'd', { c: 'm', solto: true }) + texto(P(3, 0, 0)[0], H - 35 + 28, 'lado 6');
  return o;
};

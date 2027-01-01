/** Esfera dentro do cubo (2R é a aresta) e cubo dentro da esfera (2R é a diagonal do cubo), vistos do mesmo ponto. */
import { texto, circulo } from './ferramentas.mjs';
import { poliedro, lig, esfera, tx, roda } from './M11.1.mjs';
export const desc = 'À esquerda, uma esfera que cabe justa dentro de um cubo: o diâmetro 2R é igual à aresta a. À direita, um cubo com os cantos encostados em uma esfera: o diâmetro 2R é a diagonal do cubo, a vezes raiz de 3.';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const gi = 24 * Math.PI / 180, inc = 18 * Math.PI / 180, F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  const vista = (cx, cy, s) => ({ P: (x, y, z) => [cx + s * (Math.cos(gi) * x + Math.sin(gi) * y), cy - s * (z * Math.cos(inc) + (Math.cos(gi) * y - Math.sin(gi) * x) * Math.sin(inc))], visao: [Math.sin(gi) * Math.cos(inc), -Math.cos(gi) * Math.cos(inc), Math.sin(inc)] });
  const cubo = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map((v) => v.map((x) => x / 2));
  const R = Math.min((H - 90) / 2, 134), cy = 25 + R; let o = '';
  // esfera no cubo: raio = metade da aresta
  { const a = R * 1.42, cx = 48 + a * .66, v = vista(cx, cy, a), q = poliedro(v.P, cubo, F, { cor: '', visao: v.visao }); o += q.tras + esfera(cx, cy, a / 2) + q.frente;
    const A = v.P(-.5, 0, 0), B = v.P(.5, 0, 0); o += lig(A, B, 'f-cos') + texto(cx, H - 37, 'esfera inscrita no cubo') + texto(cx, H - 7, '2R = a', { c: 'm cos' }); }
  // cubo na esfera: diagonal do cubo = 2R
  { const a = 2 * R / Math.sqrt(3), cx = 600 - R, v = vista(cx, cy, a), q = poliedro(v.P, cubo, F, { cor: 'f-tri', visao: v.visao }); o += roda(cx, cy, R).replace(/class="f-c"/g, 'class="f-pj"') + q.fundo + q.tras + q.frente + circulo(cx, cy, R);
    o += lig(q.p[0], q.p[6], 'f-cos') + texto(cx, H - 37, 'cubo inscrito na esfera') + tx(cx, H - 7, ['2R = a', { r: 3 }], { c: 'm cos' }); }
  return o;
};

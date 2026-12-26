/** O cone de raio 3, altura 4 e geratriz 5, e a lateral dele aberta: um setor de raio g e arco 2πr (mesma escala). */
import { texto, area, seg, arco, areaLivre, reto } from './ferramentas.mjs';
import { roda, EL } from './M11.1.mjs';
export const desc = 'Cone com raio 3, altura 4 e geratriz 5, que formam um triângulo retângulo. Ao lado, a lateral aberta: um pedaço de círculo de raio g, com a borda de comprimento 2πr e ângulo de 216 graus.';
export const alturas = [300, 270, 240];
export const desenho = (H) => {
  const s = H >= 300 ? 33 : H >= 270 ? 32 : 29, r = 3 * s, h = 4 * s, g = 5 * s, X = 46 + r;
  const cy = 25 + g * Math.cos(72 * Math.PI / 180) + (H >= 300 ? 15 : 0), C = [604 - g, cy], Y = cy + g - r * EL - 6;
  let o = areaLivre(`M${X} ${Y - h}L${X - r} ${Y}A${r} ${r * EL} 0 0 0 ${X + r} ${Y}Z`, 'f-tri') + area([[X, Y], [X + r, Y], [X, Y - h]], 'f-q') + roda(X, Y, r, { c: 'f-cos' });
  o += seg(X, Y - h, X - r, Y) + seg(X, Y, X + r, Y) + seg(X, Y, X, Y - h) + seg(X, Y - h, X + r, Y, 'f-sen') + reto(X, Y, 0, 90, 14);
  o += texto(X + r / 2, Y - 8, 'r = 3', { c: 'semh', solto: true }) + texto(X - 8, Y - h * .3, 'h = 4', { c: 'semh', a: 'end', solto: true }) + texto(X + r * .5 + 12, Y - h * .6, 'g = 5', { c: 'm sen', a: 'start', solto: true });
  // a lateral aberta: 360 · 3 / 5 = 216 graus
  const p = (a) => [C[0] + g * Math.cos(a * Math.PI / 180), C[1] - g * Math.sin(a * Math.PI / 180)], A = p(162), B = p(378);
  o += areaLivre(`M${C[0].toFixed(1)} ${C[1].toFixed(1)}L${A[0].toFixed(1)} ${A[1].toFixed(1)}A${g} ${g} 0 1 0 ${B[0].toFixed(1)} ${B[1].toFixed(1)}Z`, 'f-tri');
  o += arco(C[0], C[1], g, 162, 378, 'f-cos') + seg(C[0], C[1], ...A, 'f-sen') + seg(C[0], C[1], ...B, 'f-sen');
  o += texto((C[0] + A[0]) / 2 + 6, (C[1] + A[1]) / 2 + 26, 'g', { c: 'm sen semh', solto: true }) + texto((C[0] + B[0]) / 2 - 6, (C[1] + B[1]) / 2 + 26, 'g', { c: 'm sen semh', solto: true });
  o += arco(C[0], C[1], 26, 162, 378) + texto(C[0], C[1] + 48, '216°', { c: 'm p semh', solto: true });
  o += texto(C[0], C[1] + g * .5 + 4, 'lateral aberta', { c: 'p semh', solto: true }) + texto(C[0], C[1] + g - 14, 'borda 2πr', { c: 'm cos semh', solto: true });
  return o;
};

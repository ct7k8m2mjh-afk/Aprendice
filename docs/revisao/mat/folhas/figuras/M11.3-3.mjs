/** Cone de altura 10 cortado a 5 do vértice: a ponta tem metade de cada medida. */
import { texto, seg, ponto } from './ferramentas.mjs';
import { cone, roda, rodaCheia } from './M11.1.mjs';
export const desc = 'Cone de altura 10 cortado em paralelo à base, a 5 do vértice. A ponta que sai é um cone igual em forma, com a metade da altura e a metade do raio.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const yc = H - 60, h = yc - 34, R = h * .52, X = 250, y1 = 34, y2 = y1 + h / 2, r = R / 2;
  let o = cone(X, yc, R, h, { cor: 'f-tri' }) + cone(X, y2, r, h / 2, { cor: 'f-tc' }) + rodaCheia(X, y2, r, 'f-tc') + roda(X, y2, r);
  o += seg(X, y1, X, yc, 'f-pj') + seg(X, y2, X + r, y2, 'f-arco') + seg(X, yc, X + R, yc, 'f-arco') + ponto(X, y2, 'f-P', 4) + ponto(X, yc, 'f-P', 4);
  o += texto(X + r + 12, y2 - 1, 'r', { c: 'm p', a: 'start', solto: true }) + texto(X + R + 12, yc + 4, '2r', { c: 'm p', a: 'start', solto: true });
  // as alturas, ao lado
  const cota = (x, a, b, s, c) => seg(x, a, x, b, 'f-ax') + seg(x - 6, a, x + 6, a, 'f-ax') + seg(x - 6, b, x + 6, b, 'f-ax') + texto(x - 12, (a + b) / 2 + 7, s, { c, a: 'end', solto: true });
  o += cota(X - R - 20, y1, yc, '10', 'm') + texto(X + R * .25 + 44, y1 + h * .24, 'ponta: altura 5', { c: 'm cos', a: 'start', solto: true }) + texto(X + R * .75 + 40, y1 + h * .74, 'resto: o tronco', { c: 'm p', a: 'start', solto: true });
  return o;
};

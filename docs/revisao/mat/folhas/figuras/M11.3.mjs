/** Pirâmide dentro do prisma e cone dentro do cilindro, de mesma base e mesma altura: cada um é um terço. */
import { texto, seg, area, ponto } from './ferramentas.mjs';
import { cav, caixa, poliedro, lig, cone, roda, EL } from './M11.1.mjs';
export const desc = 'Uma pirâmide dentro do prisma de mesma base e mesma altura, e um cone dentro do cilindro de mesma base e mesma altura. O prisma e o cilindro estão tracejados. A pirâmide e o cone são um terço deles.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const s = H >= 330 ? 35 : H >= 300 ? 34 : 31, yb = H - 65, x0 = H >= 300 ? 44 : 62, P = cav(x0, yb, s);
  const q = poliedro(P, [[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0], [3, 3, 5]], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], { cor: 'f-q' }), k = caixa(P, 6, 6, 5, { cor: '' }), O = P(3, 3, 0), V = q.p[4];
  // o prisma, tracejado
  const T = k.p; let o = q.fundo + area(q.p.slice(0, 4), 'f-tc') + q.tras;
  for (const [a, b] of [[4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) o += lig(T[a], T[b], 'f-pj');
  o += lig(V, O, 'f-arco') + q.frente + ponto(O[0], O[1], 'f-P', 4) + texto(O[0] + 12, (O[1] + V[1]) / 2 + 26, 'h', { c: 'm p semh', solto: true }) + texto(O[0] - 34, O[1] + 14, 'base', { c: 'cos semh', solto: true });
  const rx = 3 * s, X = 596 - rx - 4, h = 5 * s, ry = rx * EL, yc = yb - ry;
  o += cone(X, yc, rx, h, { cor: 'f-tri', base: 'f-tc' }) + roda(X, yc - h, rx, { c: 'f-pj' }) + seg(X - rx, yc, X - rx, yc - h, 'f-pj') + seg(X + rx, yc, X + rx, yc - h, 'f-pj') + seg(X, yc, X, yc - h, 'f-arco') + ponto(X, yc, 'f-P', 4);
  o += texto(X + 12, yc - h / 2 + 26, 'h', { c: 'm p semh', solto: true }) + texto(X - 34, yc + 10, 'base', { c: 'cos semh', solto: true });
  o += texto(x0 + 3 * s + 6, yb + 28, 'um terço do prisma') + texto(X, yb + 28, 'um terço do cilindro');
  return o;
};

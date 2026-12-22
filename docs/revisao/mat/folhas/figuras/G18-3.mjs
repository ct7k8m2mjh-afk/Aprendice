/** O cilindro e o cone partidos ao meio, em pé: um retângulo e um triângulo de mesma base 2R e mesma altura h. */
import { texto, seg, area } from './ferramentas.mjs';
import { cilindro, cone } from './M11.1.mjs';
export const desc = 'Cilindro e cone cortados ao meio, em pé, pelo eixo. No cilindro o corte é um retângulo de base 2R e altura h; no cone, um triângulo de mesma base e mesma altura.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const R = H >= 330 ? 98 : H >= 300 ? 90 : 82, h = H - 112, yc = H - 35 - R * .27, X1 = 60 + R, X2 = 584 - R; let o = '';
  const ym = yc - h * .42, eixo = (X) => seg(X, yc + 14, X, ym + 12, 'f-pj') + seg(X, ym - 26, X, yc - h - 18, 'f-pj');
  o += cilindro(X1, yc, R, h, { cor: 'f-tri' }) + area([[X1 - R, yc], [X1 + R, yc], [X1 + R, yc - h], [X1 - R, yc - h]], 'f-tc') + cilindro(X1, yc, R, h, { cor: '' }) + seg(X1 - R, yc, X1 + R, yc, 'f-cos') + seg(X1 - R, yc - h, X1 + R, yc - h, 'f-cos') + seg(X1 - R, yc, X1 - R, yc - h, 'f-cos') + seg(X1 + R, yc, X1 + R, yc - h, 'f-cos') + eixo(X1);
  o += cone(X2, yc, R, h, { cor: 'f-tri' }) + area([[X2 - R, yc], [X2 + R, yc], [X2, yc - h]], 'f-tc') + cone(X2, yc, R, h, { cor: '' }) + seg(X2 - R, yc, X2 + R, yc, 'f-cos') + seg(X2 - R, yc, X2, yc - h, 'f-cos') + seg(X2 + R, yc, X2, yc - h, 'f-cos') + eixo(X2);
  const n = (X, s) => texto(X, ym, s, { c: 'm cos semh', solto: true });
  o += n(X1, '2R · h') + n(X2, 'R · h') + texto(X1, H - 7, '2R', { c: 'm cos' }) + texto(X2, H - 7, '2R', { c: 'm cos' }) + texto(X1 + R + 14, yc - h * .5, 'h', { c: 'm', a: 'start', solto: true });
  o += seg(X2 - R - 26, yc, X2 - R - 26, yc - h, 'f-ax') + seg(X2 - R - 32, yc, X2 - R - 20, yc, 'f-ax') + seg(X2 - R - 32, yc - h, X2 - R - 20, yc - h, 'f-ax') + texto(X2 - R - 14, yc - h * .5, 'h', { c: 'm', a: 'start', solto: true });
  return o;
};

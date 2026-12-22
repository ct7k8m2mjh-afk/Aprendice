/** O silo é um cone em cima de um cilindro: some os dois volumes. */
import { texto, seg, areaLivre } from './ferramentas.mjs';
import { cilindro, cone, roda, encosta, EL } from './M11.1.mjs';
export const desc = 'Um silo formado por um cilindro de raio 2 e altura 6 com um cone de altura 3 em cima. Ao lado, as duas partes separadas: o volume do silo é o do cone mais o do cilindro.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const s = (H - 60) / 9.6, r = 2 * s, h = 6 * s, k = 3 * s, yb = H - 35 - r * EL, X1 = 48 + r, X2 = 330, X3 = 560 - r; let o = '';
  const [t, u] = encosta(r, k), a = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  o += areaLivre(`M${a(X1 - r, yb - h)}V${yb.toFixed(1)}A${r} ${r * EL} 0 0 0 ${a(X1 + r, yb)}V${(yb - h).toFixed(1)}L${a(X1 + t, yb - h - u)}L${a(X1, yb - h - k)}L${a(X1 - t, yb - h - u)}Z`, 'f-tri') + roda(X1, yb, r) + roda(X1, yb - h, r) + seg(X1 - r, yb, X1 - r, yb - h) + seg(X1 + r, yb, X1 + r, yb - h) + seg(X1 - t, yb - h - u, X1, yb - h - k) + seg(X1 + t, yb - h - u, X1, yb - h - k);
  const M = yb - h / 2;
  o += texto(X1 + r + (X2 - r - X1 - r) / 2, M + 8, '=', { c: 'm' }) + cone(X2, yb - h, r, k, { cor: 'f-tc' }) + texto(X2 + r + (X3 - r - X2 - r) / 2, M + 8, '+', { c: 'm' }) + cilindro(X3, yb, r, h, { cor: 'f-tri' });
  o += seg(X2, yb - h, X2, yb - h - k, 'f-pj') + texto(X2 + r * .72 + 8, yb - h - k * .55, '3', { c: 'm cos', a: 'start', solto: true }) + texto(X2, yb - h + r * EL + 28, 'cone', { c: 'm cos', solto: true });
  o += texto(X3 + r + 14, M + 8, '6', { c: 'm p', a: 'start', solto: true }) + seg(X3, yb, X3 + r, yb, 'f-pj') + texto(X3 + r * .5, yb - 8, '2', { c: 'm p semh', solto: true }) + texto(X3, H - 7, 'cilindro', { c: 'm p' }) + texto(X1, H - 7, 'silo', { c: 'm' });
  return o;
};

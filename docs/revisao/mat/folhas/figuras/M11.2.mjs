/** O cilindro de raio 3 e altura 8 e ele aberto: um retângulo de 2πr por h e dois círculos (tudo na mesma escala). */
import { texto, seg, area, circulo, areaLivre, seta } from './ferramentas.mjs';
import { cilindro } from './M11.1.mjs';
export const desc = 'Cilindro de raio r e altura h. Ao lado, ele aberto: a lateral vira um retângulo de largura 2πr e altura h, e as bases são dois círculos de raio r.';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const u = (H - 12) / 20.3, h = 8, r = 3, W2 = 2 * Math.PI * r * u, x0 = 604 - W2, cy = H / 2;
  const y1 = cy - h * u / 2, y2 = cy + h * u / 2, cx = x0 + W2 / 2, R = r * u;
  const disco = (y) => areaLivre(`M${cx - R} ${y}a${R} ${R} 0 1 1 ${2 * R} 0a${R} ${R} 0 1 1 ${-2 * R} 0Z`, 'f-tc') + circulo(cx, y, R);
  let o = disco(y1 - R) + disco(y2 + R) + area([[x0, y1], [x0 + W2, y1], [x0 + W2, y2], [x0, y2]], 'f-tri') + seg(x0, y1, x0 + W2, y1) + seg(x0, y2, x0 + W2, y2) + seg(x0, y1, x0, y2) + seg(x0 + W2, y1, x0 + W2, y2);
  o += seg(cx, y1 - R, cx + R, y1 - R, 'f-pj') + texto(cx + R / 2, y1 - R - 6, 'r', { c: 'm cos semh', solto: true }) + seg(cx, y2 + R, cx + R, y2 + R, 'f-pj') + texto(cx + R / 2, y2 + R - 6, 'r', { c: 'm cos semh', solto: true });
  o += texto(cx, cy - 4, 'lateral', { c: 'p semh', solto: true }) + texto(x0 + 14, cy - 4, 'h', { c: 'm semh', a: 'start', solto: true }) + texto(x0 + W2 / 2, y2 - 10, 'largura 2πr', { c: 'm semh', solto: true });
  // o cilindro fechado, na mesma escala
  const k = u, rx = r * k, X = 48 + (x0 - 48 - 84) / 2, hh = h * k, Y = cy + hh / 2;
  o += cilindro(X, Y, rx, hh, { topo: 'f-tc', base: '' }) + seg(X, Y - hh, X + rx, Y - hh, 'f-pj') + texto(X + rx / 2, Y - hh - rx * .27 - 8, 'r', { c: 'm cos', solto: true }) + texto(X + rx + 14, cy + 8, 'h', { c: 'm', a: 'start', solto: true });
  o += seta(X + rx + 38, cy, x0 - 18, cy);
  return o;
};

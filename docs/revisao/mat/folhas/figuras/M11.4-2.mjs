/** Esfera de raio 5 cortada a 3 do centro: o corte tem raio 4 e a calota, altura 2. */
import { texto, seg, areaLivre, reto, ponto, circulo } from './ferramentas.mjs';
import { roda, rodaCheia, EL } from './M11.1.mjs';
export const desc = 'Esfera de raio R igual a 5 cortada por um plano a uma distância d igual a 3 do centro. O corte é um círculo de raio r igual a 4. Os três formam um triângulo retângulo. A parte de cima, a calota, tem altura h igual a 2.';
export const alturas = [420, 390, 360, 330, 300, 270];
export const desenho = (H) => {
  const s = (H - 40) / 10, R = 5 * s, cx = 262, cy = 22 + R, yc = cy - 3 * s, r = 4 * s, ry = r * EL, a = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`; let o = '';
  o += areaLivre(`M${a(cx - R, cy)}a${R} ${R} 0 1 1 ${2 * R} 0a${R} ${R} 0 1 1 ${-2 * R} 0Z`, 'f-q') + areaLivre(`M${a(cx - r, yc)}A${R} ${R} 0 0 1 ${a(cx + r, yc)}A${r} ${ry} 0 0 1 ${a(cx - r, yc)}Z`, 'f-tc') + rodaCheia(cx, yc, r, 'f-tri');
  o += circulo(cx, cy, R) + roda(cx, yc, r);
  o += seg(cx, cy, cx, yc, 'f-cos') + seg(cx, yc, cx + r, yc, 'f-cos') + seg(cx, cy, cx + r, yc, 'f-sen') + reto(cx, yc, 270, 360, 14) + ponto(cx, cy, 'f-A', 5);
  o += texto(cx - 12, (cy + yc) / 2 + 10, 'd = 3', { c: 'm cos semh', a: 'end', solto: true }) + texto(cx + r * .42, yc - 9, 'r = 4', { c: 'm cos semh', solto: true }) + texto(cx + r * .5 + 12, (cy + yc) / 2 + 22, 'R = 5', { c: 'm sen semh', a: 'start', solto: true }) + texto(cx - 12, cy + 20, 'centro', { c: 'l semh', solto: true, a: 'end' });
  const x = cx + R + 34; o += seg(cx + 10, cy - R, x + 6, cy - R, 'f-pj') + seg(cx + r + 8, yc, x + 6, yc, 'f-pj') + seg(x, cy - R, x, yc, 'f-ax') + texto(x + 14, cy - 4 * s + 7, 'calota', { c: 'm cos', a: 'start', solto: true }) + texto(x + 14, cy - 4 * s + 34, 'h = 2', { c: 'm', a: 'start', solto: true });
  return o;
};

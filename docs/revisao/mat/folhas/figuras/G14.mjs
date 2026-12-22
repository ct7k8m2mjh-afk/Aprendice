import { texto, seg, area, areaLivre, arco, pauta } from './ferramentas.mjs';
export const desc = 'Triângulo com os ângulos internos a, b e c. O lado de baixo continua para a direita e forma com o outro lado o ângulo externo x. Uma reta tracejada paralela ao lado da frente divide x em dois ângulos: um igual a b e um igual a a.';
export const alturas = [360, 330, 300, 270];
const rad = (g) => g * Math.PI / 180;
const fatia = (x, y, r, a, b, c) => { let d = `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let i = 0; i <= 20; i++) { const g = rad(a + (b - a) * i / 20); d += `L${(x + r * Math.cos(g)).toFixed(1)} ${(y - r * Math.sin(g)).toFixed(1)}`; } return areaLivre(d + 'Z', c); };
const em = (x, y, r, g, s, c) => texto(x + r * Math.cos(rad(g)), y - r * Math.sin(rad(g)) + 7, s, { c: 'm semh ' + c, solto: true });
/** ângulos 50° em baixo à esquerda (a), 70° em cima (b) e 60° em baixo à direita (c), como no exemplo */
export const desenho = (H) => {
  const y0 = pauta(H - 35), lado = Math.min((y0 - 25) / Math.sin(rad(50)), 342), ac = lado * Math.sin(rad(70)) / Math.sin(rad(60)), xa = 320 - (ac + 175) / 2, xc = xa + ac, xb = xa + lado * Math.cos(rad(50)), yb = y0 - lado * Math.sin(rad(50)), r = 54;
  return area([[xa, y0], [xc, y0], [xb, yb]], 'f-q')
    + fatia(xa, y0, r, 0, 50, 'f-b2') + fatia(xb, yb, r, 230, 300, 'f-b1') + fatia(xc, y0, r, 0, 50, 'f-b2') + fatia(xc, y0, r, 50, 120, 'f-b1')
    + seg(xc, y0, xc + 185 * Math.cos(rad(50)), y0 - 185 * Math.sin(rad(50)), 'f-pj')
    + seg(xa, y0, xc + 175, y0) + seg(xa, y0, xb, yb) + seg(xb, yb, xc, y0)
    + arco(xc, y0, 104, 0, 120, 'f-r') + em(xc, y0, 124, 74, 'x', '')
    + em(xa, y0, 74, 25, 'a', 'cos') + em(xb, yb, 74, 265, 'b', 'sen') + arco(xc, y0, 26, 120, 180, 'f-r') + em(xc, y0, 44, 150, 'c', '')
    + em(xc, y0, 76, 25, 'a', 'cos') + em(xc, y0, 76, 85, 'b', 'sen');
};

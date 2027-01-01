import { texto, seg, area, reto, pauta, arco } from './ferramentas.mjs';
export const desc = 'Triângulo com dois lados, a e b, e o ângulo alfa entre eles. A altura tracejada mede b vezes o seno de alfa.';
export const alturas = [330, 300, 270, 240];
/** lados 8 e 6 com 30° entre eles, como no exemplo */
export const desenho = (H) => {
  const g = Math.PI / 6, y0 = pauta(H - 65), u = Math.min((y0 - 25) / 3, 66), a = 8 * u, x0 = 320 - a / 2 + 4, xc = x0 + 6 * u * Math.cos(g), yc = y0 - 6 * u * Math.sin(g);
  return area([[x0, y0], [x0 + a, y0], [xc, yc]]) + seg(xc, yc, xc, y0, 'f-pj') + reto(xc, y0, 0) + seg(xc, yc, x0 + a, y0)
    + arco(x0, y0, 74, 0, 30) + texto(x0 + 94, y0 - 17, 'α', { c: 'm p semh', solto: true })
    + seg(x0, y0, x0 + a, y0, 'f-cos') + seg(x0, y0, xc, yc, 'f-cos')
    + texto(320, y0 + 28, 'lado a', { c: 'm cos' }) + texto((x0 + xc) / 2 - 18, (y0 + yc) / 2 - 12, 'lado b', { c: 'm cos', a: 'end' })
    + texto(xc - 12, y0 - 34, 'h = b · sen α', { c: 'semh', a: 'end' });
};

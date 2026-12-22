import { texto, ret } from './ferramentas.mjs';
export const desc = 'Dois retângulos de 10 quadradinhos. O de lados 1 e 10 tem lados que somam 11. O de lados 2 e 5 tem lados que somam 7: 2 e 5 são as raízes de x² − 7x + 10.';
export const alturas = [270, 240, 210];
export const desenho = (H) => {
  const q = H >= 270 ? 45 : H >= 240 ? 40 : 34, y1 = 25, b1 = y1 + q + 25, y2 = 25 + 30 * Math.ceil((b1 + 14 - 25) / 30), x0 = 78, xt = x0 + 5 * q + 34;
  const rede = (x, y, n, m, c) => Array.from({ length: n * m }, (_, i) => ret(x + (i % n) * q + 1.5, y + Math.floor(i / n) * q + 1.5, q - 3, q - 3, c, 4)).join('');
  let o = rede(x0, y1, 10, 1, 'f-b0') + texto(x0 - 18, y1 + q / 2 + 7, '1', { c: 'm', solto: true }) + texto(x0 + 2.5 * q, b1 - 2, '10', { c: 'm', solto: true }) + texto(xt, b1 - 2, 'soma: 1 + 10 = 11', { a: 'start', solto: true });
  o += rede(x0, y2, 5, 2, 'f-b1') + texto(x0 - 18, y2 + q + 7, '2', { c: 'm p', solto: true }) + texto(x0 + 2.5 * q, y2 + 2 * q + 23, '5', { c: 'm p', solto: true });
  return o + texto(xt, y2 + q - 14, 'soma: 2 + 5 = 7', { c: 'm p', a: 'start', solto: true }) + texto(xt, y2 + q + 16, 'produto: 2 · 5 = 10', { c: 'm p', a: 'start', solto: true }) + texto(xt, y2 + 2 * q + 23, 'os dois têm 10 quadradinhos', { c: 'l', a: 'start', solto: true });
};

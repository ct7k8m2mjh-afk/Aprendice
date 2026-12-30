import { texto, ret } from './ferramentas.mjs';
export const desc = 'Um retângulo de 2 por 8 e um quadrado de 4 por 4 têm a mesma área, 16 quadradinhos. O lado do quadrado, 4, é a média geométrica de 2 e 8.';
export const alturas = [330, 300, 240];
export const desenho = (H) => {
  const u = H >= 300 ? 36 : 32, cy = H >= 330 ? 132 : H >= 300 ? 116 : 98, x1 = 64, x2 = 596 - 4 * u - 8;
  const g = (x, y, a, b, c) => Array.from({ length: a * b }, (_, n) => ret(x + (n % a) * u + 1, y + Math.floor(n / a) * u + 1, u - 2, u - 2, c, 3)).join('');
  const y1 = cy - u, y2 = cy - 2 * u, m = (x1 + 8 * u + x2) / 2;
  return g(x1, y1, 8, 2, 'f-b2') + g(x2, y2, 4, 4, 'f-b1') + texto(m, cy + 8, '=', { c: 'm', solto: true })
    + texto(x1 + 4 * u, y1 - 12, 8, { c: 'm cos', solto: true }) + texto(x1 - 12, cy + 7, 2, { c: 'm cos', a: 'end', solto: true }) + texto(x2 + 2 * u, y2 - 12, 4, { c: 'm p', solto: true }) + texto(x2 + 4 * u + 12, cy + 7, 4, { c: 'm p', a: 'start', solto: true })
    + texto(x1 + 4 * u, cy + 2 * u + 46, '2 · 8 = 16', {}).replace('2 · 8', '<tspan style="fill:var(--lv-cos)">2 · 8</tspan>') + texto(x2 + 2 * u, cy + 2 * u + 46, '4 · 4 = 16', {}).replace('4 · 4', '<tspan style="fill:var(--lv-sen)">4 · 4</tspan>') + texto(320, H - 7, 'mesma área: 4 é a média geométrica de 2 e 8', { c: 'm' }).replace('4 é a média geométrica', '<tspan style="fill:var(--lv-sen)">4 é a média geométrica</tspan>').replace('2 e 8', '<tspan style="fill:var(--lv-cos)">2 e 8</tspan>');
};

import { texto, seg, ret } from './ferramentas.mjs';
export const desc = 'Dois copos de polpa para três de água é a mesma razão que quatro para seis. Em cruz, 2 vezes 6 e 3 vezes 4 dão 12.';
export const alturas = [390, 360, 330, 300, 270];
const num = (x, y, s, c = '') => `<text class="f-t t-m${c}" style="font-size:32px" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const cw = 34, x0 = 176, a = H >= 390 ? 55 : 25, y2 = a + (H >= 300 ? 60 : 30), t = y2 + 28 + (H >= 360 ? 90 : 60), b = t + 90;
  const fila = (y, p, g, rot) => texto(44, y + 22, rot, { c: 'm', a: 'start', solto: true })
    + Array.from({ length: p + g }, (_, k) => ret(x0 + k * cw + (k >= p ? 14 : 0), y + 1.5, cw - 4, 27, k < p ? 'f-b2' : 'f-b1')).join('');
  const xa = 120, xb = 320, m = (xa + xb) / 2, xr = x0 + 10 * cw + 28;
  return fila(a, 2, 3, '2 para 3') + fila(y2, 4, 6, '4 para 6')
    + texto(xr, a + 22, 'polpa', { c: 'cos', a: 'start', solto: true }) + texto(xr, y2 + 22, 'água', { c: 'p', a: 'start', solto: true })
    + seg(xa + 26, t - 8, xb - 26, b - 14) + seg(xa + 26, b - 14, xb - 26, t - 8)
    + seg(xa - 20, t + 32, xa + 20, t + 32) + seg(xb - 20, t + 32, xb + 20, t + 32)
    + num(xa, t, 2, ' t-cos') + num(xa, b, 3, ' t-p') + num(xb, t, 4, ' t-cos') + num(xb, b, 6, ' t-p') + num(m, t + 44, '=')
    + texto(410, t, '2 · 6 = 12', { c: 'm', a: 'start' }) + texto(410, b, '3 · 4 = 12', { c: 'm', a: 'start' }) + texto(410, t + 45, 'dá o mesmo', { c: 'l', a: 'start', solto: true });
};

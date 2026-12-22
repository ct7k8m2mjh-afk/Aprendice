import { texto, seg, ret } from './ferramentas.mjs';
export const desc = 'Dois copos de polpa para três de água é a mesma razão que quatro para seis. Em cruz, 2 vezes 6 e 3 vezes 4 dão 12.';
export const alturas = [390, 360, 330, 300, 270];
const num = (x, y, s, c = '') => `<text class="f-t t-m${c}" style="font-size:32px" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  // as colunas da polpa e da água começam no mesmo lugar nas duas linhas, com o nome em cima
  const cw = 36, x0 = 176, xg = x0 + 4 * cw + 24, a = H >= 300 ? 40 : 30, y2 = a + (H >= 330 ? 60 : 45), t = (H >= 330 ? 203 : H >= 300 ? 173 : 163) + (H >= 390 ? 30 : 0), b = t + 90;
  const fila = (y, p, g, rot) => texto(44, y + 22, rot, { c: 'm', a: 'start', solto: true })
    + Array.from({ length: p }, (_, k) => ret(x0 + k * cw, y + 1.5, cw - 4, 27, 'f-b2')).join('') + Array.from({ length: g }, (_, k) => ret(xg + k * cw, y + 1.5, cw - 4, 27, 'f-b1')).join('');
  const xa = 120, xb = 320, m = (xa + xb) / 2;
  return texto(x0, a - 9, 'polpa', { c: 'm cos', a: 'start', solto: true }) + texto(xg, a - 9, 'água', { c: 'm p', a: 'start', solto: true })
    + fila(a, 2, 3, '2 para 3') + fila(y2, 4, 6, '4 para 6')
    + seg(xa + 26, t - 8, xb - 26, b - 14) + seg(xa + 26, b - 14, xb - 26, t - 8)
    + seg(xa - 20, t + 32, xa + 20, t + 32) + seg(xb - 20, t + 32, xb + 20, t + 32)
    + num(xa, t, 2, ' t-cos') + num(xa, b, 3, ' t-p') + num(xb, t, 4, ' t-cos') + num(xb, b, 6, ' t-p') + num(m, t + 44, '=')
    + texto(410, t, '2 · 6 = 12', { c: 'm', a: 'start', solto: true }) + texto(410, b, '3 · 4 = 12', { c: 'm', a: 'start', solto: true }) + texto(410, t + 45, 'dá o mesmo', { c: 'l', a: 'start', solto: true });
};

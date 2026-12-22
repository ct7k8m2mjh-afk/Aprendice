import { texto, ret, seg, pauta } from './ferramentas.mjs';
export const desc = 'O número 5 736: a soma 5 mais 7 mais 3 mais 6 é 21, múltiplo de 3. O 6 do fim é par: múltiplo de 2. O 36 é múltiplo de 4. O 736 é múltiplo de 8.';
export const alturas = [300, 270, 240];
export const desenho = (H) => {
  const x0 = 62, g = 70, t = H >= 300 ? 78 : 55, h = H >= 270 ? 66 : 50, dir = x0 + 4 * g - 4;
  let s = ['5', '7', '3', '6'].map((d, i) => ret(x0 + i * g, t, g - 6, h, 'f-b0', 6) + texto(x0 + i * g + (g - 6) / 2, t + h / 2 + 13, d, { c: 'm semh', solto: true }).replace('<text ', '<text style="font-size:38px" ')).join('');
  s += seg(x0, t - 9, dir - 2, t - 9, 'f-cos') + texto(x0, t - 22, '5 + 7 + 3 + 6 = 21: múltiplo de 3', { c: 'm cos', a: 'start', solto: true });
  const y0 = pauta(t + h + 17), linhas = [[1, '6 é par: múltiplo de 2'], [2, '36 = 4 · 9: múltiplo de 4'], [3, '736 = 8 · 92: múltiplo de 8']];
  linhas.forEach(([n, v], i) => { const y = y0 + i * 30, xi = x0 + (4 - n) * g; s += seg(xi, y - 6, dir - 2, y - 6, 'f-sen') + texto(dir + 14, y - 2, v, { c: 'm sen', a: 'start' }); });
  return s;
};

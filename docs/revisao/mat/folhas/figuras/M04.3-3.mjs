import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'O sistema 2x + y = 7 e x + 3y = 11 e os três determinantes: D com as colunas do x e do y; Dx com 7 e 11 no lugar da coluna do x; Dy com 7 e 11 no lugar da coluna do y.';
export const alturas = [270, 240];
const sub = (x, y, a, b) => `<text class="f-t t-m t-p" x="${x}" y="${y}" text-anchor="middle">${a}<tspan dy="6" style="font-size:16px">${b}</tspan></text>`;
export const desenho = (H) => {
  const y1 = 23, y2 = H >= 270 ? 143 : 113, w = 52;
  // o sistema, com cada coluna na cor dela
  const col = (x, y, a, b, c, l = w) => { const k = { c: 'm semh' + (c === 'f-tc' ? ' cos' : '') }; return ret(x - l / 2, y - 26, l, 70, c, 8) + texto(x, y, a, k) + texto(x, y + 30, b, k); };
  const s = 200;
  let o = col(s, y1, '2x', 'x', 'f-tri') + texto(s + 48, y1, '+', { c: 'm' }) + texto(s + 48, y1 + 30, '+', { c: 'm' }) + col(s + 96, y1, 'y', '3y', 'f-tri') + texto(s + 144, y1, '=', { c: 'm' }) + texto(s + 144, y1 + 30, '=', { c: 'm' }) + col(s + 192, y1, '7', '11', 'f-tc');
  [[['2', '1'], ['1', '3'], -1, 'D', ''], [['7', '11'], ['1', '3'], 0, 'D', 'x'], [['2', '1'], ['7', '11'], 1, 'D', 'y']].forEach(([a, b, t, n, k], i) => {
    const x = 122 + i * 198;
    o += col(x - 31, y2, a[0], a[1], t === 0 ? 'f-tc' : 'f-tri') + col(x + 31, y2, b[0], b[1], t === 1 ? 'f-tc' : 'f-tri');
    o += seg(x - 66, y2 - 28, x - 66, y2 + 46, 'f-r') + seg(x + 66, y2 - 28, x + 66, y2 + 46, 'f-r') + (k ? sub(x, y2 + 90, n, k) : texto(x, y2 + 90, n, { c: 'm p' }));
  });
  return o;
};

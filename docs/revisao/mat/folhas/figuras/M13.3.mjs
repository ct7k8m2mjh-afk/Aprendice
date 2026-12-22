import { texto, circulo, ret } from './ferramentas.mjs';
export const desc = 'Seis bolas numeradas, com a 1, a 3 e a 6 escolhidas. As 6 ordens desse trio aparecem riscadas, menos uma: todas contam como um grupo só.';
export const alturas = [360, 300, 270];
const num = (x, y, s, cor, t = 21) => `<text class="f-t t-m t-semh" style="font-size:${t}px;fill:${cor}" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const d = H >= 360 ? 30 : 0, r = 27, cy = 40 + d / 3, pega = [1, 3, 6], y0 = 115 + (H >= 300 ? 0 : -10) + d, lin = 60 + (H >= 300 ? 0 : -8);
  const bola = (n) => { const x = 95 + (n - 1) * 90, s = pega.includes(n); return circulo(x, cy, r, s ? 'f-b1' : 'f-esp') + num(x, cy + 8, n, s ? 'var(--folha)' : 'var(--tinta)', 24); };
  const ord = ['1 3 6', '1 6 3', '3 1 6', '3 6 1', '6 1 3', '6 3 1'], w = 142, g = 34, x0 = 320 - (3 * w + 2 * g) / 2;
  const caixa = (o, i) => { const x = x0 + (i % 3) * (w + g), y = y0 + Math.floor(i / 3) * lin, v = i === 0; return ret(x, y, w, 40, v ? 'f-b1' : 'f-b0', 8) + num(x + w / 2, y + 28, o.split(' ').join('   ').replace(/ /g, '\u00a0'), v ? 'var(--folha)' : 'var(--lapis)', 22) + (v ? '' : `<line class="f-r" style="stroke:var(--lv-cos);stroke-width:2.4" x1="${x + 30}" y1="${y + 33}" x2="${x + w - 30}" y2="${y + 7}"/>`); };
  return [1, 2, 3, 4, 5, 6].map(bola).join('') + ord.map(caixa).join('') + texto(320, H - 37, '6 ordens do mesmo trio', { c: 'cos' }) + texto(320, H - 7, 'contam 1 grupo só', { c: 'm p' });
};

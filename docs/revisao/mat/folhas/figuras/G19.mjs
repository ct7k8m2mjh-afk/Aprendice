import { texto, ret, seg, fracao } from './ferramentas.mjs';
export const desc = 'O 8! em cima e o 3! vezes 5! embaixo. O 5 · 4 · 3 · 2 · 1 aparece nos dois e se corta. Sobra 8 · 7 · 6 sobre 3 · 2 · 1, que dá 56.';
export const alturas = [330, 270, 240];
export const desenho = (H) => {
  const w = 54, g = 10, x0 = 70, h = H >= 330 ? 52 : 44, d = H >= 330 ? 10 : 0, y1 = 36 + d, yb = y1 + h + 12, y2 = yb + 12, X = (i) => x0 + i * (w + g) + (i > 2 ? 8 : 0);
  const cx = (i, y, n, c, risca) => ret(X(i), y, w, h, c, 8) + `<text class="f-t t-m t-semh" style="font-size:26px;fill:var(${c === 'f-b1' ? '--folha' : '--tinta'})" x="${X(i) + w / 2}" y="${y + h / 2 + 9}" text-anchor="middle">${n}</text>` + (risca ? `<line class="f-r" style="stroke:var(--lv-cos);stroke-width:3" x1="${X(i) + 9}" y1="${y + h - 7}" x2="${X(i) + w - 9}" y2="${y + 7}"/>` : '');
  const y3 = y2 + h, yf = (y3 + 14 + H) / 2 + 4;
  return [8, 7, 6, 5, 4, 3, 2, 1].map((n, i) => cx(i, y1, n, i < 3 ? 'f-b1' : 'f-b0', i > 2)).join('') + seg(X(0) - 8, yb, X(7) + w + 8, yb) + [3, 2, 1, 5, 4, 3, 2, 1].map((n, i) => cx(i, y2, n, i < 3 ? 'f-b1' : 'f-b0', i > 2)).join('')
    + texto(X(1) + w / 2, 23, '8! sobre 3! · 5!', { c: 'm p' }) + texto(X(5) + w / 2, 23, 'o 5! se corta', { c: 'm cos' })
    + texto(180, yf + 7, 'sobra', { solto: true }) + fracao(262, yf, '8 · 7 · 6', '3 · 2 · 1', { m: 42 }) + texto(324, yf + 7, '=', { solto: true }) + fracao(366, yf, 336, 6, { m: 22 }) + texto(408, yf + 7, '=', { solto: true }) + texto(440, yf + 8, 56, { c: 'm p', solto: true });
};

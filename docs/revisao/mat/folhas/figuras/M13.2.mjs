import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'Pódio com 5 corredores: 5 opções para o 1.º lugar, 4 para o 2.º e 3 para o 3.º. O 2 · 1 de quem fica fora aparece em cima e embaixo da fração e se corta. Sobram 5 · 4 · 3 = 60.';
export const alturas = [390, 360, 330, 300, 270];
const num = (x, y, s, cor) => `<text class="f-t t-m t-semh" style="font-size:32px;fill:${cor}" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const w = 88, g = 18, x0 = 64, d = H >= 330 ? 30 : 0, h = H >= 390 ? 75 : H >= 360 ? 66 : 60, y = 55 + d, X = (i) => x0 + i * (w + g), yb = y + h + 15, y2 = yb + 15, f = H - 7 - (H >= 330 ? 30 : 0);
  const cx = (i, yy, n, c, cor) => ret(X(i), yy, w, h, c, 8) + num(X(i) + w / 2, yy + h / 2 + 11, n, cor);
  const risco = (i, yy) => `<line class="f-r" style="stroke:var(--lv-cos);stroke-width:3.5" x1="${X(i) + 16}" y1="${yy + h - 10}" x2="${X(i) + w - 16}" y2="${yy + 10}"/>`;
  return ['1.º lugar', '2.º lugar', '3.º lugar'].map((s, i) => texto(X(i) + w / 2, y - 32, s, { c: 'm p' })).join('') + texto(X(3) + w + g / 2, y - 32, 'ficam fora', { c: 'm cos' })
    + [5, 4, 3].map((n, i) => cx(i, y, n, 'f-b1', 'var(--folha)')).join('') + [2, 1].map((n, i) => cx(3 + i, y, n, 'f-b0', 'var(--tinta)') + risco(3 + i, y)).join('')
    + seg(x0 - 6, yb, X(4) + w + 6, yb, 'f-r') + [2, 1].map((n, i) => cx(3 + i, y2, n, 'f-b0', 'var(--tinta)') + risco(3 + i, y2)).join('')
    + texto(X(1) + w / 2, y2 + h / 2 + 8, 'corte o que se repete', { c: '' }) + texto(320, f, '5 · 4 · 3 = 60 pódios', { c: 'm p' });
};

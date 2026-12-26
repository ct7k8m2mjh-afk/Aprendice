import { texto, ret, PA } from './ferramentas.mjs';
export const desc = 'Quatro colunas azuis de alturas 2, 5, 8 e 11 e, em cima delas, as mesmas ao contrário: 11, 8, 5 e 2. Toda coluna fica com 13. São 4 vezes 13, 52, e a metade é 26.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const y0 = H - 25, u = (y0 - 25) / 13, lw = 72, X = (i) => 50 + i * 78, v = [2, 5, 8, 11];
  const claro = (x, y, s) => `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  let o = '';
  v.forEach((n, i) => { const m = 13 - n; o += ret(X(i), y0 - n * u, lw, n * u - 1.5, 'f-b1', 4) + claro(X(i) + lw / 2, y0 - n * u / 2 + 7, n) + ret(X(i), y0 - 13 * u, lw, m * u - 1.5, 'f-b2', 4) + claro(X(i) + lw / 2, y0 - 13 * u + m * u / 2 + 7, m); });
  const e = 25 + PA * Math.round((H / 2 - 100) / PA), t = (k, s, c) => texto(384, e + 28 + PA * k, s, { c, a: 'start' });
  return o + texto(X(0), y0 + 28, 'embaixo, a PA; em cima, a PA ao contrário', { a: 'start', c: 'l' })
    + t(0, 'cada coluna:', 'l') + t(1, '2 + 11 = 13', 'm') + t(2, '4 colunas:', 'l') + t(3, '4 · 13 = 52', 'm') + t(4, 'é o dobro da soma:', 'l') + t(5, 'a soma é 26', 'm p');
};

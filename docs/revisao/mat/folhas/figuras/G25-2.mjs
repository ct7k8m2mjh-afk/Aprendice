import { texto, seta } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'A matriz 2 por 3 com a linha 1 (1, 2 e 3) e a linha 2 (4, 5 e 6) vira a matriz 3 por 2, em que a coluna 1 é 1, 2 e 3 e a coluna 2 é 4, 5 e 6.';
export const alturas = [390, 360, 330, 300, 270, 240];
export const desenho = (H) => {
  const cw = 62, ch = Math.min(80, (H - 70) / 3.4), y = (H - 3 * ch - 40) / 2 + 40, cor = (k) => (k ? 'cos' : 'sen'), f = (k) => (k ? 'f-tc' : 'f-tri');
  const A = matriz({ x: 116, y: y + ch / 2, lin: [[1, 2, 3], [4, 5, 6]], cw, ch, fs: 29, fundo: (i) => f(i), cor: (i) => cor(i) }), T = matriz({ x: 414, y, lin: [[1, 4], [2, 5], [3, 6]], cw: 82, ch, fs: 29, fundo: (i, j) => f(j), cor: (i, j) => cor(j) });
  return A.svg + T.svg + seta(A.dir + 24, A.meio, T.X(0) - 68, A.meio) + texto((A.dir + T.X(0) - 44) / 2, A.meio - 14, 'vira', { c: 'p', solto: true })
    + texto(A.X(1), y + ch / 2 - 18, 'A', { c: 'm', solto: true }) + [0, 1].map((k) => texto(102, A.Y(k) + 7, 'linha ' + (k + 1), { c: cor(k), a: 'end', solto: true }) + texto(T.X(k), y + 3 * ch + 28, 'coluna ' + (k + 1), { c: cor(k), solto: true })).join('')
    + texto((T.X(0) + T.X(1)) / 2, y - 18, 'A', { c: 'm', solto: true }).replace('</text>', '<tspan dy="-8" style="font-size:.7em">T</tspan></text>');
};

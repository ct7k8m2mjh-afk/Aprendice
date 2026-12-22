import { texto, seta, caminho } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'A matriz A tem 3 e 1 na linha 1, 4 e 2 na linha 2. Na nova matriz, o 3 e o 2 trocaram de lugar, e o 1 e o 4 trocaram de sinal: 2, −1, −4 e 3.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  const cw = 84, ch = Math.min(80, (H - 92) / 2), y = (H - 2 * ch - 70) / 2 + 32, cor = (i, j) => (i === j ? 'sen' : 'cos'), f = (i, j) => (i === j ? 'f-tri' : 'f-tc');
  const A = matriz({ x: 62, y, lin: [[3, 1], [4, 2]], cw, ch, fs: 32, cor, fundo: f }), T = matriz({ x: 392, y, lin: [[2, '−1'], ['−4', 3]], cw, ch, fs: 32, cor, fundo: f });
  return A.svg + T.svg + seta(A.dir + 26, A.meio, T.X(0) - cw / 2 - 34, A.meio) + texto(A.X(0.5), y - 16, 'A', { c: 'm', solto: true })
    + texto(320, y + 2 * ch + 34, '3 e 2 trocam de lugar', { c: 'm sen', solto: true }).replace('x="320.0"', 'x="320"').replace('text-anchor="middle"', 'text-anchor="end" dx="-14"') + texto(320, y + 2 * ch + 34, '1 e 4 trocam de sinal', { c: 'm cos', solto: true }).replace('text-anchor="middle"', 'text-anchor="start" dx="14"');
};

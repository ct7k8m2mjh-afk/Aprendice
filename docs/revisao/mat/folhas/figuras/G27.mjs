import { texto, caminho, ponta, seg } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'Três matrizes. Em A, a linha 2 e a coluna 1 estão riscadas. Na matriz dos cofatores, o −2 fica na linha 2, coluna 1. Na adjunta, que é a matriz virada, o −2 passa para a linha 1, coluna 2.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const cw = 44, ch = Math.min(58, (H - 90) / 3), y = (H - 3 * ch - 76) / 2 + 40, g = 50, risca = (i, j) => (i === 1 || j === 0 ? 'f-tc' : '');
  const A = matriz({ x: 44, y, lin: [[1, 2, 1], [1, 3, 2], [1, 0, 1]], cw, ch, fs: 23, fundo: risca, cor: (i, j) => (risca(i, j) ? 'l' : 'sen') });
  const lin = [[3, 1, '−3'], ['−2', 0, 2], [1, '−1', 1]], C = matriz({ x: A.dir + g, y, lin, cw, ch, fs: 23, fundo: (i, j) => (i === 1 && j === 0 ? 'f-tri' : ''), cor: (i, j) => (i === 1 && j === 0 ? 'sen' : '') });
  const J = matriz({ x: C.dir + g, y, lin: [0, 1, 2].map((i) => [0, 1, 2].map((j) => lin[j][i])), cw, ch, fs: 23, fundo: (i, j) => (i === 0 && j === 1 ? 'f-tri' : ''), cor: (i, j) => (i === 0 && j === 1 ? 'sen' : '') });
  const s = (a, b) => { const x1 = a.dir + 12, x2 = b.X(0) - cw / 2 - 26; return seg(x1, A.meio, x2, A.meio, 'f-arco') + ponta(x2, A.meio, 0); };
  return A.svg + C.svg + J.svg + s(A, C) + s(C, J) + [[A, 'A'], [C, 'cofatores'], [J, 'adjunta']].map(([m, n]) => texto(m.X(1), y - 18, n, { c: 'm', solto: true })).join('')
    + texto(A.X(1), y + 3 * ch + 30, 'sobra 2, 1, 0, 1', { c: 'sen', solto: true }) + texto(C.X(1), y + 3 * ch + 30, 'linha 2, coluna 1', { c: 'sen', solto: true }) + texto(J.X(1), y + 3 * ch + 30, 'linha 1, coluna 2', { c: 'sen', solto: true });
};

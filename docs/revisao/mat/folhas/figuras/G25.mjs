import { texto, seg } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'Quatro matrizes 3 por 3, com a diagonal principal pintada. Diagonal: zeros dos dois lados. Identidade: diagonal com 1. Triangular superior: zeros embaixo da diagonal. Triangular inferior: zeros em cima.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  const cw = 35, ch = Math.min(58, (H - 84) / 3), y = (H - 3 * ch - 66) / 2, M = [
    ['diagonal', '', [[2, 0, 0], [0, 5, 0], [0, 0, 3]]], ['identidade', '', [[1, 0, 0], [0, 1, 0], [0, 0, 1]]], ['triangular', 'superior', [[2, 4, 7], [0, 5, 1], [0, 0, 3]]], ['triangular', 'inferior', [[2, 0, 0], [6, 5, 0], [8, 9, 3]]]];
  return M.map(([a, b, lin], k) => {
    const m = matriz({ x: 46 + k * 141.6, y, lin, cw, ch, fundo: (i, j) => (i === j ? 'f-tri' : ''), cor: (i, j) => (i === j ? 'p' : lin[i][j] === 0 ? 'cos' : '') });
    return m.svg + texto(m.X(1), y + 3 * ch + 34, a, { c: 'm', solto: true }) + (b ? texto(m.X(1), y + 3 * ch + 60, b, { c: 'm', solto: true }) : '');
  }).join('');
};

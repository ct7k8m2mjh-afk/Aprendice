import { texto, seg, seta, circulo } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'Três quadros do mesmo sistema. No primeiro, o pivô 1 da linha 1 está circulado. No segundo, há zeros embaixo dele, e o pivô 1 da linha 2 está circulado. No terceiro, a última linha tem só um número antes do resultado.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const cw = 37, ch = Math.min(66, (H - 92) / 3), y = (H - 3 * ch - 80) / 2 + 30, w = 4 * cw + 20, g = (552 - 3 * w) / 2;
  const q = [[[1, 1, 1, 6], [2, 3, 1, 11], [1, '−1', 2, 5]], [[1, 1, 1, 6], [0, 1, '−1', '−1'], [0, '−2', 1, '−1']], [[1, 1, 1, 6], [0, 1, '−1', '−1'], [0, 0, '−1', '−3']]];
  const nota = [['', ''], ['linha 2 − 2 · linha 1', 'linha 3 − linha 1'], ['linha 3 + 2 · linha 2', '']];
  return q.map((lin, k) => {
    const x = 44 + k * (w + g), m = matriz({ x, y, lin, cw, ch, fs: 21, cor: (i, j) => (j === 3 ? 'cos' : lin[i][j] === 0 ? 'l' : '') });
    return (k < 2 ? circulo(m.X(k), m.Y(k), 17, 'f-tri').replace('/>', ' style="stroke:var(--lv-p);stroke-width:2.4"/>') : '') + m.svg + seg(m.X(2.5), y + 6, m.X(2.5), y + 3 * ch - 6, 'f-pj') + nota[k].map((t, i) => (t ? texto(m.X(1.5), y + 3 * ch + 30 + i * 27, t, { c: k ? 'p' : 'l', solto: true }).replace('<text ', '<text style="font-size:17px" ') : '')).join('') + texto(m.X(1.5), y - 14, ['os números', 'zeros na coluna 1', 'zero na coluna 2'][k], { solto: true });
  }).join('');
};

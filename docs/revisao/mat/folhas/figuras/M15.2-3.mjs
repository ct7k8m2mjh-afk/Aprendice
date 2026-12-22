import { texto, seg, seta } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'Matriz 3 por 3 em que a linha 2 é 0, 4, 0. Riscadas a linha 2 e a coluna 2, sobram os números 1, 3, 5 e 7, que formam o determinante menor, vezes 4.';
export const alturas = [360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const cw = 72, ch = Math.min(82, (H - 50) / 3), y = (H - 3 * ch) / 2, risca = (i, j) => (i === 1 && j === 1 ? 'f-b1' : i === 1 || j === 1 ? 'f-tc' : '');
  const A = matriz({ x: 56, y, lin: [[1, 2, 3], [0, 4, 0], [5, 6, 7]], cw, ch, fs: 29, fundo: risca, cor: (i, j) => (i === 1 || j === 1 ? 'l' : 'sen') });
  const m = matriz({ x: 456, y: A.meio - ch, lin: [[1, 3], [5, 7]], tipo: 'd', cw: 62, ch, fs: 29, cor: () => 'sen' });
  return A.svg.replace(/(<text style="font-size:29px)(" class="[^"]*"[^>]*>4<)/, '$1;fill:var(--folha)$2') + seta(A.dir + 22, A.meio, A.dir + 88, A.meio)
    + texto(m.X(0) - 66, m.meio + 10, '4 ·', { c: 'm p', solto: true }).replace('<text ', '<text style="font-size:29px" ') + m.svg;
};

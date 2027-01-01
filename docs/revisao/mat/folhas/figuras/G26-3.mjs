import { texto, seg, seta } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'Matriz 3 por 3 que começa com 1. A primeira linha e a primeira coluna estão pintadas. O 5, tirado de 2 vezes 2, vira 1; o 7 vira 1; o 4 vira −2; e o 6 vira −3. Sobra um determinante 2 por 2.';
export const alturas = [390, 360, 330, 300, 270, 240];
export const desenho = (H) => {
  const cw = 66, ch = Math.min(86, (H - 70) / 3), y = (H - 3 * ch - 30) / 2, A = matriz({ x: 50, y, lin: [[1, 2, 3], [2, 5, 7], [3, 4, 6]], tipo: 'd', cw, ch, fs: 28, fundo: (i, j) => (!i && !j ? 'f-b1' : !i || !j ? 'f-tc' : 'f-tri'), cor: (i, j) => (!i || !j ? 'cos' : 'sen') });
  const m = matriz({ x: 402, y: A.meio - ch, lin: [[1, 1], ['−2', '−3']], tipo: 'd', cw: 84, ch, fs: 28, cor: () => 'sen' });
  const conta = (i, j, a, b) => texto(m.X(j), i ? m.Y(1) + ch * 0.5 + 24 : m.Y(0) - ch * 0.5 - 12, '# − @', { c: '', solto: true }).replace('#', `<tspan style="fill:var(--lv-sen)">${a}</tspan>`).replace('@', `<tspan style="fill:var(--lv-cos)">${b}</tspan>`);
  return A.svg.replace(/(<text style="font-size:28px)(" class="[^"]*"[^>]*>1<)/, '$1;fill:var(--folha)$2') + seta(A.dir + 28, A.meio, A.dir + 104, A.meio) + texto(A.dir + 64, A.meio - 14, 'Chió', { c: 'p', solto: true }) + m.svg
    + conta(0, 0, 5, '2 · 2') + conta(0, 1, 7, '2 · 3') + conta(1, 0, 4, '3 · 2') + conta(1, 1, 6, '3 · 3') + texto(A.X(0) - 26, y + 3 * ch + 30, 'linha 1 e coluna 1: as pontas', { c: 'cos', a: 'start', solto: true });
};

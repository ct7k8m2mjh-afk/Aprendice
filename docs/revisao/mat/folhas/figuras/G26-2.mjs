import { texto } from './ferramentas.mjs';
import { matriz, op } from './M15.1.mjs';
export const desc = 'Matriz com a linha 2 pintada: 3, 2 e 0. Ao lado, o tabuleiro de sinais, em que a linha 2 é menos, mais, menos. Embaixo, a conta: 3 vezes menos o primeiro determinante menor, mais 2 vezes o segundo, mais 0.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const ch = Math.min(50, (H - 130) / 4.6), cw = 60, y = (H - 5 * ch - 82) / 2 + 28, l2 = (i) => (i === 1 ? 'f-tri' : '');
  const A = matriz({ x: 62, y, lin: [[1, 2, 1], [3, 2, 0], [1, 1, 3]], cw, ch, fs: 25, fundo: l2, cor: (i, j) => (i === 1 ? (j === 2 ? 'l' : 'p') : '') });
  const S = matriz({ x: 378, y, lin: [['+', '−', '+'], ['−', '+', '−'], ['+', '−', '+']], cw, ch, fs: 28, tipo: '', fundo: l2, cor: (i, j) => ((i + j) % 2 ? 'cos' : '') });
  const y2 = y + 3 * ch + 48, a = matriz({ x: 136, y: y2, lin: [[2, 1], [1, 3]], tipo: 'd', cw: 44, ch, fs: 25 }), b = matriz({ x: 366, y: y2, lin: [[1, 1], [1, 3]], tipo: 'd', cw: 44, ch, fs: 25 }), g = (x, s, c, an = 'end') => texto(x, a.meio + 9, s, { c: 'm ' + c, a: an, solto: true }).replace('<text ', '<text style="font-size:25px" ');
  return A.svg + S.svg + texto(A.X(1), y - 16, 'A', { c: 'm', solto: true }) + texto(S.X(1), y - 16, 'sinal de cada lugar', { solto: true })
    + g(82, '3 ·', '').replace('3 ·', '<tspan style="fill:var(--lv-p)">3</tspan> ·') + g(125, '(−)', 'cos') + a.svg + g(314, '+ 2 ·', '').replace('+ 2 ·', '+ <tspan style="fill:var(--lv-p)">2</tspan> ·') + g(355, '(+)', '') + b.svg + g(b.dir + 14, '+ 0', 'l', 'start');
};

import { texto } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'O sistema 3x + y = 5 e x + 2y = 5 e três determinantes. D tem os coeficientes 3, 1, 1 e 2. Em D x, os resultados 5 e 5 entram na primeira coluna. Em D y, entram na segunda.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const k = Math.min(1, H / 280), ch = 52 * k, ys = (H - (78 * k + 2 * ch + 64)) / 2 + 22, y = ys + 86 * k, g = (x, yy, s, c = '', a = 'middle') => texto(x, yy, s, { c: 'm ' + c, a, solto: true }).replace('<text ', '<text style="font-size:25px" ');
  const eq = (yy, a, b, r) => g(256, yy, a, 'sen') + g(275, yy, 'x') + g(300, yy, '+') + g(326, yy, b, 'sen') + g(345, yy, 'y') + g(371, yy, '=') + g(397, yy, r, 'cos');
  const quadro = (x, lin, col, i, v) => { const m = matriz({ x, y, lin, tipo: 'd', cw: 46, ch, fs: 27, fundo: (_, j) => (j === col ? 'f-tc' : 'f-tri'), cor: (_, j) => (j === col ? 'cos' : 'sen') }); return m.svg + g(x - 14, m.meio + 9, 'D', '', 'end').replace('</text>', (i ? `<tspan dy="6" style="font-size:.65em">${i}</tspan><tspan dy="-6"> =</tspan>` : ' =') + '</text>') + g(m.X(0.5), y + 2 * ch + 36, '= ' + v, ''); };
  return `<path class="f-c" style="fill:none" d="M238 ${(ys - 20).toFixed(1)}q-9 0 -9 10v${(14 * k).toFixed(1)}q0 9 -7 9q7 0 7 9v${(14 * k).toFixed(1)}q0 10 9 10"/>` + eq(ys, 3, '', 5).replace(/<text[^>]*><\/text>/, '') + eq(ys + 36 * k, '', 2, 5).replace(/<text[^>]*><\/text>/, '')
    + quadro(104, [[3, 1], [1, 2]], -1, '', 5) + quadro(296, [[5, 1], [5, 2]], 0, 'x', 5) + quadro(484, [[3, 5], [1, 5]], 1, 'y', 10);
};

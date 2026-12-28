import { texto, seg } from './ferramentas.mjs';
import { matriz, op } from './M15.1.mjs';
export const desc = 'O sistema 3x + 1y = 5 e 4x + 2y = 8 escrito com matrizes: A vezes X igual a B. Multiplicando os dois lados pela inversa de A, a parte A inversa vezes A vira a identidade e some, e sobra X igual a A inversa vezes B.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const k = Math.min(1, (H - 20) / 350), ch = 44 * k, y = 34 * k, g = (x, yy, s, c = '', a = 'middle', fs = 25) => texto(x, yy, s, { c: 'm ' + c, a, solto: true }).replace('<text ', `<text style="font-size:${fs}px" `);
  const eq = (yy, a, b, r) => g(78, yy, a, 'sen') + g(96, yy, 'x') + g(120, yy, '+') + g(146, yy, b, 'sen') + g(164, yy, 'y') + g(190, yy, '=') + g(216, yy, r, 'cos');
  const chave = `<path class="f-c" style="fill:none" d="M56 ${(y - 2).toFixed(1)}q-10 0 -10 12V${(y + ch - 10).toFixed(1)}q0 10 -8 10q8 0 8 10V${(y + 2 * ch - 10).toFixed(1)}q0 12 10 12"/>`;
  const A = matriz({ x: 306, y, lin: [[3, 1], [4, 2]], cw: 40, ch, fs: 25, cor: () => 'sen' }), X = matriz({ x: A.dir + 26, y, lin: [['x'], ['y']], cw: 34, ch, fs: 25 }), B = matriz({ x: X.dir + 40, y, lin: [[5], [8]], cw: 36, ch, fs: 25, cor: () => 'cos' });
  const y2 = y + 2 * ch + 98 * k, y3 = y2 + 88 * k, inv = (x, yy, c = 'p') => texto(x, yy, 'A', { c: 'm ' + c, solto: true }).replace('<text ', '<text style="font-size:27px" ').replace('</text>', '<tspan dy="-10" style="font-size:.62em">−1</tspan></text>'), t = (x, yy, s, c) => g(x, yy, s, c, 'middle', 27);
  return chave + eq(A.Y(0) + 9, 3, 1, 5) + eq(A.Y(1) + 9, 4, 2, 8) + A.svg + X.svg + B.svg + op(A.dir + 13, A.meio, '·') + op(X.dir + 21, A.meio, '=')
    + [[A.X(0.5), 'A'], [X.X(0), 'X'], [B.X(0), 'B']].map(([x, s]) => texto(x, y + 2 * ch + 26, s, { c: s === 'B' ? 'cos' : '', solto: true })).join('')
    + inv(178, y2) + t(218, y2, '·') + t(248, y2, 'A', 'sen') + t(278, y2, '·') + t(306, y2, 'X') + t(350, y2, '=') + inv(402, y2) + t(442, y2, '·') + t(472, y2, 'B', 'cos')
    + seg(160, y2 + 12, 262, y2 + 12, 'f-pj') + texto(211, y2 + 36 * k, 'vira I e some', { c: 'l', solto: true })
    + t(306, y3, 'X') + t(350, y3, '=') + inv(402, y3) + t(442, y3, '·') + t(472, y3, 'B', 'cos');
};

import { texto, seg, caminho } from './ferramentas.mjs';
import { matriz, op } from './M15.1.mjs';
export const desc = 'Uma matriz 2 por 3 vezes uma matriz 3 por 1 dá uma matriz 2 por 1. Os dois números do meio, 3 e 3, são iguais; os das pontas, 2 e 1, dão a ordem do resultado.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const cw = 54, ch = 48, t = (H - 262) / 2 + 18, yc = t + 72, A = matriz({ x: 50, y: yc - ch, cw, ch, fs: 25, lin: [[2, 1, 3], [1, 2, 0]] }), B = matriz({ x: A.dir + 72, y: yc - 1.5 * ch, cw: 60, ch, fs: 25, lin: [[5], [4], [2]] }), C = matriz({ x: B.dir + 84, y: yc - ch, cw: 66, ch, fs: 25, lin: [[20], [13]] });
  const yo = yc + 1.5 * ch + 48, g = (x, s, c) => texto(x, yo, s, { c: 'm ' + c, solto: true }).replace('<text ', '<text style="font-size:27px" '), a = A.X(1), b = B.X(0), c = C.X(0);
  const laco = (x1, x2, y, h, k) => caminho(`M${x1.toFixed(1)} ${y.toFixed(1)}v${h}H${x2.toFixed(1)}v${-h}`, k);
  return A.svg + B.svg + C.svg + op(A.dir + 36, yc, '·') + op(B.dir + 42, yc, '=')
    + g(a - 30, '2', 'sen') + g(a, '×', '') + g(a + 30, '3', 'cos') + g(b - 30, '3', 'cos') + g(b, '×', '') + g(b + 30, '1', 'sen') + g(c - 30, '2', 'sen') + g(c, '×', '') + g(c + 30, '1', 'sen')
    + laco(a + 30, b - 30, yo + 12, 14, 'f-cos').replace('fill:none', 'fill:none;stroke-width:3') + texto((a + b) / 2, yo + 48, 'iguais: dá para multiplicar', { c: 'cos', solto: true });
};

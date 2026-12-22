import { texto, seg, seta } from './ferramentas.mjs';
import { matriz, op } from './M15.1.mjs';
export const desc = 'Produto de A por B. A linha 2 de A, com 3 e 1, encontra a coluna 1 de B, com 2 e 1. A conta 3 vezes 2 mais 1 vezes 1 dá 7, que vai para a linha 2, coluna 1 do resultado.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const cw = 62, ch = 60, y = (H - 230) / 2 + 30, A = matriz({ x: 46, y, cw, ch, fs: 28, lin: [[1, 2], [3, 1]], fundo: (i) => (i === 1 ? 'f-tri' : ''), cor: (i) => (i === 1 ? 'sen' : '') });
  const B = matriz({ x: A.dir + 40, y, cw, ch, fs: 28, lin: [[2, 0], [1, 4]], fundo: (i, j) => (j ? '' : 'f-tc'), cor: (i, j) => (j ? '' : 'cos') }), C = matriz({ x: B.dir + 54, y, cw, ch, fs: 28, lin: [[4, 8], [7, 4]], fundo: (i, j) => (i === 1 && !j ? 'f-b1' : ''), cor: () => '' });
  const yc = y + 2 * ch + 74, p = [['3', 'sen'], ['·', ''], ['2', 'cos'], ['+', ''], ['1', 'sen'], ['·', ''], ['1', 'cos'], ['= 7', 'p']], xs = [0, 20, 40, 68, 96, 116, 136, 176], x0 = 200;
  return A.svg + B.svg + C.svg.replace(/(<text style="font-size:28px)(" class="[^"]*"[^>]*>7<)/, '$1;fill:var(--folha)$2') + op(A.dir + 20, A.meio, '·') + op(B.dir + 27, A.meio, '=')
    + texto((A.X(0) + A.X(1)) / 2, y - 14, 'A', { c: 'm', solto: true }) + texto((B.X(0) + B.X(1)) / 2, y - 14, 'B', { c: 'm', solto: true }) + texto((C.X(0) + C.X(1)) / 2, y - 14, 'A · B', { c: 'm', solto: true })
    + p.map(([s, c], i) => texto(x0 + xs[i], yc, s, { c: 'm ' + c, solto: true }).replace('<text ', '<text style="font-size:26px" ')).join('')
    + seg(A.X(0.5), y + 2 * ch + 8, A.X(0.5), yc - 8, 'f-pj') + seg(A.X(0.5), yc - 8, x0 - 18, yc - 8, 'f-pj') + seg(B.X(0), y + 2 * ch + 8, B.X(0), yc - 32, 'f-pj')
    + seg(x0 + 212, yc - 8, C.X(0), yc - 8, 'f-arco') + seta(C.X(0), yc - 8, C.X(0), y + 2 * ch + 8);
};

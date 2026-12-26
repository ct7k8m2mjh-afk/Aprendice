import { texto, seg, ponto, plano } from './ferramentas.mjs';
import { sarrus } from './M15.1.mjs';
export const desc = 'À esquerda, uma reta que passa por A = (1, 1), B = (3, 2) e C = (7, 4). À direita, o determinante desses pontos, com as duas primeiras colunas repetidas: as diagonais que descem dão 2, 7 e 12, e as que sobem dão 14, 4 e 3.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const e = 30, topo = Math.round((H - 250) / 2), p = plano({ x0: 62, y0: topo + 205, ex: e, ey: e, de: -0.4, ate: 7.6, baixo: -0.4, cima: 5.6 }), { X, Y } = p, P = [['A', 1, 1], ['B', 3, 2], ['C', 7, 4]];
  return p.eixos + P.map(([, x, y]) => seg(X(x), Y(y), X(x), Y(0), 'f-pj') + seg(X(0), Y(y), X(x), Y(y), 'f-pj') + p.marcaX(x) + p.marcaY(y)).join('')
    + seg(X(-0.6), Y(0.2), X(7.8), Y(4.4)) + P.map(([n, x, y]) => ponto(X(x), Y(y)) + texto(X(x) - 6, Y(y) - 14, n, { c: 'm', a: 'end', solto: true })).join('')
    + sarrus({ x: 384, y: topo + 64, M: [[1, 1, 1], [3, 2, 1], [7, 4, 1]], sobe: [14, 4, 3], desce: [2, 7, 12], nomes: ['A', 'B', 'C'] });
};

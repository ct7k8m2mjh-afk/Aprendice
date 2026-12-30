import { texto, seg, ponto, area, plano } from './ferramentas.mjs';
export const desc = 'Reta que passa pelos pontos (1, 3) e (4, 9). De um ao outro, x avança 3 e y sobe 6. A reta corta o eixo y em 1.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const y0 = H - 35, ey = (y0 - 14) / 10.4, ex = 78, p = plano({ x0: 130, y0, ex, ey, de: -0.7, ate: 5.6, baixo: -0.4, cima: (y0 - 12) / ey }), X = p.X, Y = p.Y;
  let o = p.eixos + area([[X(1), Y(3)], [X(4), Y(3)], [X(4), Y(9)]], 'f-tc') + seg(X(-0.6), Y(-0.2), X(4.45), Y(9.9), 'f-sen') + seg(X(1), Y(3), X(4), Y(3), 'f-cos') + seg(X(4), Y(3), X(4), Y(9), 'f-cos');
  o += [[1, 3], [4, 9]].map(([a, b]) => ponto(X(a), Y(b), 'f-A', 8)).join('') + ponto(X(0), Y(1), 'f-A', 6) + p.marcaX(1, '1') + p.marcaX(4, '4');
  o += texto(X(1) - 14, Y(3) - 8, '(1, 3)', { c: 'm', a: 'end', solto: true }) + texto(X(4) - 16, Y(9) - 2, '(4, 9)', { c: 'm', a: 'end', solto: true }) + texto(X(0) - 20, Y(1) + 5, 'b = 1', { c: 'm', a: 'end', solto: true });
  return o + texto(X(2.5), Y(3) + 28, 'avança 3', { c: 'm cos', solto: true }) + texto(X(4) + 16, Y(6) + 7, 'sobe 6', { c: 'm cos', a: 'start', solto: true });
};

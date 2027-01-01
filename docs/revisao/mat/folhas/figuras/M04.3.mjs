import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Plano com a reta x + y = 5, que desce, e a reta x − y = 1, que sobe. Elas se cruzam no ponto (3, 2), a solução do sistema.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const y0 = H - 65, u = (y0 - 14) / 5.4, p = plano({ x0: 130, y0, ex: u, ey: u, de: -0.6, ate: 7.4, baixo: -0.7, cima: 5.3 }), X = p.X, Y = p.Y;
  return p.eixos + seg(X(0.25), Y(4.75), X(5.6), Y(-0.6), 'f-cos') + seg(X(0.4), Y(-0.6), X(5.6), Y(4.6), 'f-sen')
    + seg(X(3), Y(0), X(3), Y(2), 'f-pj') + seg(X(0), Y(2), X(3), Y(2), 'f-pj') + ponto(X(3), Y(2), 'f-A', 8)
    + p.marcaX(3, '3', { c: 'm' }) + p.marcaY(2, '2', { c: 'm' })
    + texto(X(3) + 22, Y(2) + 8, 'solução (3, 2)', { c: 'm', a: 'start' }) + texto(X(5.6) + 14, Y(4.6) + 8, 'x − y = 1', { c: 'sen', a: 'start' }) + texto(X(1.3) + 8, Y(4) + 8, 'x + y = 5', { c: 'cos', a: 'start' });
};

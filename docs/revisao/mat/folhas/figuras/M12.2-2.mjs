import { texto, seg, ponto, plano, fracao } from './ferramentas.mjs';
export const desc = 'Reta de equação y = x sobre 2 mais 1. O ponto (4, 3) está nela e obedece à equação. O ponto (5, 1) está fora e não obedece.';
export const alturas = [390, 360, 330, 300, 270, 240];
export const desenho = (H) => {
  const e = Math.min((H - 45) / 5, 68), p = plano({ x0: 320 - 3.2 * e, y0: H - 40, ex: e, ey: e, de: -0.7, ate: 7, baixo: -0.3, cima: 4.85 }), { X, Y } = p, f = (x) => x / 2 + 1;
  const ex = X(5.55), ey = Y(f(5.55)) - 38;
  return p.eixos + seg(X(2), Y(2), X(2), Y(0), 'f-pj') + seg(X(0), Y(2), X(2), Y(2), 'f-pj') + seg(X(4), Y(3), X(4), Y(0), 'f-pj') + seg(X(0), Y(3), X(4), Y(3), 'f-pj')
    + p.marcaX(2) + p.marcaX(4) + p.marcaY(2) + p.marcaY(3)
    + seg(X(-0.7), Y(f(-0.7)), X(7), Y(f(7)), 'f-arco') + ponto(X(0), Y(1), 'f-A') + ponto(X(2), Y(2), 'f-A') + ponto(X(4), Y(3), 'f-A') + ponto(X(5), Y(1), 'f-b2')
    + texto(ex - 64, ey + 7, 'y =', { c: 'm p', solto: true }) + fracao(ex - 30, ey, 'x', '2', { c: 'p' }) + texto(ex - 9, ey + 7, '+ 1', { c: 'm p', a: 'start', solto: true })
    + texto(X(0) - 14, Y(1) - 4, 'n = 1', { c: 'm', a: 'end', solto: true })
    + texto(X(4) + 16, Y(3) + 20, '(4, 3) obedece', { a: 'start', solto: true })
    + texto(X(5) + 14, Y(1) + 6, '(5, 1) não', { c: 'cos', a: 'start', solto: true });
};

import { texto, seg, ponto, plano, fracao } from './ferramentas.mjs';
export const desc = 'Reta de equação y = x sobre 2 mais 1. Ela corta o eixo y em 1, onde x é 0, e o eixo x em −2, onde y é 0. O ponto (2, 2) está nela e obedece à equação; o ponto (4, 1) está fora e não obedece.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const e = Math.min((H - 45) / 5, 61), p = plano({ x0: 320 - 1.75 * e, y0: H - 40 - 0.1 * e, ex: e, ey: e, de: -2.7, ate: 5.9, baixo: -0.35, cima: 4.4 }), { X, Y } = p, f = (x) => x / 2 + 1;
  const ex = X(4.35), ey = Y(f(4.35)) - 40;
  return p.eixos + seg(X(2), Y(2), X(2), Y(0), 'f-pj') + seg(X(0), Y(2), X(2), Y(2), 'f-pj') + p.marcaX(-2) + p.marcaX(2) + p.marcaY(2)
    + seg(X(-2.7), Y(f(-2.7)), X(6), Y(f(6)), 'f-arco') + ponto(X(0), Y(1), 'f-b2') + ponto(X(-2), Y(0), 'f-b2') + ponto(X(2), Y(2), 'f-A') + ponto(X(4), Y(1), 'f-esp', 6)
    + texto(ex - 64, ey + 7, 'y =', { c: 'm p', solto: true }) + fracao(ex - 30, ey, 'x', '2', { c: 'p' }) + texto(ex - 9, ey + 7, '+ 1', { c: 'm p', a: 'start', solto: true })
    + texto(X(0) - 12, Y(1) - 12, 'x = 0', { c: 'm cos', a: 'end', solto: true }) + texto(X(0) + 14, Y(1) + 22, 'n = 1', { a: 'start', solto: true }) + texto(X(-2) - 10, Y(0) - 16, 'y = 0', { c: 'm cos', a: 'end', solto: true })
    + texto(X(2) + 14, Y(2) + 20, '(2, 2) obedece', { a: 'start', solto: true }) + texto(X(4) + 13, Y(1) + 6, '(4, 1) não', { c: 'l', a: 'start', solto: true });
};

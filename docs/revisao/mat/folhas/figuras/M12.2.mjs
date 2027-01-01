import { texto, seg, area, ponto, arco, reto, plano } from './ferramentas.mjs';
export const desc = 'Reta que passa por A = (2, 2) e B = (6, 4). De A até B ela anda 4 para o lado e sobe 2. O ângulo alfa fica entre a reta e o eixo x.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const e = Math.min((H - 50) / 5, 57), p = plano({ x0: 320 - 2 * e, y0: H - 40, ex: e, ey: e, de: -2.7, ate: 6.7, baixo: -0.3, cima: 4.8 }), { X, Y } = p, f = (x) => x / 2 + 1;
  const [xa, ya, xb, yb] = [X(2), Y(2), X(6), Y(4)];
  return area([[xa, ya], [xb, ya], [xb, yb]]) + p.eixos + seg(xa, ya, xa, Y(0), 'f-pj') + seg(xb, ya, xb, Y(0), 'f-pj') + seg(X(0), ya, xa, ya, 'f-pj') + seg(X(0), yb, xb, yb, 'f-pj')
    + p.marcaX(2) + p.marcaX(6) + p.marcaY(2) + p.marcaY(4)
    + seg(X(-2.7), Y(f(-2.7)), X(6.7), Y(f(6.7))) + arco(X(-2), Y(0), e * 0.95, 0, 26.565, 'f-c') + texto(X(-2) + e * 1.2, Y(0) - 9, 'α', { c: 'm', solto: true })
    + seg(xa, ya, xb, ya, 'f-cos') + seg(xb, ya, xb, yb, 'f-sen') + reto(xb, ya, 90, 180, 14)
    + ponto(xa, ya, 'f-A') + ponto(xb, yb, 'f-A') + texto(xa - 6, ya - 14, 'A', { c: 'm', a: 'end', solto: true }) + texto(xb - 8, yb - 14, 'B', { c: 'm', a: 'end', solto: true })
    + texto((xa + xb) / 2, ya + 27, 'anda 4', { c: 'm cos', solto: true }) + texto(xb + 12, (ya + yb) / 2 + 10, 'sobe 2', { c: 'm sen', a: 'start', solto: true });
};

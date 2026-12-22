import { texto, seg, area, ponto, reto, plano } from './ferramentas.mjs';
export const desc = 'Plano com os pontos A = (1, 1) e B = (5, 4). O caminho para o lado mede 4, a subida mede 3 e a distância d é a hipotenusa.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const e = (H - 75) / 5, x0 = 320 - 3 * e, p = plano({ x0, y0: H - 40, ex: e, ey: e, de: -0.5, ate: 6.2, baixo: -0.35, cima: 4.85 }), { X, Y } = p;
  const xa = X(1), ya = Y(1), xb = X(5), yb = Y(4);
  return area([[xa, ya], [xb, ya], [xb, yb]]) + p.eixos
    + seg(xa, ya, xa, Y(0), 'f-pj') + seg(xb, ya, xb, Y(0), 'f-pj') + seg(X(0), ya, xa, ya, 'f-pj') + seg(X(0), yb, xb, yb, 'f-pj')
    + p.marcaX(1) + p.marcaX(5) + p.marcaY(1) + p.marcaY(4)
    + seg(xa, ya, xb, ya, 'f-cos') + seg(xb, ya, xb, yb, 'f-cos') + seg(xa, ya, xb, yb, 'f-sen') + reto(xb, ya, 90, 180)
    + ponto(xa, ya, 'f-A') + ponto(xb, yb, 'f-A')
    + texto(xa - 14, ya - 12, 'A', { c: 'm', a: 'end', solto: true }) + texto(xb + 16, yb - 4, 'B', { c: 'm', a: 'start', solto: true })
    + texto((xa + xb) / 2, ya + 26, '5 − 1 = 4', { c: 'm cos', solto: true }) + texto(xb + 16, (ya + yb) / 2 + 7, '4 − 1 = 3', { c: 'm cos', a: 'start', solto: true })
    + texto((xa + xb) / 2 - 12, (ya + yb) / 2 - 12, 'd = 5', { c: 'm sen', a: 'end', solto: true });
};

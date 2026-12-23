import { texto, seg, ponto, plano } from './ferramentas.mjs';
import { matriz, op } from './M15.1.mjs';
export const desc = 'Reta que passa por A = (1, 4) e B = (2, 2), com um ponto qualquer (x, y) em cima dela. Ao lado, o determinante com uma linha para (x, y), uma para A e uma para B, igual a zero.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const e = Math.min((H - 50) / 6.4, 50), p = plano({ x0: 84, y0: H - 40, ex: e, ey: e, de: -0.5, ate: 4.6, baixo: -0.3, cima: 6.1 }), { X, Y } = p, f = (x) => 6 - 2 * x, P = [X(0.35), Y(f(0.35))];
  const m = matriz({ x: 372, y: H / 2 - 96, tipo: 'd', cw: 50, ch: 60, lin: [['x', 'y', 1], [1, 4, 1], [2, 2, 1]], cor: (i) => (i ? '' : 'p') });
  return p.eixos + [1, 2].map((v) => p.marcaX(v) + seg(X(v), Y(0), X(v), Y(f(v)), 'f-pj') + seg(X(0), Y(f(v)), X(v), Y(f(v)), 'f-pj')).join('') + p.marcaY(4) + p.marcaY(2)
    + seg(X(0.05), Y(f(0.05)), X(3.2), Y(f(3.2))) + ponto(X(1), Y(4), 'f-A') + ponto(X(2), Y(2), 'f-A') + ponto(...P)
    + texto(P[0] + 14, P[1] + 4, '(x, y)', { c: 'm p', a: 'start', solto: true }) + texto(X(1) + 14, Y(4) - 2, 'A', { c: 'm', a: 'start', solto: true }) + texto(X(2) + 14, Y(2) - 2, 'B', { c: 'm', a: 'start', solto: true })
    + m.svg + texto(m.X(0) - 48, m.Y(0) + 7, '(x, y)', { c: 'p', a: 'end', solto: true }) + texto(m.X(0) - 48, m.Y(1) + 7, 'A', { a: 'end', solto: true }) + texto(m.X(0) - 48, m.Y(2) + 7, 'B', { a: 'end', solto: true })
    + op(m.dir + 30, m.meio, '= 0');
};

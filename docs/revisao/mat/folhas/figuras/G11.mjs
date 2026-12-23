import { texto, seg, area, ponto, plano } from './ferramentas.mjs';
export const desc = 'Reta tracejada x − y = 2, que passa por (2, 0) e (0, −2). O lado de cima está pintado, porque o ponto (0, 0) dá verdade: 0 é menor que 2.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const e = (H - 20) / 6.6, cima = 3.1, baixo = -3.3, p = plano({ x0: 300, y0: 12 + cima * e, ex: e, ey: e, de: -3.6, ate: 5.5, baixo, cima }), { X, Y } = p, T = cima - 0.25;
  return area([[X(-3.4), Y(T)], [X(T + 2), Y(T)], [X(baixo + 2), Y(baixo)], [X(-3.4), Y(baixo)]]) + p.eixos
    + seg(X(T + 2), Y(T), X(baixo + 2), Y(baixo), 'f-pj').replace('/>', ' style="stroke:var(--tinta);stroke-width:2.6;stroke-dasharray:9 7"/>')
    + ponto(X(0), Y(0)) + ponto(X(2), Y(0), 'f-esp', 6) + ponto(X(0), Y(-2), 'f-esp', 6)
    + texto(X(0) - 14, Y(0) - 14, '(0, 0): 0 < 2', { c: 'm p semh', a: 'end', solto: true }) + texto(X(0) - 14, Y(0) + 27, 'verdade', { c: 'p semh', a: 'end', solto: true })
    + texto(X(2) + 12, Y(0) + 24, '2', { solto: true }) + texto(X(0) - 14, Y(-2) + 7, '−2', { c: 'semh', a: 'end', solto: true })
    + texto(X(3.2), Y(-1.5), 'falso', { c: 'l', a: 'start', solto: true }) + texto(X(4.1) + 22, Y(2.1) + 10, 'x − y = 2', { a: 'start', solto: true });
};

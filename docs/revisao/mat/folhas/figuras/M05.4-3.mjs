import { texto, seg, ponto, area, plano } from './ferramentas.mjs';
export const desc = 'Gráfico de |x − 2|: a reta x − 2, tracejada embaixo do eixo, é virada para cima e forma um V. A linha y = 3 corta o V em −1 e em 5; entre eles, o V fica abaixo de 3.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const y0 = 25 + 30 * Math.round((H * 0.6 - 25) / 30), ey = Math.min((y0 - 14) / 4.3, (H - y0 - 40) / 2.4), ex = 54, p = plano({ x0: 240, y0, ex, ey, de: -3, ate: 6.1, baixo: -2.6, cima: (y0 - 10) / ey }), X = p.X, Y = p.Y;
  let o = area([[X(-1), Y(3)], [X(2), Y(0)], [X(5), Y(3)]], 'f-tri') + p.eixos + seg(X(-2.8), Y(3), X(5.9), Y(3), 'f-pj') + seg(X(-1), Y(0), X(-1), Y(3), 'f-pj') + seg(X(5), Y(0), X(5), Y(3), 'f-pj');
  o += seg(X(-0.3), Y(-2.3), X(2), Y(0), 'f-pj').replace('/>', ' style="stroke-width:2.6"/>') + seg(X(-1), Y(0), X(5), Y(0), 'f-cos') + seg(X(2), Y(0), X(-2.1), Y(4.1), 'f-sen') + seg(X(2), Y(0), X(6.1), Y(4.1), 'f-sen');
  o += [-1, 5].map((x) => ponto(X(x), Y(3), 'f-A') + ponto(X(x), Y(0), 'f-esp', 8) + texto(X(x), Y(0) + 28, String(x).replace('-', '−'), { c: 'm cos' })).join('') + texto(X(2), Y(0) + 28, '2', { c: 'm' });
  o += texto(X(-2.8) - 10, Y(3) + 7, 'y = 3', { c: 'm', a: 'end', solto: true }) + texto(X(2), Y(2) + 6, 'abaixo de 3', { c: 'p semh', solto: true });
  return o + texto(X(0.7) + 18, Y(-1.55) + 8, 'este pedaço vira para cima', { c: 'l', a: 'start', solto: true });
};

import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Parábola de x² − 6x + 5. Corta o eixo x em 1 e em 5, corta o eixo y em 5 e tem o vértice em (3, −4). O eixo de simetria, tracejado, passa pelo vértice.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const y0 = 25 + 30 * Math.round(((H - 40) * 0.56 + 8 - 25) / 30), ey = Math.min((y0 - 10) / 6.1, (H - y0 - 34) / 4), cima = (y0 - 8) / ey, p = plano({ x0: 134, y0, ex: 62, ey, de: -0.9, ate: 7, baixo: -4.3, cima }), X = p.X, Y = p.Y, f = (x) => x * x - 6 * x + 5, l = Math.sqrt(4 + Math.min(cima, 6));
  let o = p.eixos + seg(X(3), Y(-4), X(3), Y(Math.min(cima, 5.2)), 'f-pj') + p.curva(f, 3 - l, 3 + l, 'f-arco');
  o += [1, 5].map((x) => ponto(X(x), Y(0), 'f-P', 8)).join('') + texto(X(1) - 16, Y(0) + 28, '1', { c: 'm p' }) + texto(X(5) + 16, Y(0) + 28, '5', { c: 'm p' }) + texto(X(5) + 34, Y(0) + 28, 'raízes', { c: 'p', a: 'start' });
  o += ponto(X(0), Y(5), 'f-A') + texto(X(0) - 14, Y(5) + 7, 'c = 5', { c: 'm', a: 'end', solto: true }) + ponto(X(3), Y(-4), 'f-b2', 9) + texto(X(3), Y(-4) + 32, 'vértice (3, −4)', { c: 'm cos', solto: true });
  return o + texto(X(3) + 10, Y(Math.min(cima, 5.2)) + 14, 'eixo de simetria', { c: 'l', a: 'start', solto: true });
};

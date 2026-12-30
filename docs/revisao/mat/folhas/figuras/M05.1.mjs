import { texto, seg, ponto, area, plano } from './ferramentas.mjs';
export const desc = 'Duas retas. À esquerda, 2x − 4, que sobe: corta o eixo y em −4 e o eixo x em 2, e sobe 2 quando x aumenta 1. À direita, −x + 3, que desce: corta o eixo y em 3 e o eixo x em 3.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const u = Math.min(36, (H - 70) / 8), y0 = 14 + 4 * u, k = u, linha = 25 + 30 * Math.round((y0 - 25) / 30);
  const p = plano({ x0: 112, y0: linha, ex: k, ey: u, de: -0.9, ate: 5, baixo: -4.6, cima: (linha - 10) / u }), X = p.X, Y = p.Y, top = Math.min(3.6, (linha - 14) / u);
  let o = p.eixos + area([[X(3), Y(2)], [X(4), Y(2)], [X(4), Y(4)]].map(([x, y]) => [x, y]).slice(0, 0).concat([[X(2), Y(0)], [X(3), Y(0)], [X(3), Y(2)]]), 'f-tri');
  o += seg(X(-0.2), Y(-4.4), X((top + 4) / 2), Y(top), 'f-sen') + seg(X(2), Y(0), X(3), Y(0), 'f-r') + seg(X(3), Y(0), X(3), Y(2), 'f-r') + ponto(X(0), Y(-4), 'f-A') + ponto(X(2), Y(0), 'f-A');
  o += texto(X(0) - 12, Y(-4) + 7, 'b = −4', { c: 'm', a: 'end', solto: true }) + texto(X(2) - 14, Y(0) - 8, 'raiz 2', { a: 'end', solto: true }) + texto(X(2.5), Y(0) + 28, '1', { c: 'sen' }) + texto(X(3) + 10, Y(1) + 7, 'a = 2', { c: 'm sen', a: 'start', solto: true });
  o += texto(X(1.2) + 8, linha + 4.6 * u + 34, 'a > 0: sobe', { c: 'm sen', a: 'start' });
  o += texto(X(1.2) + 8, linha + 4.6 * u + 4, 'f(x) = 2x − 4', { c: 'sen', a: 'start' });
  const q = plano({ x0: 404, y0: linha, ex: k, ey: u, de: -0.9, ate: 5, baixo: -4.6, cima: (linha - 10) / u });
  o += q.eixos + seg(q.X(3 - top), q.Y(top), q.X(5.2), q.Y(-2.2), 'f-cos') + ponto(q.X(0), q.Y(3), 'f-A') + ponto(q.X(3), q.Y(0), 'f-A') + texto(q.X(0) - 12, q.Y(3) + 7, 'b = 3', { c: 'm', a: 'end', solto: true }) + texto(q.X(3) + 8, q.Y(0) - 8, 'raiz 3', { a: 'start', solto: true });
  o += texto(q.X(1.2) + 8, linha + 4.6 * u + 4, 'f(x) = −x + 3', { c: 'cos', a: 'start' });
  return o + texto(q.X(1.2) + 8, linha + 4.6 * u + 34, 'a < 0: desce', { c: 'm cos', a: 'start' });
};

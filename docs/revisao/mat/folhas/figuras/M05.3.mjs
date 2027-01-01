import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Gráfico de x = 0 até x = 8. Sobe de (0, −2) até (3, 4), fica em 4 até x = 5 e desce até (8, 1). Corta o eixo x em 1. O domínio está marcado no eixo x e a imagem, no eixo y.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const ey = H >= 360 ? 45 : H >= 330 ? 40 : H >= 300 ? 36 : 32, y0 = 25 + 30 * Math.round((4 * ey + 34 - 25) / 30), p = plano({ x0: 116, y0, ex: 54, ey, de: -0.8, ate: 8.8, baixo: -2.5, cima: (y0 - 10) / ey }), X = p.X, Y = p.Y;
  let o = p.eixos + seg(X(0), Y(0), X(8), Y(0), 'f-sen') + seg(X(0), Y(-2), X(0), Y(4), 'f-cos');
  o += seg(X(0), Y(4), X(3), Y(4), 'f-pj') + seg(X(3), Y(0), X(3), Y(4), 'f-pj') + seg(X(5), Y(0), X(5), Y(4), 'f-pj') + seg(X(8), Y(0), X(8), Y(1), 'f-pj');
  o += `<path class="f-c" style="stroke-width:3.4;stroke-linejoin:round" d="M${X(0)} ${Y(-2)}L${X(3)} ${Y(4)}L${X(5)} ${Y(4)}L${X(8)} ${Y(1)}"/>` + ponto(X(0), Y(-2), 'f-A') + ponto(X(8), Y(1), 'f-A') + ponto(X(1), Y(0), 'f-A');
  o += [[1, '1'], [3, '3'], [5, '5'], [8, '8']].map(([v, s]) => texto(X(v) + (v === 1 ? 14 : 0), Y(0) + 28, s, { c: v === 8 ? 'm sen' : 'm' })).join('') + texto(X(0) - 14, Y(4) + 7, '4', { c: 'm cos', a: 'end', solto: true }) + texto(X(0) - 14, Y(-2) + 7, '−2', { c: 'm cos', a: 'end', solto: true });
  o += texto(X(1.75) - 14, Y(2), 'cresce', { a: 'end', solto: true }) + texto(X(4), Y(4) - 10, 'constante', { solto: true }) + texto(X(6.4) + 12, Y(2.75), 'decresce', { a: 'start', solto: true });
  return o + texto(X(5.3), Y(0) + 58, 'domínio: de 0 a 8', { c: 'm sen' }) + texto(X(0) + 26, Y(-2) + 7, 'imagem: de −2 a 4', { c: 'm cos', a: 'start', solto: true });
};

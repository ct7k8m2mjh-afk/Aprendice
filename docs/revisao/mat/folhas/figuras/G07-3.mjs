import { texto, seg, ponto, ponta, plano } from './ferramentas.mjs';
export const desc = 'Parábola de x² − 2x − 3, com as raízes −1 e 3, o corte no eixo y em −3 e o vértice em (1, −4). A imagem, no eixo y, começa em −4 e sobe.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const y0 = 25 + 30 * Math.floor((H * 0.36 - 25) / 30), ey = (H - y0 - 42) / 4, cima = (y0 - 8) / ey, p = plano({ x0: 262, y0, ex: 62, ey, de: -2.6, ate: 4.8, baixo: -4.4, cima }), X = p.X, Y = p.Y, f = (x) => x * x - 2 * x - 3, l = Math.sqrt(4 + cima);
  let o = p.eixos + seg(X(0), Y(-4), X(0), Y(cima - 0.15), 'f-ax').replace('class="f-ax"', 'class="f-ax" style="stroke-width:6;stroke-linecap:round"') + seg(X(0), Y(-4), X(1), Y(-4), 'f-pj') + seg(X(1), Y(0), X(1), Y(-4), 'f-pj') + p.curva(f, 1 - l, 1 + l);
  o += ponto(X(-1), Y(0)) + ponto(X(3), Y(0)) + ponto(X(0), Y(-3), 'f-A') + ponto(X(1), Y(-4), 'f-b2', 8);
  o += texto(X(-1) - 22, Y(0) + 28, '−1', { c: 'm p' }) + texto(X(3) + 16, Y(0) + 28, '3', { c: 'm p' }) + texto(X(3) + 38, Y(0) + 28, 'raízes', { c: 'p', a: 'start' });
  o += texto(X(0) - 14, Y(-3) + 7, 'c = −3', { c: 'm', a: 'end', solto: true }) + texto(X(1) + 10, Y(-4) + 30, 'vértice (1, −4)', { c: 'm cos', solto: true });
  return o + texto(X(0) - 14, Y(-4) + 7, 'imagem: de −4 para cima', { c: 'l', a: 'end', solto: true });
};

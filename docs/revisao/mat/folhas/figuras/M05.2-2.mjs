import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Gráfico da altura da bola no tempo: sai do chão em 0 s, chega ao ponto mais alto, 20 metros, aos 2 segundos, e volta ao chão aos 4 segundos.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const y0 = H - 35, ey = (y0 - 48) / 20, p = plano({ x0: 128, y0, ex: 86, ey, de: -0.3, ate: 4.5, baixo: -1, cima: (y0 - 12) / ey, nx: 'tempo', ny: 'altura' }), X = p.X, Y = p.Y;
  let o = p.eixos + seg(X(0), Y(20), X(2), Y(20), 'f-pj') + seg(X(2), Y(0), X(2), Y(20), 'f-pj') + p.curva((t) => -5 * t * t + 20 * t, 0, 4, 'f-arco');
  o += ponto(X(0), Y(0), 'f-A') + ponto(X(4), Y(0), 'f-A') + ponto(X(2), Y(20), 'f-b2', 9) + p.marcaX(2, '2 s', { c: 'm cos' }) + texto(X(4), Y(0) + 28, '4 s') + texto(X(0) - 14, Y(20) + 7, '20 m', { c: 'm cos', a: 'end', solto: true });
  return o + texto(X(2) + 14, Y(20) - 14, 'máximo: vértice (2, 20)', { c: 'm cos', a: 'start', solto: true });
};

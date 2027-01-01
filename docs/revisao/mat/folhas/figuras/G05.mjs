import { texto, ponto, seg, plano } from './ferramentas.mjs';
export const desc = 'Plano com os seis pontos de A × B: x igual a 1, 2 ou 3 e y igual a 1 ou 2. Os pontos (1, 2) e (2, 1) estão em lugares diferentes.';
export const alturas = [360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const y0 = H - 65, ey = 30 * Math.floor((y0 - 30) / 2.5 / 30) || 30, p = plano({ x0: 144, y0, ex: 118, ey, de: -0.25, ate: 3.6, baixo: -0.25, cima: (y0 - 12) / ey }), X = p.X, Y = p.Y;
  let o = p.eixos;
  [1, 2, 3].forEach((x) => { o += seg(X(x), Y(0), X(x), Y(2), 'f-pj') + texto(X(x), Y(0) + 28, String(x), { c: 'm' }); });
  [1, 2].forEach((y) => { o += seg(X(0), Y(y), X(3), Y(y), 'f-pj') + texto(X(0) - 14, Y(y) + 7, String(y), { c: 'm', a: 'end', solto: true }); });
  [1, 2, 3].forEach((x) => [1, 2].forEach((y) => { const d = (x === 1 && y === 2) || (x === 2 && y === 1); o += ponto(X(x), Y(y), d ? 'f-b2' : 'f-P', 8) + texto(X(x) + 14, Y(y) - 10, `(${x}, ${y})`, { c: d ? 'm cos' : 'p', a: 'start', solto: true }); }));
  return o + texto(X(3.6) + 14, Y(0) + 28, 'A', { c: 'm', a: 'start' }) + texto(X(0) - 52, Y(1.5) + 7, 'B', { c: 'm', solto: true });
};

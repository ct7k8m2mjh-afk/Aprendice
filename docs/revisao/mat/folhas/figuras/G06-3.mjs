import { texto, seg, ponto, arco, ponta, plano } from './ferramentas.mjs';
export const desc = 'Três gráficos. Par: x², igual dos dois lados do eixo y. Ímpar: x³, igual depois de meia volta em torno de (0, 0). Periódica: uma onda que se repete a cada p.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  const y0 = 25 + 30 * Math.round(((H - 70) / 2 + 6 - 25) / 30), m = Math.min(y0 - 10, H - 70 - y0), L = 192, c = (k) => 128 + k * L;
  let o = '';
  [0, 1, 2].forEach((k) => { o += seg(c(k) - 82, y0, c(k) + 82, y0, 'f-ax') + seg(c(k), y0 - m, c(k), y0 + m, 'f-ax'); });
  // par: x²
  const p = plano({ x0: c(0), y0, ex: 34, ey: m / 4.4, de: -2, ate: 2, baixo: -9, cima: 9 }), f = (x) => x * x;
  o += p.curva(f, -2.05, 0, 'f-cos') + p.curva(f, 0, 2.05, 'f-sen') + seg(p.X(-1.5), p.Y(2.25), p.X(1.5), p.Y(2.25), 'f-pj') + ponto(p.X(-1.5), p.Y(2.25), 'f-b2') + ponto(p.X(1.5), p.Y(2.25), 'f-P');
  // ímpar: x³
  const q = plano({ x0: c(1), y0, ex: 46, ey: m / 4.4, de: -2, ate: 2, baixo: -9, cima: 9 }), g = (x) => x ** 3;
  o += q.curva(g, -1.6, 0, 'f-cos') + q.curva(g, 0, 1.6, 'f-sen') + seg(q.X(-1.4), q.Y(g(-1.4)), q.X(1.4), q.Y(g(1.4)), 'f-pj') + ponto(q.X(-1.4), q.Y(g(-1.4)), 'f-b2') + ponto(q.X(1.4), q.Y(g(1.4)), 'f-P');
  // periódica
  const T = 66, x0 = c(2) - 80, r = plano({ x0, y0, ex: 1, ey: m * 0.55, de: 0, ate: 160, baixo: -2, cima: 2 }), s = (x) => Math.sin(2 * Math.PI * x / T);
  o += r.curva(s, 0, 47, 'f-sen') + r.curva(s, 47, 160, 'f-sen') + ponto(r.X(T / 4), r.Y(1), 'f-b2') + ponto(r.X(T * 1.25), r.Y(1), 'f-b2');
  const yp = r.Y(1) - 18; o += seg(r.X(T / 4) + 6, yp, r.X(T * 1.25) - 6, yp, 'f-r') + ponta(r.X(T / 4) + 6, yp, 180, 'f-A') + ponta(r.X(T * 1.25) - 6, yp, 0, 'f-A') + texto(r.X(T * 0.75), yp - 8, 'p', { c: 'm cos', solto: true });
  return o + ['par: x²', 'ímpar: x³', 'periódica'].map((n, k) => texto(c(k), H - 40, n, { c: 'm p' })).join('') + ['espelho', 'meia volta', 'repete a cada p'].map((n, k) => texto(c(k), H - 10, n)).join('');
};

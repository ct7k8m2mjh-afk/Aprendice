import { texto, ponto, circulo, seg, plano } from './ferramentas.mjs';
export const desc = 'Curva do polinômio x ao cubo menos x menos 6. Em x = 1, a altura é −6: é o resto da divisão por x − 1. Em x = 2, a altura é 0: a divisão por x − 2 é exata.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const f = (x) => x ** 3 - x - 6, ey = (H - 40) / 12, y0 = 25 + 30 * Math.round((4.9 * ey + 8 - 25) / 30);
  const p = plano({ x0: 190, y0, ex: 118, ey, de: -1.15, ate: 3.2, baixo: -Math.min(7.2, (H - y0 - 4) / ey), cima: (y0 - 8) / ey });
  let o = p.eixos + p.curva(f, -1.1, 2.6, 'f-arco', 260);
  o += seg(p.X(1), p.Y(0), p.X(1), p.Y(-6), 'f-cos') + circulo(p.X(1), p.Y(-6), 8, 'f-b2') + ponto(p.X(2), p.Y(0), 'f-P', 8);
  o += texto(p.X(1), p.Y(0) - 14, '1', { c: 'm cos', solto: true }) + texto(p.X(2) - 14, p.Y(0) - 14, '2', { c: 'm p', solto: true });
  o += texto(p.X(1) + 38, p.Y(-6) + 6, 'P(1) = −6', { c: 'm cos', a: 'start', solto: true }).replace(`x="${p.X(1) + 38}"`, `x="${p.X(1.62)}"`) + texto(p.X(1.62), p.Y(-6) + 32, 'resto por x − 1', { c: 'cos', a: 'start', solto: true });
  return o + texto(p.X(2) + 18, p.Y(0) + 30, 'P(2) = 0', { c: 'm p', a: 'start', solto: true }) + texto(p.X(2) + 18, p.Y(0) + 56, 'sem resto por x − 2', { c: 'p', a: 'start', solto: true });
};

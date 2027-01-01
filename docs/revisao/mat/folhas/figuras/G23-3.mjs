import { texto, ponto, circulo, seg, plano } from './ferramentas.mjs';
export const desc = 'Curva de P(x) igual a 2x³ − 3x² − 3x + 2. Em x = 0 a altura é 2, positiva; em x = 1 é −2, negativa. Entre os dois, a curva corta o eixo x, em um meio.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const f = (x) => 2 * x ** 3 - 3 * x * x - 3 * x + 2, ey = (H - 24) / 6.4, y0 = 25 + 30 * Math.round((3.2 * ey + 6 - 25) / 30);
  const p = plano({ x0: 268, y0, ex: 140, ey, de: -1.5, ate: 2.3, baixo: -Math.min(3.1, (H - y0 - 2) / ey), cima: Math.min(3.3, (y0 - 8) / ey) });
  let o = p.eixos + p.curva(f, -1.35, 2.25, 'f-c', 300) + seg(p.X(1), p.Y(0), p.X(1), p.Y(-2), 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:4"') + seg(p.X(0), p.Y(0), p.X(0), p.Y(2), 'f-sen').replace('class="f-sen"', 'class="f-sen" style="stroke-width:4"');
  o += ponto(p.X(0), p.Y(2), 'f-P', 8) + circulo(p.X(1), p.Y(-2), 8, 'f-b2');
  for (const x of [-1, 0.5, 2]) o += circulo(p.X(x), p.Y(0), 6.5, 'f-esp');
  o += texto(p.X(0) + 18, p.Y(2) - 4, 'P(0) = 2: positivo', { c: 'm p', a: 'start', solto: true }) + texto(p.X(1) + 16, p.Y(-2) - 14, '', {}).replace(/^.*$/, '') + texto(p.X(1) - 18, p.Y(-2) - 4, 'P(1) = −2:', { c: 'm cos', a: 'end', solto: true }) + texto(p.X(1) - 18, p.Y(-2) + 20, 'negativo', { c: 'm cos', a: 'end', solto: true });
  return o + texto(p.X(0.5) + 12, p.Y(0) - 14, 'há raiz no meio', { c: 'm', a: 'start', solto: true }) + texto(p.X(1) + 14, p.Y(0) + 26, '1', { c: 'm cos', a: 'start', solto: true }) + texto(p.X(-1) - 14, p.Y(0) + 28, '−1', { c: 'l', a: 'end', solto: true }) + texto(p.X(2) + 14, p.Y(0) + 28, '2', { c: 'l', a: 'start', solto: true });
};

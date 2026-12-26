import { texto, ponto, plano } from './ferramentas.mjs';
export const desc = 'Curva do polinômio x ao cubo menos 2x ao quadrado menos 5x mais 6. Ela corta o eixo x em −2, 1 e 3. A soma das raízes é 2, e o produto é −6.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const ey = (H - 105) / 14.4, f = (x) => x ** 3 - 2 * x * x - 5 * x + 6;
  const y0 = 25 + 30 * Math.round((9.2 * ey + 6 - 25) / 30), p = plano({ x0: 300, y0, ex: 78, ey, de: -3, ate: 3.7, baixo: -4.7, cima: (y0 - 8) / ey });
  const yc = Math.min(H - 9, p.Y(-4.7) + 40);
  let o = p.eixos + p.curva(f, -2.6, 3.6, 'f-c', 260);
  for (const [r, dx] of [[-2, -17], [1, -13], [3, 16]]) o += ponto(p.X(r), p.Y(0), 'f-P', 8) + texto(p.X(r) + dx, p.Y(0) + 28, String(r).replace('-', '−'), { c: 'm p' });
  return o + texto(60, yc, 'soma: −2 + 1 + 3 = 2', { c: 'm', a: 'start' }) + texto(320, yc, 'produto: −2 · 1 · 3 = −6', { c: 'm', a: 'start' });
};

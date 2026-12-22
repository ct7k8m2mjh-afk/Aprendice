import { texto, ponto, circulo, plano } from './ferramentas.mjs';
export const desc = 'Duas curvas de logaritmo. A de base 2 sobe e passa por (2, 1), (4, 2) e (8, 3). A de base 0,5 desce. As duas passam por (1, 0) e chegam perto do eixo y sem tocar nele.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const ey = H >= 360 ? 45 : H >= 300 ? 40 : 34, y0 = 25 + 30 * Math.round((H / 2 - 25) / 30), alt = Math.min((y0 - 14) / ey, 3.6), bai = -Math.min((H - y0 - 4) / ey, 3.6), ex = 58;
  const p = plano({ x0: 84, y0, ex, ey, de: -0.3, ate: 8.7, baixo: bai, cima: alt });
  const lg = (x) => Math.log2(x);
  let o = p.eixos + p.curva(lg, 2 ** bai, 8.5, 'f-arco', 900) + p.curva((x) => -lg(x), 2 ** -alt, 8.5, 'f-cos', 900).replace('fill:none', 'fill:none;stroke-width:3');
  for (const x of [2, 4, 8]) o += p.marcaX(x);
  for (const v of [1, 2, 3]) if (v < alt) o += p.marcaY(v);
  for (const v of [-1, -2, -3]) if (v > bai) o += p.marcaY(v);
  for (const x of [2, 4, 8]) { const v = lg(x); if (v < alt) o += ponto(p.X(x), p.Y(v), 'f-P', 6); if (-v > bai) o += circulo(p.X(x), p.Y(-v), 6, 'f-b2'); }
  o += ponto(p.X(1), p.Y(0), 'f-A', 7) + texto(p.X(1.62), y0 - 9, '(1, 0)', { c: 'm', a: 'start', solto: true });
  return o + texto(p.X(5.4), p.Y(1.35), 'base 2: sobe', { c: 'm p', a: 'start', solto: true }) + texto(p.X(5.2), p.Y(-1.35) + 12, 'base 0,5: desce', { c: 'm cos', a: 'start', solto: true });
};

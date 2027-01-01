import { texto, circulo, ponto, plano } from './ferramentas.mjs';
export const desc = 'Duas curvas no mesmo plano: a de base 2 sobe e a de base 0,5 desce. As duas passam por (0, 1) e chegam perto do eixo x sem tocar nele.';
export const alturas = [360, 330, 300];
export const desenho = (H) => {
  const y0 = H - 65, ey = 30, cima = Math.min((y0 - 14) / ey, 9.4), tres = cima > 8.2;
  const p = plano({ x0: 320, y0, ex: 62, ey, de: -4.35, ate: 4.2, baixo: -0.2, cima });
  const y1 = p.Y(0);
  let o = p.eixos + p.curva((x) => 2 ** x, -4.2, 4, 'f-arco', 240) + p.curva((x) => 0.5 ** x, -4, 4.2, 'f-cos', 240).replace('fill:none', 'fill:none;stroke-width:3');
  for (const x of tres ? [1, 2, 3] : [1, 2]) {
    const n = String(2 ** x), y = p.Y(2 ** x);
    o += ponto(p.X(x), y, 'f-P', 6) + texto(p.X(x) + 13, y + 7, n, { a: 'start', solto: true }) + circulo(p.X(-x), y, 6, 'f-b2') + texto(p.X(-x) - 13, y + 7, n, { a: 'end', solto: true });
  }
  for (const x of [-3, -2, -1, 1, 2, 3]) o += p.marcaX(x);
  o += ponto(320, p.Y(1), 'f-A', 7) + texto(320, p.Y(2) + 4, '(0, 1)', { c: 'm', solto: true });
  const yl = p.Y(tres ? 6 : 5) - 2;
  o += texto(396, yl, 'base 2', { c: 'm p' }) + texto(396, yl + 30, 'sobe', { c: 'm p' });
  o += texto(244, yl, 'base 0,5', { c: 'm cos' }) + texto(244, yl + 30, 'desce', { c: 'm cos' });
  return o + texto(320, y1 + 58, 'a curva chega perto do eixo x, mas nunca toca nele', { c: 'l' });
};

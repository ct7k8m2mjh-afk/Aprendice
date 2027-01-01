import { texto, seg, ponto, area, plano } from './ferramentas.mjs';
export const desc = 'Parábola de x² − 4x + 3, que corta o eixo x em 1 e em 3. Fora das raízes ela fica acima do eixo, positiva; entre as raízes, abaixo, negativa.';
export const alturas = [360, 330, 300, 270];
const grande = (x, y, s, c) => `<text class="f-t t-m t-semh t-${c}" style="font-size:32px" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const y0 = H - 95, ex = 110, ey = (y0 - 14) / 2.65, p = plano({ x0: 100, y0, ex, ey, de: -0.35, ate: 4.35, baixo: -1.3, cima: 2.62 }), X = p.X, Y = p.Y, f = (x) => x * x - 4 * x + 3, ponta = 2 - Math.sqrt(3.5);
  const pinta = (a, b, c) => { const l = [[X(a), Y(0)]]; for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; l.push([X(x), Y(f(x))]); } l.push([X(b), Y(0)]); return area(l, c); };
  let o = pinta(ponta, 1, 'f-tri') + pinta(3, 4 - ponta, 'f-tri') + pinta(1, 3, 'f-tc') + seg(X(-0.35), Y(0), X(4.35), Y(0), 'f-ax') + texto(X(4.35) + 12, Y(0) - 2, 'x', { c: 'l', a: 'start' });
  o += p.curva(f, ponta, 1, 'f-sen') + p.curva(f, 3, 4 - ponta, 'f-sen') + p.curva(f, 1, 3, 'f-cos') + ponto(X(1), Y(0), 'f-A', 8) + ponto(X(3), Y(0), 'f-A', 8);
  o += texto(X(1) - 18, Y(0) + 28, '1', { c: 'm' }) + texto(X(3) + 18, Y(0) + 28, '3', { c: 'm' }) + grande(X(0.43), Y(0.36), '+', 'sen') + grande(X(3.57), Y(0.36), '+', 'sen') + grande(X(2), Y(0) + 62, '−', 'cos');
  return o + texto(X(0.3) - 4, Y(0) + 28, 'positiva', { c: 'sen' }) + texto(X(3.7) + 8, Y(0) + 28, 'positiva', { c: 'sen' }) + texto(X(2), Y(0) + 28, 'negativa', { c: 'cos semh' });
};

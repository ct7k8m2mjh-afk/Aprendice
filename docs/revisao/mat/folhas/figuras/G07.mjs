import { texto, seg, ponto, area, plano, pauta } from './ferramentas.mjs';
export const desc = 'À esquerda, a reta de −2x + 6, que desce: positiva antes da raiz 3 e negativa depois. À direita, a parábola de x² − 2x − 3: positiva fora das raízes −1 e 3, negativa entre elas.';
export const alturas = [390, 360, 330, 300, 270];
const grande = (x, y, s, c) => `<text class="f-t t-m t-semh t-${c}" style="font-size:32px" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const y0 = pauta(14 + (H - 50) * 2 / 3), ey = Math.min((y0 - 10) / 8, (H - y0 - 34) / 4), nome = y0 + 4 * ey + 32;
  const pinta = (p, f, a, b, c, t) => { const l = [[p.X(a), y0]]; for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; l.push([p.X(x), p.Y(f(x))]); } l.push([p.X(b), y0]); return area(l, c) + p.curva(f, a, b, t); };
  // a reta: a < 0
  const f = (x) => -2 * x + 6, r = plano({ x0: 98, y0, ex: 36, ey, de: 0, ate: 6, baixo: -20, cima: 20 });
  let o = pinta(r, f, -1, 3, 'f-tri', 'f-sen') + pinta(r, f, 3, 5, 'f-tc', 'f-cos') + seg(48, y0, 302, y0, 'f-ax') + ponto(r.X(3), y0, 'f-A', 8);
  o += texto(r.X(3) - 18, y0 + 28, '3', { c: 'm' }) + grande(r.X(0.6), y0 - 22, '+', 'sen') + grande(r.X(4.55), y0 + 32, '−', 'cos') + texto(172, nome, 'f(x) = −2x + 6', { c: 'm' });
  // a parábola: a > 0
  const g = (x) => x * x - 2 * x - 3, a = 1 - Math.sqrt(12), q = plano({ x0: 428, y0, ex: 36, ey, de: -2, ate: 4, baixo: -20, cima: 20 });
  o += pinta(q, g, a, -1, 'f-tri', 'f-sen') + pinta(q, g, 3, 2 - a, 'f-tri', 'f-sen') + pinta(q, g, -1, 3, 'f-tc', 'f-cos') + seg(326, y0, 596, y0, 'f-ax') + ponto(q.X(-1), y0, 'f-A', 8) + ponto(q.X(3), y0, 'f-A', 8);
  o += texto(q.X(-1) - 22, y0 + 28, '−1', { c: 'm' }) + texto(q.X(3) + 18, y0 + 28, '3', { c: 'm' }) + grande(q.X(1), y0 + 46, '−', 'cos') + grande(q.X(-1.95), y0 - 16, '+', 'sen') + grande(q.X(3.95), y0 - 16, '+', 'sen');
  return o + texto(q.X(1), nome, 'f(x) = x² − 2x − 3', { c: 'm' });
};

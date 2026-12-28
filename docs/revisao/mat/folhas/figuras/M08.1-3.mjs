import { texto, seg, area, pauta, circulo, ponto, fracao } from './ferramentas.mjs';
export const desc = 'O mesmo triângulo duas vezes. À esquerda, com a circunferência de dentro, que encosta nos três lados, e o raio r: a área é p vezes r. À direita, com a circunferência de fora, que passa pelos três vértices, e o raio R: a área é a vezes b vezes c sobre 4 R.';
export const alturas = [360, 330, 300];
/** lados 5, 5 e 6: altura 4, r = 1,5 e R = 3,125, como no exemplo */
export const desenho = (H) => {
  const u = Math.min(43, (H - 92) / 6.25), R = 3.125 * u, r = 1.5 * u, cy = 6 + R, yv = cy - R, yb = yv + 4 * u, xa = 172, xb = 462, yt = pauta(cy + R + 20) + 28;
  const tri = (x) => [[x - 3 * u, yb], [x + 3 * u, yb], [x, yv]];
  const lados = (x) => tri(x).map((p, i, t) => seg(...p, ...t[(i + 1) % 3])).join('');
  return area(tri(xa)) + circulo(xa, yb - r, r, 'f-arco') + lados(xa) + seg(xa, yb - r, xa, yb, 'f-cos') + ponto(xa, yb - r, 'f-A', 5) + texto(xa + 12, yb - r / 2 + 7, 'r', { c: 'm cos semh', a: 'start', solto: true })
    + circulo(xb, cy, R, 'f-arco') + area(tri(xb)) + lados(xb) + seg(xb, cy, xb + 3 * u, yb, 'f-cos') + ponto(xb, cy, 'f-A', 5) + texto(xb + 1.2 * u, cy - 6, 'R', { c: 'm cos semh', solto: true })
    + texto(xa, yt, 'S = p · #', { c: 'm' }).replace('#', '<tspan style="fill:var(--lv-cos)">r</tspan>') + texto(xb - 12, yt, 'S =', { c: 'm', a: 'end' }) + fracao(xb + 36, yt - 7, 'a · b · c', '4 · #', { m: 36 }).replace('#', '<tspan style="fill:var(--lv-cos)">R</tspan>');
};

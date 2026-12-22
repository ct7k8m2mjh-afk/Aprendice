import { texto } from './ferramentas.mjs';
export const desc = 'Com o lado 3 vezes maior, o quadrado passa a ter 9 quadradinhos e o cubo passa a ter 27 cubinhos.';
export const alturas = [360, 330, 300, 270, 240];
const pol = (p, c, cor) => `<polygon class="${c}" style="stroke:var(${cor});stroke-width:1.6;stroke-linejoin:round" points="${p.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ')}"/>`;
export const desenho = (H) => {
  const u = H >= 330 ? 44 : H >= 270 ? 40 : 30, base = H >= 330 ? 205 : H >= 270 ? 175 : 145, top = 23;
  const quad = (x, n) => { let o = ''; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o += pol([[x + i * u, base - j * u], [x + i * u + u, base - j * u], [x + i * u + u, base - j * u - u], [x + i * u, base - j * u - u]], 'f-tri', '--lv-p'); return o; };
  const px = .46 * u, py = .36 * u;
  const cubo = (x, n) => { let o = ''; const P = (i, j, k) => [x + i * u + k * px, base - j * u - k * py];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      o += pol([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i, j + 1, 0)], 'f-tc', '--lv-cos');
      o += pol([P(i, n, j), P(i + 1, n, j), P(i + 1, n, j + 1), P(i, n, j + 1)], 'f-tc', '--lv-cos');
      o += pol([P(n, j, i), P(n, j, i + 1), P(n, j + 1, i + 1), P(n, j + 1, i)], 'f-tc', '--lv-cos');
    } return o; };
  const g = 26, xq = 44, xc = 596 - (4 * u + g + px * 4), q2 = xq + u + g, c2 = xc + u + g + px;
  return texto(320, top, 'cada lado fica 3 vezes maior', { c: 'l' }) + quad(xq, 1) + quad(q2, 3) + cubo(xc, 1) + cubo(c2, 3)
    + texto(xq + u / 2, base + 28, '1', { c: 'm p' }) + texto(q2 + 1.5 * u, base + 28, '3 · 3 = 9', { c: 'm p' })
    + texto(xc + u / 2, base + 28, '1', { c: 'm cos' }) + texto(c2 + 1.5 * u, base + 28, '3 · 3 · 3 = 27', { c: 'm cos' })
    + texto(q2 + 1.5 * u, base + 58, 'área: 9 vezes', { c: 'p' }) + texto(c2 + 1.5 * u, base + 58, 'volume: 27 vezes', { c: 'cos' });
};

import { texto, circulo, ret, arco, ponta } from './ferramentas.mjs';
export const desc = 'Mesa redonda com A, B, C e D. Quando todos giram um lugar, a roda continua a mesma. Na fila, A B C D e D A B C são duas filas diferentes.';
export const alturas = [390, 330, 300];
export const desenho = (H) => {
  const R = H >= 390 ? 80 : H >= 330 ? 72 : 62, cy = H >= 390 ? 145 : H >= 330 ? 115 : 100, r = 21, ax = 156, gx = 484;
  const mesa = (cx, l, cor) => circulo(cx, cy, R - 34, 'f-tri') + circulo(cx, cy, R - 34, 'f-c') + [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([u, v], i) => circulo(cx + u * R, cy + v * R, r, cor[i] ? 'f-b1' : 'f-esp') + `<text class="f-t t-m t-semh" style="fill:var(${cor[i] ? '--folha' : '--tinta'})" x="${cx + u * R}" y="${cy + v * R + 7}" text-anchor="middle">${l[i]}</text>`).join('');
  const y = H - 85, fila = (x, l) => [...l].map((s, i) => ret(x + i * 48, y - 20, 42, 42, s === 'A' ? 'f-b1' : 'f-b0', 6) + `<text class="f-t t-m t-semh" style="fill:var(${s === 'A' ? '--folha' : '--tinta'})" x="${x + i * 48 + 21}" y="${y + 8}" text-anchor="middle">${s}</text>`).join('');
  const ra = R + r + 9, a = 20 * Math.PI / 180;
  return mesa(ax, 'ABCD', [1, 0, 0, 0]) + mesa(gx, 'DABC', [0, 1, 0, 0]) + arco(ax, cy, ra, 70, 26) + ponta(ax + ra * Math.cos(a), cy - ra * Math.sin(a), -68)
    + texto(320, cy + 8, 'a mesma', { c: 'm p', solto: true }) + texto(320, cy + 34, 'roda', { c: 'm p', solto: true })
    + fila(ax - 93, 'ABCD') + fila(gx - 93, 'DABC') + texto(320, y + 8, 'outra fila', { c: 'm cos', solto: true }) + texto(320, H - 25, 'A saiu do 1.º lugar', { c: '' });
};

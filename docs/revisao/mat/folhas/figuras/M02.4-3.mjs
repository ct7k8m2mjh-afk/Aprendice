import { texto, circulo, arco, ponta, ponto, seg } from './ferramentas.mjs';
export const desc = 'Encaixadas: enquanto a engrenagem de 24 dentes dá 1 volta, a de 12 dá 2. No mesmo eixo: as duas dão 1 volta.';
export const alturas = [360, 330, 300];
const rad = (g) => g * Math.PI / 180;
/** engrenagem de n dentes com raio primitivo r; o meio de um dente aponta para `fase` graus */
const roda = (cx, cy, r, n, fase, tom, cor) => {
  const p = 360 / n, k = 78 / 24 * .9, R1 = r + k, R0 = r - k * 1.15; let d = '';
  for (let i = 0; i < n; i++) for (const [a, R] of [[-.31, R0], [-.17, R1], [.17, R1], [.31, R0]]) { const g = rad(fase + (i + a) * p); d += (d ? 'L' : 'M') + (cx + R * Math.cos(g)).toFixed(1) + ' ' + (cy - R * Math.sin(g)).toFixed(1); }
  return `<path class="${tom}" style="stroke:var(${cor});stroke-width:1.8;stroke-linejoin:round" d="${d}Z"/>`;
};
export const desenho = (H) => {
  const m = H >= 330 ? 6.6 : 5.8, rA = 12 * m, rB = 6 * m, cy = 53 + rA + 12, xA = 44 + rA + 6, xB = xA + rA + rB, xE = 590 - rA - 6, y1 = cy + rA + 40;
  const gira = (x, y, r, a, b, s) => arco(x, y, r, a, b, 'f-ax') + ponta(x + r * Math.cos(rad(b)), y - r * Math.sin(rad(b)), b + s * 90, 'f-setax');
  return seg((xB + rB + xE - rA) / 2, 20, (xB + rB + xE - rA) / 2, y1 + 60, 'f-pj')
    + texto((xA - rA + xB + rB) / 2, 23, 'encaixadas', { c: 'm' }) + texto(xE, 23, 'no mesmo eixo', { c: 'm' })
    + roda(xA, cy, rA, 24, 0, 'f-tri', '--lv-p') + roda(xB, cy, rB, 12, 15, 'f-tc', '--lv-cos') + ponto(xA, cy, 'f-A', 4) + ponto(xB, cy, 'f-A', 4)
    + gira(xA, cy, rA * .62, 130, 50, -1) + gira(xB, cy, rB * .62, 40, 140, 1)
    + texto(xA, cy + 30, '24 dentes', { c: 'semh p', solto: true }) + texto(xB, cy + rB + 28, '12 dentes', { c: 'cos', solto: true })
    + roda(xE, cy, rA, 24, 0, 'f-tri', '--lv-p') + roda(xE, cy, rB, 12, 15, 'f-tc', '--lv-cos') + ponto(xE, cy, 'f-A', 4) + gira(xE, cy, rA * .78, 130, 50, -1)
    + texto(xA, y1, '1 volta', { c: 'm p' }) + texto(xB, y1, '2 voltas', { c: 'm cos' }) + texto(xE, y1, '1 volta e 1 volta', { c: 'm' })
    + texto((xA + xB) / 2, y1 + 45, '24 · 1 = 12 · 2', { c: 'm' }) + texto(xE, y1 + 45, 'giram juntas', { c: 'l' });
};

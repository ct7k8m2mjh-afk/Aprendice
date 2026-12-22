import { texto, circulo, ret, seta } from './ferramentas.mjs';
export const desc = 'À esquerda, a população: 60 pontos, 40 azuis e 20 laranja. À direita, a amostra: 12 pontos, 8 azuis e 4 laranja. A amostra guarda a mesma proporção.';
export const alturas = [390, 330, 300, 270];
export const desenho = (H) => {
  const h = H - 100, y0 = 42, W1 = 320, x1 = 50, nx = 10, ny = 6, dx = (W1 - 36) / (nx - 1), dy = (h - 36) / (ny - 1), sorte = new Set([1, 5, 9, 13, 17, 20, 26, 34, 38, 42, 51, 58]);
  let o = ret(x1, y0, W1, h, 'f-b0', 12), a = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = j * nx + i, lar = (i + 2 * j) % 3 === 2, x = x1 + 18 + i * dx, y = y0 + 18 + j * dy, s = sorte.has(n);
    o += circulo(x, y, 7, lar ? 'f-b2' : 'f-b1') + (s ? `<circle cx="${x}" cy="${y}" r="12" style="fill:none;stroke:var(--tinta);stroke-width:2"/>` : ''); if (s) a.push(lar);
  }
  if (a.length !== 12 || a.filter(Boolean).length !== 4) throw new Error("a amostra tem de ser 8 e 4");
  const x2 = 456, w2 = 140, h2 = Math.min(h, 190), y2 = y0 + (h - h2) / 2; a.sort((p, q) => p - q);
  o += ret(x2, y2, w2, h2, 'f-tri', 12) + a.map((lar, i) => circulo(x2 + 30 + (i % 3) * 40, y2 + 26 + Math.floor(i / 3) * ((h2 - 52) / 3), 9, lar ? 'f-b2' : 'f-b1')).join('');
  return o + seta(x1 + W1 + 14, y0 + h / 2, x2 - 14, y0 + h / 2) + texto(x1 + W1 / 2, 23, 'população: 60', { c: 'm' }) + texto(x2 + w2 / 2, 23, 'amostra: 12', { c: 'm p' })
    + texto(x1 + W1 / 2, y0 + h + 28, '40 azuis e 20 laranja', {}) + texto(x2 + w2 / 2 - 6, y0 + h + 28, '8 azuis e 4 laranja', {}) ;
};

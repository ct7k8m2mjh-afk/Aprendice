import { texto, seg, elipse, ponto, fracao } from './ferramentas.mjs';
export const desc = 'Duas elipses do mesmo tamanho. Na deitada, a equação é x ao quadrado sobre 25 mais y ao quadrado sobre 9 igual a 1: o 25 está no x. Na que está em pé, é x ao quadrado sobre 9 mais y ao quadrado sobre 25 igual a 1: o 25 está no y.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const u = Math.min(27, (H - 92) / 10), cy = 12 + 5 * u, xe = 190, xd = 470, ye = H - 38;
  const g = (a, b, c) => `<line class="${c}" style="stroke-width:4.5" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  const quadro = (cx, rx, ry) => seg(cx - rx * u - 14, cy, cx + rx * u + 14, cy, 'f-ax') + seg(cx, cy - ry * u - 10, cx, cy + ry * u + 10, 'f-ax') + elipse(cx, cy, rx * u, ry * u)
    + g([cx, cy], [cx + rx * u, cy], rx > ry ? 'f-sen' : 'f-cos') + g([cx, cy], [cx, cy - ry * u], rx > ry ? 'f-cos' : 'f-sen') + ponto(cx, cy, 'f-A', 5)
    + texto(cx + rx * u / 2, cy + 27, rx > ry ? 'a = 5' : 'b = 3', { c: rx > ry ? 'm sen' : 'm cos', solto: true }) + texto(cx - 12, cy - ry * u / 2 + 7, rx > ry ? 'b = 3' : 'a = 5', { c: rx > ry ? 'm cos' : 'm sen', a: 'end', solto: true });
  const eq = (cx, p, q) => fracao(cx - 60, ye, 'x²', p, { c: p > q ? 'm sen' : 'm cos', m: 16 }) + texto(cx - 26, ye + 7, '+', { c: 'm', solto: true }) + fracao(cx + 8, ye, 'y²', q, { c: q > p ? 'm sen' : 'm cos', m: 16 }) + texto(cx + 54, ye + 7, '= 1', { c: 'm', solto: true });
  return quadro(xe, 5, 3) + quadro(xd, 3, 5) + eq(xe, 25, 9) + eq(xd, 9, 25);
};

import { texto, areaLivre, circulo, pauta } from './ferramentas.mjs';
export const desc = 'Dois círculos que se cruzam com os fatores primos. Só do 18: um 3. Dos dois: 2 e 3. Só do 24: 2 e 2. O meio dá o MDC, 6. Tudo junto dá o MMC, 72.';
export const alturas = [390, 360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const alto = H - 94, r = Math.min(146, alto / 2 - 2), cy = 34 + r, d = r * .56, a = 320 - d, b = 320 + d, m = Math.sqrt(r * r - d * d), n = (x) => x.toFixed(1);
  let s = areaLivre(`M320 ${n(cy - m)}A${n(r)} ${n(r)} 0 0 1 320 ${n(cy + m)}A${n(r)} ${n(r)} 0 0 1 320 ${n(cy - m)}Z`, 'f-tc') + circulo(a, cy, r) + circulo(b, cy, r);
  const gr = (x, y, t, c) => texto(x, y, t, { c: 'm semh ' + c, solto: true }).replace('<text ', '<text style="font-size:27px" ');
  s += gr(a - r * .52, cy + 9, '3', 'sen') + gr(320, cy - 9, '2', 'cos') + gr(320, cy + 29, '3', 'cos') + gr(b + r * .52, cy - 9, '2', 'sen') + gr(b + r * .52, cy + 29, '2', 'sen');
  s += texto(a - r - 14, cy + 7, '18', { c: 'm', a: 'end', solto: true }) + texto(b + r + 14, cy + 7, '24', { c: 'm', a: 'start', solto: true });
  const y = pauta(cy + r + 30);
  return s + texto(320, y - 2, 'MDC = o meio = 2 · 3 = 6', { c: 'm cos' }) + texto(320, y + 28, 'MMC = tudo = 3 · 2 · 3 · 2 · 2 = 72', { c: 'm' });
};

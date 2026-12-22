import { texto, seg } from './ferramentas.mjs';
export const desc = 'Quadrado de 1 metro de lado, isto é, 100 centímetros por 100 centímetros, dividido em 100 quadradinhos. Cada quadradinho tem 10 centímetros por 10 centímetros, ou 100 centímetros quadrados.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const L = Math.min(H - 60, 320), x = 96, y1 = 10, y0 = y1 + L, u = L / 10, xt = x + L + 28; let o = `<rect class="f-tri" x="${x}" y="${y1}" width="${L}" height="${L}"/><rect class="f-b2" x="${x + 9 * u}" y="${y1 + 3 * u}" width="${u}" height="${u}"/>`;
  for (let k = 0; k <= 10; k++) o += seg(x + k * u, y0, x + k * u, y1, k % 10 ? 'f-ax' : 'f-r') + seg(x, y0 - k * u, x + L, y0 - k * u, k % 10 ? 'f-ax' : 'f-r');
  return o + texto(x + L / 2, y0 + 26, '100 cm', { c: 'm', solto: true }) + texto(x - 12, y1 + L / 2 + 7, '100', { c: 'm', a: 'end', solto: true }) + texto(x - 12, y1 + L / 2 + 30, 'cm', { c: 'm', a: 'end', solto: true })
    + texto(xt, y1 + 3.5 * u, '10 cm por 10 cm', { c: 'cos', a: 'start' }) + texto(xt, y1 + 3.5 * u + 30, '= 100 cm²', { c: 'm cos', a: 'start' }) + texto(xt, y1 + 3.5 * u + 90, '100 desses:', { a: 'start' }) + texto(xt, y1 + 3.5 * u + 120, '10 000 cm²', { c: 'm', a: 'start' });
};

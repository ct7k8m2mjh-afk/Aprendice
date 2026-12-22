import { texto, seg, ret, pauta } from './ferramentas.mjs';
export const desc = 'Três quadrados. O primeiro tem lado 1 e 1 quadradinho. No segundo, com o dobro do lado, cabem 4. No terceiro, com o triplo do lado, cabem 9.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const y0 = pauta(H - 65), u = Math.min(80, (y0 - 14) / 3), g = (552 - 6 * u) / 2, xs = [44, 44 + u + g, 44 + 3 * u + 2 * g];
  return xs.map((x, i) => {
    const n = i + 1; let o = `<rect class="f-tri" x="${x.toFixed(1)}" y="${y0 - n * u}" width="${n * u}" height="${n * u}"/>`;
    for (let k = 0; k <= n; k++) o += seg(x + k * u, y0, x + k * u, y0 - n * u, k % n ? 'f-pj' : 'f-r') + seg(x, y0 - k * u, x + n * u, y0 - k * u, k % n ? 'f-pj' : 'f-r');
    return o + seg(x, y0, x + n * u, y0, 'f-cos') + texto(x + n * u / 2, y0 + 28, ['lado 1', 'k = 2', 'k = 3'][i], { c: 'm cos' }) + texto(x + n * u / 2, y0 + 58, ['área 1', 'área 4', 'área 9'][i], { c: 'm p' });
  }).join('');
};

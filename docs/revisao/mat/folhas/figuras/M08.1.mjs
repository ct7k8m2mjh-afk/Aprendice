import { texto, seg, area, reto, pauta, ret } from './ferramentas.mjs';
export const desc = 'Triângulo de base b e altura h dentro de um retângulo tracejado de mesma base e mesma altura. O triângulo ocupa a metade do retângulo.';
export const alturas = [360, 330, 300, 270, 240];
/** base 8, altura 5 e um lado de 6, como no exemplo */
export const desenho = (H) => {
  const y1 = 25, y0 = pauta(H - 65), u = Math.min((y0 - y1) / 5, 54), b = 8 * u, x0 = 320 - b / 2, x1 = x0 + b, xp = x0 + Math.sqrt(36 - 25) * u;
  return `<rect class="f-pj" style="fill:none" x="${x0.toFixed(1)}" y="${y1}" width="${b.toFixed(1)}" height="${y0 - y1}"/>`
    + area([[x0, y0], [x1, y0], [xp, y1]]) + reto(xp, y0, 0)
    + seg(x0, y0, xp, y1) + seg(xp, y1, x1, y0) + seg(xp, y0, xp, y1, 'f-sen') + seg(x0, y0, x1, y0, 'f-cos')
    + texto(xp + 16, u < 38 ? y0 - 32 : (y0 + y1) / 2 + 20, 'altura h', { c: 'm sen semh', a: 'start' }) + texto(320, y0 + 28, 'base b', { c: 'm cos' });
};

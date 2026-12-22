import { texto, seg, area, fracao } from './ferramentas.mjs';
export const desc = 'Malha de quadradinhos. O retângulo de 5 por 3 tem 15 quadradinhos. O quadrado de 3 por 3 tem 9. O triângulo de base 4 e altura 3 ocupa a metade do retângulo tracejado em volta dele: 6 quadradinhos.';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const u = Math.min(48, (H - 105) / 6), y1 = 8 + 3 * u, t1 = 23 + 30 * Math.ceil((y1 + 18 - 23) / 30), y2 = t1 + 30 + 22 + 3 * u, xq = 596 - 3 * u - 60;
  const um = (x, y0, w, V) => { let o = area(V); for (let k = 0; k <= w; k++) o += seg(x + k * u, y0, x + k * u, y0 - 3 * u, 'f-pj'); for (let k = 0; k <= 3; k++) o += seg(x, y0 - k * u, x + w * u, y0 - k * u, 'f-pj'); return o + V.map((p, j) => seg(...p, ...V[(j + 1) % V.length])).join(''); };
  const cx = (x, y0, w) => [[x, y0], [x + w * u, y0], [x + w * u, y0 - 3 * u], [x, y0 - 3 * u]], xt = 60 + 4 * u + 44, ym = y2 - 1.5 * u, yb = 23 + 30 * Math.round((ym - 40 - 23) / 30);
  return um(60, y1, 5, cx(60, y1, 5)) + texto(60 + 2.5 * u, t1, 'retângulo', { c: 'm' }) + texto(60 + 2.5 * u, t1 + 30, '5 · 3 = 15', { c: 'm p' })
    + um(xq, y1, 3, cx(xq, y1, 3)) + texto(xq + 1.5 * u, t1, 'quadrado', { c: 'm' }) + texto(xq + 1.5 * u, t1 + 30, '3 · 3 = 9', { c: 'm p' })
    + um(60, y2, 4, [[60, y2], [60 + 4 * u, y2], [60 + 2.5 * u, y2 - 3 * u]]) + texto(xt, yb, 'triângulo', { c: 'm', a: 'start' }) + texto(xt, yb + 30, 'metade do retângulo tracejado', { a: 'start' })
    + fracao(xt + 22, yb + 66, '4 · 3', '2', { m: 22, c: 'p' }) + texto(xt + 54, yb + 73, '= 6', { c: 'm p', a: 'start', solto: true });
};

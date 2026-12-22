import { texto, seg, ret, PA } from './ferramentas.mjs';
export const desc = 'Colunas. Com a base 2, os expoentes 1, 2 e 3 dão 2, 4 e 8: as colunas crescem. Com a base 0,5, dão 0,5, 0,25 e 0,125: as colunas encolhem. Cada grupo tem a sua escala.';
export const alturas = [420, 390, 360, 330, 300, 270];
/** potência: a base com o expoente no alto */
const pot = (x, y, b, e) => `<text class="f-t t-m" x="${x}" y="${y}" text-anchor="middle">${b}<tspan dy="-9" style="font-size:15px">${e}</tspan></text>`;
export const desenho = (H) => {
  const y0 = 25 + PA * Math.floor((H - 120) / PA), alto = y0 - 40, lw = 62, g = 24;
  const grupo = (x0, vals, cor, b, nome, c) => vals.map(([h, n], i) => { const x = x0 + i * (lw + g); return ret(x, y0 - alto * h, lw, alto * h, cor) + texto(x + lw / 2, y0 - alto * h - 9, n, { c: 'm', solto: true }) + pot(x + lw / 2, y0 + 28, b, i + 1); }).join('')
    + seg(x0 - 12, y0, x0 + 3 * lw + 2 * g + 12, y0, 'f-ax') + texto(x0 + 1.5 * lw + g, y0 + 62, nome, { c: 'm ' + c });
  return texto(320, y0 + 92, 'cada grupo tem a sua escala', { c: 'l' }) + grupo(56, [[1 / 4, '2'], [1 / 2, '4'], [1, '8']], 'f-b1', '2', 'base 2: cresce', 'p') + grupo(350, [[1, '0,5'], [1 / 2, '0,25'], [1 / 4, '0,125']], 'f-b2', '0,5', 'base 0,5: encolhe', 'cos');
};

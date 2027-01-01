import { texto, seg, ret } from './ferramentas.mjs';
export const desc = 'Uma barra de tamanho 0,30, o log 2, seguida de uma de 0,48, o log 3. Juntas têm o tamanho de uma barra de 0,78, o log 6.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  const u = 700, x0 = 47, h = H >= 270 ? 60 : 50, y1 = 40, y2 = H - 55 - h, a = .30 * u, b = .48 * u, m = h / 2 + 8;
  const claro = (x, y, s) => `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  return ret(x0, y1, a - 3, h, 'f-b1', 6) + ret(x0 + a, y1, b, h, 'f-b2', 6) + claro(x0 + a / 2, y1 + m, '0,30') + claro(x0 + a + b / 2, y1 + m, '0,48')
    + texto(x0 + a / 2, y1 - 11, 'log 2', { c: 'm p', solto: true }) + texto(x0 + a + b / 2, y1 - 11, 'log 3', { c: 'm cos', solto: true })
    + seg(x0, y1 + h + 6, x0, y2 - 6, 'f-pj') + seg(x0 + a + b, y1 + h + 6, x0 + a + b, y2 - 6, 'f-pj')
    + ret(x0, y2, a + b, h, 'f-b0', 6) + texto(x0 + (a + b) / 2, y2 + m, '0,30 + 0,48 = 0,78', { c: 'm semh', solto: true })
    + texto(x0 + (a + b) / 2, y2 + h + 30, 'log 6 = log (2 · 3) = log 2 + log 3', { c: 'm', solto: true }).replace('= log 2 + log 3', '= <tspan style="fill:var(--lv-sen)">log 2</tspan> + <tspan style="fill:var(--lv-cos)">log 3</tspan>');
};

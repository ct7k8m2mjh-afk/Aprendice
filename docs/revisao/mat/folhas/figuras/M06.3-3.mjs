import { texto, seg, ret } from './ferramentas.mjs';
export const desc = 'A barra do log 8 mede 0,90. Embaixo, três barras do log 2, de 0,30 cada, cobrem o mesmo tamanho: log 8 dividido por log 2 é 3.';
export const alturas = [300, 270, 240];
export const desenho = (H) => {
  const u = 600, x0 = 50, h = H >= 270 ? 56 : 46, y1 = 40, y2 = H - 88 - h, a = .30 * u, m = h / 2 + 8;
  const claro = (x, y, s) => `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  let o = texto(x0 + 1.5 * a, y1 - 11, 'log 8', { c: 'm', solto: true }) + ret(x0, y1, 3 * a, h, 'f-b0', 6) + texto(x0 + 1.5 * a, y1 + m, '0,90', { c: 'm semh', solto: true }) + seg(x0, y1 + h + 6, x0, y2 - 6, 'f-pj') + seg(x0 + 3 * a, y1 + h + 6, x0 + 3 * a, y2 - 6, 'f-pj');
  for (const i of [0, 1, 2]) o += ret(x0 + i * a + (i ? 1.5 : 0), y2, a - 3, h, 'f-b1', 6) + claro(x0 + (i + .5) * a, y2 + m, '0,30') + texto(x0 + (i + .5) * a, y2 + h + 27, 'log 2', { c: 'm p', solto: true });
  return o + `<text class="f-t t-m" x="${x0 + 1.5 * a}" y="${y2 + h + 66}" text-anchor="middle">log 2 cabe 3 vezes em log 8: log<tspan dy="6" style="font-size:14px">2</tspan><tspan dy="-6"> 8 = 3</tspan></text>`;
};

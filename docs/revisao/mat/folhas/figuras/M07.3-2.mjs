import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'Duas fileiras de barras. Em cima, a soma S: 3, 6, 12 e 24. Embaixo, 2S: 6, 12, 24 e 48. O 6, o 12 e o 24 estão nas duas e somem na subtração: sobra 48 menos 3, que é 45.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const u = 5.5, x0 = 84, h = 48, y1 = 45, y2 = H >= 300 ? 145 : 130;
  const claro = (x, y, s) => `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  let o = texto(72, y1 + 32, 'S', { c: 'm', a: 'end', solto: true }) + texto(72, y2 + 32, '2S', { c: 'm', a: 'end', solto: true });
  o += ret(x0, y1, 3 * u - 2, h, 'f-b2', 3) + texto(x0 + 1.5 * u - 1, y1 - 10, '3', { c: 'm cos', solto: true });
  let x = x0 + 3 * u;
  for (const n of [6, 12, 24]) { const w = n * u; for (const y of [y1, y2]) o += ret(x, y, w - 2, h, 'f-tri', 3).replace('class="f-tri"', 'class="f-tri" style="stroke:var(--lv-p);stroke-width:1.6"') + texto(x + w / 2 - 1, y + 32, n, { c: 'm semh', solto: true }); o += seg(x + w / 2 - 1, y1 + h + 6, x + w / 2 - 1, y2 - 6, 'f-pj'); x += w; }
  o += ret(x, y2, 48 * u - 2, h, 'f-b1', 3) + claro(x + 24 * u - 1, y2 + 32, '48');
  const y = y2 + h + (H >= 330 ? 45 : 32);
  return o + texto(320, y, '6, 12 e 24 estão nas duas: na subtração, somem', { c: 'l', solto: true }) + texto(320, y + (H >= 330 ? 38 : 32), '2S − S = 48 − 3, então S = 45', { c: 'm p', solto: true });
};

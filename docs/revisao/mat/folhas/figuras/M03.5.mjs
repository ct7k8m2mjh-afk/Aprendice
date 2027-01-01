import { texto, seg, caminho, fracao } from './ferramentas.mjs';
export const desc = 'Frasco de xarope com 50 miligramas em cada mililitro e uma seringa com 4 mililitros. São 4 vezes 50, ou 200 miligramas.';
export const alturas = [330, 300, 270, 240];
const pol = (d, c, cor, w = 2) => `<path class="${c}" style="stroke:var(${cor});stroke-width:${w};stroke-linejoin:round" d="${d}"/>`;
export const desenho = (H) => {
  const t = H >= 330 ? 55 : 25, fb = t + (H >= 270 ? 180 : 150), c = 104;
  // frasco: tampa, gargalo e corpo, com o líquido e o rótulo
  let o = pol(`M${c - 26} ${t}h52v22h-52Z`, 'f-b0', '--tinta') + pol(`M${c - 18} ${t + 22}h36v12c0 10 38 12 38 34V${fb - 8}q0 8 -8 8h-96q-8 0 -8 -8V${t + 68}c0 -22 38 -24 38 -34Z`, 'f-tri', '--tinta');
  o += `<rect class="f-b0" x="${c - 56}" y="${fb - 88}" width="112" height="66"/>` + texto(c, fb - 61, '50 mg', { c: 'm semh', solto: true }) + texto(c, fb - 35, 'em cada mL', { c: 'semh', solto: true });
  // seringa deitada, com 4 pedaços de 1 mL
  const x0 = 262, u = 62, y = t + 62, h = 54, x4 = x0 + 4 * u;
  o += seg(x0 - 44, y + h / 2, x0 - 14, y + h / 2, 'f-r') + pol(`M${x0 - 14} ${y + h / 2 - 7}h14v14h-14Z`, 'f-b0', '--tinta');
  for (let k = 0; k < 4; k++) o += pol(`M${x0 + k * u} ${y}h${u}v${h}h${-u}Z`, 'f-tc', '--lv-cos', 1.8) + texto(x0 + k * u + u / 2, y + h / 2 + 6, '50 mg', { c: 'semh', solto: true }) + seg(x0 + (k + 1) * u, y + h, x0 + (k + 1) * u, y + h + 9, 'f-r') + texto(x0 + (k + 1) * u, y + h + 29, k + 1, { c: 'm', solto: true });
  o += pol(`M${x0} ${y}H${x4 + 44}V${y + h}H${x0}Z`, 'f-c', '--tinta', 2.2) + pol(`M${x4} ${y + 2}h9v${h - 4}h-9Z`, 'f-A', '--tinta', 1) + seg(x4 + 9, y + h / 2, x4 + 72, y + h / 2, 'f-r') + seg(x4 + 72, y + 8, x4 + 72, y + h - 8, 'f-r') + seg(x4 + 44, y - 10, x4 + 44, y + h + 10, 'f-r');
  return o + texto(x0 - 12, y + h + 29, 'mL', { c: 'l', a: 'end', solto: true }) + texto(x0 + 2 * u, y - 16, 'dose: 4 · 50 = 200 mg', { c: 'm cos', solto: true })
    + texto(320, fb + 58, 'cada 1 mL leva 50 mg; para 200 mg, são 4 mL', { solto: false });
};

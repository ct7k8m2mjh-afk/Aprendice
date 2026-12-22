import { texto, circulo, arco, ponta } from './ferramentas.mjs';
export const desc = 'Círculo com 1, i, −1 e −i, um a cada quarto de volta. Multiplicar por i leva de um para o próximo. Depois de quatro vezes, volta ao 1.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const cx = 320, cy = H / 2 + 2, R = H / 2 - 34, d = 30 / R * 57.3;
  let o = '';
  for (const q of [0, 90, 180, 270]) { const a = q + d + 3, b = q + 90 - d - 6, g = (b + 1) * Math.PI / 180, m = (q + 45) * Math.PI / 180; o += arco(cx, cy, R, a, b, 'f-cos').replace('fill:none', 'fill:none;stroke-width:3') + ponta(cx + R * Math.cos(g), cy - R * Math.sin(g), b + 92, 'f-b2') + texto(cx + (R + 34) * Math.cos(m), cy - (R + 34) * Math.sin(m) + 7, '× i', { c: 'm cos', solto: true }); }
  [['1', 'resto 0'], ['i', 'resto 1'], ['−1', 'resto 2'], ['−i', 'resto 3']].forEach(([s, r], k) => {
    const g = k * Math.PI / 2, x = cx + R * Math.cos(g), y = cy - R * Math.sin(g);
    o += circulo(x, y, 27, 'f-b1') + `<text class="f-t t-m t-semh" style="font-size:26px;fill:var(--folha)" x="${x.toFixed(1)}" y="${(y + 9).toFixed(1)}" text-anchor="middle">${s}</text>`;
    o += k === 0 ? texto(x + 40, y + 6, r, { c: 'l', a: 'start', solto: true }) : k === 2 ? texto(x - 40, y + 6, r, { c: 'l', a: 'end', solto: true }) : texto(x, y + (k === 1 ? 50 : -38), r, { c: 'l', solto: true });
  });
  return o;
};

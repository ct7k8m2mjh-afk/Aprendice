import { texto, fracao, PA } from './ferramentas.mjs';
export const desc = 'Quadrado de área 1 coberto por metades: um meio, um quarto, um oitavo, um dezesseis avos e assim por diante. As partes ficam cada vez menores e enchem o quadrado.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const L = H - 25, x0 = 48, y0 = 8;
  let x = x0, y = y0, w = L, h = L, o = '';
  const fr = (n, cx, cy, p) => p < 60 ? '' : fracao(cx, cy, '1', n, { m: String(n).length > 1 ? 13 : 9, c: 'semh' });
  for (let k = 1; k <= 9; k++) {
    const cor = k % 2 ? 'f-tri' : 'f-tc'; let r;
    if (k % 2) { r = [x, y, w / 2, h]; x += w / 2; w /= 2; } else { r = [x, y + h / 2, w, h / 2]; h /= 2; }
    o += `<rect class="${cor}" style="stroke:var(--tinta);stroke-width:${k < 7 ? 1.6 : 1}" x="${r[0].toFixed(1)}" y="${r[1].toFixed(1)}" width="${r[2].toFixed(1)}" height="${r[3].toFixed(1)}"/>` + fr(2 ** k, r[0] + r[2] / 2, r[1] + r[3] / 2 - 4, Math.min(r[2], r[3]));
  }
  o += `<rect style="fill:none;stroke:var(--tinta);stroke-width:2.4" x="${x0}" y="${y0}" width="${L}" height="${L}"/>`;
  const e = 25 + PA * Math.round((H / 2 - 80) / PA), xt = x0 + L + 24, t = (k, s, c) => texto(xt, e + 28 + PA * k, s, { c, a: 'start' });
  return o + t(0, 'O quadrado tem área 1.', 'm') + t(1, 'Cada parte é a', '') + t(2, 'metade da anterior.', '') + t(3, 'Sem fim, elas enchem', '') + t(4, 'o quadrado: a soma é 1.', 'p');
};

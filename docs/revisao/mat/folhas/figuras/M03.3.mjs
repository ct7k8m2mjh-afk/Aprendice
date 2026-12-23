import { texto, seg } from './ferramentas.mjs';
export const desc = 'Cem reais a 10 por cento ao mês em juros simples: 100, 110, 120, 130 e 140. Cada mês soma os mesmos 10 reais, e os topos ficam em linha reta.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const base = 25 + 30 * Math.floor((H - 85) / 30), u = (base - 45) / 140, lw = 66, g = 28, x0 = 126, x = (i) => x0 + i * (lw + g);
  const cx = (xx, y, h, tom, cor) => `<rect class="${tom}" style="stroke:var(${cor});stroke-width:1.6" x="${xx}" y="${y.toFixed(1)}" width="${lw}" height="${h.toFixed(1)}" rx="3"/>`;
  let o = '';
  for (let i = 0; i <= 4; i++) {
    o += cx(x(i), base - 100 * u, 100 * u, 'f-tri', '--lv-p') + texto(x(i) + lw / 2, base - 45 * u, '100', { c: 'semh p', solto: true });
    for (let k = 1; k <= i; k++) o += cx(x(i), base - (100 + 10 * k) * u, 10 * u, k === i ? 'f-b2' : 'f-tc', '--lv-cos');
    o += texto(x(i) + lw / 2, base - (100 + 10 * i) * u - 10, 100 + 10 * i, { c: 'm', solto: true }) + texto(x(i) + lw / 2, base + 28, i) + (i ? texto(x(i) + lw / 2, base + 58, '+10', { c: 'm cos' }) : '');
  }
  return seg(x0 - 12, base, x(4) + lw + 12, base, 'f-ax') + o + texto(x0 - 24, base + 28, 'mês', { c: 'l', a: 'end' }) + texto(x0 - 24, base + 58, 'juros', { c: 'cos', a: 'end' });
};

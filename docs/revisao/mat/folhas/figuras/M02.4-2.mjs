import { texto, seg, seta } from './ferramentas.mjs';
export const desc = 'Viga apoiada nas duas pontas, com a largura b, a altura d e a distância x entre os apoios. Dobrar b dobra S; dobrar d faz S vezes 4; dobrar x divide S por 4.';
export const alturas = [360, 330, 300, 270];
const pol = (p, c, e = '') => `<polygon class="${c}" style="stroke:var(--tinta);stroke-width:2.2;stroke-linejoin:round${e}" points="${p.map(([x, y]) => x + ',' + y).join(' ')}"/>`;
const cota = (x1, y1, x2, y2) => seg(x1, y1, x2, y2, 'f-ax') + (y1 === y2 ? seg(x1, y1 - 6, x1, y1 + 6, 'f-ax') + seg(x2, y1 - 6, x2, y1 + 6, 'f-ax') : x1 === x2 ? seg(x1 - 6, y1, x1 + 6, y1, 'f-ax') + seg(x1 - 6, y2, x1 + 6, y2, 'f-ax') : '');
export const desenho = (H) => {
  const xa = 120, xb = 490, y1 = H >= 330 ? 115 : 85, d = 60, dx = 58, dy = -30, y2 = y1 + d, sup = y2 + 28, m = (xa + xb) / 2;
  let o = pol([[xa, y1], [xb, y1], [xb, y2], [xa, y2]], 'f-tri') + pol([[xa, y1], [xa + dx, y1 + dy], [xb + dx, y1 + dy], [xb, y1]], 'f-tri') + pol([[xb, y1], [xb + dx, y1 + dy], [xb + dx, y2 + dy], [xb, y2]], 'f-tri');
  o += seg(xa, y2, xa + dx, y2 + dy, 'f-pj') + seg(xa + dx, y2 + dy, xa + dx, y1 + dy, 'f-pj') + seg(xa + dx, y2 + dy, xb + dx, y2 + dy, 'f-pj');
  for (const x of [xa + 16, xb - 16]) o += pol([[x, y2 + 1], [x - 17, sup], [x + 17, sup]], 'f-b0');
  o += seta(m + dx / 2, y1 - 72, m + dx / 2, y1 + dy / 2 + 2, 'f-arco') + texto(m + dx / 2 + 14, y1 - 50, 'peso', { c: 'p', a: 'start', solto: true });
  o += cota(xa - 18, y1, xa - 18, y2) + texto(xa - 34, (y1 + y2) / 2 + 7, 'd', { c: 'm', a: 'end', solto: true });
  o += seg(xb + 8, y2 + 9, xb + dx + 8, y2 + dy + 9, 'f-ax') + texto(xb + dx / 2 + 20, y2 + dy / 2 + 32, 'b', { c: 'm', a: 'start', solto: true });
  o += cota(xa + 16, sup + 12, xb - 16, sup + 12) + texto(m, sup + 18, 'x', { c: 'm cos', solto: true });
  const q = sup + (H >= 360 ? 85 : 55);
  const col = (x, a, b, c) => texto(x, q, a, { c: 'l' }) + texto(x, q + 30, b, { c: 'm ' + c });
  return o + col(120, 'só b dobra', 'S · 2', 'p') + col(320, 'só d dobra', 'S · 4', 'p') + col(520, 'só x dobra', 'S dividida por 4', 'cos');
};

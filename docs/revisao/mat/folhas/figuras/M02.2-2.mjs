import { texto, seg } from './ferramentas.mjs';
export const desc = 'Mais máquinas e mais horas por dia dão menos dias: as razões viram. Mais peças dão mais dias: a razão fica.';
export const alturas = [390, 360, 330, 300, 270];
const fr = (x, y, a, b, c = '') => texto(x, y - 8, a, { c: 'm' + c, solto: true }) + seg(x - 22, y, x + 22, y) + texto(x, y + 24, b, { c: 'm' + c, solto: true });
export const desenho = (H) => {
  const y0 = H >= 330 ? 53 : 23, v1 = y0 + 30, v2 = v1 + 30, e = H >= 300 ? 30 : 0, q = v2 + 30 + e, fy = q + 62 + 30 + (H >= 390 ? 30 : 0) - (H < 300 ? 5 : 0);
  const X = [90, 236, 386, 530];
  const col = (i, n, a, b) => texto(X[i], y0, n, { c: 'l' }) + texto(X[i], v1, a, { c: 'm' }) + texto(X[i], v2, b, { c: 'm' });
  const liga = (i, l1, l2, tag, c) => texto(X[i], q, l1) + texto(X[i], q + 30, l2, { c }) + texto(X[i], q + 60, tag, { c: 'm ' + c });
  return `<rect class="f-tri" x="44" y="${y0 - 25}" width="92" height="${v2 - y0 + 37}" rx="8"/>` + col(0, 'dias', '5', 'x').replaceAll('f-t t-', 'f-t t-semh t-') + col(1, 'máquinas', '4', '5') + col(2, 'horas por dia', '6', '8') + col(3, 'peças', '240', '480')
    + seg(152, v2 + 12, 596, v2 + 12, 'f-pj')
    + liga(1, 'mais máquinas,', 'menos dias', 'vira', 'cos') + liga(2, 'mais horas,', 'menos dias', 'vira', 'cos') + liga(3, 'mais peças,', 'mais dias', 'fica', 'p')
    + fr(X[0], fy, '5', 'x') + texto((X[0] + X[1]) / 2, fy + 7, '=', { c: 'm', solto: true }) + fr(X[1], fy, '5', '4', ' cos') + texto((X[1] + X[2]) / 2, fy + 5, '·', { c: 'm', solto: true })
    + fr(X[2], fy, '8', '6', ' cos') + texto((X[2] + X[3]) / 2, fy + 5, '·', { c: 'm', solto: true }) + fr(X[3], fy, '240', '480', ' p');
};

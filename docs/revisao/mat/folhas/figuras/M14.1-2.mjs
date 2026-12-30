import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'À esquerda, as notas 5, 8, 6 e 9 em colunas de quadradinhos; o 9, em terracota, é a nota que faltava. À direita, quatro colunas iguais de 7. As duas têm 28 quadradinhos: a soma é a média vezes a quantidade.';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const h = (H - 105) / 9, w = 44, p = 54, y0 = H - 72, xe = 52, xd = 374;
  const col = (x, n, c) => Array.from({ length: n }, (_, i) => ret(x + 1, y0 - (i + 1) * h + 1.5, w, h - 3, c, 4)).join('');
  const y7 = y0 - 7 * h;
  return seg(xe - 6, y0 + 2, xe + 4 * p - 4, y0 + 2, 'f-ax') + seg(xd - 6, y0 + 2, xd + 4 * p - 4, y0 + 2, 'f-ax')
    + [5, 8, 6, 9].map((n, i) => col(xe + i * p, n, i === 3 ? 'f-b2' : 'f-b0') + texto(xe + i * p + w / 2, y0 + 28, n, { c: 'm' + (i === 3 ? ' cos' : ''), solto: true })).join('')
    + [7, 7, 7, 7].map((n, i) => col(xd + i * p, n, 'f-tri') + texto(xd + i * p + w / 2, y0 + 28, n, { c: 'm p', solto: true })).join('')
    + seg(xe - 6, y7, xd + 4 * p - 4, y7, 'f-pj') + texto((xe + xd + 4 * p - 10) / 2, y7 - 9, 'média 7', { c: 'm p', solto: true })
    + texto(xe + 2 * p - 5, y0 + 62, 'soma 28', { c: 'm', solto: true }) + texto(xd + 2 * p - 5, y0 + 62, '7 · 4 = 28', { c: 'm', solto: true }).replace('7 · 4', '<tspan style="fill:var(--lv-sen)">7</tspan> · 4');
};

import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'Três fileiras. Os termos: 2, 5, 10, 17, 26 e 37. Embaixo, as diferenças: 3, 5, 7, 9 e 11. Embaixo delas, as diferenças das diferenças, sempre 2. Pela posição, o termo é n ao quadrado mais 1.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const p = (H - 108) / 2, X = (i) => 86 + i * 94, Y = [8, 8 + p, 8 + 2 * p], h = 46;
  const novo = 'style="fill:var(--folha)"', cx = (x, y, s, ult, w = 56) => ret(x - w / 2, y, w, h, ult ? 'f-b2' : 'f-b0', 8) + (ult ? `<text class="f-t t-m t-semh" ${novo} x="${x}" y="${y + 31}" text-anchor="middle">${s}</text>` : texto(x, y + 31, s, { c: 'm semh', solto: true }));
  let o = '';
  const L = [[2, 5, 10, 17, 26, 37], ['+3', '+5', '+7', '+9', '+11'], ['+2', '+2', '+2', '+2']];
  L.forEach((l, j) => l.forEach((n, i) => {
    const x = X(i + j / 2), ult = i === l.length - 1;
    if (j) o += seg(x - 47 + 12, Y[j - 1] + h + 5, x - 10, Y[j] - 5, 'f-pj') + seg(x + 47 - 12, Y[j - 1] + h + 5, x + 10, Y[j] - 5, 'f-pj');
    o += cx(x, Y[j], n, ult);
  }));
  return o + texto(X(2.5), Y[2] + h + 24, 'sempre 2', { c: 'p', solto: true }) + texto(X(2.5), Y[2] + h + 54, 'pela posição: n² + 1, ou seja, 1 + 1, 4 + 1, 9 + 1…', { c: 'l', solto: true });
};

import { texto, ret, circulo } from './ferramentas.mjs';
export const desc = 'Os oito subconjuntos de a, b, c, com os elementos escolhidos pintados: vazio, só a, só b, só c, a e b, a e c, b e c, os três.';
export const alturas = [360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const S = [['∅', []], ['{a}', [0]], ['{b}', [1]], ['{c}', [2]], ['{a, b}', [0, 1]], ['{a, c}', [0, 2]], ['{b, c}', [1, 2]], ['{a, b, c}', [0, 1, 2]]];
  const w = 138, h = H >= 360 ? 150 : H >= 330 ? 136 : H >= 300 ? 120 : H >= 270 ? 105 : H >= 240 ? 90 : 82, x0 = 44, r = H >= 330 ? 17 : H >= 240 ? 15 : 13; let s = '';
  S.forEach(([n, el], i) => {
    const x = x0 + (i % 4) * w, y = 10 + Math.floor(i / 4) * (h + 10), cx = x + w / 2 - 3;
    s += ret(x, y, w - 8, h, 'f-b0', 10);
    [0, 1, 2].forEach((k) => {
      const on = el.includes(k), px = cx + (k - 1) * 40, py = y + h * .36;
      s += circulo(px, py, r, on ? 'f-b1' : 'f-esp') + texto(px, py + 6, 'abc'[k], { c: on ? 'semh' : 'l semh', solto: true }).replace('<text ', on ? '<text style="fill:var(--lv-p-ink)" ' : '<text ');
    });
    s += texto(cx, y + h * .36 + r + (h - h * .36 - r) / 2 + 9, n, { c: 'm semh', solto: true });
  });
  return s;
};

import { texto, ret, seg, area } from './ferramentas.mjs';
export const desc = 'Balança com 1 bloco na nota 6, 2 blocos na nota 8 e 5 blocos na nota 10. Ela se equilibra no 9, que é a média ponderada.';
export const alturas = [360, 330, 270];
export const desenho = (H) => {
  const X = (n) => 320 + (n - 8) * 92, y0 = H - 95, b = Math.min(42, (y0 - 42) / 5 - 2), pil = (n, p, c) => Array.from({ length: p }, (_, i) => ret(X(n) - 25, y0 - (i + 1) * (b + 2) - 2, 50, b, c, 5)).join('') + texto(X(n), y0 - p * (b + 2) - 14, 'peso ' + p, { c: 'm' + (n === 10 ? ' p' : ''), solto: true });
  return seg(X(5.4), y0, X(10.7), y0) + pil(6, 1, 'f-b1') + pil(8, 2, 'f-b1') + pil(10, 5, 'f-b1') + area([[X(9), y0 + 3], [X(9) - 24, y0 + 40], [X(9) + 24, y0 + 40]], 'f-b2')
    + [6, 8, 10].map((n) => texto(X(n), y0 + 28, 'nota ' + n, {})).join('') + texto(X(9), y0 + 69, 'equilíbrio: média 9', { c: 'm cos', solto: true });
};

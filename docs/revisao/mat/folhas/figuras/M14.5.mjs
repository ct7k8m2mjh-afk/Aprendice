import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'À esquerda, o número de casos: 200 na cidade A e 120 na cidade B. À direita, a prevalência: 2% na cidade A e 6% na cidade B. A ordem se inverte.';
export const alturas = [360, 330, 270];
export const desenho = (H) => {
  const y0 = 25 + 30 * Math.round((H - 95 - 25) / 30), h = y0 - 72, w = 80;
  const g = (cx, nome, a, b, max, ra, rb) => texto(cx, 23, nome, { c: 'm' }) + ret(cx - w - 12, y0 - h * a / max, w, h * a / max, 'f-b1') + ret(cx + 12, y0 - h * b / max, w, h * b / max, 'f-b2')
    + texto(cx - w / 2 - 12, y0 - h * a / max - 10, ra, { c: 'm p', solto: true }) + texto(cx + w / 2 + 12, y0 - h * b / max - 10, rb, { c: 'm cos', solto: true }) + seg(cx - 118, y0, cx + 118, y0, 'f-ax')
    + texto(cx - w / 2 - 12, y0 + 28, 'cidade A', {}) + texto(cx + w / 2 + 12, y0 + 28, 'cidade B', {});
  return g(172, 'casos', 200, 120, 200, '200', '120') + g(468, 'parte da população', 2, 6, 6, '2%', '6%') + texto(172, y0 + 58, 'A tem mais casos', { c: 'p' }) + texto(468, y0 + 58, 'mas a doença é mais comum em B', { c: 'cos' });
};

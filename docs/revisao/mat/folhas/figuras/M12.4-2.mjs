import { texto, seg, ret } from './ferramentas.mjs';
export const desc = 'Um quadrado grande de lado x mais 3, dividido em quatro partes: um quadrado de área x ao quadrado, duas tiras de área 3x e o canto que falta, de área 9.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const L = H - 50, a = L * 0.66, b = L - a, x0 = 92, y0 = 34, cx = x0 + a / 2, cy = y0 + a / 2, dx = x0 + a + b / 2, dy = y0 + a + b / 2, t = (x, y, s, c, an) => texto(x, y + 7, s, { c, a: an, solto: true });
  const q = (x, y, w, h, c) => ret(x, y, w, h, c, 0), X = x0 + L + 44;
  return q(x0, y0, a, a, 'f-tri') + q(x0 + a, y0, b, a, 'f-tri') + q(x0, y0 + a, a, b, 'f-tri') + q(x0 + a, y0 + a, b, b, 'f-tc')
    + seg(x0, y0, x0 + L, y0) + seg(x0, y0 + a, x0 + L, y0 + a) + seg(x0, y0, x0, y0 + L) + seg(x0 + a, y0, x0 + a, y0 + L) + seg(x0 + L, y0, x0 + L, y0 + a) + seg(x0, y0 + L, x0 + a, y0 + L)
    + seg(x0 + L, y0 + a, x0 + L, y0 + L, 'f-pj') + seg(x0 + a, y0 + L, x0 + L, y0 + L, 'f-pj')
    + t(cx, cy, 'x²', 'm semh') + t(dx, cy, '3x', 'm semh') + t(cx, dy, '3x', 'm semh') + t(dx, dy, '9', 'm cos semh')
    + t(cx, y0 - 18, 'x') + t(dx, y0 - 18, '3') + t(x0 - 18, cy, 'x') + t(x0 - 18, dy, '3')
    + t(X, y0 + L * 0.2, 'x² + 6x', 'm', 'start') + t(X, y0 + L * 0.2 + 30, 'é a parte cheia', '', 'start') + t(X, dy - 15, '+ 9', 'm cos', 'start') + t(X, dy + 15, 'fecha o quadrado', 'cos', 'start');
};

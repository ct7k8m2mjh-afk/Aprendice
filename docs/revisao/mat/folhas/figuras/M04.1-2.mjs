import { texto, ret, fracao } from './ferramentas.mjs';
export const desc = 'O x é dividido em 6 pedaços. Meio x são 3 pedaços e um terço de x são 2. Juntos, 5 pedaços valem 10, então cada um vale 2 e o x vale 12.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const cw = 58, x0 = 108, x1 = x0 + 6 * cw + 14, p = 60, a = H >= 330 ? 55 : 25;
  const fila = (j, f) => { let o = ''; for (let k = 0; k < 6; k++) o += ret(x0 + k * cw, a + j * p + 1.5, cw - 4, 27, f(k)); return o; };
  const y = (j) => a + j * p + 22, t = (j, s, c = '') => texto(x1, y(j), s, { c, a: 'start', solto: true });
  const b = a + 3 * p + 58;
  return fila(0, (k) => (k < 3 ? 'f-b1' : 'f-b0')) + fracao(62, a + 15, 'x', '2') + t(0, '3 pedaços')
    + fila(1, (k) => (k < 2 ? 'f-b2' : 'f-b0')) + fracao(62, a + p + 15, 'x', '3') + t(1, '2 pedaços')
    + fila(2, (k) => (k < 3 ? 'f-b1' : k < 5 ? 'f-b2' : 'f-b0')) + texto(62, y(2), 'soma', { solto: true }) + t(2, '5 valem 10', 'm')
    + texto(320, a + 3 * p + 28, 'cada pedaço vale 2, e o x tem 6 pedaços: x = 12', { c: 'm p' });
};

import { texto, ret, fracao } from './ferramentas.mjs';
export const desc = 'O x é dividido em 10 pedaços. Meio x são 5 pedaços e dois quintos de x são 4. Juntos, 9 pedaços valem 18, então cada um vale 2 e o x vale 20.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const n = 10, cw = 36, x0 = 100, x1 = x0 + n * cw + 14, p = 60, a = H >= 330 ? 55 : 25;
  const fila = (j, f) => { let o = ''; for (let k = 0; k < n; k++) o += ret(x0 + k * cw, a + j * p + 1.5, cw - 4, 27, f(k)); return o; };
  const y = (j) => a + j * p + 22, t = (j, s, c = '') => texto(x1, y(j), s, { c, a: 'start', solto: true });
  // cada fração na cor da fileira dela, com a barra junto (a mesma cor das contas do exemplo)
  const fr = (n, d, j, c, v, m = 12) => fracao(62, a + j * p + 15, n, d, { c, m }).replace('stroke-width:1.8', `stroke-width:1.8;stroke:var(--lv-${v})`);
  return fila(0, (k) => (k < 5 ? 'f-b1' : 'f-b0')) + fr('x', '2', 0, 'p', 'sen') + t(0, '5 pedaços', 'p')
    + fila(1, (k) => (k < 4 ? 'f-b2' : 'f-b0')) + fr('2x', '5', 1, 'cos', 'cos', 14) + t(1, '4 pedaços', 'cos')
    + fila(2, (k) => (k < 5 ? 'f-b1' : k < 9 ? 'f-b2' : 'f-b0')) + texto(62, y(2), 'soma', { solto: true }) + t(2, '9 valem 18', 'm')
    + texto(320, a + 3 * p + 28, 'cada pedaço vale 2, e o x tem 10: x = 20', { c: 'm p' });
};

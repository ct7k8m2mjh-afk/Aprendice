import { texto, seg } from './ferramentas.mjs';
import { matriz } from './M15.1.mjs';
export const desc = 'Duas matrizes 3 por 3 com a diagonal principal como espelho. Na simétrica, 5 repete 5, 3 repete 3 e 4 repete 4. Na antissimétrica, 5 vira −5, −3 vira 3, 4 vira −4, e a diagonal é só 0.';
export const alturas = [390, 360, 330, 300, 270, 240];
export const desenho = (H) => {
  const cw = 74, ch = Math.min(82, (H - 60) / 3), y = (H - 3 * ch - 40) / 2 + 40, par = { '0,1': 'sen', '1,0': 'sen', '1,2': 'cos', '2,1': 'cos' };
  const faz = (x, lin, nome) => {
    const m = matriz({ x, y, lin, cw, ch, fs: 27, fundo: (i, j) => (i === j ? 'f-tri' : ''), cor: (i, j) => (i === j ? 'l' : par[`${i},${j}`] || '') });
    const liga = (i, j, k) => { const a = [m.X(j), m.Y(i)], b = [m.X(i), m.Y(j)], q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return seg(...q(k), ...q(1 - k), 'f-pj'); };
    return m.svg.replace(/((?:<rect[^>]*>)+)/, `$1${liga(0, 1, 0.3)}${liga(1, 2, 0.3)}`) + texto(m.X(1), y - 18, nome, { c: 'm', solto: true });
  };
  return faz(52, [[1, 5, 3], [5, 2, 4], [3, 4, 6]], 'simétrica') + faz(346, [[0, 5, '−3'], ['−5', 0, 4], [3, '−4', 0]], 'antissimétrica');
};

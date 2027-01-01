import { texto, seg, ponto, ponta } from './ferramentas.mjs';
import { pontaG } from './M04.4.mjs';
export const desc = 'Três retas dos números. Na primeira, x maior ou igual a 2. Na segunda, todos os números menos o 5. Na terceira, o domínio: a partir do 2, sem o 5.';
export const alturas = [330, 300, 240];
export const desenho = (H) => {
  const d = H >= 330 ? 120 : H >= 300 ? 105 : 90, x0 = 190, x1 = 584, X = (n) => x0 + 28 + n * 48;
  const linha = (y, nome, c) => seg(x0, y, x1, y, 'f-ax') + ponta(x1, y, 0, 'f-setax') + texto(48, y + 7, nome, { c, a: 'start', solto: true });
  const n = (v, y, c = 'm') => texto(X(v), y + 28, String(v), { c });
  const ys = H >= 330 ? [55, 145, 265] : H >= 300 ? [55, 145, 235] : [25, 115, 205];
  let o = linha(ys[0], 'raiz: x ≥ 2', 'm') + seg(X(2), ys[0], x1 - 12, ys[0], 'f-sen') + pontaG(x1 - 8, ys[0]) + ponto(X(2), ys[0], 'f-P', 8) + n(2, ys[0]);
  o += linha(ys[1], 'divisão: x ≠ 5', 'm') + seg(x0 + 12, ys[1], x1 - 12, ys[1], 'f-sen') + pontaG(x0 + 8, ys[1], -1) + pontaG(x1 - 8, ys[1]) + ponto(X(5), ys[1], 'f-esp', 8) + n(5, ys[1]);
  o += [2, 5].map((v) => seg(X(v), ys[v === 2 ? 0 : 1] + 36, X(v), ys[2] - 10, 'f-pj')).join('');
  o += linha(ys[2], 'domínio', 'm p') + seg(X(2), ys[2], x1 - 12, ys[2], 'f-sen') + pontaG(x1 - 8, ys[2]) + ponto(X(2), ys[2], 'f-P', 8) + ponto(X(5), ys[2], 'f-esp', 8) + n(2, ys[2], 'm p') + n(5, ys[2], 'm p');
  return o;
};

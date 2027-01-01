import { texto, seg, ponto, ponta, seta } from './ferramentas.mjs';
export const desc = 'Reta dos números: o −3 e o 3 estão à mesma distância do zero, 3. Embaixo, |2x − 1| = 5: o de dentro pode ser −5 ou 5.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const y1 = 85, y2 = H >= 330 ? 265 : H >= 300 ? 235 : 205, X = (n) => 320 + 44 * n;
  const reta = (y) => seg(50, y, 590, y, 'f-ax') + ponta(590, y, 0, 'f-setax') + seg(X(0), y - 7, X(0), y + 7, 'f-r') + texto(X(0), y + 28, '0', { c: 'm' });
  const dist = (y, n, nome) => seta(X(0) - 4, y - 24, X(-n), y - 24, 'f-cos').replace('f-cos', 'f-arco') + seta(X(0) + 4, y - 24, X(n), y - 24) + texto(X(-n / 2), y - 34, nome, { c: 'm p', solto: true }) + texto(X(n / 2), y - 34, nome, { c: 'm p', solto: true }) + ponto(X(-n), y, 'f-P', 8) + ponto(X(n), y, 'f-P', 8) + texto(X(-n), y + 28, '−' + n, { c: 'm' }) + texto(X(n), y + 28, String(n), { c: 'm' });
  let o = reta(y1) + dist(y1, 3, '3') + texto(X(4.3), y1 - 32, '|−3| = |3| = 3', { a: 'start' }).replace('text-anchor="start"', 'text-anchor="start"');
  o += reta(y2) + dist(y2, 5, '5');
  return o + texto(X(0), y2 + 58, 'o 2x − 1, de dentro, é −5 ou 5', { c: 'm' });
};

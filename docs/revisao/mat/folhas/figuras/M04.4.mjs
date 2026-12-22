import { texto, seg, ponto, ponta, caminho } from './ferramentas.mjs';
export const desc = 'Reta dos números: 2 é menor que 4. Multiplicados por −1, eles vão para o outro lado do zero, e −2 é maior que −4. Embaixo, a resposta x maior que −3, com bolinha aberta no −3.';
export const alturas = [360, 330, 300];
const X = (n) => 320 + 50 * n;
/** ponta de seta larga, para o fim do traço grosso */
export const pontaG = (x, y, d = 1) => `<polygon class="f-seta" points="${x + 12 * d},${y} ${x - 4 * d},${y - 9} ${x - 4 * d},${y + 9}"/>`;
const reta = (y) => seg(50, y, 590, y, 'f-ax') + ponta(590, y, 0, 'f-setax');
const marca = (n, y, c = '') => seg(X(n), y - 6, X(n), y + 6, 'f-ax') + texto(X(n), y + 28, String(n).replace('-', '−'), { c });
export const desenho = (H) => {
  const y1 = H >= 360 ? 145 : 115, y2 = y1 + (H >= 330 ? 150 : 120), k = y1 - 35;
  // o espelho no zero: cada número vai para o outro lado
  const pulo = (n, alt) => { return caminho(`M${X(n)} ${y1 - 10}C${X(n)} ${y1 - alt * 1.33} ${X(-n)} ${y1 - alt * 1.33} ${X(-n)} ${y1 - 16}`, 'f-arco') + ponta(X(-n), y1 - 17, -90); };
  let o = reta(y1) + pulo(4, k) + pulo(2, k * 0.45) + marca(0, y1, 'l');
  o += [2, 4].map((n) => ponto(X(n), y1, 'f-P', 8) + marca(n, y1, 'm sen') + ponto(X(-n), y1, 'f-b2', 8) + marca(-n, y1, 'm cos')).join('');
  o += texto(X(0), y1 - k * 0.66, 'vezes −1', { c: 'p', solto: true }) + texto(X(3), y1 + 58, '2 < 4', { c: 'm sen' }) + texto(X(-3), y1 + 58, '−2 > −4', { c: 'm cos' }) + texto(X(0), y1 + 58, 'vira', { c: 'l' });
  // a resposta do exemplo
  o += reta(y2) + seg(X(-3), y2, 576, y2, 'f-sen') + pontaG(580, y2) + ponto(X(-3), y2, 'f-esp', 8) + texto(X(-3), y2 + 28, '−3', { c: 'm' }) + texto(X(0), y2 + 28, '0', { c: 'l' }) + seg(X(0), y2 - 6, X(0), y2 + 6, 'f-ax');
  return o + texto(X(3), y2 + 28, 'x > −3', { c: 'm sen' });
};

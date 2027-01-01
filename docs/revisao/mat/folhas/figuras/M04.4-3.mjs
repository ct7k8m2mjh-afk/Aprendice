import { seg, ponto, ponta, area, texto as nomeia } from './ferramentas.mjs';
import { pontaG } from './M04.4.mjs';
export const desc = 'Quadro de sinais: x − 3 é negativo antes de 3; x + 1 é negativo antes de −1. A divisão é positiva antes de −1 e depois de 3. Na reta, bolinha aberta em −1 e fechada em 3.';
export const alturas = [330, 300, 270, 210];
const texto = (x, y, s, o = {}) => nomeia(x, y, s, { solto: true, ...o });
const grande = (x, y, s, c) => `<text class="f-t t-m t-${c}" style="font-size:28px" x="${x.toFixed(1)}" y="${y}" text-anchor="middle">${s}</text>`;
/**
 * Quadro de sinais com a reta embaixo. linhas: [nome, posição da raiz na lista]; raizes: [número, 'aberta' | 'fechada'];
 * total: [nome da última linha, sinais]. As colunas com + na última linha ficam pintadas.
 */
export const quadro = ({ H, linhas, raizes, total }) => {
  const n = linhas.length + 1, alt = H >= 60 * n + 120 ? 60 : 30 * Math.floor((H - 90) / n / 30) || 30, x0 = 176, x1 = 596, c = (x1 - x0) / (raizes.length + 1), y0 = 25, yf = y0 + alt * n;
  const X = (i) => x0 + c * (i + 1), meio = (i) => x0 + c * (i + 0.5), yt = (j) => y0 + alt * j + alt / 2 + (alt > 30 ? 7 : 8);
  const sinal = (s, i, j) => grande(meio(i), yt(j) + (s === '+' ? 3 : 2), s, (s === '+' ? 'sen' : 'cos') + (alt === 30 || (j === n - 1 && s === '+') ? ' t-semh' : ''));
  let o = total[1].map((s, i) => (s === '+' ? area([[x0 + c * i, y0 + alt * (n - 1)], [x0 + c * (i + 1), y0 + alt * (n - 1)], [x0 + c * (i + 1), yf], [x0 + c * i, yf]], 'f-tri') : '')).join('');
  for (let j = 0; j <= n; j++) o += seg(44, y0 + alt * j, x1, y0 + alt * j, j === n - 1 ? 'f-r' : 'f-ax');
  o += seg(x0, y0, x0, yf, 'f-ax');
  linhas.forEach(([nome, r], j) => { o += texto(56, yt(j), nome, { c: 'm', a: 'start' }); for (let i = 0; i <= raizes.length; i++) o += sinal(i > r ? '+' : '−', i, j); });
  o += texto(56, yt(n - 1), total[0], { c: 'm', a: 'start' }) + total[1].map((s, i) => sinal(s, i, n - 1)).join('');
  // a reta com a resposta
  const y = yf + (H - yf >= 120 ? 60 : 30);
  raizes.forEach(([v], i) => { o += seg(X(i), y0, X(i), y, 'f-pj'); });
  o += seg(x0, y, x1, y, 'f-ax') + total[1].map((s, i) => (s === '+' ? seg(x0 + c * i + (i ? 0 : 8), y, x0 + c * (i + 1) - (i === raizes.length ? 10 : 0), y, 'f-sen') : '')).join('');
  if (total[1][0] === '+') o += pontaG(x0 + 6, y, -1);
  o += total[1].at(-1) === '+' ? pontaG(x1 - 4, y) : ponta(x1 - 2, y, 0, 'f-setax');
  raizes.forEach(([v, b], i) => { o += ponto(X(i), y, b === 'aberta' ? 'f-esp' : 'f-P', 8) + texto(X(i), y + 28, String(v).replace('-', '−'), { c: 'm' }); });
  return o + texto(56, y + 7, 'resposta', { c: 'p', a: 'start' });
};
export const desenho = (H) => quadro({ H, linhas: [['x − 3', 1], ['x + 1', 0]], raizes: [[-1, 'aberta'], [3, 'fechada']], total: ['divisão', ['+', '−', '+']] });

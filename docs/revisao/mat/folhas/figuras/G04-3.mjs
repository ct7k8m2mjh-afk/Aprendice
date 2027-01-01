import { texto, caminho } from './ferramentas.mjs';
export const desc = 'Cubo de lado a mais b, igual à soma dos blocos em que ele se divide: 1 bloco a³, 3 blocos a²b, 3 blocos ab² e 1 bloco b³.';
export const alturas = [330, 270];
const f1 = (n) => (Math.round(n * 10) / 10).toString();
const K = 0.42; // quanto o fundo anda para a direita e para cima
const poli = (ps, c) => `<polygon class="${c}" points="${ps.map(([x, y]) => f1(x) + ',' + f1(y)).join(' ')}"/>` + caminho('M' + ps.map(([x, y]) => f1(x) + ' ' + f1(y)).join('L') + 'Z', 'f-r');
/** as três faces de um bloco que começa em (u, v, z) e mede w × h × d; (x, y) é o canto de baixo da frente */
const P = (x, y) => (u, v, z) => [x + u + K * z, y - v - K * z];
const frente = (p, u, v, w, h, c) => poli([p(u, v, 0), p(u + w, v, 0), p(u + w, v + h, 0), p(u, v + h, 0)], c);
const topo = (p, u, z, w, d, alt, c) => poli([p(u, alt, z), p(u + w, alt, z), p(u + w, alt, z + d), p(u, alt, z + d)], c);
const lado = (p, v, z, h, d, larg, c) => poli([p(larg, v, z), p(larg, v, z + d), p(larg, v + h, z + d), p(larg, v + h, z)], c);
const bloco = (x, y, w, h, d, c) => { const p = P(x, y); return frente(p, 0, 0, w, h, c) + topo(p, 0, 0, w, d, h, c) + lado(p, 0, 0, h, d, w, c); };
export const desenho = (H) => {
  const g = H >= 330, e = g ? 1 : 0.78, a = 84 * e, b = 42 * e, s = a + b, y1 = g ? 145 : 115, y2 = g ? 295 : 235;
  const x = 52, y = g ? 235 : 175, p = P(x, y), cor = (n) => (n === 3 || n === 0 ? 'f-tri' : 'f-tc');
  // o cubo inteiro: cada pedaço da face tem a cor do bloco de que faz parte (n = quantos lados "a" ele tem)
  let o = '';
  [[0, a, 1], [a, b, 0]].forEach(([u, w, i]) => [[0, a, 1], [a, b, 0]].forEach(([v, h, j]) => {
    o += frente(p, u, v, w, h, cor(i + j + 1)) + topo(p, u, v, w, h, s, cor(i + j)) + lado(p, u, v, w, h, s, cor(i + j));
  }));
  o += texto(x + a / 2, y + 28, 'a', { c: 'm' }) + texto(x + a + b / 2, y + 28, 'b', { c: 'm' }) + texto(x + s + K * s + 34, y - s / 2 - 10, '=', { c: 'm' });
  const c1 = 318, c2 = 470, nome = (cx, cy, n, t, c) => texto(cx, cy + 28, n + (n > 1 ? ' blocos ' : ' bloco ') + t, { c: 'm ' + c, a: 'start' });
  o += bloco(c1, y1, a, a, a, 'f-tri') + nome(c1 - 4, y1, 1, 'a³', 'p') + bloco(c2, y1, a, a, b, 'f-tc') + nome(c2 - 14, y1, 3, 'a²b', 'cos');
  o += bloco(c1, y2, a, b, b, 'f-tc') + nome(c1 - 12, y2, 3, 'ab²', 'cos') + bloco(c2, y2, b, b, b, 'f-tri') + nome(c2 - 14, y2, 1, 'b³', 'p');
  return o;
};

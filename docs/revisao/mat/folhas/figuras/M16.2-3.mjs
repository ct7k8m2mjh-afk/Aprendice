import { texto, seg, area, ponto, arco, plano, fracao } from './ferramentas.mjs';
export const desc = 'Plano dos complexos com o ponto 1 + raiz de 3 vezes i. A distância até a origem é o módulo, 2, e o ângulo com o eixo real é 60 graus. A parte real, 1, fica no eixo deitado; a imaginária, raiz de 3, em pé. Ao lado, o cosseno e o seno de 30, 45 e 60 graus.';
export const alturas = [330, 300];
const raiz = (x, y, n, c, a = 0) => `<text class="f-t t-m ${c}" x="${x}" y="${y}" text-anchor="start">${n}</text><path class="${c === 't-sen' ? 'f-sen' : 'f-r'}" style="fill:none;stroke-width:2" d="M${x - 14} ${y - 6}l4 -3l5 10l6 -23h${13 + a}"/>`;
export const desenho = (H) => {
  const u = (H - 95) / 1.78, x0 = 190, p = plano({ x0, y0: H - 65, ex: u, ey: u, de: -0.55, ate: Math.min(3, 390 / u), baixo: -0.25, cima: 2.02, nx: '', ny: '' }), y0 = p.Y(0), P = [p.X(1), p.Y(Math.sqrt(3))];
  let o = area([[x0, y0], [P[0], y0], P]) + p.eixos.replace(/<text[^>]*><\/text>/g, '') + seg(x0, y0, P[0], y0, 'f-cos') + seg(P[0], y0, P[0], P[1], 'f-sen') + seg(x0, y0, ...P, 'f-r') + arco(x0, y0, 46, 0, 60) + ponto(...P, 'f-P', 8);
  o += texto(x0 + 60, y0 - 16, '60°', { c: 'm semh', a: 'start', solto: true }) + texto((x0 + P[0]) / 2 - 16, (y0 + P[1]) / 2 - 4, 'r = 2', { c: 'm', a: 'end', solto: true }) + texto((x0 + P[0]) / 2, y0 + 28, 'a = 1', { c: 'm cos', solto: true });
  o += texto(P[0] + 14, (y0 + P[1]) / 2 + 8, 'b =', { c: 'm sen', a: 'start', solto: true }) + raiz(P[0] + 66, (y0 + P[1]) / 2 + 8, '3', 't-sen');
  o += texto(P[0] + 16, P[1] + 7, 'z = 1 +', { c: 'm p', a: 'start', solto: true }) + raiz(P[0] + 97, P[1] + 7, '3', 't-p').replace('class="f-r"', 'class="f-sen"') + texto(P[0] + 115, P[1] + 7, '· i', { c: 'm p', a: 'start', solto: true });
  // os ângulos para reconhecer, no espaço à direita
  const yt = H >= 330 ? 78 : 66, pl = H >= 330 ? 53 : 48, tx = [452, 516, 574];
  o += texto(tx[0], yt, 'θ', { c: 'm', solto: true }) + texto(tx[1], yt, 'cos', { c: 'm cos', solto: true }) + texto(tx[2], yt, 'sen', { c: 'm sen', solto: true });
  [['30°', '√3', '1'], ['45°', '√2', '√2'], ['60°', '1', '√3']].forEach(([g, c, v], i) => { const y = yt + 33 + pl * i; o += texto(tx[0], y + 6, g, { c: i === 2 ? 'm' : '', solto: true }) + fracao(tx[1], y, c, '2', {}) + fracao(tx[2], y, v, '2', {}); if (i) o += seg(432, y - pl / 2 - 1, 594, y - pl / 2 - 1, 'f-ax').replace('class="f-ax"', 'class="f-ax" style="stroke-width:1;opacity:.5"'); });
  return o + texto(p.X(Math.min(3, 390 / u)), y0 + 28, 'eixo real', { c: 'l', a: 'end', solto: true }) + texto(x0 - 12, p.Y(2.02) + 12, 'eixo imaginário', { c: 'l', a: 'end', solto: true });
};

import { texto, seg, ponto, area, plano } from './ferramentas.mjs';
export const desc = 'Receita e custo no mesmo gráfico. A receita, 30x, sai do zero; o custo, 10x + 40, sai de 40 reais. As duas linhas se cruzam em 2 peças, com 60 reais. Antes do cruzamento o custo está acima: prejuízo. Depois, a receita está acima: lucro. Com 5 peças, a receita é 150 e o custo é 90: a distância entre elas é 60.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const y0 = H - 35, ey = (y0 - 40) / 162, p = plano({ x0: 108, y0, ex: 77, ey, de: -0.25, ate: 5.75, baixo: -4, cima: (y0 - 12) / ey, nx: 'peças', ny: 'reais' }), X = p.X, Y = p.Y, r = (x) => 30 * x, c = (x) => 10 * x + 40;
  let o = area([[X(0), Y(0)], [X(0), Y(40)], [X(2), Y(60)]], 'f-tc') + area([[X(2), Y(60)], [X(5), Y(150)], [X(5), Y(90)]], 'f-tri') + p.eixos;
  o += seg(X(2), Y(0), X(2), Y(60), 'f-pj') + seg(X(0), Y(60), X(2), Y(60), 'f-pj') + seg(X(5), Y(0), X(5), Y(90), 'f-pj') + seg(X(0), Y(150), X(5), Y(150), 'f-pj') + seg(X(0), Y(90), X(5), Y(90), 'f-pj');
  o += seg(X(0), Y(c(0)), X(5.4), Y(c(5.4)), 'f-cos') + seg(X(0), Y(0), X(5.35), Y(r(5.35)), 'f-sen') + seg(X(5), Y(90), X(5), Y(150), 'f-r');
  o += ponto(X(2), Y(60), 'f-A', 8) + ponto(X(5), Y(150)) + ponto(X(5), Y(90), 'f-b2') + p.marcaX(2, '2', { c: 'm' }) + p.marcaX(5, '5', { c: 'm' });
  o += [40, 60, 90, 150].map((y) => p.marcaY(y, String(y), y === 150 ? { c: 'sen' } : y === 90 ? { c: 'cos' } : {})).join('');
  o += texto(X(5) + 12, Y(120) + 7, '60', { c: 'm', a: 'start', solto: true }) + texto(X(4.36), Y(107) + 6, 'lucro', { c: 'm p semh', solto: true });
  o += texto(X(4.15) - 12, Y(r(4.15)) - 4, 'receita', { c: 'm sen', a: 'end', solto: true }) + texto(X(5.4) + 8, Y(c(5.4)) + 5, 'custo', { c: 'm cos', a: 'start', solto: true });
  return o + texto(X(2) + 14, Y(60) + 26, 'aqui são iguais', { a: 'start', solto: true }) + texto(X(0) + 14, Y(60) - 12, 'prejuízo', { c: 'm cos', a: 'start', solto: true });
};

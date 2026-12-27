import { texto, seg, circulo, ret, ponta } from './ferramentas.mjs';
export const desc = 'Gráfico de colunas da cantina na segunda-feira, com quatro marcas. 1: o título. 2: o eixo em pé, em unidades vendidas. 3: a legenda, azul para manhã e terracota para tarde. 4: a linha dos preços. Suco: 30 de manhã e 40 à tarde, a 4 reais. Salgado: 20 e 30, a 7 reais. Fruta: 10 e 20, a 3 reais.';
export const alturas = [390, 330, 270];
export const dados = [['suco', 30, 40, 4], ['salgado', 20, 30, 7], ['fruta', 10, 20, 3]];
const marca = (x, y, n) => circulo(x, y, 13, 'f-b1') + `<text class="f-t t-semh" style="font-size:16px;font-weight:700;fill:var(--folha)" x="${x}" y="${y + 5.5}" text-anchor="middle">${n}</text>`;
export const desenho = (H) => {
  const u = H >= 390 ? 60 : H >= 330 ? 45 : 30, topo = 85, y0 = topo + 4 * u, x0 = 116, Y = (v) => y0 - v * u / 10, larg = 46, cx = (i) => 220 + i * 150;
  let o = marca(57, 17, 1) + texto(80, 23, 'Vendas da cantina na segunda-feira', { c: 'm', a: 'start' });
  o += marca(57, 47, 2) + texto(80, 53, 'unidades vendidas', { a: 'start' });
  o += marca(330, 47, 3) + ret(353, 39, 16, 16, 'f-b1', 3) + texto(376, 53, 'manhã', { a: 'start' }) + ret(452, 39, 16, 16, 'f-b2', 3) + texto(475, 53, 'tarde', { a: 'start' });
  for (const v of [0, 10, 20, 30, 40]) o += (v ? seg(x0, Y(v), 596, Y(v), 'f-pj').replace('class="f-pj"', 'class="f-pj" style="stroke-width:1.2;opacity:.55"') : '') + texto(x0 - 12, Y(v) + 6, String(v), { c: 'l', a: 'end', solto: true });
  dados.forEach(([, m, t], i) => { o += ret(cx(i) - larg - 2, Y(m), larg, y0 - Y(m), 'f-b1', 3) + ret(cx(i) + 2, Y(t), larg, y0 - Y(t), 'f-b2', 3); });
  o += seg(x0, y0, x0, topo - 12, 'f-ax') + seg(x0, y0, 596, y0, 'f-ax');
  dados.forEach(([n, , , p], i) => { o += texto(cx(i), y0 + 28, n, { c: 'm' }) + texto(cx(i), y0 + 58, p + ' reais', { c: 'm' }); });
  return o + marca(57, y0 + 52, 4) + texto(80, y0 + 58, 'preço', { a: 'start' });
};

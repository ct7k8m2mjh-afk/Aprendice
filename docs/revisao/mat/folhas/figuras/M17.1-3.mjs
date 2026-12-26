import { texto } from './ferramentas.mjs';
export const desc = 'Quatro lugares em fila, com Bia dois lugares depois de Ana. Caso 1: Ana, Caio, Bia e Davi; serve. Caso 2: Ana no segundo lugar e Bia no quarto; o primeiro lugar não pode ser nem de Caio nem de Davi, e o caso não serve.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const x0 = 50, cw = 100, h = H >= 300 ? 54 : 44, y1 = H >= 330 ? 85 : 55, y2 = y1 + h + (H >= 360 ? 111 : H >= 330 ? 96 : H >= 270 ? 90 : 76), g = 10, xt = x0 + 4 * (cw + g) + 14;
  const caixa = (i, y, t, tom, cor, ct) => `<rect class="${tom}" style="stroke:var(${cor});stroke-width:1.8" x="${x0 + i * (cw + g)}" y="${y}" width="${cw}" height="${h}" rx="5"/>` + (t ? texto(x0 + i * (cw + g) + cw / 2, y + h / 2 + 7, t, { c: ct + ' semh', solto: true }) : '');
  const linha = (y, nomes, tom, cor, ct, tit, res, nota) => nomes.map(([t, forte], i) => texto(x0 + i * (cw + g) + cw / 2, y - 11, (i + 1) + '.º', { c: 'l', solto: true }) + caixa(i, y, t, forte ? tom : 'f-b0', cor, forte ? 'm' : t === '?' ? 'm ' + ct : '')).join('')
    + texto(xt, y + h / 2 - 5, tit, { c: 'm ' + ct, a: 'start', solto: true }) + texto(xt, y + h / 2 + 19, res, { c: ct, a: 'start', solto: true }) + texto(x0, y + h + 26, nota, { c: ct, a: 'start', solto: true });
  return linha(y1, [['Ana', 1], ['Caio', 0], ['Bia', 1], ['Davi', 0]], 'f-tri', '--lv-p', 'p', 'caso 1', 'serve', 'Caio não está na ponta, e Davi não é o 1.º')
    + linha(y2, [['?', 0], ['Ana', 1], ['', 0], ['Bia', 1]], 'f-tc', '--lv-cos', 'cos', 'caso 2', 'não serve', 'o 1.º lugar não pode ser de Caio nem de Davi');
};

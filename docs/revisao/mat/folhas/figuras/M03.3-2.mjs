import { texto } from './ferramentas.mjs';
export const desc = 'Um capital de 100 reais em barras. No começo, 1 pedaço. Quando dobra, são 2 pedaços, e 1 deles é de juros. Quando triplica, são 3 pedaços, e 2 deles são de juros: 200 reais.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const x0 = 50, cw = 116, h = H >= 300 ? 45 : 38, passo = H >= 330 ? 105 : H >= 300 ? 96 : H >= 270 ? 88 : 78, y0 = H >= 270 ? 40 : 34, xt = x0 + 3 * cw + 24;
  const linha = (k, tit, juros, vezes) => { const y = y0 + (k - 1) * passo; let o = texto(x0, y - 14, tit, { c: 'm', a: 'start', solto: true });
    for (let i = 0; i < k; i++) o += `<rect class="${i ? 'f-tc' : 'f-tri'}" style="stroke:var(${i ? '--lv-cos' : '--lv-p'});stroke-width:1.8" x="${x0 + i * cw}" y="${y}" width="${cw}" height="${h}" rx="4"/>` + texto(x0 + i * cw + cw / 2, y + h / 2 + 6, '100', { c: 'semh', solto: true });
    return o + (juros ? texto(xt, y + h / 2 - 5, juros, { c: 'm cos', a: 'start', solto: true }) + texto(xt, y + h / 2 + 19, vezes, { c: 'l', a: 'start', solto: true }) : ''); };
  return linha(1, 'começo: 100', '', '') + linha(2, 'dobrou: 200', 'juros: 100', '1 vez o capital') + linha(3, 'triplicou: 300', 'juros: 200', '2 vezes o capital');
};

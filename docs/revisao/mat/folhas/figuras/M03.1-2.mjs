import { texto, caminho, seg } from './ferramentas.mjs';
export const desc = 'O custo de 80 reais são 4 pedaços de 20. A venda de 100 reais são 5 pedaços de 20, e o pedaço a mais é o lucro.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const cw = 108, x0 = 50, h = 45, y1 = H >= 300 ? 70 : 40, y2 = y1 + (H >= 330 ? 120 : 90), x = (k) => x0 + k * cw;
  const barra = (y, n, tit, c = 'm') => { let o = texto(x0, y - 17, tit, { c, a: 'start', solto: true });
    for (let k = 0; k < n; k++) o += `<rect class="${k < 4 ? 'f-tri' : 'f-tc'}" style="stroke:var(${k < 4 ? '--lv-p' : '--lv-cos'});stroke-width:1.8" x="${x(k)}" y="${y}" width="${cw}" height="${h}" rx="4"/>` + texto(x(k) + cw / 2, y + 29, '20', { c: 'semh', solto: true });
    return o; };
  const b = y2 + h;
  return barra(y1, 4, 'custo: 80 reais', 'm sen') + barra(y2, 5, 'venda: 100 reais') + texto(x(4.5), y2 - 17, 'lucro: 20', { c: 'm cos', solto: true }) + seg(x(4), y1 + h + 4, x(4), y2 - 4, 'f-pj')
    + texto(x0, b + 38, 'o lucro é 1 pedaço para 4 do custo: 25% do custo', { c: 'p', a: 'start' }) + texto(x0, b + 68, 'e 1 pedaço dos 5 da venda: 20% da venda', { a: 'start', c: 'l' });
};

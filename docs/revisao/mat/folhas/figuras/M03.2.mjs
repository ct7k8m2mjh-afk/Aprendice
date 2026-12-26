import { texto } from './ferramentas.mjs';
export const desc = 'O preço é 100 por cento. Com aumento de 20 por cento, fica 120 por cento, fator 1,20. Com desconto de 20 por cento, fica 80 por cento, fator 0,80.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const e = 3.4, x0 = 44, h = H >= 300 ? 45 : 35, p = H >= 330 ? 105 : H >= 300 ? 90 : H >= 270 ? 80 : 74, y0 = H >= 360 ? 70 : 40;
  const cx = (x, w, y, tom, cor, t, tr) => `<rect class="${tom}" style="stroke:var(${cor});stroke-width:1.8${tr ? ';stroke-dasharray:5 5' : ''}" x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="4"/>` + texto(x + w / 2, y + h / 2 + 6, t, { c: 'semh', solto: true });
  const tit = (y, s, c = 'm') => texto(x0, y - 13, s, { c, a: 'start', solto: true });
  const fat = (y, s, c) => texto(x0 + 120 * e + 28, y + h / 2 + 7, s, { c: 'm ' + c, a: 'start', solto: true });
  const [a, b, c] = [y0, y0 + p, y0 + 2 * p];
  return tit(a, 'preço de hoje') + cx(x0, 100 * e, a, 'f-tri', '--lv-p', '100%') + fat(a, 'vezes 1', 'l')
    + tit(b, 'aumento de 20%') + cx(x0, 100 * e, b, 'f-tri', '--lv-p', '100%') + cx(x0 + 100 * e, 20 * e, b, 'f-tc', '--lv-cos', '+20%') + fat(b, 'vezes 1,20', 'cos')
    + tit(c, 'desconto de 20%') + cx(x0, 80 * e, c, 'f-tri', '--lv-p', '80%') + cx(x0 + 80 * e, 20 * e, c, 'f-b0', '--lapis', '−20%', true) + fat(c, 'vezes 0,80', 'p');
};

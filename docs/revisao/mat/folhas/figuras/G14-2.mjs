import { texto, seg, area, arco, ponto } from './ferramentas.mjs';
export const desc = 'Em cima, palitos de 2, 3 e 6: os de 2 e 3 giram e não se encontram, porque juntos medem 5. Embaixo, palitos de 4, 3 e 6: os de 4 e 3 se encontram e fecham o triângulo.';
export const alturas = [390, 360, 330, 300];
const rad = (g) => g * Math.PI / 180;
/** a conta ao lado, com o maior lado em terracota, como no desenho */
const soma = (x, y, a, sinal) => texto(x, y, '#', { c: 'm', a: 'start' }).replace('#', `${a} + 3 ${sinal} <tspan style="fill:var(--lv-cos)">6</tspan>`);
export const desenho = (H) => {
  const u = 57, x0 = 48, x1 = x0 + 6 * u, y1 = 115, y2 = H >= 360 ? 325 : H >= 330 ? 295 : 265, xt = 432;
  const ga = 38, gb = 30, P = [x0 + 2 * u * Math.cos(rad(ga)), y1 - 2 * u * Math.sin(rad(ga))], Q = [x1 - 3 * u * Math.cos(rad(gb)), y1 - 3 * u * Math.sin(rad(gb))];
  const cx = (16 + 36 - 9) / 12, C = [x0 + cx * u, y2 - Math.sqrt(16 - cx * cx) * u];
  return arco(x0, y1, 2 * u, 0, ga, 'f-pj') + arco(x1, y1, 3 * u, 180, 180 - gb, 'f-pj')
    + seg(x0, y1, x1, y1, 'f-cos') + seg(x0, y1, ...P, 'f-sen') + seg(x1, y1, ...Q, 'f-sen')
    + texto((x0 + P[0]) / 2 - 12, (y1 + P[1]) / 2 - 8, '2', { c: 'm sen', solto: true, a: 'end' }) + texto((x1 + Q[0]) / 2 + 10, (y1 + Q[1]) / 2 - 10, '3', { c: 'm sen', solto: true, a: 'start' }) + texto((x0 + x1) / 2, y1 + 28, '6', { c: 'm cos' })
    + soma(xt, y1 - 32, 2, '&lt;') + texto(xt, y1 - 2, 'não fecha', { a: 'start' })
    + area([[x0, y2], [x1, y2], C]) + seg(x0, y2, x1, y2, 'f-cos') + seg(x0, y2, ...C, 'f-sen') + seg(x1, y2, ...C, 'f-sen')
    + texto((x0 + C[0]) / 2 - 10, (y2 + C[1]) / 2 - 10, '4', { c: 'm sen', solto: true, a: 'end' }) + texto((x1 + C[0]) / 2 + 12, (y2 + C[1]) / 2 - 8, '3', { c: 'm sen', solto: true, a: 'start' }) + texto((x0 + x1) / 2, y2 + 28, '6', { c: 'm cos' })
    + soma(xt, y2 - 32, 4, '>') + texto(xt, y2 - 2, 'fecha', { a: 'start' });
};

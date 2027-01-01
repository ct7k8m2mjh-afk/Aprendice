import { texto, caminho } from './ferramentas.mjs';
export const desc = '2 ao cubo é igual a 8, em cima, ligado a logaritmo de 8 na base 2 igual a 3, embaixo. O expoente 3 vira o resultado do logaritmo; o 8 vira o número de dentro; o 2 continua sendo a base.';
export const alturas = [360, 330, 300, 270];
// na janela baixa o título da página é menor: a conta desce junto (--conta, folha.css), para ele continuar sendo a maior letra
const g = (x, y, s, c = '', t = 56, a = 'middle') => `<text class="f-t t-m${c}" style="font-size:calc(${t}px*var(--conta,1))" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
export const desenho = (H) => {
  const ya = 96 + (H - 270) / 6, yb = H - 60, m = (ya + yb) / 2;
  const liga = (x1, y1, x2, y2, c, st = '') => caminho(`M${x1} ${y1}C${x1} ${y1 + (y2 - y1) * .55} ${x2} ${y2 - (y2 - y1) * .55} ${x2} ${y2}`, c).replace('fill:none', 'fill:none;' + st);
  let o = liga(214, ya + 12, 250, yb - 16, 'f-r', 'stroke-width:2') + liga(248, ya - 14, 470, yb - 46, 'f-cos', 'stroke-width:3') + liga(410, ya + 12, 336, yb - 46, 'f-arco');
  o += g(214, ya, '2') + g(246, ya - 24, '3', ' t-cos', 38) + g(326, ya, '=') + g(410, ya, '8', ' t-p');
  o += g(238, yb, 'log', '', 56, 'end') + g(250, yb + 14, '2', '', 34) + g(336, yb, '8', ' t-p') + g(402, yb, '=') + g(470, yb, '3', ' t-cos');
  o += texto(180, ya - 2, 'base', { c: 'l', a: 'end', solto: true }) + texto(246, ya - 62, 'expoente', { c: 'cos', solto: true }) + texto(438, ya - 2, 'resultado', { c: 'p', a: 'start', solto: true });
  o += texto(250, yb + 42, 'base', { c: 'l', solto: true }) + texto(350, yb + 42, 'logaritmando', { c: 'p', solto: true }) + texto(478, yb + 42, 'logaritmo', { c: 'cos', solto: true });
  return o;
};

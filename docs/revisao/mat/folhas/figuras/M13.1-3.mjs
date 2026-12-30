import { texto, caminho, circulo } from './ferramentas.mjs';
export const desc = 'Os números de 3 a 9 em fila, com um arco entre cada um e o próximo. São 6 arcos, os intervalos, e 7 números, porque o 3, o primeiro, também conta.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  // cy: o meio dos números; sobe: a altura dos arcos; X vai de 44 a 596, contando o raio
  const r = 25, [cy, sobe] = { 300: [175, 46], 270: [145, 40], 240: [130, 34], 210: [115, 28] }[H], X = (i) => 320 + (i - 3) * 83.7, topo = cy - r - 5, n = (x) => x.toFixed(1);
  const arcoI = (i) => caminho(`M${n(X(i) + 6)} ${topo}C${n(X(i) + 18)} ${n(topo - sobe * 4 / 3)} ${n(X(i + 1) - 18)} ${n(topo - sobe * 4 / 3)} ${n(X(i + 1) - 6)} ${topo}`, 'f-cos').replace('fill:none', 'fill:none;stroke-width:3') + texto(X(i) + 41.8, topo - sobe - 8, String(i + 1), { c: 'cos', solto: true });
  const num = (i) => circulo(X(i), cy, r, i ? 'f-tri' : 'f-b1') + `<text class="f-t t-m t-semh" style="fill:var(${i ? '--tinta' : '--folha'})" x="${n(X(i))}" y="${cy + 8}" text-anchor="middle">${i + 3}</text>`;
  return texto(320, 23, '9 − 3 = 6 intervalos', { c: 'm cos' }) + [0, 1, 2, 3, 4, 5].map(arcoI).join('') + [0, 1, 2, 3, 4, 5, 6].map(num).join('')
    + texto(X(0) - r, H - (H >= 270 ? 67 : 37), 'O 3 também conta: + 1', { c: 'p', a: 'start' }) + texto(320, H - 7, '9 − 3 + 1 = 7 números', { c: 'm' }).replace('9 − 3 + 1', '<tspan style="fill:var(--lv-cos)">9 − 3</tspan> + <tspan style="fill:var(--lv-sen)">1</tspan>');
};

import { texto, seg, ret, PA } from './ferramentas.mjs';
export const desc = 'Quatro colunas, de alturas 2, 5, 8 e 11. A primeira só tem o 2. As outras têm o 2 e mais um, dois e três blocos de 3: a razão entra uma vez a menos que a posição.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const y0 = 25 + PA * Math.floor((H - 85) / PA), u = (y0 - 34) / 11, lw = 92, X = (i) => 72 + i * 132;
  const claro = (x, y, s) => `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  let o = '';
  [2, 5, 8, 11].forEach((n, i) => {
    const x = X(i), m = x + lw / 2;
    o += ret(x, y0 - 2 * u, lw, 2 * u - 1, 'f-b1', 4) + claro(m, y0 - u + 7, '2');
    for (let k = 0; k < i; k++) o += ret(x, y0 - (5 + 3 * k) * u, lw, 3 * u - 3, 'f-b2', 4) + claro(m, y0 - (3.5 + 3 * k) * u + 6, '+ 3');
    o += texto(m, y0 - n * u - 9, n, { c: 'm', solto: true }) + `<text class="f-t t-m${i ? '' : ' t-sen'}" x="${m}" y="${y0 + 28}" text-anchor="middle">a<tspan dy="6" style="font-size:14px">${i + 1}</tspan></text>`;
    o += texto(m, y0 + 58, ['nenhuma razão', '1 razão', '2 razões', '3 razões'][i], { c: i ? 'cos' : 'l' });
  });
  return seg(56, y0, 576, y0, 'f-ax') + o;
};

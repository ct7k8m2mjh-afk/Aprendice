import { texto, seg, ponto, area } from './ferramentas.mjs';
export const desc = 'Sete pontos: quatro na mesma reta e três fora dela. Dois pontos da reta e um de fora formam triângulo. Três pontos da reta não formam.';
export const alturas = [420, 390, 330, 270];
export const desenho = (H) => {
  const yr = H - 95 - (H === 420 ? 30 : 0), k = (yr - 40) / 255, R = [100, 220, 390, 540], F = [[110, 40 + 60 * k], [300, 40], [505, 40 + 80 * k]];
  return area([[R[0], yr], [R[1], yr], F[1]]) + seg(R[0], yr, F[1][0], F[1][1]) + seg(R[1], yr, F[1][0], F[1][1]) + seg(56, yr, 584, yr, 'f-ax') + seg(R[0], yr, R[1], yr) + `<line class="f-cos" x1="${R[1]}" y1="${yr}" x2="${R[3]}" y2="${yr}"/>`
    + R.map((x) => ponto(x, yr, 'f-A', 8)).join('') + F.map(([x, y]) => ponto(x, y, 'f-P', 8)).join('')
    + texto(F[1][0] - 8, 40 + (yr - 40) * .55, 'forma triângulo', { c: 'm p', a: 'start' }) + texto((R[1] + R[3]) / 2, yr + 28, '3 na mesma reta: não forma', { c: 'm cos' })
    + texto(320, H - 7, '4 pontos na reta e 3 fora dela', { c: 'l' });
};

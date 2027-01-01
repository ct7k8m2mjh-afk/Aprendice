import { texto, ret } from './ferramentas.mjs';
export const desc = 'Duas barras do mesmo tamanho, cada uma valendo a média do grupo. Nos bebês, o desvio padrão ocupa 20% da barra. Nos adultos, 10%.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const x0 = 60, L = 520, h = H >= 330 ? 56 : 46, d = H >= 330 ? 155 : H >= 300 ? 135 : 120, y0 = 40;
  const g = (y, nome, m, s, k, cor) => texto(x0, y - 12, nome, { c: 'm', a: 'start', solto: true }) + texto(x0 + L, y - 12, 'média: ' + m, { a: 'end', solto: true }) + ret(x0, y, L, h, 'f-tri', 8) + ret(x0, y, L * k, h, cor ? 'f-b2' : 'f-b1', 8)
    + Array.from({ length: 9 }, (_, i) => `<line class="f-ax" style="stroke-width:1" x1="${x0 + L * (i + 1) / 10}" y1="${y}" x2="${x0 + L * (i + 1) / 10}" y2="${y + h}"/>`).join('')
    + `<text class="f-t t-m ${cor ? 't-cos' : 't-p'}" x="${x0}" y="${y + h + 26}" text-anchor="start">s = ${s}: ${k * 100}% da média</text>`;
  return g(y0, 'bebês', '4 kg', '0,8 kg', .2, 1) + g(y0 + d, 'adultos', '80 kg', '8 kg', .1, 0) + (H >= 330 ? texto(320, H - 7, 'cada barra inteira é a média do grupo', { c: 'l' }) : '');
};

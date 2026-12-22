import { texto, fracao, caminho } from './ferramentas.mjs';
export const desc = 'Uma barra de 5 partes iguais que vale 40 anos: 2 partes são de Ana e 3 são de Bia. Cada parte vale 8 anos.';
export const alturas = [330, 300, 270, 240, 210];
const caixa = (x, y, w, h, tom, cor) => `<rect class="${tom}" style="stroke:var(${cor});stroke-width:1.8" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
/** chave que junta de x1 a x2; `s` = 1 com o bico para baixo, −1 para cima */
const chave = (x1, x2, y, s) => { const m = (x1 + x2) / 2; return caminho(`M${x1} ${y}v${8 * s}H${m - 8}l8 ${8 * s}l8 ${-8 * s}H${x2}v${-8 * s}`, 'f-ax'); };
export const desenho = (H) => {
  const cw = 104, x0 = 60, y = H >= 300 ? 115 : 85, h = H >= 240 ? 60 : 30, x = (k) => x0 + k * cw, fim = y + h;
  let o = '';
  for (let k = 0; k < 5; k++) o += caixa(x(k), y, cw, h, k < 2 ? 'f-tri' : 'f-tc', k < 2 ? '--lv-p' : '--lv-cos') + texto(x(k) + cw / 2, y + h / 2 + 7, '8', { c: 'm semh', solto: true });
  return o + chave(x(0) + 4, x(2) - 6, y - 8, -1) + chave(x(2) + 6, x(5) - 4, y - 8, -1)
    + texto(x(1), y - 32, 'Ana: 2 partes = 16', { c: 'm p' }) + texto(x(3.5), y - 32, 'Bia: 3 partes = 24', { c: 'm cos' })
    + chave(x(0) + 4, x(5) - 4, fim + 8, 1) + texto(x(2.5), fim + 58, 'juntas: 5 partes = 40 anos', { c: 'm' })
    + (H >= 270 ? texto(x(2.5) - 24, fim + 98, 'cada parte:', { a: 'end', solto: true }) + fracao(x(2.5), fim + 91, '40', '5', { m: 14 }) + texto(x(2.5) + 24, fim + 98, '= 8 anos', { a: 'start', solto: true }) : '');
};

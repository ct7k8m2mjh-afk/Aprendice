import { texto, ret } from './ferramentas.mjs';
export const desc = 'Número ímpar de 3 algarismos diferentes. Primeiro a unidade, com 5 opções; depois a centena, com 8; por último a dezena, com 8. No total, 320 números.';
export const alturas = [420, 390, 330, 300];
const grande = (x, y, s, cor) => `<text class="f-t t-m t-semh" style="font-size:38px;fill:${cor}" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const w = 156, g = 40, x0 = 320 - (3 * w + 2 * g) / 2, d = H >= 390 ? 30 : 0, h = H >= 390 ? 90 : 60, y = 85 + d, X = (i) => x0 + i * (w + g) + w / 2, b = y + h - 2;
  const cx = (i, op, c, cor) => ret(X(i) - w / 2, y, w, h, c, 8) + grande(X(i), y + h / 2 + 14, op, cor);
  const nome = ['centena', 'dezena', 'unidade'], vez = ['2.ª escolha', '3.ª escolha', '1.ª escolha'], por = [['não pode ser 0 nem', 'repetir a unidade'], ['não repete', 'os outros dois'], ['só pode ser', '1, 3, 5, 7 ou 9']];
  const extra = H === 420 || H === 330 ? 30 : 0;
  return texto(320, 23, 'Ímpar de 3 algarismos diferentes: quantas opções?', { c: 'l' }) + [0, 1, 2].map((i) => texto(X(i), 53 + d, nome[i], { c: 'm' })).join('')
    + cx(0, 8, 'f-tri', 'var(--tinta)') + cx(1, 8, 'f-tri', 'var(--tinta)') + cx(2, 5, 'f-b1', 'var(--folha)')
    + [0, 1].map((i) => texto(X(i) + w / 2 + g / 2, y + h / 2 + 8, '·', { c: 'm', solto: true })).join('')
    + [0, 1, 2].map((i) => texto(X(i), b + 30, vez[i], { c: i === 2 ? 'm p' : 'm' }) + texto(X(i), b + 60, por[i][0], {}) + texto(X(i), b + 90, por[i][1], {})).join('')
    + texto(320, b + 120 + extra, '8 · 8 · 5 = 320 números', { c: 'm' }).replace('· 5 =', '· <tspan style="fill:var(--lv-sen)">5</tspan> =');
};

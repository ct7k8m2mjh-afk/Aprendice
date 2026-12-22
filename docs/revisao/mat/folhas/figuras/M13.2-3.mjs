import { texto, ret } from './ferramentas.mjs';
export const desc = 'As 6 ordens das letras A, B e C. Em quatro delas alguma letra fica no próprio lugar. Só em B C A e em C A B nenhuma letra fica no lugar dela.';
export const alturas = [360, 330, 270];
export const desenho = (H) => {
  const w = 46, g = 5, passo = 192, x0 = 320 - (2 * passo + 3 * w + 2 * g) / 2, rot = ['ABC', 'BAC', 'BCA', 'ACB', 'CBA', 'CAB'], dy = H >= 330 ? 150 : 120, y0 = 40;
  const leg = { ABC: 'todas no lugar', BAC: 'C no lugar', ACB: 'A no lugar', CBA: 'B no lugar' };
  return rot.map((o, n) => {
    const x = x0 + (n % 3) * passo, y = y0 + Math.floor(n / 3) * dy, boa = !leg[o];
    return [...o].map((l, i) => {
      const cx = x + i * (w + g) + w / 2, no = l === 'ABC'[i];
      return texto(cx, y - 17, 'ABC'[i], { c: 'l' }) + ret(x + i * (w + g), y - 5, w, 48, boa ? 'f-b1' : no ? 'f-b2' : 'f-b0', 6) + `<text class="f-t t-m t-semh" style="fill:var(${boa || no ? '--folha' : '--tinta'})" x="${cx}" y="${y + 27}" text-anchor="middle">${l}</text>`;
    }).join('') + texto(x + (3 * w + 2 * g) / 2, y + 73, boa ? 'nenhuma no lugar' : leg[o], { c: boa ? 'p' : 'cos' });
  }).join('') + (H >= 330 ? texto(320, H - 7, 'em cinza, o lugar de cada letra', { c: 'l' }) : '');
};

import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'Tabela 6 por 6 com a soma de dois dados. A soma 7 aparece em 6 das 36 casas, numa diagonal. A soma 2 aparece em uma casa só.';
export const alturas = [360, 330, 270];
export const desenho = (H) => {
  const h = H >= 360 ? 44 : H >= 330 ? 40 : 31, w = 56, x0 = 100, y0 = 58, t = H >= 330 ? 21 : 19;
  let o = texto(x0 + 3 * w, 23, '1.º dado', { c: 'l' }) + `<text class="f-t t-l" x="${x0 - 52}" y="${y0 + 3 * h}" text-anchor="middle" transform="rotate(-90 ${x0 - 52} ${y0 + 3 * h})">2.º dado</text>`;
  for (let i = 1; i <= 6; i++) { o += texto(x0 + (i - .5) * w, y0 - 8, i, { c: 'l', solto: true }) + texto(x0 - 18, y0 + (i - .5) * h + 7, i, { c: 'l', solto: true }); }
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    const s = a + b, c = s === 7 ? 'f-b1' : s === 2 ? 'f-b2' : 'f-b0', x = x0 + (a - 1) * w, y = y0 + (b - 1) * h;
    o += ret(x + 1.5, y + 1.5, w - 3, h - 3, c, 5) + `<text class="f-t t-m t-semh" style="font-size:${t}px;fill:var(${s === 7 || s === 2 ? '--folha' : '--tinta'})" x="${x + w / 2}" y="${y + h / 2 + 7}" text-anchor="middle">${s}</text>`;
  }
  const lx = x0 + 6 * w + 24;
  return o + texto(lx, y0 + h * .5 + 7, 'soma 2:', { c: 'm cos', a: 'start' }) + texto(lx, y0 + h * .5 + 37, '1 em 36', { c: 'cos', a: 'start' }) + texto(lx, y0 + h * 3 + 7, 'soma 7:', { c: 'm p', a: 'start' }) + texto(lx, y0 + h * 3 + 37, '6 em 36', { c: 'p', a: 'start' });
};

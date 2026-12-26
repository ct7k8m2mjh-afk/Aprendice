import { texto, ret } from './ferramentas.mjs';
export const desc = 'Os 36 resultados de dois dados. Em 25 não sai nenhum 6. Nos outros 11, a última linha e a última coluna, sai pelo menos um 6.';
export const alturas = [390, 330, 300];
export const desenho = (H) => {
  const h = H >= 390 ? 49 : H >= 330 ? 41 : 36, w = 54, x0 = 82, y0 = 58;
  let o = texto(x0 + 3 * w, 23, '1.º dado', { c: 'l' }) + `<text class="f-t t-l" x="${x0 - 44}" y="${y0 + 3 * h}" text-anchor="middle" transform="rotate(-90 ${x0 - 44} ${y0 + 3 * h})">2.º dado</text>`;
  for (let i = 1; i <= 6; i++) { const c = i === 6 ? 'm p' : 'l'; o += texto(x0 + (i - .5) * w, y0 - 8, i, { c, solto: true }) + texto(x0 - 17, y0 + (i - .5) * h + 7, i, { c, solto: true }); }
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    const s = a === 6 || b === 6, x = x0 + (a - 1) * w, y = y0 + (b - 1) * h;
    o += ret(x + 1.5, y + 1.5, w - 3, h - 3, s ? 'f-b1' : 'f-b0', 5) + `<text class="f-t t-semh" style="font-size:17px;fill:var(${s ? '--folha' : '--lapis'})" x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle">${a} e ${b}</text>`;
  }
  const lx = x0 + 6 * w + 20, y1 = y0 + 2.2 * h;
  return o + texto(lx, y1, 'nenhum 6:', { c: 'm', a: 'start' }) + texto(lx, y1 + 30, '25 em 36', { a: 'start' }) + texto(lx, y1 + 90, 'pelo menos', { c: 'm p', a: 'start' }) + texto(lx, y1 + 120, 'um 6:', { c: 'm p', a: 'start' }) + texto(lx, y1 + 150, '11 em 36', { c: 'p', a: 'start' });
};

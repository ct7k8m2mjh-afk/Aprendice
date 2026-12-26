import { texto, seg, ponto, pauta } from './ferramentas.mjs';
export const desc = 'Três pares de retas. SPD: elas se cruzam em um ponto. SPI: são a mesma reta. SI: são paralelas e nunca se encontram.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const h = H - 90, y0 = pauta(h + 5), r = y0 - 25, L = 156, vao = 42;
  let o = '';
  ['SPD', 'SPI', 'SI'].forEach((n, i) => {
    const x = 44 + i * (L + vao), X = (u) => x + u * L, Y = (v) => y0 - v * r;
    o += seg(x, y0, x + L, y0, 'f-ax') + seg(X(.12), y0 + 8, X(.12), 18, 'f-ax');
    if (i === 0) o += seg(X(.18), Y(.92), X(.95), Y(.1), 'f-cos') + seg(X(.22), Y(.08), X(.92), Y(.95), 'f-sen');
    if (i === 1) o += seg(X(.22), Y(.08), X(.92), Y(.95), 'f-sen') + `<line class="f-cos" style="stroke-dasharray:14 16;stroke-linecap:butt" x1="${X(.22)}" y1="${Y(.08)}" x2="${X(.92)}" y2="${Y(.95)}"/>`;
    if (i === 2) o += seg(X(.18), Y(.3), X(.72), Y(.97), 'f-cos') + seg(X(.38), Y(.08), X(.95), Y(.787), 'f-sen');
    if (i === 0) { // cruzamento das duas retas
      const m1 = (.1 - .92) / (.95 - .18), m2 = (.95 - .08) / (.92 - .22), u = (.08 - .92 + m1 * .18 - m2 * .22) / (m1 - m2); o += ponto(X(u), Y(.92 + m1 * (u - .18)), 'f-A', 8);
    }
    o += texto(x + L / 2, y0 + 28, n, { c: 'm p' }) + texto(x + L / 2, y0 + 58, ['se cruzam em 1 ponto', 'são a mesma reta', 'são paralelas'][i]);
  });
  return o;
};

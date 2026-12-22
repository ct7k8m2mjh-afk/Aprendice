import { texto, caminho, ret, seta } from './ferramentas.mjs';
export const desc = 'Três retângulos de altura x e bases a, b e c, separados. Juntos, formam um retângulo só, de altura x e base a mais b mais c.';
export const alturas = [330, 270];
const cx = (x, y, w, h) => caminho(`M${x} ${y}h${w}v${h}h${-w}Z`, 'f-r');
export const desenho = (H) => {
  const h = H >= 330 ? 90 : 60, l = [150, 105, 75], n = ['a', 'b', 'c'], cor = ['f-tri', 'f-tc', 'f-tri'], ct = ['p', 'cos', 'p'], vao = 45;
  const y1 = 25, y2 = y1 + h + 90, tot = l[0] + l[1] + l[2];
  let o = '', x = 105;
  o += texto(x - 20, y1 + h / 2 + 6, 'x', { c: 'm' });
  l.forEach((w, i) => {
    o += ret(x, y1, w, h, cor[i], 0) + cx(x, y1, w, h) + texto(x + w / 2, y1 + h / 2 + 6, n[i] + 'x', { c: 'm semh ' + ct[i] }) + texto(x + w / 2, y1 + h + 26, n[i], { c: 'm' });
    if (i < 2) o += texto(x + w + vao / 2, y1 + h / 2 + 6, '+', { c: 'm' });
    x += w + vao;
  });
  x = 105 + vao; const x0 = x;
  o += texto(x - 20, y2 + h / 2 + 6, 'x', { c: 'm' });
  l.forEach((w, i) => { o += ret(x, y2, w, h, cor[i], 0) + texto(x + w / 2, y2 + h + 26, n[i], { c: 'm' }); if (i < 2) o += texto(x + w, y2 + h + 26, '+', { c: 'm' }); x += w; });
  o += cx(x0, y2, tot, h) + texto(x0 + tot / 2, y2 + h / 2 + 6, 'x(a + b + c)', { c: 'm semh' });
  return o;
};

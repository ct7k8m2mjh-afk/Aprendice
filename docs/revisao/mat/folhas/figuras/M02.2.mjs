import { texto, seg, seta } from './ferramentas.mjs';
export const desc = 'À esquerda, litros e reais sobem juntos: direta. À direita, os pedreiros diminuem e os dias aumentam: inversa, com uma razão virada.';
export const alturas = [360, 330, 300, 270, 240];
const fr = (x, y, a, b, c = '') => texto(x, y - 8, a, { c: 'm' + c, solto: true }) + seg(x - 17, y, x + 17, y) + texto(x, y + 24, b, { c: 'm' + c, solto: true });
export const desenho = (H) => {
  const y0 = H >= 330 ? 53 : 23, d = H >= 270 ? 60 : 30, v1 = y0 + 60, v2 = v1 + d, pal = v2 + 30, fy = pal + 2 + (H >= 300 ? 60 : 47);
  const quadro = (x, tit, g1, g2, a, b, c, s1, s2, f, res) => {
    const c1 = x + 70, c2 = x + 186, cor = (s) => (s > 0 ? 'p' : 'cos');
    const vai = (xx, s) => (s > 0 ? seta(xx, v2 + 2, xx, v1 - 20, 'f-arco') : seg(xx, v1 - 18, xx, v2 - 6, 'f-arco" style="stroke:var(--lv-cos)') + `<polygon points="${xx - 7},${v2 - 8} ${xx + 7},${v2 - 8} ${xx},${v2 + 5}" style="fill:var(--lv-cos)"/>`);
    return texto(x + 128, y0, tit, { c: 'm' }) + texto(c1, y0 + 30, g1, { c: 'l' }) + texto(c2, y0 + 30, g2, { c: 'l' })
      + texto(c1, v1, a, { c: 'm' }) + texto(c1, v2, b, { c: 'm' }) + texto(c2, v1, c, { c: 'm' }) + texto(c2, v2, 'x', { c: 'm' })
      + vai(c1 - 40, s1) + vai(c2 + 40, s2)
      + texto(c1, pal, s1 > 0 ? 'sobe' : 'desce', { c: cor(s1) }) + texto(c2, pal, s2 > 0 ? 'sobe' : 'desce', { c: cor(s2) })
      + fr(x + 40, fy, f[0], f[1], f[2] ? ' cos' : '') + texto(x + 78, fy + 7, '=', { c: 'm', solto: true }) + fr(x + 116, fy, c, 'x') + texto(x + 154, fy + 7, res, { c: 'm p', a: 'start', solto: true })
      + (f[2] ? texto(x + 40, fy + 52, 'virou', { c: 'cos', solto: true }) : texto(x + 23, fy + 52, '3 · x = 5 · 18 = 90', { a: 'start', solto: true }));
  };
  return seg(320, y0 - 14, 320, fy + 26, 'f-pj') + quadro(44, 'direta', 'litros', 'reais', '3', '5', '18', 1, 1, ['3', '5'], 'x = 30') + quadro(340, 'inversa', 'pedreiros', 'dias', '6', '4', '10', -1, 1, ['4', '6', 1], 'x = 15');
};

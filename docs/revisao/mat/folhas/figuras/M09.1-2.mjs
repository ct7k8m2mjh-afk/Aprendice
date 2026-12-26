import { texto, seg, area, reto, pauta, ponto, fracao, arco } from './ferramentas.mjs';
export const desc = 'À esquerda, um quadrado de lado L com a diagonal d, que forma um triângulo retângulo com dois lados. À direita, um triângulo equilátero de lado L com a altura h, que faz 90 graus com a base e a divide em duas metades de L sobre 2. A diagonal faz 45 graus com cada lado; na metade do equilátero, os ângulos são 60 graus embaixo, 30 em cima e 90.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const L = Math.min(232, H - 100), y0 = pauta(H - 65), y1 = y0 - L, xa = 74, xb = 596 - L, xm = xb + L / 2, h = L * Math.sqrt(3) / 2, yt = y0 - h, ym = y0 + 34;
  return area([[xa, y0], [xa + L, y0], [xa + L, y1], [xa, y1]]) + area([[xa, y0], [xa + L, y0], [xa + L, y1]]) + seg(xa, y0, xa, y1) + seg(xa, y1, xa + L, y1) + reto(xa + L, y0, 90)
    + seg(xa, y0, xa + L, y0, 'f-cos') + seg(xa + L, y0, xa + L, y1, 'f-cos') + seg(xa, y0, xa + L, y1, 'f-sen')
    + texto(xa + L / 2, y0 + 28, 'L', { c: 'm cos' }) + texto(xa + L + 14, y0 - L / 2 + 8, 'L', { c: 'm cos', a: 'start', solto: true }) + texto(xa + L / 2 - 14, y0 - L / 2 - 10, 'd', { c: 'm sen semh', a: 'end', solto: true })
    + area([[xb, y0], [xb + L, y0], [xm, yt]]) + seg(xm, yt, xb + L, y0) + reto(xm, y0, 0) + seg(xb, y0, xb + L, y0) + seg(xb, y0, xm, y0, 'f-cos') + seg(xb, y0, xm, yt, 'f-cos') + seg(xm, y0, xm, yt, 'f-sen') + ponto(xm, y0, 'f-esp', 6)
    + arco(xa, y0, 40, 0, 45, 'f-r') + texto(xa + 66, y0 - 12, '45°', { c: 'semh', solto: true }) + arco(xb, y0, 30, 0, 60, 'f-r') + texto(xb + 50, y0 - 14, '60°', { c: 'semh', solto: true }) + arco(xm, yt, 46, 240, 270, 'f-r') + texto(xm - (H < 270 ? 18 : 21), yt + 80, '30°', { c: 'semh', solto: true }).replace('<text', H < 270 ? '<text style="font-size:15px"' : '<text')
    + texto(xb + L / 4 - 14, y0 - h / 2 - 2, 'L', { c: 'm cos', a: 'end', solto: true }) + texto(xm + 14, y0 - h * 0.42, 'h', { c: 'm sen semh', a: 'start', solto: true })
    + fracao(xb + L / 4, ym, 'L', '2', { c: 'cos' }) + fracao(xb + L * 0.75, ym, 'L', '2');
};

import { texto, seg, circulo, ponto } from './ferramentas.mjs';
export const desc = 'Dois círculos de mesmo raio. No da esquerda só a linha está marcada, é o comprimento C, com o raio r. No da direita a parte de dentro está pintada, é a área S, com o diâmetro d.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const R = Math.min((H - 62) / 2, 126), y = R + 8, xa = 178, xb = 462, yt = 23 + 30 * Math.ceil((y + R + 18 - 23) / 30);
  return circulo(xa, y, R, 'f-cos').replace('class', 'style="fill:none" class') + seg(xa, y, xa + R, y, 'f-arco') + ponto(xa, y, 'f-A', 5) + texto(xa + R / 2, y - 12, 'raio r', { c: 'm p', solto: true })
    + circulo(xb, y, R, 'f-tri') + circulo(xb, y, R, 'f-c') + seg(xb - R, y, xb + R, y, 'f-arco') + ponto(xb, y, 'f-A', 5) + texto(xb, y - 14, 'diâmetro d', { c: 'm p semh', solto: true })
    + texto(xa, yt, 'a linha: C', { c: 'm cos' }) + texto(xb, yt, 'a parte de dentro: S', { c: 'm' });
};

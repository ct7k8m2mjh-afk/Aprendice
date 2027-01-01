import { texto, seg, ponto, circulo, plano } from './ferramentas.mjs';
export const desc = 'No plano, o número 3 + 2i fica acima do eixo real, e o conjugado dele, 3 − 2i, fica embaixo, na mesma distância: um é o espelho do outro.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const ey = H >= 330 ? 60 : H >= 270 ? 52 : 46, p = plano({ x0: 170, y0: H / 2, ex: 70, ey, de: -1.2, ate: 5, baixo: -(H / 2 - 16) / ey, cima: (H / 2 - 24) / ey, nx: '', ny: '' }), y0 = p.Y(0);
  let o = p.eixos.replace(/<text[^>]*><\/text>/g, '') + seg(p.X(3), p.Y(2), p.X(3), p.Y(-2), 'f-pj') + seg(p.X(0), y0, p.X(3), p.Y(2), 'f-arco') + seg(p.X(0), y0, p.X(3), p.Y(-2), 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"');
  o += seg(p.X(0) - 5, p.Y(2), p.X(0) + 5, p.Y(2), 'f-ax') + seg(p.X(0) - 5, p.Y(-2), p.X(0) + 5, p.Y(-2), 'f-ax') + texto(p.X(0) - 13, p.Y(2) + 7, '2', { a: 'end', solto: true }) + texto(p.X(0) - 13, p.Y(-2) + 7, '−2', { a: 'end', solto: true });
  o += ponto(p.X(3), p.Y(2), 'f-P', 8) + circulo(p.X(3), p.Y(-2), 8, 'f-b2') + texto(p.X(3) + 9, y0 + 24, '3', { a: 'start', solto: true });
  o += texto(p.X(3) + 18, p.Y(2) + 7, '3 + 2i', { c: 'm p', a: 'start', solto: true }) + texto(p.X(3) + 18, p.Y(-2) - 6, '3 − 2i', { c: 'm cos', a: 'start', solto: true }) + texto(p.X(3) + 18, p.Y(-2) + 20, 'o conjugado', { c: 'cos', a: 'start', solto: true });
  return o + texto(p.X(5) - 6, y0 - 12, 'eixo real', { c: 'l', a: 'end', solto: true }) + texto(p.X(0) - 12, 20, 'eixo imaginário', { c: 'l', a: 'end', solto: true });
};

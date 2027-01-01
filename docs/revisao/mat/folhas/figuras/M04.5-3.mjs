import { texto, seg, ponto, seta, circulo } from './ferramentas.mjs';
export const desc = 'Estrada de 300 km. Um carro sai da esquerda a 60 km/h e outro da direita a 90 km/h. Em 2 horas, o primeiro anda 120 km, o segundo 180 km, e eles se encontram.';
export const alturas = [270, 240];
/** carro visto de lado, com 78 de comprimento, em cima da linha y */
const carro = (x, y, c) => `<path class="${c}" d="M${x - 39} ${y - 10}v-14q0 -7 8 -7h9l11 -15q2 -3 6 -3h14q4 0 6 3l10 15h8q6 0 6 7v14Z"/>` + circulo(x - 21, y - 11, 9, 'f-A') + circulo(x + 20, y - 11, 9, 'f-A');
export const desenho = (H) => {
  const y = H >= 270 ? 145 : 115, x0 = 50, x1 = 590, m = x0 + (x1 - x0) * 0.4;
  let o = seg(x0, y, m, y, 'f-sen') + seg(m, y, x1, y, 'f-cos') + carro(x0 + 42, y - 3, 'f-b1') + carro(x1 - 42, y - 3, 'f-b2');
  o += seta(x0 + 92, y - 28, x0 + 142, y - 28, 'f-r') + seta(x1 - 92, y - 28, x1 - 167, y - 28, 'f-r');
  o += texto(x0, y - 60, '60 km/h', { c: 'm sen', a: 'start' }) + texto(x1, y - 60, '90 km/h', { c: 'm cos', a: 'end' }) + ponto(m, y, 'f-A', 9) + texto(m, y - 60, 'encontro', { c: 'm' }) + seg(m, y - 52, m, y - 14, 'f-pj');
  o += texto((x0 + m) / 2, y + 28, '60 · 2 = 120 km', { c: 'm sen' }) + texto((m + x1) / 2, y + 28, '90 · 2 = 180 km', { c: 'm cos' });
  return o + seg(x0, y + 60, x1, y + 60, 'f-ax') + seg(x0, y + 52, x0, y + 68, 'f-ax') + seg(x1, y + 52, x1, y + 68, 'f-ax') + texto((x0 + x1) / 2, y + 88, '300 km', { c: 'm' });
};

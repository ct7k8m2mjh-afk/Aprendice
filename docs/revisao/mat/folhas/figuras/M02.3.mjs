import { texto, seg, ret, ponto, caminho } from './ferramentas.mjs';
export const desc = 'Mapa com duas cidades a 3 cm uma da outra. A régua mostra que cada 1 cm do mapa vale 50 km de verdade: 3 cm são 150 km.';
export const alturas = [390, 360, 330, 300, 270, 240];
export const desenho = (H) => {
  const h = H - 180, y0 = 25, xa = 150, u = 113, xb = xa + 3 * u, yc = y0 + Math.round(h * .6 / 30) * 30, r = y0 + h + 60;
  let o = ret(74, y0, 492, h, 'f-tri', 10);
  // rio e estrada do mapa
  o += caminho(`M250 ${y0}C230 ${y0 + h * .3} 330 ${y0 + h * .45} 300 ${y0 + h * .7}S360 ${y0 + h * .95} 350 ${y0 + h}`, 'f-ax') + caminho(`M74 ${y0 + h * .86}C130 ${y0 + h * .82} 140 ${yc + 14} ${xa} ${yc}M${xb} ${yc}C510 ${yc - 30} 530 ${y0 + h * .3} 566 ${y0 + h * .2}`, 'f-ax');
  o += seg(xa, yc, xa, r, 'f-pj') + seg(xb, yc, xb, r, 'f-pj') + seg(xa, yc, xb, yc, 'f-arco') + ponto(xa, yc, 'f-A') + ponto(xb, yc, 'f-A');
  o += texto(xa, yc - 14, 'A', { c: 'm semh', solto: true }) + texto(xb, yc - 14, 'B', { c: 'm semh', solto: true });
  // a régua: em cima, centímetros do mapa; embaixo, quilômetros de verdade
  o += seg(xa, r, xb, r, 'f-r');
  for (let k = 0; k <= 3; k++) o += seg(xa + k * u, r - 8, xa + k * u, r + 8, 'f-r') + texto(xa + k * u, r - 15, k, { c: 'm p', solto: true }) + texto(xa + k * u, r + 28, 50 * k, { c: 'm cos' });
  return o + texto(xb + 24, r - 15, 'cm no mapa', { c: 'p', a: 'start', solto: true }) + texto(xb + 34, r + 28, 'km reais', { c: 'cos', a: 'start' }) + texto(320, r + 88, 'cada 1 cm vale 50 km', { c: 'm' });
};

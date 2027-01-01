import { texto, seg, circulo, ponto, arco } from './ferramentas.mjs';
export const desc = 'Relógio marcando 2h20. O ponteiro dos minutos está no 4, a 120 graus do 12. O das horas está um pouco depois do 2, a 70 graus do 12. Entre os dois há 50 graus.';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const R = H / 2 - 12, x = 46 + R, y = H / 2, rad = (g) => (90 - g) * Math.PI / 180, em = (g, r) => [x + r * Math.cos(rad(g)), y - r * Math.sin(rad(g))];
  let o = circulo(x, y, R, 'f-tri') + circulo(x, y, R, 'f-c');
  for (let i = 0; i < 60; i++) o += seg(...em(i * 6, R - (i % 5 ? 6 : 13)), ...em(i * 6, R - 1), i % 5 ? 'f-ax' : 'f-r');
  for (let i = 1; i <= 12; i++) { const [a, b] = em(i * 30, R - 32); o += texto(a, b + 7, i, { c: 'm semh', solto: true }); }
  o += arco(x, y, R * 0.42, 90 - 70, 90 - 120, 'f-r') + seg(x, y, ...em(120, R - 52), 'f-cos') + seg(x, y, ...em(70, R * 0.56), 'f-sen') + ponto(x, y, 'f-A', 9);
  const [a, b] = em(95, R * 0.42 + 12); o += texto(a, b + 7, '50°', { c: 'm semh', a: 'start', solto: true });
  const xt = x + R + 26, yt = y - 32;
  return o + texto(xt, yt - 30, 'horas', { c: 'm sen', a: 'start' }) + texto(xt, yt, 'a 70° do 12', { a: 'start' }) + texto(xt, yt + 60, 'minutos', { c: 'm cos', a: 'start' }) + texto(xt, yt + 90, 'a 120° do 12', { a: 'start' });
};

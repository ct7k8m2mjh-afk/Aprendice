import { texto, ponto, elipse, seta } from './ferramentas.mjs';
export const desc = 'Flechas de A para B com f(x) = x². −1 e 1 vão para o 1, 0 vai para o 0 e 2 vai para o 4. O 2 e o 3 de B não recebem flecha: ficam fora da imagem.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const y1 = 40, y2 = H - 35, cy = (y1 + y2) / 2, ry = (y2 - y1) / 2, xa = 190, xb = 450, A = ['−1', '0', '1', '2'], B = ['0', '1', '2', '3', '4'], liga = [1, 0, 1, 4], im = [0, 1, 4];
  const ya = (i) => cy + (i - 1.5) * ry * 0.42, yb = (i) => cy + (i - 2) * ry * 0.37;
  let o = elipse(xa, cy, 72, ry, 'f-tri') + elipse(xa, cy, 72, ry) + elipse(xb, cy, 72, ry, 'f-tc') + elipse(xb, cy, 72, ry);
  liga.forEach((b, a) => { o += seta(xa + 14, ya(a), xb - 14, yb(b)); });
  A.forEach((n, i) => { o += ponto(xa + 6, ya(i), 'f-P', 6) + texto(xa - 10, ya(i) + 7, n, { c: 'm semh', a: 'end', solto: true }); });
  B.forEach((n, i) => { const d = im.includes(i); o += ponto(xb - 6, yb(i), d ? 'f-P' : 'f-esp', 6) + texto(xb + 12, yb(i) + 7, n, { c: 'm semh ' + (d ? 'p' : 'l'), a: 'start', solto: true }); });
  o += texto(xa, 28, 'A', { c: 'm', solto: true }) + texto(xb, 28, 'B', { c: 'm', solto: true });
  return o + texto(xa, H - 10, 'domínio', { c: 'm' }) + texto(xb, H - 10, 'contradomínio', { c: 'm cos' }) + texto(xb + 86, cy - 2, 'em azul:', { c: 'p', a: 'start' }) + texto(xb + 86, cy + 28, 'a imagem', { c: 'p', a: 'start' });
};

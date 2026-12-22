import { texto, caminho, ret } from './ferramentas.mjs';
export const desc = 'Quadrado de lado a mais b cortado em quatro partes: um quadrado de área a², dois retângulos de área ab e um quadrado de área b².';
export const alturas = [360, 330, 300, 270];
const cx = (x, y, w, h) => caminho(`M${x} ${y}h${w}v${h}h${-w}Z`, 'f-r');
export const desenho = (H) => {
  // lado a + b em pautas inteiras; a é o dobro de b
  const b = H >= 360 ? 90 : H >= 330 ? 80 : H >= 300 ? 70 : 60, a = 2 * b, x = 130, y = 55, meio = (v) => 23 + 30 * Math.round((v + 6 - 23) / 30);
  const xa = x + a / 2, xb = x + a + b / 2, ya = meio(y + a / 2), yb = meio(y + a + b / 2), xd = x + a + b + 34;
  return ret(x, y, a, a, 'f-tri', 0) + ret(x + a, y, b, a, 'f-tc', 0) + ret(x, y + a, a, b, 'f-tc', 0) + ret(x + a, y + a, b, b, 'f-tri', 0)
    + cx(x, y, a, a) + cx(x + a, y, b, a) + cx(x, y + a, a, b) + cx(x + a, y + a, b, b)
    + texto(xa, y - 9, 'a', { c: 'm', solto: true }) + texto(xb, y - 9, 'b', { c: 'm', solto: true }) + texto(x - 18, ya, 'a', { c: 'm' }) + texto(x - 18, yb, 'b', { c: 'm' })
    + texto(xa, ya, 'a²', { c: 'm p semh' }) + texto(xb, ya, 'ab', { c: 'm cos semh' }) + texto(xa, yb, 'ab', { c: 'm cos semh' }) + texto(xb, yb, 'b²', { c: 'm p semh' })
    + texto(xd, ya - 30, 'dois ab iguais:', { c: 'cos', a: 'start' }) + texto(xd, ya, '2ab', { c: 'm cos', a: 'start' })
    + texto(x + (a + b) / 2, y + a + b + 30, 'área toda = (a + b)²', { c: 'm' });
};

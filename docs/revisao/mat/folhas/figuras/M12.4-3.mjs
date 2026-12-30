import { texto, seg, area, ponto, circulo, reto } from './ferramentas.mjs';
export const desc = 'Três circunferências iguais, cada uma com uma reta embaixo do centro. Na secante, a distância d é menor que o raio r; d, metade da corda e r formam um triângulo de 90 graus. Na tangente, é igual. Na exterior, é maior.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const R = Math.min((H - 84) / 2.45, 79), topo = (H - 2.45 * R - 78) / 2, cy = topo + R, quadro = (cx, q, nome, conta) => {
    const y = cy + R * q, u = q < 1 ? [Math.sqrt(1 - q * q), q] : [Math.cos(0.9), -Math.sin(0.9)], P = [cx + R * u[0], cy + R * u[1]];
    return (q < 1 ? area([[cx, cy], [cx, y], P], 'f-tri') : '') + circulo(cx, cy, R) + seg(cx - 86, y, cx + 86, y) + reto(cx, y, 0, 90, 11) + seg(cx, cy, cx, y, 'f-cos') + seg(cx, cy, ...P, 'f-sen') + ponto(cx, cy, 'f-A', 6)
      + texto(cx - 12, cy + Math.min(q, 1) * R / 2 + 7, 'd', { c: 'm cos', a: 'end', solto: true }) + (q < 1 ? texto((cx + P[0]) / 2 + 4, (cy + P[1]) / 2 - 8, 'r', { c: 'm sen', a: 'start', solto: true }) : texto((cx + P[0]) / 2 - 8, (cy + P[1]) / 2 - 4, 'r', { c: 'm sen', a: 'end', solto: true }))
      + texto(cx, cy + 1.45 * R + 40, nome, { c: 'm', solto: true }) + texto(cx, cy + 1.45 * R + 68, conta, { solto: true }).replace(/>d (.+) r</, '><tspan style="fill:var(--lv-cos)">d</tspan> $1 <tspan style="fill:var(--lv-sen)">r</tspan><');
  };
  return quadro(132, 0.55, 'secante', 'd < r') + quadro(320, 1, 'tangente', 'd = r') + quadro(508, 1.45, 'exterior', 'd > r');
};

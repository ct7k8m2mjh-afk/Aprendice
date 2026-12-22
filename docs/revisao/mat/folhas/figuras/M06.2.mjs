import { texto, seg, seta, ponto, plano } from './ferramentas.mjs';
export const desc = 'Curva de 2 elevado a x. A altura 8 só aparece em x = 3, a altura 4 só em x = 2 e a altura 2 só em x = 1: cada resultado tem um expoente só.';
export const alturas = [360, 330, 300];
const pot = (x, y, b, e, resto, c = '') => `<text class="f-t t-m${c}" x="${x}" y="${y}" text-anchor="start">${b}<tspan dy="-9" style="font-size:15px">${e}</tspan><tspan dy="9">${resto}</tspan></text>`;
export const desenho = (H) => {
  const y0 = H - 65, ey = H >= 330 ? 30 : 26.25, p = plano({ x0: 130, y0, ex: 100, ey, de: -0.7, ate: 4.1, baixo: -0.2, cima: (H - 65 - 14) / ey > 8.9 ? 8.9 : (y0 - 12) / ey });
  let o = p.eixos + p.curva((x) => 2 ** x, -0.7, 3.15, 'f-arco', 200);
  const e = pot(p.X(3) + 18, p.Y(8) + 8, '2', '3', ' = 8', ' t-p');
  for (const x of [1, 2, 3]) {
    const y = p.Y(2 ** x);
    o += (x === 3 ? seta(130, y, p.X(x) - 9, y, 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"').replace('f-seta', 'f-b2') + seta(p.X(x), y + 9, p.X(x), p.Y(0) - 3, 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"').replace('f-seta', 'f-b2') : seg(130, y, p.X(x), y, 'f-pj') + seg(p.X(x), y, p.X(x), p.Y(0), 'f-pj')) + ponto(p.X(x), y, 'f-P', x === 3 ? 8 : 6);
    o += p.marcaY(2 ** x, undefined, x === 3 ? { c: 'm cos' } : {}) + p.marcaX(x, undefined, x === 3 ? { c: 'm cos' } : {});
  }
  return o + e + texto(330, p.Y(0) + 58, 'cada resultado vem de um expoente só', { c: 'l' });
};

import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Curva de y igual a 2 elevado a x. A reta y = 4 corta a curva em x = 2. A reta y = −1 passa embaixo do eixo x e nunca encontra a curva.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const ey = H >= 330 ? 45 : 30, baixo = -1.9, y0 = H - 95 + (H === 270 ? 5 : 0), p = plano({ x0: 220, y0, ex: 90, ey, de: -1.7, ate: 3.7, baixo: -1.6, cima: Math.min(6, (y0 - 14) / ey) });
  const o0 = p.Y(0);
  return p.eixos + p.curva((x) => 2 ** x, -1.6, 2.7, 'f-arco', 200)
    + seg(p.X(-1.6), p.Y(4), p.X(3.6), p.Y(4), 'f-pj') + seg(p.X(2), p.Y(4), p.X(2), o0, 'f-pj') + seg(p.X(-1.6), p.Y(-1), p.X(3.6), p.Y(-1), 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"')
    + ponto(p.X(2), p.Y(4), 'f-P', 8) + (ey === 45 ? p.marcaX(2, 'x = 2', { c: 'm p' }) : texto(p.X(2) + 12, o0 - 9, 'x = 2', { c: 'm p', a: 'start', solto: true })) + texto(p.X(-0.14), p.Y(4) - 9, 'y = 4', { c: 'm p', a: 'end', solto: true })
    + texto(p.X(2) + 34, p.Y(4) + 28, 'corta a curva: serve', { c: 'p', a: 'start', solto: true })
    + texto(p.X(-0.14), p.Y(-1) - 9, 'y = −1', { c: 'm cos', a: 'end', solto: true }) + texto(340, p.Y(-1) + 32, 'nunca encontra a curva: não serve', { c: 'cos' });
};

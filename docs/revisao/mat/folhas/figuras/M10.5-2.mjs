import { texto, seg, seta, fracao, ponta, plano, pauta } from './ferramentas.mjs';
export const desc = 'Duas ondas de 0 a 2π. Tracejada, a de sen x, entre −1 e 1. Em azul, a de y = 1 + 2 · sen 2x: o meio dela está na altura 1, a amplitude é 2, vai de −1 até 3 e se repete a cada π.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const ey = H >= 330 ? 60 : H >= 270 ? 52 : 44, yo = pauta(3 * ey + 40), T = 2 * Math.PI, ex = 74;
  const p = plano({ x0: 92, y0: yo, ex, ey, de: -.2, ate: T + .32, baixo: -1.15, cima: 3.45, ny: 'y' }), f = (x) => 1 + 2 * Math.sin(2 * x);
  const m = 5 * T / 8;
  let o = p.eixos + p.curva(Math.sin, 0, T, 'f-pj').replace('style="', 'style="stroke-width:2.2;') + seg(p.X(0), p.Y(1), p.X(T), p.Y(1), 'f-ax') + p.curva(f, 0, T, 'f-sen').replace('style="', 'style="stroke-width:4;');
  o += [-1, 1, 3].map((y) => p.marcaY(y)).join('');
  // período: de um topo ao outro
  const a = T / 8, b = 5 * T / 8, yt = p.Y(3) - 14;
  o += seg(p.X(a), yt - 6, p.X(a), p.Y(3), 'f-pj') + seg(p.X(b), yt - 6, p.X(b), p.Y(3), 'f-pj') + seg(p.X(a) + 8, yt, p.X((a + b) / 2) - 58, yt, 'f-arco') + seg(p.X((a + b) / 2) + 58, yt, p.X(b) - 8, yt, 'f-arco') + ponta(p.X(a) + 7, yt, 180) + ponta(p.X(b) - 7, yt, 0) + texto(p.X((a + b) / 2), yt + 7, 'período: π', { c: 'm p', solto: true });
  // amplitude: do meio ao topo
  o += seg(p.X(b), p.Y(1), p.X(b), p.Y(3) + 5, 'f-cos').replace('/>', ' style="stroke-width:4"/>') + texto(p.X(b) + 34, p.Y(2.72), 'amplitude: 2', { c: 'm cos', a: 'start', solto: true });
  o += seg(p.X(T / 2), yo - 5, p.X(T / 2), yo + 5, 'f-ax') + texto(p.X(T / 2) + 4, yo + 26, 'π', { solto: true, a: 'start' }) + seg(p.X(T), yo - 5, p.X(T), yo + 5, 'f-ax') + texto(p.X(T), yo + 26, '2π', { solto: true });
  o += texto(p.X(3 * T / 4), p.Y(-1) - 9, 'sen x', { c: 'l', solto: true });
  return o;
};

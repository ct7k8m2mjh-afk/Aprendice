import { texto, seg, fracao, ponto, ponta, plano, pauta } from './ferramentas.mjs';
export const desc = 'Gráficos do seno, em azul, e do cosseno, em terracota, de 0 a 2π. O seno sai do 0, sobe até 1 em π sobre 2, volta a 0 em π, desce até −1 em 3π sobre 2 e fecha em 0 em 2π. O cosseno faz o mesmo desenho, mas começa em 1. O período é 2π.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const amp = H >= 330 ? 90 : H >= 270 ? 75 : H >= 240 ? 60 : 45, yo = pauta(46 + amp), T = 2 * Math.PI, ex = 74;
  const p = plano({ x0: 92, y0: yo, ex, ey: amp, de: -.2, ate: T + .32, baixo: -1.12, cima: 1.28, ny: 'y' });
  const yb = yo + amp + 34, fim = Math.min(H - 10, yb + 38);
  let o = [1, 2, 3, 4].map((k) => seg(p.X(k * T / 4), yo - amp, p.X(k * T / 4), yb - 24, 'f-pj')).join('') + seg(p.X(0), yo - amp, p.X(T), yo - amp, 'f-pj') + seg(p.X(0), yo + amp, p.X(T), yo + amp, 'f-pj');
  o += p.eixos + p.curva(Math.cos, 0, T, 'f-cos').replace('style="', 'style="stroke-width:4;') + p.curva(Math.sin, 0, T, 'f-sen').replace('style="', 'style="stroke-width:4;');
  o += p.marcaY(1) + p.marcaY(-1) + texto(80, yo + 7, '0', { a: 'end', solto: true });
  o += fracao(p.X(T / 4), yb, 'π', '2') + texto(p.X(T / 2), yb + 7, 'π', { solto: true }) + fracao(p.X(3 * T / 4), yb, '3π', '2') + texto(p.X(T), yb + 7, '2π', { solto: true });
  o += texto(p.X(T / 4 + .1), yo - amp - 12, 'sen x', { c: 'm sen', a: 'middle', solto: true }) + texto(p.X(T) - 4, yo - amp - 12, 'cos x', { c: 'm cos', a: 'middle', solto: true });
  if (H >= 270) o += seg(p.X(0) + 8, fim, p.X(T / 2) - 84, fim, 'f-ax') + seg(p.X(T / 2) + 84, fim, p.X(T) - 8, fim, 'f-ax') + ponta(p.X(0) + 7, fim, 180, 'f-setax') + ponta(p.X(T) - 7, fim, 0, 'f-setax') + texto(p.X(T / 2) , fim + 7, 'um período: 2π', { c: 'm', solto: true });
  return o;
};

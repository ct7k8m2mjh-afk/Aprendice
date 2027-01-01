import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Dois gráficos que saem do mesmo capital, 100 reais a 10 por cento ao ano: a reta dos juros simples chega a 200 em 10 anos; a curva dos compostos, a 259.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const y0 = 25 + 30 * Math.floor((H - 65) / 30), ey = (y0 - 40) / 260, ex = 38, g = plano({ x0: 100, y0, ex, ey, de: -.3, ate: 11, baixo: -8, cima: 275, nx: 'anos', ny: 'reais' });
  const lin = (f, cor) => { let d = ''; for (let i = 0; i <= 100; i++) { const x = i / 10; d += (i ? 'L' : 'M') + g.X(x).toFixed(1) + ' ' + g.Y(f(x)).toFixed(1); } return `<path class="f-c" style="stroke:var(${cor});stroke-width:3.4;stroke-linecap:round" d="${d}"/>`; };
  const s = (t) => 100 + 10 * t, c = (t) => 100 * 1.1 ** t;
  return g.eixos + seg(g.X(10), y0, g.X(10), g.Y(c(10)), 'f-pj') + g.marcaX(1) + g.marcaX(10) + g.marcaX(5) + g.marcaY(100)
    + lin(s, '--lv-p') + lin(c, '--lv-cos') + ponto(g.X(0), g.Y(100), 'f-A', 6) + ponto(g.X(1), g.Y(110), 'f-A', 6) + texto(g.X(1) + 2, g.Y(110) + 32, '110 nos dois', { a: 'start', solto: true }) + ponto(g.X(10), g.Y(200), 'f-P', 6) + ponto(g.X(10), g.Y(c(10)), 'f-b2', 6)
    + texto(g.X(10) + 14, g.Y(200) + 8, '200', { c: 'm p', a: 'start', solto: true }) + texto(g.X(10) + 14, g.Y(c(10)) + 4, '259', { c: 'm cos', a: 'start', solto: true })
    + texto(g.X(6.4), g.Y(s(6.4)) + 34, 'simples', { c: 'm p', a: 'start', solto: true }) + texto(g.X(6.6), g.Y(c(6.6)) - 24, 'compostos', { c: 'm cos', a: 'end', solto: true });
};

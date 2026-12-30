import { texto, seg, seta, plano } from './ferramentas.mjs';
export const desc = 'Quatro gráficos pequenos. O tracejado é x². Somar 2 fora sobe; x menos 2 vai para a direita; x mais 2 vai para a esquerda; menos f(x) vira para baixo.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const ex = 15, y0 = 25 + 30 * Math.round(((H - 72) * 0.64 - 19) / 30), ey = Math.min((y0 - 8) / 6, (H - y0 - 70) / 3), L = 138;
  const nomes = ['f(x) + 2', 'f(x − 2)', 'f(x + 2)', '−f(x)'], diz = ['sobe', 'direita', 'esquerda', 'vira'], gs = [(x) => x * x + 2, (x) => (x - 2) ** 2, (x) => (x + 2) ** 2, (x) => -x * x];
  return nomes.map((n, i) => {
    const c = 44 + L * i + L / 2, p = plano({ x0: c, y0, ex, ey, de: -4, ate: 4, baixo: -3, cima: i % 3 ? 4.2 : 6 }), X = p.X, Y = p.Y, r = i === 3 ? Math.sqrt(3) : 4.4;
    let o = seg(X(-4.2), y0, X(4.2), y0, 'f-ax') + seg(c, Y(-3), c, Y(6), 'f-ax') + p.curva((x) => x * x, -2.44, 2.44, 'f-pj').replace('fill:none', 'fill:none;stroke-width:2') + p.curva(gs[i], -r, r, 'f-arco');
    if (i === 0) o += seta(c, Y(0), c, Y(2) + 2, 'f-arco'); if (i === 1) o += seta(c, Y(0), X(2), Y(0), 'f-arco'); if (i === 2) o += seta(c, Y(0), X(-2), Y(0), 'f-arco');
    return o + texto(c, H - 40, n, { c: 'm p' }) + texto(c, H - 10, diz[i]);
  }).join('');
};

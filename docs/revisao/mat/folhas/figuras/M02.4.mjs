import { texto, seg, ponto, plano, caminho } from './ferramentas.mjs';
export const desc = 'Na direta, o gráfico é uma reta que passa pela origem: x dobra, y dobra. Na inversa, é uma curva que desce: x dobra, y cai pela metade.';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const y0 = 25 + 30 * Math.floor((H - 95 - 25) / 30), ey = (y0 - 30) / 7;
  const lado = (x0, ex, ate, f, de, fim, pts, cor, tit, sub, nota) => {
    const g = plano({ x0, y0, ex, ey, de: -.3, ate, baixo: -.3, cima: 7.2 });
    let d = ''; for (let i = 0; i <= 120; i++) { const x = de + (fim - de) * i / 120; d += (i ? 'L' : 'M') + g.X(x).toFixed(1) + ' ' + g.Y(f(x)).toFixed(1); }
    let o = ''; pts.forEach(([x, y]) => { o += seg(g.X(x), y0, g.X(x), g.Y(y), 'f-pj') + seg(x0, g.Y(y), g.X(x), g.Y(y), 'f-pj') + g.marcaX(x) + g.marcaY(y); });
    o += g.eixos + `<path class="f-c" style="stroke:var(${cor === 'p' ? '--lv-p' : '--lv-cos'});stroke-width:3.4;stroke-linecap:round" d="${d}"/>`;
    pts.forEach(([x, y]) => { o += ponto(g.X(x), g.Y(y), cor === 'p' ? 'f-P' : 'f-b2'); });
    return o + texto(nota[0], nota[1], tit, { c: 'm ' + cor, a: nota[2], solto: true }) + texto(x0 + ate * ex / 2, y0 + 58, sub[0]) + (H >= 330 ? texto(x0 + ate * ex / 2, y0 + 88, sub[1], { c: 'l' }) : '');
  };
  const e2 = 30;
  return lado(80, 52, 3.8, (x) => 2 * x, 0, 3.5, [[1, 2], [2, 4]], 'p', 'y = 2 · x', ['x dobra, y dobra', 'passa pela origem, (0, 0)'], [80 + 2.2 * 52 + 22, y0 - 4.05 * ey + 22, 'start'])
    + lado(378, e2, 6.4, (x) => 6 / x, .86, 6.2, [[1, 6], [2, 3]], 'cos', 'x · y = 6', ['x dobra, y cai pela metade', 'hipérbole: não toca os eixos'], [378 + 2.4 * e2 + 6, y0 - 4.2 * ey, 'start']);
};

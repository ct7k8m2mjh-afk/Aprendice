import { texto, seg, seta, circulo, plano, fracao } from './ferramentas.mjs';
export const desc = 'Dois gráficos com a reta de altura 4. Na base 2, a curva passa de 4 à direita de x = 2. Na base um meio, passa de 4 à esquerda de x = −2.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const ey = H >= 330 ? 30 : 26.5, y0 = H - 65, cima = Math.min(8.6, (y0 - 12) / ey), ex = 39;
  const um = (x0, sinal) => {
    const p = plano({ x0, y0, ex, ey, de: -3.1, ate: 3.1, baixo: -0.2, cima, nx: '', ny: '' }), c = sinal > 0 ? 'f-sen' : 'f-cos', cl = sinal > 0 ? 'p' : 'cos', f = (x) => 2 ** (sinal * x), t = Math.log2(cima);
    const fim = p.X(3.1 * sinal), k = p.X(2 * sinal), y = p.Y(4);
    const fino = p.curva(f, sinal > 0 ? -3 : -t, sinal > 0 ? t : 3), alto = p.curva(f, sinal > 0 ? 2 : -t, sinal > 0 ? t : -2, c, 60);
    return p.eixos.replace(/<text[^>]*><\/text>/g, '') + seg(p.X(-3.1), y, p.X(3.1), y, 'f-pj') + fino + alto + seg(k, y, k, p.Y(0), 'f-pj')
      + seg(k, p.Y(0), fim - 12 * sinal, p.Y(0), c) + `<polygon class="${sinal > 0 ? 'f-b1' : 'f-b2'}" points="${fim + 4 * sinal},${p.Y(0)} ${fim - 14 * sinal},${p.Y(0) - 9} ${fim - 14 * sinal},${p.Y(0) + 9}"/>`
      + circulo(k, p.Y(0), 6.5, 'f-esp') + circulo(k, y, 6.5, 'f-esp') + texto(x0 - 9 * sinal, y - 9, '4', { a: sinal > 0 ? 'end' : 'start', c: 'm', solto: true })
      + texto(k, p.Y(0) + 28, sinal > 0 ? '2' : '−2', { c: 'm ' + cl }) + texto(x0 + 78 * sinal, p.Y(0) + 58, sinal > 0 ? 'x > 2' : 'x < −2', { c: 'm ' + cl });
  };
  const yl = 23;
  return um(172, 1) + um(468, -1) + texto(92, yl + 30, 'base 2', { c: 'm p' }) + texto(526, yl + 30, 'base', { c: 'm cos' }) + fracao(568, yl + 23, '1', '2', { c: 'cos', m: 9 }).replace('class="f-r" style="', 'class="f-cos" style="');
};

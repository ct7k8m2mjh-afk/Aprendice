import { texto, seg, areaLivre, circulo, elipse, ponto, plano } from './ferramentas.mjs';
export const desc = 'Um círculo de raio 4 e uma elipse (círculo achatado) mais larga e mais baixa, com o mesmo centro. Só a parte comum está pintada. O ponto (0, 0) está nela; (5, 0) está só na elipse e (0, 3), só no círculo.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const e = Math.min((H - 24) / 9.2, 38), p = plano({ x0: 320, y0: H / 2 + 6, ex: e, ey: e, de: -6.8, ate: 6.8, baixo: -4.5, cima: 4.7 }), { X, Y } = p;
  const xc = Math.sqrt(13.5), yc = Math.sqrt(2.5), f = (n) => n.toFixed(1), P = (x, y) => f(X(x)) + ' ' + f(Y(y));
  const comum = `M${P(-xc, yc)}A${f(6 * e)} ${f(2 * e)} 0 0 1 ${P(xc, yc)}A${f(4 * e)} ${f(4 * e)} 0 0 1 ${P(xc, -yc)}A${f(6 * e)} ${f(2 * e)} 0 0 1 ${P(-xc, -yc)}A${f(4 * e)} ${f(4 * e)} 0 0 1 ${P(-xc, yc)}Z`;
  return areaLivre(comum).replace('/>', ' style="fill:color-mix(in srgb,var(--lv-p) 22%,var(--folha))"/>') + p.eixos + circulo(X(0), Y(0), 4 * e, 'f-arco') + elipse(X(0), Y(0), 6 * e, 2 * e, 'f-c').replace('/>', ' style="stroke:var(--lv-cos);stroke-width:3"/>')
    + ponto(X(0), Y(0)) + ponto(X(5), Y(0), 'f-b2') + ponto(X(0), Y(3), 'f-b2')
    + texto(X(0) + 13, Y(0) + 26, '(0, 0)', { c: 'm p semh', a: 'start', solto: true }) + texto(X(5), Y(0) + 27, '(5, 0)', { c: 'cos', solto: true }) + texto(X(0) + 13, Y(3) + 6, '(0, 3)', { c: 'cos', a: 'start', solto: true })
    + texto(X(-3.05), Y(3.3), 'círculo', { c: 'sen', a: 'end', solto: true }) + texto(X(-5.1), Y(-1.75) + 8, 'elipse', { c: 'cos', a: 'end', solto: true });
};

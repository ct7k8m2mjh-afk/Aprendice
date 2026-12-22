import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Reta que corta o eixo y em (0, 6) e o eixo x em (3, 0). Cada valor de t dá um ponto dela: t = 0 em (0, 6), t = 1 em (1, 4), t = 2 em (2, 2) e t = 3 em (3, 0).';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const ey = (H - 50) / 6.9, ex = ey * 1, p = plano({ x0: 320 - 2 * ex, y0: H - 40, ex, ey, de: -0.6, ate: 6, baixo: -0.35, cima: 6.75 }), { X, Y } = p, f = (x) => 6 - 2 * x;
  return (p.eixos + seg(X(-0.3), Y(f(-0.3)), X(3.17), Y(f(3.17)), 'f-arco') + p.marcaX(3, '') + p.marcaY(6, '')).replace(/<text[^>]*><\/text>/g, '')
    + [0, 1, 2, 3].map((t) => ponto(X(t), Y(f(t)), t % 3 ? 'f-P' : 'f-b2') + texto(X(t) + 16, Y(f(t)) - (t === 3 ? 13 : t === 0 ? -6 : 4), `t = ${t}: (${t}, ${f(t)})`, { c: 'p', a: 'start', solto: true })).join('')
    + texto(X(0) - 16, Y(6) + 7, 'q = 6', { c: 'm cos', a: 'end', solto: true }) + texto(X(3), Y(0) + 31, 'p = 3', { c: 'm cos', solto: true });
};

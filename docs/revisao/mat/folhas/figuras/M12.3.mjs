import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Três pares de retas. Paralelas: as duas têm m = 2 e não se cruzam. Coincidentes: uma em cima da outra. Concorrentes: m = 2 e m = −1, com cruzamento no ponto (2, 3).';
export const alturas = [330, 300, 270, 240];
const fina = (s) => s.replace('<line ', '<line style="stroke-width:3.4" ');
export const desenho = (H) => {
  const e = Math.min((H - 90) / 7.4, 26), w = 6.4 * e, y0 = 10 + 6.3 * e + (H - 90 - 7.4 * e) / 2;
  const quadro = (cx, nome, m1, m2, corpo) => {
    const p = plano({ x0: cx - w / 2 + 1.1 * e, y0, ex: e, ey: e, de: -1, ate: 5.1, baixo: -1, cima: 6, nx: '', ny: '' }), { X, Y } = p;
    const reta = (m, n, c) => { const xs = [(-1 - n) / m, (6 - n) / m].map((x) => Math.min(4.75, Math.max(-1, x))); return fina(seg(X(xs[0]), Y(m * xs[0] + n), X(xs[1]), Y(m * xs[1] + n), c)); };
    const b = Y(-1);
    return p.eixos.replace(/<text[^>]*><\/text>/g, '') + corpo(reta, X, Y) + texto(cx, b + 34, nome, { c: 'm', solto: true }) + texto(cx - 8, b + 62, m1, { c: 'sen', a: 'end', solto: true }) + texto(cx + 8, b + 62, m2, { c: 'cos', a: 'start', solto: true });
  };
  return quadro(132, 'paralelas', 'm = 2', 'm = 2', (l) => l(2, 3, 'f-cos') + l(2, -1, 'f-sen'))
    + quadro(320, 'coincidentes', 'm = 2', 'm = 2', (l, X, Y) => l(2, -1, 'f-sen').replace('3.4', '9') + l(2, -1, 'f-cos'))
    + quadro(508, 'concorrentes', 'm = 2', 'm = −1', (l, X, Y) => l(2, -1, 'f-sen') + l(-1, 5, 'f-cos') + ponto(X(2), Y(3), 'f-A') + texto(X(2) + 15, Y(3) + 4, '(2, 3)', { a: 'start', solto: true }));
};

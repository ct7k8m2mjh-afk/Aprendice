import { texto, ret, seg, circulo } from './ferramentas.mjs';
export const desc = 'As faltas dos 10 alunos em ordem, em bolinhas: dois 0, quatro 1, três 2 e um 3. O 5.º e o 6.º, os do meio, são 1. Embaixo de cada grupo, a f (2, 4, 3 e 1) e a acumulada (2, 6, 9 e 10).';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const f = [2, 4, 3, 1], x0 = 136, p = (596 - x0) / 10, r = 19, X = (i) => x0 + p * (i + 0.5), yb = H >= 360 ? 86 : 74;
  const y1 = yb + r + 13, s = (H - 74 - y1) / 3, L = (k) => y1 + 8 + s * k, T = (k) => L(k) + s / 2 + 7;
  let o = ret(X(4) - r - 5, yb - r - 6, p + 2 * r + 10, 2 * r + 12, 'f-tc', 14) + texto((X(4) + X(5)) / 2, yb - r - 18, 'o 5.º e o 6.º: o meio', { c: 'm cos', solto: true }), n = 0;
  o += ['faltas', 'f', 'acumulada'].map((t, k) => texto(44, T(k), t, { c: 'l', a: 'start', solto: true })).join('') + [1, 2].map((k) => seg(44, L(k), 596, L(k), 'f-ax')).join('');
  f.forEach((q, v) => {
    const a = n, b = n + q - 1;
    for (let i = a; i <= b; i++) o += circulo(X(i), yb, r, i === 4 || i === 5 ? 'f-b2' : v === 1 ? 'f-b1' : 'f-tri') + `<text class="f-t t-m t-semh"${v === 1 ? ' style="fill:var(--folha)"' : ''} x="${X(i).toFixed(1)}" y="${yb + 7}" text-anchor="middle">${v}</text>`;
    n += q;
    const xa = X(a) - r + 2, xb = X(b) + r - 2, xm = (xa + xb) / 2;
    o += seg(xa, y1, xb, y1, 'f-ax') + seg(xa, y1, xa, y1 - 7, 'f-ax') + seg(xb, y1, xb, y1 - 7, 'f-ax');
    o += [v, q, n].map((t, k) => texto(xm, T(k), t, { c: v === 1 ? 'm p' : k ? '' : 'm', solto: true })).join('');
  });
  return o + texto(320, H - 20, 'acumulada 6: do 3.º ao 6.º, todos são 1', { c: 'm p', solto: true });
};

import { texto, seg, fracao, circulo } from './ferramentas.mjs';
export const desc = 'Árvore de duas retiradas sem devolver, de uma caixa com 3 bolas azuis e 2 laranja. As chances de cada ramo se multiplicam: azul e azul dá 6 em 20; laranja e laranja dá 2 em 20.';
export const alturas = [390, 330];
export const desenho = (H) => {
  const X = [62, 230, 398], topo = 40, e = (H - topo - (H >= 390 ? 30 : 10)) / 4, y2 = (i) => topo + e * (i + .5), y1 = (i) => (y2(2 * i) + y2(2 * i + 1)) / 2, y0 = (y1(0) + y1(1)) / 2;
  const bola = (x, y, c) => circulo(x, y, 15, c ? 'f-b2' : 'f-b1');
  const lig = (k0, xa, ya, xb, yb, cor, a, b) => { const t = k0, x = xa + (xb - xa) * t, y = ya + (yb - ya) * t; return { l: seg(xa, ya, xb, yb, cor), f: `<circle style="fill:var(--folha)" cx="${x}" cy="${y}" r="22"/>` + fracao(x, y - 1, a, b, {}) }; };
  let l = '', f = '', n = '';
  const p1 = [[3, 5], [2, 5]], p2 = [[2, 4], [2, 4], [3, 4], [1, 4]], prod = [6, 6, 6, 2];
  for (let i = 0; i < 2; i++) { const k = lig(.52, X[0], y0, X[1], y1(i), 'f-r', ...p1[i]); l += k.l; f += k.f; n += bola(X[1], y1(i), i); }
  for (let i = 0; i < 4; i++) {
    const mesma = i === 0 || i === 3, k = lig(.66, X[1], y1(i >> 1), X[2], y2(i), 'f-r', ...p2[i]); l += k.l; f += k.f; n += bola(X[2], y2(i), i % 2);
    n += fracao(X[2] + 48, y2(i), p1[i >> 1][0], 5) + texto(X[2] + 70, y2(i) + 6, '·', { solto: true }) + fracao(X[2] + 92, y2(i), p2[i][0], 4) + texto(X[2] + 116, y2(i) + 6, '=', { solto: true }) + fracao(X[2] + 144, y2(i), prod[i], 20, { c: mesma ? (i ? 'cos' : 'sen') : '' });
  }
  return l + f + circulo(X[0], y0, 6, 'f-A') + n + texto(X[1], 23, '1.ª bola', { c: 'l' }) + texto(X[2], 23, '2.ª bola', { c: 'l' }) + texto(X[2] + 96, 23, 'multiplique', { c: 'l' }) + (H >= 390 ? texto(320, H - 7, 'azul e azul ou laranja e laranja: some', {}).replace('azul e azul', '<tspan style="fill:var(--lv-sen)">azul e azul</tspan>').replace('laranja e laranja', '<tspan style="fill:var(--lv-cos)">laranja e laranja</tspan>') : '');
};

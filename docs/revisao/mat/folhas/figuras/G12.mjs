import { texto, seg, area, ponto, plano } from './ferramentas.mjs';
export const desc = 'Quadrilátero com os vértices numerados na ordem 1, 2, 3 e 4. Ao lado, a lista dos vértices com o primeiro repetido e as multiplicações em cruz: descendo dão 2, 25, 16 e 1; subindo dão 5, 8, 5 e 4.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const ch = Math.min(56, (H - 50) / 4.6), topo = (H - 4 * ch - 40) / 2 + 28, e = Math.min(46, (H - 60) / 5.8), p = plano({ x0: 66, y0: H / 2 + 2.9 * e, ex: e, ey: e, de: -0.3, ate: 5.6, baixo: -0.3, cima: 5.7 }), { X, Y } = p;
  const V = [[1, 1], [5, 2], [4, 5], [1, 4]], q = V.map(([x, y]) => [X(x), Y(y)]), L = [...V, V[0]], xa = 440, xb = 520, y = (i) => topo + i * ch, pos = [[-14, 8], [19, 9], [8, -12], [-14, -4]];
  const cruz = (i, up) => { const a = up ? [xb, y(i)] : [xa, y(i)], b = up ? [xa, y(i + 1)] : [xb, y(i + 1)], k = 0.2, m = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return seg(...m(k), ...m(1 - k), up ? 'f-cos' : 'f-sen').replace('<line ', '<line style="stroke-width:2.6" '); };
  return area(q) + p.eixos + q.map((a, i) => seg(...a, ...q[(i + 1) % 4])).join('') + q.map((a, i) => ponto(...a, 'f-A') + texto(a[0] + pos[i][0], a[1] + pos[i][1], i + 1, { c: 'm p', solto: true })).join('')
    + [1, 4, 5].map((v) => p.marcaX(v)).join('') + [1, 2, 4, 5].map((v) => p.marcaY(v)).join('')
    + texto(xa, topo - 32, 'x', { c: 'l', solto: true }) + texto(xb, topo - 32, 'y', { c: 'l', solto: true })
    + [0, 1, 2, 3].map((i) => cruz(i, true) + cruz(i, false) + texto(xa - 46, y(i) + ch / 2 + 7, [5, 8, 5, 4][i], { c: 'm cos', a: 'end', solto: true }) + texto(xb + 40, y(i) + ch / 2 + 7, [2, 25, 16, 1][i], { c: 'm sen', a: 'start', solto: true })).join('')
    + L.map(([a, b], i) => texto(xa, y(i) + 7, a, { c: i > 3 ? 'm l' : 'm', solto: true }) + texto(xb, y(i) + 7, b, { c: i > 3 ? 'm l' : 'm', solto: true })).join('');
};

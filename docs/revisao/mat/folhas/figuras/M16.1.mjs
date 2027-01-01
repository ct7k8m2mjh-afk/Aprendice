import { texto, ret, seta, caminho } from './ferramentas.mjs';
export const desc = 'O polinômio x ao cubo menos 2x ao quadrado menos 5x mais 6. O maior expoente, 3, é o grau. Os coeficientes são 1, −2, −5 e 6, e a soma deles, 0, é P(1). O 6, sem x, é P(0).';
export const alturas = [330, 300, 270];
const g = (x, y, s, c = '', t = 36, a = 'middle') => `<text class="f-t t-m${c}" style="font-size:${t}px" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
export const desenho = (H) => {
  const k = (H - 270) / 30, y = 100 + k * 6, yb = y + 66 + k * 8, X = [208, 322, 434, 540];
  const ex = (n) => `<tspan dy="-15" style="font-size:22px">${n}</tspan>`;
  let o = g(98, y, 'P(x) =') + g(X[0], y, 'x' + ex(3).replace('style="', 'style="fill:var(--lv-p);')) + g(X[1], y, '− 2x' + ex(2)) + g(X[2], y, '− 5x') + g(X[3], y, '+ 6');
  o += texto(X[0] + 12, y - 60, 'grau 3: o maior expoente', { c: 'm p', a: 'start', solto: true }) + caminho(`M${X[0] + 13} ${y - 54}V${y - 38}`, 'f-arco').replace('fill:none', 'fill:none;stroke-width:2.4');
  ['1', '−2', '−5', '6'].forEach((n, i) => { o += seta(X[i], y + 14, X[i], yb - 6, 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:2.4"').replace('f-seta', 'f-b2') + ret(X[i] - 30, yb, 60, 42, 'f-b0', 8) + texto(X[i], yb + 29, n, { c: 'm cos semh', solto: true }); });
  o += texto(150, yb + 27, 'coeficientes', { c: 'cos', a: 'end', solto: true });
  return o + texto(X[3], yb + 68, 'P(0) = 6', { c: 'm', solto: true }) + texto(X[0] - 30, yb + 68, 'P(1) = 1 − 2 − 5 + 6 = 0', { c: 'm', a: 'start', solto: true });
};

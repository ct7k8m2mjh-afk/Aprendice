/** Os seis sólidos básicos, com o volume de cada um embaixo. */
import { texto, seg } from './ferramentas.mjs';
import { cav, caixa, poliedro, cilindro, cone, esfera, lig, EL } from './M11.1.mjs';
export const desc = 'Seis sólidos, com o nome de cada medida, e o volume de cada um. Cubo: a ao cubo. Caixa: a vezes b vezes c. Cilindro: pi r ao quadrado vezes h. Pirâmide: base vezes altura, dividido por 3. Cone: pi r ao quadrado vezes h, dividido por 3. Esfera: 4 terços de pi R ao cubo.';
export const alturas = [420, 390, 360];
export const desenho = (H) => {
  const L = H / 2, X = [128, 324, 512], s = (L - 100) / 1.3; let o = '';
  const frac = (x, y, a, b) => texto(x, y - 7, a, { c: 'p', solto: true }) + seg(x - a.length * 5.4 - 3, y, x + a.length * 5.4 + 3, y, 'f-r').replace('class="f-r"', 'class="f-r" style="stroke-width:1.6"') + texto(x, y + 19, b, { c: 'p', solto: true });
  const y1 = L - 78, y2 = 2 * L - 78, nome = (x, y, n) => texto(x, y + 22, n, { solto: true }), med = (x, y, n, a = 'middle') => texto(x, y, n, { c: 'cos semh', a, solto: true });
  // em cima: base vezes altura
  { const a = s * .96; o += caixa(cav(X[0] - a * .69, y1, a), 1, 1, 1).tudo + med(X[0] - a * .19, y1 - 7, 'a') + nome(X[0], y1, 'cubo') + texto(X[0], y1 + 52, 'a³', { c: 'm p', solto: true }); }
  { const a = s * .5; const P = cav(X[1] - a * 1.6, y1, a), b = P(2.5, .9, 0); o += caixa(P, 2.5, 1.8, 1.5).tudo + med(P(1.25, 0, 0)[0], y1 - 7, 'a') + med(b[0] + 8, b[1] + 16, 'b', 'start') + med(P(2.5, 1.8, 0)[0] + 9, P(2.5, 1.8, .75)[1] + 6, 'c', 'start') + nome(X[1], y1, 'caixa') + texto(X[1], y1 + 52, 'a · b · c', { c: 'm p', solto: true }); }
  { const r = s * .46; const yc = y1 - r * EL, h = s * 1.02; o += cilindro(X[2], yc, r, h) + seg(X[2], yc - h, X[2] + r, yc - h, 'f-pj') + med(X[2] + r / 2, yc - h - r * EL - 7, 'r') + med(X[2] + r + 10, yc - h / 2 + 6, 'h', 'start') + nome(X[2], y1, 'cilindro') + texto(X[2], y1 + 52, 'πr² · h', { c: 'm p', solto: true }); }
  // embaixo: dividido por 3, e a esfera
  { const a = s * 1.02, P = cav(X[0] - a * .69, y2, a), q = poliedro(P, [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [.5, .5, 1.08]], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]); const m = P(.5, .5, .26); o += q.tudo + lig(P(.5, .5, 0), q.p[4], 'f-pj') + med(m[0] - 7, m[1], 'h', 'end') + nome(X[0], y2, 'pirâmide') + frac(X[0], y2 + 50, 'base · h', '3'); }
  { const r = s * .56; const yc = y2 - r * EL; o += cone(X[1], yc, r, s * 1.08) + seg(X[1], yc, X[1], yc - s * 1.08, 'f-pj') + seg(X[1], yc, X[1] + r, yc, 'f-pj') + med(X[1] - 7, yc - s * .42, 'h', 'end') + med(X[1] + r * .42, yc - r * EL - 3, 'r') + nome(X[1], y2, 'cone') + frac(X[1], y2 + 50, 'πr² · h', '3'); }
  { const r = s * .6; o += esfera(X[2], y2 - r, r) + seg(X[2], y2 - r, X[2] + r, y2 - r, 'f-pj') + med(X[2] + r * .5, y2 - r - r * EL - 4, 'R') + nome(X[2], y2, 'esfera') + frac(X[2], y2 + 50, '4πR³', '3'); }
  return o;
};

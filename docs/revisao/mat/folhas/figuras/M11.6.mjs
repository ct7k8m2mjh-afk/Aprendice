/** Os seis sólidos básicos, com o volume de cada um embaixo. */
import { texto, seg } from './ferramentas.mjs';
import { cav, caixa, poliedro, cilindro, cone, esfera, lig, EL } from './M11.1.mjs';
export const desc = 'Seis sólidos e o volume de cada um. Cubo: a ao cubo. Caixa: a vezes b vezes c. Cilindro: pi r ao quadrado vezes h. Pirâmide: base vezes altura, dividido por 3. Cone: pi r ao quadrado vezes h, dividido por 3. Esfera: 4 terços de pi R ao cubo.';
export const alturas = [420, 390, 360];
export const desenho = (H) => {
  const L = H / 2, X = [128, 324, 512], s = (L - 100) / 1.3; let o = '';
  const frac = (x, y, a, b) => texto(x, y - 7, a, { c: 'p', solto: true }) + seg(x - a.length * 5.4 - 3, y, x + a.length * 5.4 + 3, y, 'f-r').replace('class="f-r"', 'class="f-r" style="stroke-width:1.6"') + texto(x, y + 19, b, { c: 'p', solto: true });
  const y1 = L - 78, y2 = 2 * L - 78, nome = (x, y, n) => texto(x, y + 22, n, { solto: true });
  // em cima: base vezes altura
  { const a = s * .96; o += caixa(cav(X[0] - a * .69, y1, a), 1, 1, 1).tudo + nome(X[0], y1, 'cubo') + texto(X[0], y1 + 52, 'a³', { c: 'm p', solto: true }); }
  { const a = s * .5; o += caixa(cav(X[1] - a * 1.6, y1, a), 2.5, 1.8, 1.5).tudo + nome(X[1], y1, 'caixa') + texto(X[1], y1 + 52, 'a · b · c', { c: 'm p', solto: true }); }
  { const r = s * .46; o += cilindro(X[2], y1 - r * EL, r, s * 1.02) + nome(X[2], y1, 'cilindro') + texto(X[2], y1 + 52, 'πr² · h', { c: 'm p', solto: true }); }
  // embaixo: dividido por 3, e a esfera
  { const a = s * 1.02, P = cav(X[0] - a * .69, y2, a), q = poliedro(P, [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [.5, .5, 1.08]], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]); o += q.tudo + lig(P(.5, .5, 0), q.p[4], 'f-pj') + nome(X[0], y2, 'pirâmide') + frac(X[0], y2 + 50, 'base · h', '3'); }
  { const r = s * .56; o += cone(X[1], y2 - r * EL, r, s * 1.08) + nome(X[1], y2, 'cone') + frac(X[1], y2 + 50, 'πr² · h', '3'); }
  { const r = s * .6; o += esfera(X[2], y2 - r, r) + nome(X[2], y2, 'esfera') + frac(X[2], y2 + 50, '4πR³', '3'); }
  return o;
};

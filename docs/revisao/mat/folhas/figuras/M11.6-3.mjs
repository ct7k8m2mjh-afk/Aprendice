/** Um quadrado de 1 m por 1 m com 1 mm de água em cima é a mesma água de um cubo de 10 cm: 1 litro. */
import { texto, seg } from './ferramentas.mjs';
import { cav, caixa, meio } from './M11.1.mjs';
export const desc = 'Chuva cai em um quadrado de chão de 1 metro por 1 metro e deixa uma camada de água de 1 milímetro. Essa água cabe em um cubo de 10 centímetros de aresta: é 1 litro.';
export const alturas = [360, 300, 270];
export const desenho = (H) => {
  const nl = H >= 360 ? 5 : H >= 300 ? 3 : 2, yb = H >= 360 ? 295 : H >= 300 ? 235 : 205, s = 262, P = cav(48, yb, s), e = .05;
  const chao = caixa(P, 1, 1, e, { cor: 'f-tri' });
  let o = chao.fundo + chao.frente;
  const b = meio(P(1, 0, 0), P(1, 1, 0));
  o += texto(P(.5, 0, 0)[0], yb + 28, '1 m') + texto(b[0] + 12, b[1] + 20, '1 m', { a: 'start', solto: true });
  const t = P(.5, .5, e); o += texto(t[0], t[1] + 7, 'camada de 1 mm', { c: 'm p semh', solto: true });
  // a chuva
  const y0 = P(0, 1, e)[1] - (nl * 28 + 6);
  for (let k = 0; k < nl; k++) for (let i = 0; i < 7; i++) { const x = 126 + i * 42 + (k % 2) * 21, y = y0 + k * 28; if (x < 408) o += seg(x + 5, y, x, y + 15, 'f-arco'); }
  o += texto(433, yb - 32, '=', { c: 'm' });
  const Q = cav(466, yb, 94), c = caixa(Q, 1, 1, 1, { cor: 'f-tri' }), m = Q(.62, 0, .5);
  o += c.fundo + c.tras + c.frente + texto(m[0] + 4, m[1] + 4, '1 L', { c: 'm p semh', solto: true }) + texto(Q(.5, 0, 0)[0], yb + 28, '10 cm');
  return o;
};

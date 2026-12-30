import { texto, seg, ponto, pauta, fracao } from './ferramentas.mjs';
export const desc = 'Reta com os pontos A, S, B e S linha. AB mede 8. O ponto S fica dentro, com AS igual a 6 e SB igual a 2. O ponto S linha fica fora, depois de B, com AS linha igual a 12 e S linha B igual a 4. Nos dois casos a razão é 3.';
export const alturas = [330, 300, 270];
/** a razão, com AS em terracota e SB em azul, como nas barras */
const razao = (x, y, a, b) => { let i = 0; return fracao(x, y, a, b).replace(/class="f-t"/g, () => `class="f-t t-${i++ ? 'sen' : 'cos'}"`); };
export const desenho = (H) => {
  const u = 42, x0 = 62, y = pauta(H / 2 - 10), X = (n) => x0 + n * u, d = H >= 330 ? 74 : 62, e = 34;
  const barra = (a, b, yy, c) => seg(X(a) + 4, yy, X(b) - 4, yy, 'f-' + c), n = (a, b, yy, s, c) => texto((X(a) + X(b)) / 2, yy, s, { c: 'm ' + c, solto: true });
  return [0, 6, 8].map((k) => seg(X(k), y - d - 8, X(k), y, 'f-pj')).join('') + [0, 12].map((k) => seg(X(k), y, X(k), y + d + 8, 'f-pj')).join('') + seg(X(8), y, X(8), y + e + 8, 'f-pj')
    + barra(0, 6, y - d, 'cos') + n(0, 6, y - d - 12, 'AS = 6', 'cos') + barra(6, 8, y - d, 'sen') + n(6, 8, y - d - 12, 'SB = 2', 'sen')
    + barra(8, 12, y + e, 'sen') + n(8, 12, y + e - 10, 'S’B = 4', 'sen') + barra(0, 12, y + d, 'cos') + n(0, 8, y + d + 27, 'AS’ = 12', 'cos')
    + seg(x0 - 20, y, X(12) + 24, y) + [0, 8].map((k) => ponto(X(k), y, 'f-A', 7)).join('') + [6, 12].map((k) => ponto(X(k), y, 'f-P', 8)).join('')
    + texto(X(0) - 8, y - 14, 'A', { c: 'm', a: 'end', solto: true }) + texto(X(8) + 10, y - 14, 'B', { c: 'm', a: 'start', solto: true }) + texto(X(6) - 10, y - 14, 'S', { c: 'm p', a: 'end', solto: true }) + texto(X(12), y - 16, 'S’', { c: 'm p', solto: true })
    + razao(X(9.7), y - d - 6, 6, 2) + texto(X(9.7) + 22, y - d + 1, '= 3', { c: 'm', a: 'start', solto: true }) + razao(X(9.7), y + d + 34, 12, 4) + texto(X(9.7) + 22, y + d + 41, '= 3', { c: 'm', a: 'start', solto: true });
};

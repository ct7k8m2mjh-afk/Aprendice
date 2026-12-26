/** À esquerda, um caminho A-E-G-B no cubo e a marca dele no chão (AC e CB). À direita, a planificação do cubo, com as faces opostas de letra igual. */
import { texto, area, ponto, arco } from './ferramentas.mjs';
import { cav, caixa, lig, lin } from './M11.1.mjs';
export const desc = 'À esquerda, um cubo de base ABCD, com E, F, G e H em cima de A, B, C e D. Um caminho azul sobe de A até E, atravessa o teto até G e desce inclinado até B. A projeção dele no chão são os segmentos AC e CB. À direita, a planificação do cubo em cruz: 6 quadrados, com a mesma letra nas faces opostas. Um arco liga dois lados que se juntam ao dobrar: os que formam um canto para dentro.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const s = Math.min((H - 88) / 1.3214, 176), yb = 24 + s * 1.3214 + (H - 88 - s * 1.3214) / 2, P = cav(76, yb, s), q = caixa(P, 1, 1, 1, { cor: 'f-q' }), [A, B, C, D, E, F, G, h] = q.p;
  let o = q.fundo + area([A, B, C, D], 'f-tc') + q.tras + q.frente + lig(A, C, 'f-cos') + lig(C, B, 'f-cos') + lin([A, E, G, B], 'f-sen') + [A, E, G, B].map((p) => ponto(...p, 'f-A', 5)).join('');
  const n = (p, dx, dy, t) => texto(p[0] + dx, p[1] + dy, t, { c: 'm', solto: true });
  o += n(A, -14, 16, 'A') + n(B, 8, 24, 'B') + n(C, 16, 6, 'C') + n(D, -14, -6, 'D') + n(E, -16, 4, 'E') + n(F, -14, 24, 'F') + n(G, 16, 0, 'G') + n(h, -4, -9, 'H');
  o += texto(116, H - 5, 'caminho', { c: 'p' }) + texto(256, H - 5, 'projeção no chão', { c: 'cos' });
  // a planificação: 4 faces em fila, com uma de cada lado da 2.ª
  const c = Math.min((H - 66) / 4, 62), x0 = 502 - c * 1.5, y0 = 8 + (H - 66 - 4 * c) / 2, Q = [[1, 0, 'x'], [1, 1, 'y'], [1, 2, 'x'], [1, 3, 'y'], [0, 1, 'z'], [2, 1, 'z']];
  for (const [i, j, t] of Q) { const x = x0 + i * c, y = y0 + j * c, r = [[x, y], [x + c, y], [x + c, y + c], [x, y + c]]; o += area(r, t === 'x' ? 'f-tri' : t === 'y' ? 'f-tc' : 'f-q') + lin(r, 'f-r', true) + texto(x + c / 2, y + c / 2 + 8, t, { c: 'm semh', solto: true }); }
  // o arco liga dois lados que se juntam ao dobrar: os de um canto para dentro
  o += arco(x0 + 2 * c, y0 + c, c / 2, 4, 86, 'f-arco') + ponto(x0 + 2 * c, y0 + c / 2, 'f-P', 4) + ponto(x0 + 2.5 * c, y0 + c, 'f-P', 4);
  o += texto(502, H - 5, 'letra igual: faces opostas');
  return o;
};

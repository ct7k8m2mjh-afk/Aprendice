/** A caixa ABCDEFGH: AB e HG paralelas (no plano pintado); AB e CG reversas (nenhum plano tem as duas). */
import { texto, area } from './ferramentas.mjs';
import { cav, caixa, lig, meio } from './M11.1.mjs';
export const desc = 'Caixa de cantos A, B, C e D embaixo e E, F, G e H em cima. As retas AB e HG, em azul, são paralelas e estão no plano pintado. A reta CG, em terracota, não cruza AB nem está em um plano com ela: as duas são reversas.';
export const alturas = [360, 330, 300];
export const desenho = (H) => {
  const s = H >= 360 ? 86 : H >= 330 ? 78 : 69, yb = H - 35, P = cav(320 - s * (4 + 1.149) / 2, yb, s), q = caixa(P, 4, 3, 2.4, { cor: '' }), [A, B, C, D, E, F, G, HH] = q.p;
  const T = (p, dx, dy, n, c = 'm') => texto(p[0] + dx, p[1] + dy, n, { c, solto: true });
  let o = area([A, B, G, HH], 'f-tri') + q.tras + q.frente + lig(A, B, 'f-sen') + lig(HH, G, 'f-sen') + lig(C, G, 'f-cos');
  o += T(A, -16, 8, 'A') + T(B, 14, 20, 'B') + T(C, 18, 8, 'C') + T(D, 16, -10, 'D', 'm semh') + T(E, -16, 6, 'E') + T(F, -16, 24, 'F', 'm semh') + T(G, 16, 2, 'G') + T(HH, -14, -4, 'H');
  o += texto(A[0] + 2 * s, yb + 28, 'r', { c: 'm sen' }) + texto(HH[0] + 2 * s, HH[1] - 10, 't', { c: 'm sen', solto: true }) + texto(C[0] + 14, meio(C, G)[1] + 6, 's', { c: 'm cos', a: 'start', solto: true });
  return o;
};

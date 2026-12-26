/** A caixa 6 × 3 × 2 e o cubo: em cada um, a diagonal do chão (terracota) e a que atravessa o sólido (azul). */
import { texto, area } from './ferramentas.mjs';
import { cav, caixa, lig, meio, reto3, tx } from './M11.1.mjs';
export const desc = 'Uma caixa de medidas a, b e c e um cubo de aresta a. Nos dois, a diagonal do chão e a altura são os catetos de um triângulo retângulo; a hipotenusa é a diagonal que atravessa o sólido. No cubo, a do chão mede a vezes raiz de 2, e a de dentro, a vezes raiz de 3.';
export const alturas = [270, 240];
export const desenho = (H) => {
  const yb = H >= 270 ? 235 : 205; let o = '';
  const um = (P, a, b, c, nomes) => {
    const q = caixa(P, a, b, c, { cor: 'f-q' }), A = P(0, 0, 0), B = P(a, b, 0), C = P(a, b, c), k = 16 / (P(1, 0, 0)[0] - P(0, 0, 0)[0]), d = Math.hypot(a, b);
    return q.fundo + q.tras + area([A, B, C], 'f-tri') + q.frente + lig(A, B, 'f-cos') + lig(A, C, 'f-sen') + reto3(P, [a, b, 0], [-a / d, -b / d, 0], [0, 0, 1], k) + nomes(A, B, C, P);
  };
  const S = (x, y, s, c, a = 'middle') => (Array.isArray(s) ? tx : texto)(x, y, s, { c, a, solto: true });
  o += um(cav(46, yb, 44), 6, 3, 2, (A, B, C, P) => {
    const l = meio(P(6, 0, 0), B), e = meio(B, C);
    return texto(P(3, 0, 0)[0], yb + 28, 'a = 6') + S(l[0] + 10, l[1] + 20, 'b = 3', '', 'start') + S(e[0] + 10, e[1] + 6, 'c = 2', '', 'start') + S(A[0] + 214, yb - 40, 'd', 'm cos semh') + S(A[0] + 200, yb - 102, 'D', 'm sen semh');
  });
  o += um(cav(420, yb, 128), 1, 1, 1, (A, B, C, P) => {
    const l = meio(P(1, 0, 0), B), e = meio(B, C);
    return texto(P(.5, 0, 0)[0], yb + 28, 'a') + S(l[0] + 10, l[1] + 20, 'a', '', 'start') + S(e[0] + 10, e[1] + 6, 'a', '', 'start') + S(A[0] + 96, yb - 36, ['a', { r: 2 }], 'm cos semh') + S(A[0] + 82, yb - 104, ['a', { r: 3 }], 'm sen semh');
  });
  return o;
};

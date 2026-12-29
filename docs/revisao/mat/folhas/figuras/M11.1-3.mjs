/** A caixa 6 × 3 × 2 e o cubo: em cada um, a diagonal do chão (terracota) e a que atravessa o sólido (azul). */
import { MEIO, texto, area } from './ferramentas.mjs';
import { cav, caixa, lig, meio, reto3, tx } from './M11.1.mjs';
export const desc = 'Uma caixa de medidas a, b e c e um cubo de aresta a. Nos dois, a diagonal do chão e a altura são os catetos de um triângulo retângulo; a hipotenusa é a diagonal que atravessa o sólido. No cubo, a do chão mede a vezes raiz de 2, e a de dentro, a vezes raiz de 3.';
export const alturas = [480, 450, 420, 390, 360, 330, 270, 240];
/** com altura, a caixa fica em cima e o cubo embaixo dela, os dois no meio; sem altura, lado a lado. [canto x, base y, px por unidade] */
const pilha = (ya, sa, yc, sc) => [[MEIO - (7.15 * sa + 52) / 2, ya, sa], [MEIO - 1.383 * sc / 2, yc, sc]];
const LUGAR = { 480: pilha(205, 67, 445, 142), 450: pilha(205, 67, 415, 122), 420: pilha(175, 58, 385, 122), 390: pilha(175, 58, 355, 104), 360: pilha(161, 53, 325, 98), 330: pilha(145, 48, 295, 90), 270: [[46, 235, 44], [420, 235, 128]], 240: [[46, 205, 44], [420, 205, 128]] };
export const desenho = (H) => {
  const [[xa, ya, sa], [xc, yc, sc]] = LUGAR[H], qa = sa / 44, qc = sc / 128; let o = '';
  const um = (P, a, b, c, nomes) => {
    const q = caixa(P, a, b, c, { cor: 'f-q' }), A = P(0, 0, 0), B = P(a, b, 0), C = P(a, b, c), k = 16 / (P(1, 0, 0)[0] - P(0, 0, 0)[0]), d = Math.hypot(a, b);
    return q.fundo + q.tras + area([A, B, C], 'f-tri') + q.frente + lig(A, B, 'f-cos') + lig(A, C, 'f-sen') + reto3(P, [a, b, 0], [-a / d, -b / d, 0], [0, 0, 1], k) + nomes(A, B, C, P);
  };
  const S = (x, y, s, c, a = 'middle') => (Array.isArray(s) ? tx : texto)(x, y, s, { c, a, solto: true });
  o += um(cav(xa, ya, sa), 6, 3, 2, (A, B, C, P) => {
    const l = meio(P(6, 0, 0), B), e = meio(B, C);
    return texto(P(3, 0, 0)[0], ya + 28, 'a = 6') + S(l[0] + 10, l[1] + 20, 'b = 3', '', 'start') + S(e[0] + 10, e[1] + 6, 'c = 2', '', 'start') + S(A[0] + 214 * qa, ya - 40 * qa, 'd', 'm cos semh') + S(A[0] + 200 * qa, ya - 102 * qa, 'D', 'm sen semh');
  });
  o += um(cav(xc, yc, sc), 1, 1, 1, (A, B, C, P) => {
    const l = meio(P(1, 0, 0), B), e = meio(B, C);
    return texto(P(.5, 0, 0)[0], yc + 28, 'a') + S(l[0] + 10, l[1] + 20, 'a', '', 'start') + S(e[0] + 10, e[1] + 6, 'a', '', 'start') + S(A[0] + 96 * qc, yc - 36 * qc, ['a', { r: 2 }], 'm cos semh') + S(A[0] + (sc - 32) / 0.955, yc - sc + 26, ['a', { r: 3 }], 'm sen semh', 'end');
  });
  return o;
};

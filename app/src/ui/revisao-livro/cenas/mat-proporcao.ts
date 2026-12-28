/** A cena da casa "Razão e proporção" (dono, 28/12/2026). Regras das cenas em motor.ts. */
import { area, em, fracao, reta, risco, txt, type Cena } from './motor';

const forte = { c: 'c-m c-mf' };

/** Razão e proporção (M02.1): dobra a polpa, dobra a água; a razão continua a mesma (os números são os da primeira página do
 *  tópico). Os copos ficam juntos em cima da fração deles: 2 e 3 à esquerda, 4 e 6 à direita. */
export const proporcao: Cena = {
  dur: 5.8,
  legenda: 'Na proporção, as quantidades mudam e a razão continua igual.',
  desc: 'À esquerda, 2 copos de polpa para 3 de água, em cima da fração 2 sobre 3. À direita, o dobro: 4 copos de polpa e 6 de água, em cima de 4 sobre 6. Uma seta de vezes 2 em cima e outra embaixo.',
  quadro: (s) => {
    const L = 14, passo = 18, yP = 12, yA = 46, alto = 24, xe = 97, xd = 224; // xe, xd: o meio de cada grupo e da fração dele
    const larg = (n: number) => n * passo - (passo - L), lugar = (meio: number, n: number, i: number) => meio - larg(n) / 2 + i * passo;
    const copo = (x: number, y: number, p: number, c: string) => area(`M${x.toFixed(2)} ${y}h${L}l-2 ${alto}h${4 - L}Z`, p, c);
    const fila = (y: number, n: number, p: number, c: string) => Array.from({ length: n }, (_, i) => copo(lugar(xe, n, i), y, p, c)).join('');
    // duas cópias do grupo da esquerda atravessam, uma depois da outra: vezes 2
    const dobro = (y: number, n: number, t: number, c: string) => [0, 1].map((k) => { const v = em(s, t + k * .45, t + k * .45 + .6); return v <= 0 ? '' : Array.from({ length: n }, (_, i) => { const a = lugar(xe, n, i), b = lugar(xd, 2 * n, k * n + i); return copo(a + (b - a) * v, y, 1, c); }).join(''); }).join('');
    const cP = 'c-a c-a3 c-fio', cA = 'c-a c-fio', n1 = em(s, 1.0, 1.4), n2 = em(s, 2.7, 3.1), falta = n2 * (1 - em(s, 4.6, 4.8)), acha = em(s, 5.0, 5.4);
    const arco = (y: number, dy: number, p: number) => risco(`M${xe + 12} ${y}Q${(xe + xd) / 2} ${y + dy} ${xd - 13} ${y}`, p, 'c-l c-fino') + (p > 0.98 ? `<path class="c-l c-fino" d="M${xd - (dy < 0 ? 23 : 21)} ${y + (dy < 0 ? -9 : 9)}L${xd - 13} ${y}L${xd - 25} ${y + (dy < 0 ? 1 : -1)}"/>` : '');
    return txt(12, yP + 18, 'polpa', em(s, 0, 0.4), { c: 'c-r c-esc', a: 'start' }) + txt(12, yA + 18, 'água', em(s, 0.4, 0.8), { c: 'c-r c-esc', a: 'start' })
      + dobro(yP, 2, 1.6, cP) + fila(yP, 2, em(s, 0.1, 0.5), cP) + dobro(yA, 3, 3.3, cA) + fila(yA, 3, em(s, 0.5, 0.9), cA)
      + fracao(xe, 138, 2, 3, n1, { t: 30, meia: 15 }) + txt((xe + xd) / 2, 147, '=', n2, { t: 30 })
      + txt(xd, 131, 4, n2, { t: 30 }) + reta(xd - 15 * n2, 138, xd + 15 * n2, 138, n2 > 0 ? 1 : 0, 'c-l c-fino c-tinta')
      + txt(xd, 161.4, '?', falta, { t: 30 }) + txt(xd, 161.4, 6, acha, { ...forte, t: 30 })
      + arco(110, -18, em(s, 2.4, 2.8)) + txt((xe + xd) / 2, 97, '× 2', em(s, 2.5, 2.9), { ...forte, t: 22 })
      + arco(168, 18, em(s, 4.2, 4.6)) + txt((xe + xd) / 2, 193, '× 2', em(s, 4.3, 4.7), { ...forte, t: 22 });
  },
};

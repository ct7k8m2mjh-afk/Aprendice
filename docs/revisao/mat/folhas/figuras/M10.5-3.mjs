import { texto, seg, fracao, arco, circulo, ponto } from './ferramentas.mjs';
export const desc = 'Ciclo com a altura 1 meio marcada no eixo em pé. Dois pontos têm esse seno: um em π sobre 6 e o espelho dele em 5π sobre 6. O arco grosso acima deles é onde o seno é maior que 1 meio.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const R = (H - 56) / 2, cx = 320, cy = 30 + R, q = (g) => [cx + R * Math.cos(g * Math.PI / 180), cy - R * Math.sin(g * Math.PI / 180)], P = q(30), E = q(150);
  return seg(cx - R - 24, cy, cx + R + 24, cy, 'f-ax') + seg(cx, cy - R - 16, cx, cy + R + 14, 'f-ax') + circulo(cx, cy, R) + arco(cx, cy, R, 30, 150, 'f-arco f-g')
    + seg(...E, ...P, 'f-pj') + seg(cx, cy, ...P, 'f-r') + seg(cx, cy, ...E, 'f-r') + seg(cx, cy, cx, cy - R / 2, 'f-sen')
    + arco(cx, cy, R * .3, 0, 30) + arco(cx, cy, R * .3, 150, 180)
    + ponto(...P, 'f-P', 8) + ponto(...E, 'f-P', 8)
    + fracao(P[0] + 34, P[1], 'π', '6', { c: 'm' }) + fracao(E[0] - 36, E[1], '5π', '6', { c: 'm', m: 15 })
    + fracao(cx + 20, cy - R / 2 - 28, '1', '2', { c: 'sen' }) + texto(cx + 12, cy - R - 12, 'sen', { c: 'sen', a: 'start', solto: true })
    + texto(cx + R * .3 + 24, cy - R * .06, 'θ', { c: 'm p', solto: true }) + texto(cx - R * .3 - 24, cy - R * .06, 'θ', { c: 'm p', solto: true })
    + fracao(cx + R * .77 + 86, cy - R * .8, '1', '2', { c: 'p' }) + texto(cx + R * .77 + 64, cy - R * .8 + 6, 'sen x >', { c: 'p', a: 'end', solto: true });
};

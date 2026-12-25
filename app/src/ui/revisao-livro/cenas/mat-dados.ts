/** Cenas de Matemática: Contagem e estatística, e Álgebra avançada. Regras das cenas em motor.ts. */
import { em, grupo, mix, reta, txt, type Cena } from './motor';

const forte = { c: 'c-m c-mf' };

/** Análise combinatória (M13.1): cada camisa se junta a cada calça */
export const combinatoria: Cena = {
  dur: 5.6,
  legenda: 'Etapas independentes: multiplique as opções de cada etapa.',
  desc: 'Tabela com três camisas no alto e duas calças à esquerda. Em cada encontro há uma camisa com uma calça: 3 vezes 2, seis combinações.',
  quadro: (s) => {
    const X = [128, 188, 248], Y = [66, 122], cor = ['c-a c-l c-fino', 'c-a c-a2 c-l c-fino', 'c-a c-a3 c-l c-fino'];
    const camisa = (k: number) => `<path class="${cor[k]}" d="M-7 0L-17 5L-13 14L-9 12V24H9V12L13 14L17 5L7 0Q0 5 -7 0Z"/>` + (k === 1 ? '<path class="c-l c-fino" d="M-9 15H9M-9 20H9"/>' : k === 2 ? '<path class="c-l c-fino" d="M0 6V24"/>' : '');
    const calca = (k: number) => `<path class="${cor[k * 2]}" d="M-9 0H9L10 ${k ? 24 : 15}H2L0 7L-2 ${k ? 24 : 15}H-10Z"/>`;
    const p0 = em(s, 0, 0.5), p1 = em(s, 0.5, 1.0);
    let q = reta(92, 44, 284, 44, p1, 'c-l c-fino') + reta(92, 44, 92, 172, p1, 'c-l c-fino');
    // as camisas descem para cada linha; as calças andam para cada coluna
    // (as peças que vão mais longe são desenhadas antes: passam por trás dos conjuntos prontos)
    for (const l of [1, 0]) for (const c of [2, 1, 0]) {
      const x = X[c], y = Y[l], t = 1.3 + l * 1.3 + c * 0.25, a = em(s, t, t + 0.7), b = em(s, t + 0.35, t + 1.05);
      if (b > 0) q += grupo(calca(l), mix(52, x, b), mix(y + 8, y + 24, b));
      if (a > 0) q += grupo(camisa(c), x, mix(10, y, a));
    }
    if (p0 > 0) q += `<g opacity="${p0}">` + X.map((x, c) => grupo(camisa(c), x, 10)).join('') + '</g>';
    if (p1 > 0) q += `<g opacity="${p1}">` + Y.map((y, l) => grupo(calca(l), 52, y + 8)).join('') + '</g>';
    return q + txt(188, 197, '3 × 2 = 6', em(s, 4.6, 5.1), { ...forte, t: 29 });
  },
};

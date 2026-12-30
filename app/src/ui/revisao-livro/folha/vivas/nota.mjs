/**
 * A FRASE DENTRO DO DESENHO (dono, 30/12/2026, sobre a frase no pé da figura: "O lugar onde esta este texto esta pessimo voce deve
 * estudar lugates melhores para colocar ele e a fonte esta péssima também, nao chama atencao").
 * Aprovada por ele no mesmo dia (`rev-desenho-frase`, "Ao lado do que muda"): escrita à mão ao lado da parte que muda, com uma seta.
 * A cena que usa exporta `nota(H, e, tela)`, com `e` = o estado do instante (momento, pedaços da frase e valores) e `tela` = { z, extra }:
 * quanto a folha encolhe a figura (a letra cresce para nunca ter menos de 26 px à vista) e quanto ela é mais larga que os 668 px. A frase
 * vem em dois pedaços: o primeiro diz de que parte se fala; o segundo, o que acontece com ela, maior e na cor da linha do gráfico.
 */
/**
 * TAMANHO E ESPAÇO DA NOTA, um valor só para todas as cenas (dono, 30/12/2026: "quando os textos ficam muito separados isso da um aspecto
 * puluido" e "Voce tem que testas com varios tipos de tamanhos espacos etc"). Saíram da prancha docs/revisao/mat/cenas/referencias/prancha-espacos.jpg:
 * a mais junta em que nenhuma letra encosta na de baixo. A 1ª linha tem 26 px na tela, seja qual for a folha; a 2ª, 1,15 vez isso; e a
 * distância entre as duas é 0,82 da letra da 2ª. O que é outra coisa fica a pelo menos o dobro disso.
 */
export const LETRA = 26.2, MAIOR = 1.15, ENTRELINHA = 0.82;
export const tamanhos = (z = 1) => { const t1 = Math.min(34, LETRA / z), t2 = t1 * MAIOR; return { t1, t2, salta: t2 * ENTRELINHA }; };
const n = (x) => (Math.round(x * 10) / 10).toString(), lim = (x) => Math.max(0, Math.min(1, x));
const op = (svg, p) => (p <= 0.01 ? '' : p >= 0.999 ? svg : `<g style="opacity:${p.toFixed(2)}">${svg}</g>`);
const letra = (c, x, y, s, tam, a = 'start') => `<text class="${c}" style="font-size:${tam}px" x="${n(x)}" y="${n(y)}" text-anchor="${a}">${s.trim().replace(/\.$/, '').replace('³', '<tspan style="font-size:.6em" dy="-.55em">3</tspan>')}</text>`;
/** à mão, com a seta: a linha sai do texto e chega à coisa. `seta` = [de, meio, até], em px; `p` = quanto dela já foi riscado */
export const aoLado = ([um, dois], { x, y, a = 'start', cor = '', seta, t1 = LETRA, t2 = t1 * MAIOR, salta = t2 * ENTRELINHA }) => {
  let r = '';
  if (seta) {
    const p = 1 - (1 - lim(um.op)) ** 2, [A, B, C] = seta, q = (t) => [0, 1].map((i) => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * B[i] + t * t * C[i]), P = Array.from({ length: 13 }, (_, i) => q(p * i / 12)), g = Math.atan2(P[12][1] - P[10][1], P[12][0] - P[10][0]), f = (d) => `${n(P[12][0] - 10 * Math.cos(g + d))} ${n(P[12][1] - 10 * Math.sin(g + d))}`;
    r = `<path class="f-traco" d="M${P.map((v) => v.map(n).join(' ')).join('L')}"/>` + (p > 0.6 ? `<path class="f-traco" d="M${f(0.55)}L${P[12].map(n).join(' ')}L${f(-0.55)}"/>` : '');
  }
  return r + op(letra('f-mao f-nota', x, y, um.t, t1, a), um.op) + op(letra(`f-mao${cor && ' t-f'} f-nota${cor && ' t-' + cor}`, x, y + salta, dois.t, t2, a), dois.op);
};

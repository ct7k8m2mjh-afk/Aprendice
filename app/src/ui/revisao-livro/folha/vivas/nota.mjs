/**
 * A FRASE DENTRO DO DESENHO (dono, 30/12/2026, sobre a frase no pé da figura: "O lugar onde esta este texto esta pessimo voce deve
 * estudar lugates melhores para colocar ele e a fonte esta péssima também, nao chama atencao").
 * A cena que usa exporta `nota(H, e, estilo)`, com `e` = o estado do instante (momento, pedaços da frase e valores). A frase vem em dois
 * pedaços: o primeiro diz de que parte se fala, o segundo diz o que acontece com ela, maior e na cor da linha do gráfico.
 *   'lado'   escrita à mão ao lado da parte que muda, com uma seta até ela
 *   'alto'   grande, no alto da figura, com giz verde embaixo do que acontece
 *   'papel'  num papel preso com fita no canto da folha, que troca a cada momento
 */
import { ilustra } from './ilustra.mjs';
export const ESTILOS = ['lado', 'alto', 'papel'];
const n = (x) => (Math.round(x * 10) / 10).toString(), lim = (x) => Math.max(0, Math.min(1, x));
const op = (svg, p) => (p <= 0.01 ? '' : p >= 0.999 ? svg : `<g style="opacity:${p.toFixed(2)}">${svg}</g>`);
const letra = (c, x, y, s, tam, a = 'start') => `<text class="${c}" style="font-size:${tam}px" x="${n(x)}" y="${n(y)}" text-anchor="${a}">${s.trim().replace(/\.$/, '').replace('³', '<tspan style="font-size:.6em" dy="-.55em">3</tspan>')}</text>`;
/** à mão, com a seta: a linha sai do texto e chega à coisa. `seta` = [de, meio, até], em px; `p` = quanto dela já foi riscado */
export const aoLado = ([um, dois], { x, y, a = 'start', cor = '', seta, t1 = 28, t2 = 33, salta = 35 }) => {
  let r = '';
  if (seta) {
    const p = 1 - (1 - lim(um.op)) ** 2, [A, B, C] = seta, q = (t) => [0, 1].map((i) => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * B[i] + t * t * C[i]), P = Array.from({ length: 13 }, (_, i) => q(p * i / 12)), g = Math.atan2(P[12][1] - P[10][1], P[12][0] - P[10][0]), f = (d) => `${n(P[12][0] - 10 * Math.cos(g + d))} ${n(P[12][1] - 10 * Math.sin(g + d))}`;
    r = `<path class="f-traco" d="M${P.map((v) => v.map(n).join(' ')).join('L')}"/>` + (p > 0.6 ? `<path class="f-traco" d="M${f(0.55)}L${P[12].map(n).join(' ')}L${f(-0.55)}"/>` : '');
  }
  return r + op(letra('f-mao f-nota', x, y, um.t, t1, a), um.op) + op(letra(`f-mao${cor && ' t-f'} f-nota${cor && ' t-' + cor}`, x, y + salta, dois.t, t2, a), dois.op);
};
/** grande, no alto. `w1` e `w2` = a largura de cada pedaço (a cena mede) */
export const noAlto = ([um, dois], { x, y, w1, w2, cor = '', tam = 29 }) => {
  const x2 = x + w1 + 9, p = lim(dois.op);
  return (p > 0.01 ? `<path class="f-giz" d="M${n(x2 - 4)} ${n(y + 5)}Q${n(x2 + w2 * p * 0.5)} ${n(y + 1)} ${n(x2 - 4 + (w2 + 8) * p)} ${n(y + 4)}"/>` : '')
    + op(letra('f-t t-m f-alto', x, y, um.t, tam), um.op) + op(letra(`f-t t-m f-alto${cor && ' t-' + cor}`, x2, y, dois.t, tam), dois.op);
};
/** no papel preso com fita: a folha nova cai por cima da antiga. `fino` = [largura do 1º, do 2º pedaço]: numa linha só, quando a figura é baixa */
export const noPapel = ([um, dois], { x, y, w, h, cor = '', fino, tam = 26 }) => {
  const p = 1 - (1 - lim(um.op)) ** 2, g0 = fino ? 0 : -1.4, folha = (g, dy, o) => ilustra(fino ? 'vaso/papel-fino' : 'vaso/papel', { x, y: y + dy, w, h, px: 0.5, py: 0.1, gira: g, op: o }), c2 = `f-t f-papel t-semh${cor && ' t-' + cor}`, x0 = fino ? x - (fino[0] + fino[1] + 8) / 2 : x;
  return folha(g0, 0, 1) + (p < 1 ? folha(g0 + (fino ? 1.5 : 5) * (1 - p), -7 * (1 - p), p) : '')
    + (fino ? op(letra('f-t f-papel t-semh', x0, y + 0.98 * tam, um.t, tam), um.op) + op(letra(c2, x0 + fino[0] + 8, y + 0.98 * tam, dois.t, tam), dois.op) : op(letra('f-t f-papel t-semh', x, y + 31, um.t, 26, 'middle'), um.op) + op(letra(c2, x, y + 59, dois.t, 26, 'middle'), dois.op));
};

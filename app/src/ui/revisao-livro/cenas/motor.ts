/**
 * MOTOR DAS CENAS do tabuleiro: cada capítulo tem uma animação curta que mostra a ideia principal dele acontecendo
 * (pedido do dono, 25/12/2026: "CADE ANIMACOES DE COMO AS COISAS FUNCIONAM?"). Uma cena é uma função pura do tempo:
 * `quadro(s)` devolve o desenho (SVG, caixa de 300 x 200) no segundo `s`; o último quadro, `quadro(dur)`, é a figura
 * completa (é o que aparece com "reduzir movimento" e quando a animação termina). Todas as cenas usam só as peças
 * daqui, para saírem iguais: risco que se desenha, área que se pinta, texto que entra, peça que viaja.
 * Letras: conta à mão em Caveat (`c-m`), nomes em Familjen Grotesk (`c-r`, 17 no mínimo). Cores: tons da área do capítulo.
 */
export interface Cena {
  /** duração, em segundos */
  dur: number;
  /** a ideia, numa frase curta, embaixo do desenho */
  legenda: string;
  /** descrição do desenho completo, para quem não vê */
  desc: string;
  quadro: (s: number) => string;
}
export const CAIXA = { w: 300, h: 200 } as const;

const n = (v: number) => +v.toFixed(2);
const lim = (v: number) => Math.max(0, Math.min(1, v));
const suave = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
/** quanto já passou (0 a 1, com saída e chegada suaves) do trecho que vai do segundo `a` ao segundo `b` */
export const em = (s: number, a: number, b: number) => suave(lim((s - a) / (b - a)));
/** o mesmo, sem suavizar (giro e contagem em ritmo constante) */
export const reto = (s: number, a: number, b: number) => lim((s - a) / (b - a));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

type Ancora = 'start' | 'middle' | 'end';
export interface OpTexto { c?: string; a?: Ancora; t?: number }

/** risco que se desenha: `p` é quanto do caminho já foi traçado */
export function risco(d: string, p: number, c = 'c-l'): string {
  if (p <= 0) return '';
  return `<path class="${c}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${n(1 - p)}" d="${d}"/>`;
}
export const reta = (x1: number, y1: number, x2: number, y2: number, p: number, c?: string) => risco(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, p, c);
/** retângulo como caminho (para riscar ou pintar) */
export const ret = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
/** área que se pinta */
export function area(d: string, p: number, c = 'c-a'): string {
  if (p <= 0) return '';
  return `<path class="${c}" d="${d}" opacity="${n(p)}"/>`;
}
/** a letra à mão (Caveat) é inclinada: centralizada, a tinta sai 0,1 da altura à direita do meio pedido; aqui ela volta esse tanto */
const meio = (x: number, o: OpTexto) => ((o.a || 'middle') === 'middle' && (o.c || 'c-m').startsWith('c-m') ? x - 0.1 * (o.t ?? 28) : x);
/** texto que entra subindo um pouco */
export function txt(x: number, y: number, s: string | number, p: number, o: OpTexto = {}): string {
  if (p <= 0) return '';
  return `<text class="${o.c || 'c-m'}" x="${n(meio(x, o))}" y="${n(y + (1 - p) * 6)}" text-anchor="${o.a || 'middle'}"${o.t ? ` style="font-size:${o.t}px"` : ''} opacity="${n(p)}">${s}</text>`;
}
/** peça que viaja de (x1, y1) a (x2, y2) fazendo um arco; `p` é o caminho andado */
export function viaja(x1: number, y1: number, x2: number, y2: number, s: string | number, p: number, o: OpTexto & { arco?: number; some?: boolean } = {}): string {
  const x = mix(x1, x2, p), y = mix(y1, y2, p) - (o.arco ?? 14) * Math.sin(Math.PI * p);
  return `<text class="${o.c || 'c-m c-mf'}" x="${n(meio(x, o))}" y="${n(y)}" text-anchor="${o.a || 'middle'}"${o.t ? ` style="font-size:${o.t}px"` : ''}>${s}</text>`;
}
export function ponto(x: number, y: number, p: number, c = 'c-p', r = 5): string {
  if (p <= 0) return '';
  return `<circle class="${c}" cx="${n(x)}" cy="${n(y)}" r="${n(r * (0.4 + 0.6 * p))}" opacity="${n(p)}"/>`;
}
/** fração empilhada: numerador, barra e denominador (a barra fica em y, na cor dos números, e abre do centro: da esquerda, parecia um sinal de menos) */
export function fracao(x: number, y: number, a: string | number, b: string | number, p: number, o: OpTexto & { meia?: number } = {}): string {
  if (p <= 0) return '';
  const m = o.meia ?? 13, t = o.t ?? 26;
  return txt(x, y - 7, a, p, o) + reta(x - m * p, y, x + m * p, y, 1, (o.c || '').includes('c-mf') ? 'c-l c-fino' : 'c-l c-fino c-tinta') + txt(x, y + t * 0.78, b, p, o);
}
/** o sinal de raiz em volta de um número de largura `w`, com a base do texto em y */
export function raiz(x: number, y: number, w: number, p: number, c = 'c-l c-fino'): string {
  return risco(`M${n(x)} ${n(y - 9)}l4 -3l6 13l8 -29h${n(w)}`, p, c);
}
/** seta que cresce de (x1, y1) a (x2, y2) */
export function seta(x1: number, y1: number, x2: number, y2: number, p: number, c = 'c-l'): string {
  if (p <= 0) return '';
  const x = mix(x1, x2, p), y = mix(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1);
  const asa = (d: number) => `${n(x - 9 * Math.cos(a + d))} ${n(y - 9 * Math.sin(a + d))}`;
  return `<path class="${c}" d="M${n(x1)} ${n(y1)}L${n(x)} ${n(y)}M${asa(0.45)}L${n(x)} ${n(y)}L${asa(-0.45)}"/>`;
}
/** peças que andam juntas: o grupo vai de lugar (dx, dy) e, se preciso, gira `g` graus em volta de (cx, cy) */
export function grupo(dentro: string, dx: number, dy: number, g = 0, cx = 0, cy = 0): string {
  return `<g transform="translate(${n(dx)} ${n(dy)})${g ? ` rotate(${n(g)} ${n(cx)} ${n(cy)})` : ''}">${dentro}</g>`;
}
/** a cena inteira no meio do quadro: anda (dx, dy) sem mexer nas medidas de dentro (valores medidos pela tinta do quadro final) */
export const noMeio = (c: Cena, dx: number, dy: number): Cena => ({ ...c, quadro: (s) => grupo(c.quadro(s), dx, dy) });
/** setor de círculo: centro, raio e ângulos em graus, no sentido anti-horário a partir da direita */
export function setor(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const pt = (a: number) => `${n(cx + r * Math.cos((a * Math.PI) / 180))} ${n(cy - r * Math.sin((a * Math.PI) / 180))}`;
  return `M${n(cx)} ${n(cy)}L${pt(a0)}A${n(r)} ${n(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${pt(a1)}Z`;
}
/** a letra pi à mão, inclinada como a conta (a fonte da conta não tem essa letra): `x` é o meio e `y` a base, como nos textos */
export function letraPi(x: number, y: number, p: number, c = 'c-l c-fino c-tinta', t = 1): string {
  if (p <= 0) return '';
  x -= 2.8 * t; // a mesma volta dos textos à mão
  y += (1 - p) * 6; // e entra subindo com eles, na mesma linha de base
  return `<path class="${c}" opacity="${n(p)}" d="M${n(x - 6 * t)} ${n(y - 11 * t)}q${n(2 * t)} ${n(-3 * t)} ${n(5 * t)} ${n(-2.4 * t)}l${n(10 * t)} ${n(-0.6 * t)}M${n(x - 0.5 * t)} ${n(y - 13 * t)}q${n(-1 * t)} ${n(8 * t)} ${n(-5 * t)} ${n(13 * t)}M${n(x + 5.5 * t)} ${n(y - 13.6 * t)}q${n(-3 * t)} ${n(9 * t)} ${n(-1.5 * t)} ${n(12.4 * t)}q${n(1.4 * t)} ${n(2 * t)} ${n(4 * t)} ${n(-0.6 * t)}"/>`;
}

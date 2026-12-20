import { contraste, hex, mistura, rgb } from './contraste';
import type { Veredito } from './correcao';

/**
 * As cores do cartão do flashcard: o cartão inteiro na cor da matéria dele (ordem do dono, 17/12/2026: "A COR DO FLASH
 * CARD TEM QUE SER A COR DA MATÉRIA"; aprovado na página de aprovação em 18/12/2026, com o anel do resultado). O cartão é
 * o mesmo nos dois temas. Uma cor só, em tons (dono, 18/12/2026: "o cartão precisa ter uma única cor completa. Você pode
 * usar outros tons da cor de cada matéria"): nada de tom claro de outra cor no cartão. Tudo calculado aqui a partir da
 * paleta aprovada (docs/cores/paleta.json), por contraste:
 *   texto      creme (#FCFAF5) ou tinta (#2B2722), o que tiver mais contraste com a principal (nunca branco nem preto
 *              puros; todas as nove passam de 4,5:1, o teste corCartao confere)
 *   fraco      o texto um pouco apagado, só até onde ainda dá 4,5:1 (letra pequena)
 *   faixa      a faixa de baixo (campo, Corrigir, Não sei; "Curtiu"): a principal escurecida na direção do fundo suave
 *              escuro da MESMA matéria, no menor passo que fica visível (ΔL OKLab ≥ 0,09) e ainda dá ≥ 5:1 com o creme;
 *              nas matérias claras (Biologia, Física, Filosofia e Sociologia) ela cai perto do "texto claro" da paleta.
 *              Tudo na faixa é creme: campo num tom ainda mais fundo da matéria com letra creme, Corrigir creme com letra
 *              no fundo suave escuro, Não sei com contorno creme.
 *   res        a cor de cada resultado (faixa do alto, anel): o verde, o âmbar e o vermelho do site, escurecidos (cartão
 *              claro) ou clareados (cartão escuro) no menor passo que chega a 3:1 contra a principal. A LETRA do resultado
 *              fica na cor do texto do cartão; o círculo do ícone fica no verde, âmbar ou vermelho do site (ic).
 *   letra      o trecho que faltou na palavra certa e o aviso "Faltou o acento.": um tom da própria matéria (mesmo matiz
 *              da principal, mais claro ou mais escuro, com croma no máximo o da principal) no menor passo que chega a
 *              3:1 contra a principal (texto grande), com cor de matéria (croma ≥ 0,05, claridade OKLab entre 0,25 e
 *              0,95) e, dos dois lados, o mais longe do creme ou da tinta do resto da palavra (ΔE OKLab ≥ 0,12;
 *              letraDe). Nada de vermelho na letra (dono, 18/12/2026: "o cartão precisa ter uma única cor completa"); o
 *              vermelho do site fica só no anel e no ícone do resultado "Você errou" (res, ic).
 *              No Inglês nenhum tom mais escuro do cereja chega a 3:1 com ele: a letra sai num cereja claro, rosado.
 */
export const CREME = '#FCFAF5';
export const TINTA = '#2B2722';
const ALVO_TEXTO = 4.5;
const ALVO_GRANDE = 3;
/** o passo mínimo de claridade (OKLab) para a faixa de baixo se separar do cartão sem virar outra cor */
export const PASSO_FAIXA = 0.09;
/** o contraste mínimo do creme sobre a faixa (a letra pequena dela, "Curtiu este cartão?", ainda fica ≥ 4,5:1) */
export const CREME_NA_FAIXA = 5;
/** a distância mínima (OKLab) entre o tom da letra que faltou e o creme ou a tinta do resto da palavra */
export const LONGE_DO_TEXTO = 0.12;
/** o croma mínimo (OKLab) do tom da letra: ainda com a cor da matéria */
export const CROMA_MIN = 0.05;
/** a faixa de claridade (OKLab) do tom da letra: nem quase preto nem quase branco */
export const CLARIDADE: [number, number] = [0.25, 0.95];

export interface CorCartao {
  fundo: string; texto: string; fraco: string; escuro: boolean;
  faixa: string; faixaTx: string; faixaFraco: string; campo: string; campoPh: string; acao: string; acaoTx: string;
  letra: string;
  res: Record<Veredito, { f: string; g: string; ic: string; icg: string }>;
}

/** A cor base, escurecida (cartão claro) ou clareada (cartão escuro) no menor passo que chega ao alvo contra o fundo. */
export function tomContra(base: string, fundo: string, escuro: boolean, alvo = ALVO_GRANDE): string {
  if (contraste(base, fundo) >= alvo) return base;
  const extremo = escuro ? '#FFFFFF' : '#000000';
  for (let k = 2; k <= 100; k += 2) {
    const c = mistura(extremo, k / 100, base);
    if (contraste(c, fundo) >= alvo) return c;
  }
  return escuro ? CREME : TINTA;
}

const lin = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
/** OKLab (Björn Ottosson): claridade e cor percebidas */
export function oklab(cor: string): [number, number, number] {
  const [r, g, b] = rgb(cor).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
/** distância de cor percebida (ΔE OKLab) */
export function distancia(a: string, b: string): number {
  const A = oklab(a), B = oklab(b);
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
}

function paraHsl(cor: string): [number, number, number] {
  const [r, g, b] = rgb(cor).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function deHsl(h: number, s: number, l: number): string {
  const f = (n: number) => { const k = (n + h * 12) % 12; const a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return hex([f(0), f(8), f(4)].map((v) => v * 255) as [number, number, number]);
}

/** A faixa de baixo: a principal escurecida rumo ao fundo suave escuro da matéria (mistura em passos de 1%). */
export function faixaDe(principal: string, fundoEscuro: string): string {
  const L0 = oklab(principal)[0];
  for (let k = 100; k >= 0; k--) {
    const f = mistura(principal, k / 100, fundoEscuro);
    if (L0 - oklab(f)[0] >= PASSO_FAIXA && contraste(CREME, f) >= CREME_NA_FAIXA) return f;
  }
  // a matéria não chega lá só com o fundo suave escuro: segue escurecendo na direção da tinta
  for (let k = 100; k >= 0; k -= 2) {
    const f = mistura(fundoEscuro, k / 100, TINTA);
    if (contraste(CREME, f) >= CREME_NA_FAIXA) return f;
  }
  return TINTA;
}

/** O tom da matéria para a letra que faltou. Mesmo matiz da principal, com a saturação dela (baixada só se o croma passar
 *  do da principal); procura nas duas
 *  direções (mais claro e mais escuro) a claridade mais perto da principal que chega a 3:1 contra ela; fica só o que ainda
 *  tem cor de matéria (croma OKLab ≥ CROMA_MIN e claridade dentro de CLARIDADE: nada de quase branco nem quase preto) e,
 *  dos dois, o mais longe do texto
 *  do cartão (o resto da palavra), para a letra marcada se distinguir dela. */
export function letraDe(principal: string, texto: string): string {
  const [h, s, l] = paraHsl(principal);
  const cmax = croma(principal);
  const achados: string[] = [];
  for (const dir of [1, -1]) {
    for (let d = 0; d <= 1; d += 0.005) {
      const L = l + dir * d;
      if (L < 0 || L > 1) break;
      // a saturação HSL mantida pode passar do croma da principal (Geografia clareada virava um ciano neon): baixa a
      // saturação até o croma da própria principal, para o tom continuar a mesma cor, só mais clara ou mais escura
      let t = deHsl(h, s, L);
      for (let s2 = s; croma(t) > cmax + 1e-9 && s2 > 0;) { s2 = Math.max(0, s2 - 0.01); t = deHsl(h, s2, L); }
      if (contraste(t, principal) >= ALVO_GRANDE) { const Lk = oklab(t)[0]; if (croma(t) >= CROMA_MIN && Lk >= CLARIDADE[0] && Lk <= CLARIDADE[1]) achados.push(t); break; }
    }
  }
  if (!achados.length) return tomContra(principal, principal, texto === CREME);
  return achados.sort((x, y) => distancia(y, texto) - distancia(x, texto))[0];
}
/** croma OKLab: quanto de cor tem (0 = cinza) */
export function croma(cor: string): number { const [, a, b] = oklab(cor); return Math.hypot(a, b); }

/** a letra de mais contraste sobre a cor */
const letraSobre = (cor: string) => (contraste(cor, CREME) >= contraste(cor, TINTA) ? CREME : TINTA);
/** a letra um pouco apagada sobre a cor, só até onde ainda dá 4,5:1 */
function apagada(letra: string, cor: string): string {
  for (const a of [0.8, 0.85, 0.9, 0.95]) { const f = mistura(letra, a, cor); if (contraste(f, cor) >= ALVO_TEXTO) return f; }
  return letra;
}

const cache = new Map<string, CorCartao>();
export function corDoCartao(principal: string, fundoClaro: string, fundoEscuro: string): CorCartao {
  const k = principal + fundoClaro + fundoEscuro;
  const c0 = cache.get(k);
  if (c0) return c0;
  const texto = letraSobre(principal);
  const escuro = texto === CREME;
  const res = {} as CorCartao['res'];
  for (const [v, base] of [['certo', '#0A7550'], ['quase', '#C98A00'], ['errado', '#B3302A']] as [Veredito, string][]) {
    const f = tomContra(base, principal, escuro);
    res[v] = { f, g: letraSobre(f), ic: base, icg: letraSobre(base) };
  }
  const faixa = faixaDe(principal, fundoEscuro);
  // o campo de digitar: um tom ainda mais fundo da matéria (a faixa rumo ao fundo suave escuro e à tinta)
  const campo = mistura(faixa, 0.55, mistura(fundoEscuro, 0.7, TINTA));
  const out: CorCartao = {
    fundo: principal, texto, fraco: apagada(texto, principal), escuro,
    faixa, faixaTx: CREME, faixaFraco: apagada(CREME, faixa), campo, campoPh: apagada(CREME, campo),
    acao: CREME, acaoTx: fundoEscuro,
    letra: letraDe(principal, texto),
    res,
  };
  cache.set(k, out);
  return out;
}

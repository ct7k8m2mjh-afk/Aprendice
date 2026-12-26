import { contraste, hex, mistura, rgb } from './contraste';
import type { Veredito } from './correcao';

/**
 * O cartão do site é o de tom suave, um para cada tema: corSuave, mais abaixo (aprovado pelo dono em 21/12/2026). O que segue
 * descreve corDoCartao, o cartão anterior, na principal; a tela não o usa mais, mas as regras de contraste (resultado, letra
 * que faltou, uma cor só) continuam valendo para o cartão suave.
 *
 * As cores do cartão anterior: o cartão inteiro na cor da matéria dele (ordem do dono, 17/12/2026: "A COR DO FLASH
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
  /** só no cartão suave (aprovado em 21/12/2026): a cor do nome da matéria apagado no alto do cartão */
  nome?: string;
  /** só no cartão suave: a cor dos tracinhos da pista (tracoDe) */
  traco?: string;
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
export function letraDe(principal: string, texto: string, fundo = principal): string {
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
      if (contraste(t, fundo) >= ALVO_GRANDE) { const Lk = oklab(t)[0]; if (croma(t) >= CROMA_MIN && Lk >= CLARIDADE[0] && Lk <= CLARIDADE[1]) achados.push(t); break; }
    }
  }
  if (!achados.length) return tomContra(principal, fundo, texto === CREME);
  return achados.sort((x, y) => distancia(y, texto) - distancia(x, texto))[0];
}
/** croma OKLab: quanto de cor tem (0 = cinza) */
export function croma(cor: string): number { const [, a, b] = oklab(cor); return Math.hypot(a, b); }

/** a letra de mais contraste sobre a cor */
const letraSobre = (cor: string) => (contraste(cor, CREME) >= contraste(cor, TINTA) ? CREME : TINTA);
/** a letra um pouco apagada sobre a cor, só até onde ainda dá 4,5:1 */
function apagada(letra: string, cor: string, alvo = ALVO_TEXTO): string {
  for (const a of [0.8, 0.85, 0.9, 0.95]) { const f = mistura(letra, a, cor); if (contraste(f, cor) >= alvo) return f; }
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

/* ------------------------------------------------------------------------------------------------------------------
 * APROVADO (dono, 21/12/2026: "eu gostaria que ficasse mais suave"; CLAUDE.md, Identidade: em áreas grandes, como o
 * cartão do flashcard, um tom suave da cor da matéria, e não a principal pura e forte). É o cartão do site no tom "claro"
 * (ui/Cartoes.tsx); o "medio" ficou só como referência da proposta. O cartão continua de uma cor só, em tons da própria matéria, com o anel do
 * resultado; muda com o tema: no claro, um tom claro da matéria com letra tinta; no escuro, um tom fundo dela com letra
 * creme. A claridade e o croma de cada tom estão em SUAVE; o nome da matéria apagado no alto, em nomeDe.
 * ------------------------------------------------------------------------------------------------------------------ */
export type TomCartao = 'claro' | 'medio' | 'forte';
export type TemaCartao = 'claro' | 'escuro';
/**
 * O fundo do cartão suave sai do MATIZ da matéria (OKLCH), não de uma mistura com o creme: a mistura apagava a cor
 * (o azul de Matemática virava um lilás acinzentado). Para cada tom e tema: a claridade OKLab do fundo, a fração do croma
 * da principal que fica e o teto de croma (cartão suave, sem cor forte em área grande; CLAUDE.md, Identidade).
 * Proporcional ao croma da principal: História (couro) fica bege e não pêssego como a Física.
 * O tom claro segue a cor que o dono deu para a Biologia (21/12/2026, "cor biologia": #C8EE71, claridade OKLab 0,896 e
 * croma 0,158, 0,9 do croma da principal): claro e vivo, não acinzentado; cada matéria fica tão viva quanto cabe no sRGB.
 */
export const SUAVE: Record<TomCartao, Record<TemaCartao, { L: number; k: number; max: number }>> = {
  claro: { claro: { L: 0.896, k: 0.9, max: 0.16 }, escuro: { L: 0.31, k: 0.6, max: 0.1 } },
  medio: { claro: { L: 0.85, k: 0.65, max: 0.12 }, escuro: { L: 0.38, k: 0.6, max: 0.11 } },
  // o tom do cartão novo (aprovado pelo dono em 22/12/2026): mais forte, para o cartão não se fundir com o fundo da página
  forte: { claro: { L: 0.83, k: 1.15, max: 0.2 }, escuro: { L: 0.41, k: 0.85, max: 0.135 } },
};
/** o contraste mínimo do texto do cartão suave ("texto com maior contraste", dono, 21/12/2026: AAA e um pouco mais) */
export const TEXTO_SUAVE = 7.5;
/** o contraste mínimo do texto apagado e do texto sobre o nome da matéria no cartão suave (AAA) */
export const FRACO_SUAVE = 7;
/**
 * Ajustes do dono de 21/12/2026 ("DEIXE GEOGRAFIA MAIS VERDE FOLHA. E O AZUL MAIS MATEMATICO."), só no cartão
 * suave: Geografia com a principal levada do azul-petróleo para o verde (matiz OKLCH 209° → 162°, ainda longe do
 * verde-folha da Biologia, 142°); Matemática com o fundo num azul de verdade (matiz 256°: o 266° da principal, claro,
 * puxava para o lilás). Biologia na cor que o dono mandou ("cor biologia", 21/12/2026): o cartão claro é #C8EE71, um
 * verde-lima (matiz 124°); o tema escuro e os outros tons usam esse matiz. "Use o mesmo tom para as outras" (dono,
 * 21/12/2026): o mesmo claro e vivo em todas; onde o sRGB não deixa o laranja ser vivo nessa claridade, a Física desce
 * um pouco (0,86) e vai para o damasco (62°), e a História fica bege-couro (croma 0,05, 70°), para as duas não ficarem
 * no mesmo pêssego (`claro`: só no tom claro do tema claro).
 */
export const AJUSTE_SUAVE: Record<string, { principal?: string; matiz?: number; cartaoClaro?: string; claro?: { L?: number; C?: number; H?: number } }> = {
  geo: { principal: '#077651' },
  mat: { matiz: 256 },
  bio: { matiz: 124, cartaoClaro: '#C8EE71' },
  fis: { claro: { L: 0.86, H: 62 } },
  his: { claro: { C: 0.05, H: 70 } },
};
/** Tom forte do cartão novo (aprovado em 22/12/2026): o lima da Biologia um pouco menos ácido; a História no couro (menos croma, mais
 *  amarela) e a Física no laranja, para as duas não ficarem no mesmo pêssego nem no mesmo marrom. */
export const AJUSTE_FORTE: Record<string, Partial<Record<TemaCartao, { L?: number; C?: number; H?: number }>>> = {
  bio: { claro: { L: 0.855, C: 0.172 } },
  his: { claro: { L: 0.8, C: 0.07, H: 72 }, escuro: { C: 0.05, H: 72 } },
  fis: { claro: { C: 0.15, H: 52 }, escuro: { C: 0.125, H: 48 } },
  // o ouro de Filosofia e Sociologia um passo mais claro e suave que a principal (#E8B616), para não ser a cor pura em área grande
  fs: { claro: { L: 0.875, C: 0.14 } },
};
/** a principal da matéria no cartão suave (a da paleta, ou a do ajuste do dono) */
export function principalSuave(m: string, principal: string): string { return AJUSTE_SUAVE[m]?.principal ?? principal; }
/** o passo de claridade entre o cartão suave e a faixa de baixo */
export const PASSO_FAIXA_SUAVE = 0.07;
/** o véu da etiqueta "Enter" dentro do Corrigir (o mesmo 7% de `.fcard-btn kbd`, em estilo/flashcard.css) */
export const VEU_TECLA = 0.07;

/** OKLCH: claridade, croma e matiz (graus) */
export function lch(cor: string): [number, number, number] {
  const [L, a, b] = oklab(cor);
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}
const delin = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
/** OKLCH -> hex; o croma desce até a cor caber no sRGB (mesma claridade e matiz) */
export function oklch(L: number, C: number, H: number): string {
  const h = (H * Math.PI) / 180;
  let c = Math.max(0, C);
  for (;;) {
    const a = c * Math.cos(h), b = c * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgbL = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || rgbL.every((v) => v >= -1e-4 && v <= 1 + 1e-4)) return hex(rgbL.map((v) => delin(Math.max(0, Math.min(1, v)))) as [number, number, number]);
    c = Math.max(0, c - 0.002);
  }
}

/** A mistura de `de` rumo a `para` (passos de 0,5%) cuja claridade OKLab fica mais perto do alvo. */
function naClaridade(de: string, para: string, alvo: number): string {
  let melhor = de, dif = Math.abs(oklab(de)[0] - alvo);
  for (let k = 0; k <= 200; k++) {
    const c = mistura(para, k / 200, de);
    const d = Math.abs(oklab(c)[0] - alvo);
    if (d < dif) { melhor = c; dif = d; }
  }
  return melhor;
}

const cacheSuave = new Map<string, CorCartao>();
/** As cores do cartão no tom suave da matéria (aprovado em 21/12/2026), num tema. `m`: a matéria, para o ajuste de matiz
 *  do dono (AJUSTE_SUAVE; a principal ajustada vem de principalSuave). */
export function corSuave(principal: string, fundoClaro: string, fundoEscuro: string, tom: TomCartao, tema: TemaCartao, m = ''): CorCartao {
  const k = [principal, fundoClaro, fundoEscuro, tom, tema, m].join('|');
  const c0 = cacheSuave.get(k);
  if (c0) return c0;
  const claro = tema === 'claro';
  // o fundo: o matiz da matéria numa claridade fixa, com parte do croma dela
  const [, C0, H0] = lch(principal);
  const H = AJUSTE_SUAVE[m]?.matiz ?? H0;
  const s = SUAVE[tom][tema];
  const aj = tom === 'claro' && claro ? AJUSTE_SUAVE[m] : undefined;
  const af = tom === 'forte' ? AJUSTE_FORTE[m]?.[tema] : undefined;
  let fundo = aj?.cartaoClaro ?? oklch(af?.L ?? aj?.claro?.L ?? s.L, af?.C ?? aj?.claro?.C ?? Math.min(C0 * s.k, s.max), af?.H ?? aj?.claro?.H ?? H);
  // o texto (tinta no claro, creme no escuro) com folga de contraste: o cartão clareia ou escurece um pouco se precisar
  for (let n = 0; n < 40 && contraste(claro ? TINTA : CREME, fundo) < TEXTO_SUAVE; n++) fundo = oklch(lch(fundo)[0] + (claro ? 0.005 : -0.005), lch(fundo)[1], H);
  return montaSuave(k, principal, fundoEscuro, fundo, claro, H);
}
/** O nome da matéria apagado no cartão (aprovado em 21/12/2026; como o "9" do Revise seus erros, na cor da matéria):
 *  um tom da matéria mais forte que o cartão (mais escuro no claro, mais claro no escuro), no maior passo em que o texto
 *  do cartão ainda tem FRACO_SUAVE de contraste sobre ele (a pergunta pode passar por cima). */
function nomeDe(fundo: string, principal: string, H: number, texto: string, claro: boolean): string {
  const Lf = oklab(fundo)[0], C = Math.min(lch(principal)[1], 0.17);
  for (let d = claro ? 0.17 : 0.11; d > 0.02; d -= 0.005) {
    const c = oklch(claro ? Lf - d : Lf + d, C, H);
    if (contraste(texto, c) >= FRACO_SUAVE) return c;
  }
  return fundo;
}
/** A opacidade dos tracinhos da pista sobre o cartão (dono, 22/12/2026: "Deixe uma opacidade mais baixa"; entre 70%, 55% e
 *  40%, escolheu 40% em 23/12/2026). */
export const OPACIDADE_TRACO = 0.4;
/** Os tracinhos da pista (dono, 22/12/2026: "deixe os traços com uma cor diferente das letras, faça ele da cor do flash
 *  card em um tom pouco mais escuro apenas para destacar"): a cor do cartão, mais escura até 3:1, com OPACIDADE_TRACO por
 *  cima do cartão (já misturada, para os cacos da lâmpada chegarem na mesma cor). No tema escuro o cartão já é fundo, e
 *  mais escuro sumiria: o mesmo passo, para o lado claro. */
function tracoDe(fundo: string, principal: string, H: number, claro: boolean): string {
  const [L, C] = lch(fundo), Cp = lch(principal)[1];
  const croma = Math.max(C, Math.min(Cp, claro ? 0.17 : 0.13));
  for (let d = 0.04; d < 0.6; d += 0.005) {
    const c = oklch(claro ? L - d : L + d, croma, H);
    if (contraste(c, fundo) >= ALVO_GRANDE) return mistura(c, OPACIDADE_TRACO, fundo);
  }
  return mistura(claro ? TINTA : CREME, OPACIDADE_TRACO, fundo);
}
function montaSuave(k: string, principal: string, fundoEscuro: string, fundo: string, claro: boolean, H: number): CorCartao {
  const texto = letraSobre(fundo);
  const escuro = texto === CREME;
  const res = {} as CorCartao['res'];
  for (const [v, base] of [['certo', '#0A7550'], ['quase', '#C98A00'], ['errado', '#B3302A']] as [Veredito, string][]) {
    const f = tomContra(base, fundo, escuro);
    res[v] = { f, g: letraSobre(f), ic: base, icg: letraSobre(base) };
  }
  const L = oklab(fundo)[0];
  let out: CorCartao;
  if (claro) {
    // faixa de baixo: um tom um pouco mais forte da matéria (rumo à principal), com letra tinta
    let faixa = naClaridade(fundo, principal, L - PASSO_FAIXA_SUAVE);
    if (L - oklab(faixa)[0] < PASSO_FAIXA_SUAVE * 0.8) faixa = naClaridade(fundo, fundoEscuro, L - PASSO_FAIXA_SUAVE);
    // a letra pequena da faixa ("Curtiu este cartão?") precisa de ≥ 5:1 com a tinta: a faixa clareia rumo ao cartão
    for (let n = 0; n < 40 && contraste(TINTA, faixa) < CREME_NA_FAIXA; n++) faixa = mistura(faixa, 0.85, fundo);
    // se assim ela quase some no cartão (Inglês no tom médio), fica um pouco mais clara que ele, rumo ao creme
    if (Math.abs(L - oklab(faixa)[0]) < 0.04) faixa = naClaridade(fundo, CREME, L + PASSO_FAIXA_SUAVE);
    const campo = mistura(CREME, 0.72, fundo);
    // Corrigir: a principal escurecida (a ação forte, ainda na cor da matéria) até a letra creme ter 4,5:1 também em cima
    // da etiqueta "Enter", que tem um véu creme por baixo
    let acao = tomContra(principal, CREME, false, ALVO_TEXTO);
    for (let n = 0; n < 40 && contraste(CREME, mistura(CREME, VEU_TECLA, acao)) < ALVO_TEXTO; n++) acao = mistura('#000000', 0.02, acao);
    out = { fundo, texto, fraco: apagada(texto, fundo, FRACO_SUAVE), escuro, faixa, faixaTx: TINTA, faixaFraco: apagada(TINTA, faixa),
      campo, campoPh: apagada(TINTA, campo), acao, acaoTx: CREME, letra: letraDe(principal, texto, fundo), res,
      nome: nomeDe(fundo, principal, H, texto, true), traco: tracoDe(fundo, principal, H, true) };
  } else {
    // faixa de baixo: um tom mais fundo da matéria (rumo ao fundo suave escuro dela), com letra creme (≥ 5:1); quando o
    // cartão já é tão fundo quanto ele (tom claro), um tom um pouco mais claro (rumo à principal): mais escuro só
    // sobraria a tinta, que não é cor da matéria
    let faixa = naClaridade(fundo, fundoEscuro, L - PASSO_FAIXA_SUAVE);
    if (L - oklab(faixa)[0] < PASSO_FAIXA_SUAVE * 0.7 || contraste(CREME, faixa) < CREME_NA_FAIXA) {
      faixa = naClaridade(fundo, principal, L + PASSO_FAIXA_SUAVE * 0.85);
      for (let n = 0; n < 40 && contraste(CREME, faixa) < CREME_NA_FAIXA && oklab(faixa)[0] > L; n++) faixa = mistura(fundo, 0.25, faixa);
    }
    const campo = mistura(faixa, 0.55, mistura(fundoEscuro, 0.7, TINTA));
    out = { fundo, texto, fraco: apagada(texto, fundo, FRACO_SUAVE), escuro, faixa, faixaTx: CREME, faixaFraco: apagada(CREME, faixa),
      campo, campoPh: apagada(CREME, campo), acao: CREME, acaoTx: fundoEscuro, letra: letraDe(principal, texto, fundo), res,
      nome: nomeDe(fundo, principal, H, texto, false), traco: tracoDe(fundo, principal, H, false) };
  }
  cacheSuave.set(k, out);
  return out;
}

/** PROPOSTA de 21/12/2026 (chave caixa=1, modelo do dono "Sua resposta"): o botão "Enviar resposta" na cor da matéria,
 *  sobre a folha do site (creme #FCFAF5 no claro, #24201A no escuro), embaixo da pergunta. No claro, a principal
 *  escurecida até 4,5:1 com o creme (letra creme); no escuro, clareada até 3:1 com a folha escura e, se preciso, mais,
 *  até a letra (creme ou tinta) chegar a 4,5:1. */
export const FOLHA_CLARA = '#FCFAF5';
export const FOLHA_ESCURA = '#24201A';
export function botaoNaFolha(principal: string): { c: { bg: string; tx: string }; e: { bg: string; tx: string } } {
  const bgC = tomContra(principal, FOLHA_CLARA, false, ALVO_TEXTO);
  let bgE = tomContra(principal, FOLHA_ESCURA, true, ALVO_GRANDE);
  for (let n = 0; n < 40 && Math.max(contraste(CREME, bgE), contraste(TINTA, bgE)) < ALVO_TEXTO; n++) bgE = mistura('#FFFFFF', 0.06, bgE);
  return { c: { bg: bgC, tx: CREME }, e: { bg: bgE, tx: letraSobre(bgE) } };
}

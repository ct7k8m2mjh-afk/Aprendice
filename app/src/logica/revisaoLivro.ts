/**
 * REVISÃO EM LIVRO (estrutura aprovada pelo dono em 13/12/2026: "O livro com mapa e aula em passos").
 * Regras puras da tela `telas/RevisaoLivro.tsx`, testadas em `testes/revisaoLivro.test.ts`:
 * - o formato da lição (docs/revisao/FORMATO-LICAO.md; um JSON por tópico em docs/revisao/<m>/licoes/<id>.json);
 * - o texto da lição: negrito entre `**…**` e matemática entre `$…$` (o mesmo LaTeX das revisões, logica/latex.ts),
 *   com a fração SEMPRE empilhada;
 * - os passos de cada parada (pergunta, um parágrafo por vez, exemplo passo a passo, fecho) e a folha onde cada um fica
 *   (Fichário, 22/12/2026: folha A do texto, folha C de continuação, folha B do exemplo);
 * - a busca do livro (palavra inteira ou começo de palavra: "seno" não acha "cosseno");
 * - o progresso do aluno (EstadoMateria.livro: campo novo e opcional; nada do que existia muda de formato). R9 (dono,
 *   21/12/2026): o livro não pergunta se o aluno entendeu; a parada fica "lida" quando ele chega ao fim dela, e o que
 *   estava salvo como "Entendi" ('ok') ou "Ainda não" ('dep') é lido como lida, sem mexer no que está salvo.
 * Os ids de tópico e de parada não mudam: são a chave do progresso (princípio 7).
 */
import { analisaLatex, type NoMat } from './latex';
import type { MateriaId } from '../dados/tipos';
import type { Capitulo, TopicoGeral } from './revisaoGeral';

/* ============================================================ quais matérias abrem no livro */

/** Matérias cuja revisão geral abre no livro. As outras continuam na tela de tópicos (telas/RevisaoGeral.tsx). */
export const MATERIAS_COM_LIVRO: readonly MateriaId[] = ['mat'];
export function temLivro(m: string | undefined | null): boolean { return !!m && (MATERIAS_COM_LIVRO as readonly string[]).includes(m); }

/* ============================================================ formato da lição */

/** Movimento da figura: lista de [valor, milissegundos]. Na figura "ciclo" o valor é o ângulo em graus. */
export type Mov = [number, number][];

/** O que é riscado numa passagem da conta: `itens` = [trecho, o que fica no lugar, 'cima' | 'baixo' | '', ocorrência]
 *  dentro do pedaço `seg` da própria conta (os pedaços são separados por " = "); `antes` risca um trecho de uma
 *  passagem anterior antes de esta ser escrita. Se o trecho não for achado, a conta só não ganha o risco. */
export interface Risca {
  seg?: number;
  itens?: [string, string, 'cima' | 'baixo' | '', number?][];
  antes?: { passo: number; seg: number; t: string };
}
export interface PassoExemplo { faz: string; conta: string; mov?: Mov | null; risca?: Risca }
export interface ExemploLicao { enunciado: string; passos: PassoExemplo[]; resposta: string }
export interface TabelaLicao {
  cab: string[];
  /** a primeira célula de cada linha é o rótulo */
  lin: string[][];
  /** parágrafo (a contar do zero) em que a tabela chega à página */
  em?: number;
  /** valor da figura que cada coluna mostra ao ser clicada (uma por coluna, sem a do rótulo) */
  valores?: number[];
  /** a coluna acesa acompanha o valor da figura (padrão) ou o quadrante */
  acende?: 'valor' | 'quadrante';
  /** as linhas aparecem uma a cada parágrafo */
  linha_por_paragrafo?: boolean;
}
export interface BlocoLicao {
  id: string;
  titulo: string;
  pergunta: string;
  texto: string[];
  cena: string;
  /** o que a figura faz quando cada parágrafo entra (um por parágrafo; null = toca a cena) */
  mov?: (Mov | null)[];
  formula?: string;
  formula_em?: number;
  tabela?: TabelaLicao;
  exemplo?: ExemploLicao;
  guarde: string;
  /** trechos do "Guarde" em negrito na Folha de véspera */
  guarde_forte?: string[];
  cuidado?: string;
}
export interface PerguntaConfira { p: string; alts: string[]; certa: number; porque: string; bloco: string }
export interface RefTopico { id: string; titulo: string }
export interface Licao {
  id: string;
  materia: MateriaId;
  capitulo: string;
  titulo: string;
  resumo: string;
  resumo_curto?: string;
  /** nome da figura no registro (ui/revisao-livro/figuras/registro.ts) */
  figura: string;
  antes?: RefTopico[];
  depois?: RefTopico[];
  na_prova?: { total: number; texto: string; provas: string[] };
  blocos: BlocoLicao[];
  confira: PerguntaConfira[];
}

const txt = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const ehMov = (x: unknown): boolean => Array.isArray(x) && x.every((p) => Array.isArray(p) && p.length === 2 && p.every((n) => typeof n === 'number' && Number.isFinite(n)));

/**
 * Confere uma lição. Devolve a lista de erros (vazia = válida). `cenasDe` diz as cenas que a figura registrada tem
 * (null = figura que não existe no registro).
 */
export function validaLicao(l: unknown, cenasDe: (figura: string) => readonly string[] | null): string[] {
  const er: string[] = [];
  const o = l as Partial<Licao> | null;
  if (!o || typeof o !== 'object') return ['a lição não é um objeto'];
  for (const k of ['id', 'materia', 'capitulo', 'titulo', 'resumo', 'figura'] as const) if (!txt(o[k])) er.push(`falta "${k}"`);
  const cenas = txt(o.figura) ? cenasDe(o.figura) : null;
  if (txt(o.figura) && !cenas) er.push(`figura "${o.figura}" não está no registro de figuras`);
  if (!Array.isArray(o.blocos) || !o.blocos.length) er.push('falta "blocos"');
  const ids = new Set<string>();
  (Array.isArray(o.blocos) ? o.blocos : []).forEach((b, i) => {
    const onde = `bloco ${i + 1}${b && txt(b.id) ? ` (${b.id})` : ''}`;
    if (!b || typeof b !== 'object') { er.push(`${onde}: não é um objeto`); return; }
    for (const k of ['id', 'titulo', 'pergunta', 'cena', 'guarde'] as const) if (!txt(b[k])) er.push(`${onde}: falta "${k}"`);
    if (txt(b.id)) { if (ids.has(b.id)) er.push(`${onde}: id repetido`); ids.add(b.id); }
    if (!Array.isArray(b.texto) || !b.texto.length || !b.texto.every(txt)) er.push(`${onde}: "texto" precisa de pelo menos um parágrafo`);
    if (cenas && txt(b.cena) && !cenas.includes(b.cena)) er.push(`${onde}: cena "${b.cena}" não existe na figura "${o.figura}"`);
    if (b.mov !== undefined) {
      if (!Array.isArray(b.mov) || b.mov.length > (b.texto?.length || 0) || !b.mov.every((m) => m === null || ehMov(m))) er.push(`${onde}: "mov" tem de ser uma lista de movimentos (ou null), no máximo um por parágrafo`);
    }
    if (b.formula !== undefined && !txt(b.formula)) er.push(`${onde}: "formula" vazia`);
    if (b.cuidado !== undefined && !txt(b.cuidado)) er.push(`${onde}: "cuidado" vazio`);
    if (b.guarde_forte && txt(b.guarde)) for (const f of b.guarde_forte) if (!textoPuro(b.guarde).includes(f)) er.push(`${onde}: "guarde_forte" traz "${f}", que não está no "guarde"`);
    if (b.tabela) {
      const t = b.tabela;
      if (!Array.isArray(t.cab) || t.cab.length < 2) er.push(`${onde}: tabela sem cabeçalho`);
      else if (!Array.isArray(t.lin) || !t.lin.length || !t.lin.every((x) => Array.isArray(x) && x.length === t.cab.length)) er.push(`${onde}: toda linha da tabela precisa ter ${t.cab.length} células`);
      if (t.valores && Array.isArray(t.cab) && t.valores.length !== t.cab.length - 1) er.push(`${onde}: "valores" da tabela precisa de um número por coluna`);
    }
    if (b.exemplo) {
      const e = b.exemplo;
      if (!txt(e.enunciado) || !txt(e.resposta)) er.push(`${onde}: exemplo sem enunciado ou sem resposta`);
      if (!Array.isArray(e.passos) || !e.passos.length) er.push(`${onde}: exemplo sem passos`);
      else e.passos.forEach((p, k) => {
        if (!p || !txt(p.faz) || !txt(p.conta)) er.push(`${onde}: passo ${k + 1} do exemplo precisa de "faz" e "conta"`);
        if (p && p.mov != null && !ehMov(p.mov)) er.push(`${onde}: passo ${k + 1} do exemplo com "mov" inválido`);
        if (p && txt(p.conta) && /\d\s*\/\s*\d/.test(p.conta.replace(/\$[^$]*\$/g, ''))) er.push(`${onde}: passo ${k + 1} do exemplo com fração em linha (use \\frac entre $…$)`);
      });
    }
  });
  if (!Array.isArray(o.confira) || !o.confira.length) er.push('falta "confira"');
  (Array.isArray(o.confira) ? o.confira : []).forEach((q, i) => {
    const onde = `confira ${i + 1}`;
    if (!q || !txt(q.p) || !txt(q.porque)) { er.push(`${onde}: falta a pergunta ou o porquê`); return; }
    if (!Array.isArray(q.alts) || q.alts.length < 2 || q.alts.length > 4 || !q.alts.every(txt)) er.push(`${onde}: de 2 a 4 alternativas`);
    else {
      if (!Number.isInteger(q.certa) || q.certa < 0 || q.certa >= q.alts.length) er.push(`${onde}: "certa" tem de ser a posição de uma alternativa`);
      if (new Set(q.alts.map(textoPuro)).size !== q.alts.length) er.push(`${onde}: alternativas repetidas (só uma pode estar certa)`);
    }
    if (!ids.has(q.bloco)) er.push(`${onde}: "bloco" (${q.bloco}) não é o id de uma parada`);
  });
  return er;
}

/* ============================================================ texto da lição */

export type ParteTexto = { t: 'txt'; v: string; forte: boolean } | { t: 'mat'; nos: NoMat[]; forte: boolean };

/** Separa o texto da lição em pedaços: texto comum, negrito (`**…**`) e matemática (`$…$`, LaTeX das revisões). */
export function partesTexto(s: string): ParteTexto[] {
  const out: ParteTexto[] = [];
  let forte = false;
  for (const p of String(s).split(/(\*\*|\$[^$]+\$)/)) {
    if (!p) continue;
    if (p === '**') { forte = !forte; continue; }
    if (p.length > 2 && p[0] === '$' && p[p.length - 1] === '$') { out.push({ t: 'mat', nos: analisaLatex(p.slice(1, -1)).flat(), forte }); continue; }
    out.push({ t: 'txt', v: p, forte });
  }
  return out;
}

/** matemática em texto corrido: a fração vira "a sobre b" e a raiz "raiz de x" (busca e leitor de tela) */
export function matPura(nos: NoMat[]): string {
  return nos.map((n): string => {
    switch (n.t) {
      case 'txt': return n.v;
      case 'frac': return `${matPura(n.n)} sobre ${matPura(n.d)}`;
      case 'raiz': return `raiz de ${matPura(n.v)}`;
      case 'sup': case 'sub': case 'vet': return matPura(n.v);
      case 'sobre': return matPura(n.v);
      case 'esp': return ' ';
    }
  }).join('');
}

/** O texto da lição sem marcação, como se lê em voz alta. */
export function textoPuro(s: string): string {
  return partesTexto(s).map((p) => (p.t === 'txt' ? p.v : matPura(p.nos))).join('');
}

/** Os pedaços de uma conta, um por igualdade: "a = b = c" vira ["a", "= b", "= c"] (cada um é escrito de uma vez). */
export function fatiasDaConta(conta: string): string[] {
  return conta.split(' = ').map((x, k) => (k ? '= ' + x : x));
}

/* ============================================================ páginas duplas e passos */

export interface Spread { id: string; aba: string; titulo: string; bloco?: BlocoLicao; n?: number }

/** As páginas duplas do capítulo: mapa, uma por parada, Confira e Folha de véspera. */
export function spreadsDaLicao(l: Licao): Spread[] {
  return [
    { id: 'mapa', aba: 'Mapa', titulo: 'Mapa do capítulo' },
    ...l.blocos.map((b, i) => ({ id: 's' + (i + 1), aba: String(i + 1), titulo: b.titulo, bloco: b, n: i + 1 })),
    { id: 'confira', aba: 'Confira', titulo: 'Confira' },
    { id: 'vespera', aba: 'Véspera', titulo: 'Folha de véspera' },
  ];
}

/** Um passo da parada: a pergunta, um parágrafo, uma passagem do exemplo, o fecho. */
export type PassoParada = { t: 'q' } | { t: 'p'; i: number } | { t: 'e'; i: number } | { t: 'f' };

export function passosDaParada(b: BlocoLicao): PassoParada[] {
  return [
    { t: 'q' },
    ...b.texto.map((_, i): PassoParada => ({ t: 'p', i })),
    ...(b.exemplo ? b.exemplo.passos.map((_, i): PassoParada => ({ t: 'e', i })) : []),
    { t: 'f' },
  ];
}

/** As folhas de uma parada no Fichário: A (a pergunta e o texto), C (a continuação do texto, quando ele não cabe
 *  inteiro na folha A) e B (o exemplo resolvido). */
export type FolhaParada = 'A' | 'C' | 'B';
export type PassoRoteiro = PassoParada & { f: FolhaParada };

/** `corte` = quantos parágrafos ficam na folha A (medido na tela; sem ele, todos). */
const corteValido = (b: BlocoLicao, corte?: number): number => Math.max(1, Math.min(b.texto.length, corte ?? b.texto.length));

/** Os passos da parada com a folha de cada um. O fecho ("Guarde") fica na folha do exemplo; sem exemplo, na última
 *  folha de texto. */
export function roteiroDaParada(b: BlocoLicao, corte?: number): PassoRoteiro[] {
  const k = corteValido(b, corte), n = b.texto.length;
  return passosDaParada(b).map((p): PassoRoteiro => ({
    ...p,
    f: p.t === 'q' ? 'A' : p.t === 'p' ? (p.i < k ? 'A' : 'C') : p.t === 'e' ? 'B' : b.exemplo ? 'B' : k < n ? 'C' : 'A',
  }));
}

/** As folhas da parada, na ordem da seção inteira: A, C (se o texto continua) e B (se há exemplo). */
export function folhasDaParada(b: BlocoLicao, corte?: number): FolhaParada[] {
  return ['A', ...(corteValido(b, corte) < b.texto.length ? ['C' as const] : []), ...(b.exemplo ? ['B' as const] : [])];
}

/* ============================================================ geometria do caminho (mapa, miniatura e Confira) */

export interface Pt { x: number; y: number }
export type Curva = [Pt, Pt, Pt, Pt];

export function curva(P: Pt[], i: number): Curva {
  const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2, k = 1 / 6;
  return [p1, { x: p1.x + (p2.x - p0.x) * k, y: p1.y + (p2.y - p0.y) * k }, { x: p2.x - (p3.x - p1.x) * k, y: p2.y - (p3.y - p1.y) * k }, p2];
}
const f1 = (v: number) => v.toFixed(1);
export function dCurva(c: Curva): string {
  return `M${f1(c[0].x)},${f1(c[0].y)} C${f1(c[1].x)},${f1(c[1].y)} ${f1(c[2].x)},${f1(c[2].y)} ${f1(c[3].x)},${f1(c[3].y)}`;
}
export function ondaD(P: Pt[]): string {
  let d = '';
  for (let i = 0; i < P.length - 1; i++) {
    const c = curva(P, i);
    d += (i ? '' : `M${f1(c[0].x)},${f1(c[0].y)}`) + ` C${f1(c[1].x)},${f1(c[1].y)} ${f1(c[2].x)},${f1(c[2].y)} ${f1(c[3].x)},${f1(c[3].y)}`;
  }
  return d;
}
export function miniOnda(n: number, w: number, h: number, borda: number): Pt[] {
  return Array.from({ length: n }, (_, i) => ({ x: n > 1 ? borda + i * (w - 2 * borda) / (n - 1) : w / 2, y: i % 2 ? borda : h - borda }));
}
/** ponto do meio de uma curva e o ângulo da tangente ali (a seta do caminho) */
export function meioDaCurva(c: Curva): { x: number; y: number; a: number } {
  const t = .5, u = 1 - t;
  const x = u * u * u * c[0].x + 3 * u * u * t * c[1].x + 3 * u * t * t * c[2].x + t * t * t * c[3].x;
  const y = u * u * u * c[0].y + 3 * u * u * t * c[1].y + 3 * u * t * t * c[2].y + t * t * t * c[3].y;
  const dx = 3 * u * u * (c[1].x - c[0].x) + 6 * u * t * (c[2].x - c[1].x) + 3 * t * t * (c[3].x - c[2].x);
  const dy = 3 * u * u * (c[1].y - c[0].y) + 6 * u * t * (c[2].y - c[1].y) + 3 * t * t * (c[3].y - c[2].y);
  return { x, y, a: Math.atan2(dy, dx) * 180 / Math.PI };
}

/* ============================================================ busca (palavra inteira ou começo de palavra) */

/** minúsculas e sem acento, mantendo o tamanho do texto sempre que possível (para marcar o trecho no original) */
export function nrm(s: string): string { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
export function tokens(s: string): string[] { return nrm(s).split(/\s+/).filter(Boolean); }

const LETRA = /[a-z0-9]/;
/** posição de `k` em `n` como palavra inteira ou começo de palavra ("seno" não acha "cosseno"); -1 se não há */
export function achaTok(n: string, k: string, de = 0): number {
  if (!k) return -1;
  let i = n.indexOf(k, de);
  while (i >= 0) {
    if (i === 0 || !LETRA.test(n[i - 1]) || !LETRA.test(k[0])) return i;
    i = n.indexOf(k, i + 1);
  }
  return -1;
}
export const temTok = (n: string, k: string): boolean => achaTok(n, k) >= 0;
const fimPalavra = (n: string, i: number) => { while (i < n.length && LETRA.test(n[i])) i++; return i; };

function faixas(n: string, toks: string[]): [number, number][] {
  const fx: [number, number][] = [];
  toks.forEach((t) => { let i = achaTok(n, t); while (i >= 0) { const f = fimPalavra(n, i + t.length); fx.push([i, f]); i = achaTok(n, t, Math.max(f, i + 1)); } });
  fx.sort((a, b) => a[0] - b[0]);
  const j: [number, number][] = [];
  for (const f of fx) { const u = j[j.length - 1]; if (u && f[0] <= u[1]) u[1] = Math.max(u[1], f[1]); else j.push(f); }
  return j;
}

/** O texto em pedaços, com as palavras achadas marcadas (a palavra inteira, com o acento do original). */
export function realca(texto: string, toks: string[]): { t: string; marca: boolean }[] {
  const n = nrm(texto);
  if (!toks.length || n.length !== texto.length) return [{ t: texto, marca: false }];
  const j = faixas(n, toks);
  if (!j.length) return [{ t: texto, marca: false }];
  const out: { t: string; marca: boolean }[] = [];
  let p = 0;
  for (const [a, b] of j) { if (a > p) out.push({ t: texto.slice(p, a), marca: false }); out.push({ t: texto.slice(a, b), marca: true }); p = b; }
  if (p < texto.length) out.push({ t: texto.slice(p), marca: false });
  return out;
}

export interface AchadoTopico { t: TopicoGeral; c: Capitulo; ci: number; vias: string[]; peso: number }

/** Tópicos do livro que têm todas as palavras: no título (peso maior), nos termos de busca ou no nome do capítulo. */
export function achaTopicos(caps: Capitulo[], toks: string[]): AchadoTopico[] {
  const out: AchadoTopico[] = [];
  if (!toks.length) return out;
  caps.forEach((c, ci) => {
    const capN = nrm(c.capitulo);
    c.topicos.forEach((t) => {
      const tit = nrm(t.titulo), bs = t.busca.map(nrm), vias: string[] = [];
      let ok = true, peso = 0;
      for (const k of toks) {
        if (temTok(tit, k)) { peso += tit.startsWith(k) ? 3 : 2; continue; }
        const j = bs.findIndex((x) => temTok(x, k));
        if (j >= 0) { peso += 1; if (!vias.includes(t.busca[j])) vias.push(t.busca[j]); continue; }
        if (temTok(capN, k)) continue;
        ok = false; break;
      }
      if (ok) out.push({ t, c, ci, vias: vias.slice(0, 2), peso });
    });
  });
  return out;
}

export interface AchadoParada { b: BlocoLicao; i: number; trecho: string; onde: PassoParada }

/** Dentro da lição: a parada e o passo onde a palavra aparece, para abrir já nele. */
export function achaParadas(l: Licao, toks: string[]): AchadoParada[] {
  if (!toks.length) return [];
  const out: AchadoParada[] = [];
  l.blocos.forEach((b, i) => {
    const ex = b.exemplo;
    const campos: [PassoParada, string][] = [
      [{ t: 'q' }, b.titulo], [{ t: 'q' }, b.pergunta],
      ...b.texto.map((x, j): [PassoParada, string] => [{ t: 'p', i: j }, x]),
      ...(ex ? [[{ t: 'e', i: 0 }, ex.enunciado] as [PassoParada, string], ...ex.passos.map((p, j): [PassoParada, string] => [{ t: 'e', i: j }, p.faz])] : []),
      [{ t: 'f' }, b.guarde], [{ t: 'f' }, b.cuidado || ''], [{ t: 'f' }, b.formula || ''],
    ];
    const cs = campos.map(([onde, x]) => { const t = textoPuro(x); return { onde, txt: t, n: nrm(t) }; });
    if (!toks.every((k) => cs.some((c) => temTok(c.n, k)))) return;
    const c = cs.find((x) => temTok(x.n, toks[0]))!;
    let trecho = b.pergunta;
    if (c.onde.t !== 'q') {
      const p = achaTok(c.n, toks[0]), a = Math.max(0, p - 44);
      trecho = (a ? '…' : '') + c.txt.slice(a, p + 70).trim() + (p + 70 < c.txt.length ? '…' : '');
    }
    out.push({ b, i, trecho, onde: c.onde });
  });
  return out;
}

/* ============================================================ progresso do aluno */

/** Como a parada está salva. Hoje só se grava 'ok' (parada lida, quando o aluno chega ao fim dela). O que foi gravado
 *  antes de 22/12/2026 como "Entendi" ('ok') ou "Ainda não" ('dep') continua guardado e é lido como lida (R9). */
export type EstadoParada = 'ok' | 'dep';

/** Progresso de um capítulo com lição: o estado de cada parada, onde o aluno parou e as
 *  respostas do Confira. Cada parte guarda o momento da mudança: ao juntar dois aparelhos fica a mais recente.
 *  `zerado` = momento em que o aluno apagou o progresso do capítulo (o que é anterior a ele não volta). */
export interface ProgressoLicao {
  est?: Record<string, { e: EstadoParada; ts: number }>;
  /** a parada onde o aluno parou e, nela, o passo (a contar do zero) onde ele estava: é ali que ela reabre */
  parei?: { id: string; ts: number; p?: number };
  quiz?: { r: (number | null)[]; ts: number };
  zerado?: number;
  /** marca-texto do aluno (extra aprovado pelo dono em 13/12/2026): por parágrafo ("<parada>:<nº do parágrafo>"), os
   *  trechos marcados e o momento da última mudança. São anotações, não progresso: "zerar o progresso" não as apaga. */
  marcas?: Record<string, { f: Faixa[]; ts: number }>;
  /** o palpite que o aluno escreveu na pergunta de cada parada (extra aprovado em 13/12/2026), por id da parada */
  palpites?: Record<string, { t: string; ts: number }>;
}
/** Trecho marcado: começo e fim no texto corrido do parágrafo (`textoPuro`) e o próprio trecho, para reencontrá-lo se
 *  o texto da lição for corrigido depois. */
export type Faixa = [number, number, string];
export const PALPITE_MAX = 240;
/** Progresso do livro de uma matéria (EstadoMateria.livro): por tópico (id de geral.json) e o último tópico aberto. */
export interface ProgressoLivro {
  t: Record<string, ProgressoLicao>; ult?: { id: string; ts: number };
  /** fichas que o aluno levou para a Folha de véspera ("Levar para a véspera"; Fichário, 22/12/2026): por chave
   *  (`chaveFicha`), se está na véspera e o momento da mudança. Campo novo e opcional. */
  vesp?: Record<string, { on: boolean; ts: number }>;
}

const obj = (x: unknown): Record<string, unknown> | null => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : null);
const tempo = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : 0);

function normalizaLicao(x: unknown): ProgressoLicao | null {
  const o = obj(x);
  if (!o) return null;
  const zerado = tempo(o.zerado);
  const out: ProgressoLicao = {};
  const est: NonNullable<ProgressoLicao['est']> = {};
  for (const [id, v] of Object.entries(obj(o.est) || {})) {
    const e = obj(v);
    if (!id || !e || (e.e !== 'ok' && e.e !== 'dep')) continue;
    const ts = tempo(e.ts);
    if (ts > zerado) est[id] = { e: e.e, ts };
  }
  if (Object.keys(est).length) out.est = est;
  const p = obj(o.parei);
  if (p && typeof p.id === 'string' && p.id && tempo(p.ts) > zerado) out.parei = { id: p.id, ts: tempo(p.ts), ...(typeof p.p === 'number' && Number.isInteger(p.p) && p.p > 0 && p.p < 200 ? { p: p.p } : {}) };
  const q = obj(o.quiz);
  if (q && Array.isArray(q.r) && tempo(q.ts) > zerado) {
    const r = q.r.map((v) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 8 ? v : null));
    if (r.some((v) => v !== null)) out.quiz = { r, ts: tempo(q.ts) };
  }
  if (zerado) out.zerado = zerado;
  const marcas: NonNullable<ProgressoLicao['marcas']> = {};
  for (const [k, v] of Object.entries(obj(o.marcas) || {})) {
    const e = obj(v);
    if (!k || !e || !Array.isArray(e.f) || !tempo(e.ts)) continue;
    const f = e.f.filter((x): x is Faixa => Array.isArray(x) && x.length === 3 && Number.isInteger(x[0]) && Number.isInteger(x[1]) && x[0] >= 0 && x[1] > x[0] && typeof x[2] === 'string');
    marcas[k] = { f: f.map((x) => [x[0], x[1], x[2]] as Faixa), ts: tempo(e.ts) };
  }
  if (Object.keys(marcas).length) out.marcas = marcas;
  const palpites: NonNullable<ProgressoLicao['palpites']> = {};
  for (const [k, v] of Object.entries(obj(o.palpites) || {})) {
    const e = obj(v);
    if (k && e && typeof e.t === 'string' && tempo(e.ts)) palpites[k] = { t: e.t.slice(0, PALPITE_MAX), ts: tempo(e.ts) };
  }
  if (Object.keys(palpites).length) out.palpites = palpites;
  return Object.keys(out).length ? out : null;
}

/** Leva qualquer valor salvo ao formato atual sem derrubar o resto (entrada estranha sai; as boas ficam). */
export function normalizaLivro(x: unknown): ProgressoLivro {
  const o = obj(x);
  const out: ProgressoLivro = { t: {} };
  if (!o) return out;
  for (const [id, v] of Object.entries(obj(o.t) || {})) { const l = normalizaLicao(v); if (id && l) out.t[id] = l; }
  const u = obj(o.ult);
  if (u && typeof u.id === 'string' && u.id && tempo(u.ts)) out.ult = { id: u.id, ts: tempo(u.ts) };
  const vesp: NonNullable<ProgressoLivro['vesp']> = {};
  for (const [k, v] of Object.entries(obj(o.vesp) || {})) { const e = obj(v); if (k && e && typeof e.on === 'boolean' && tempo(e.ts)) vesp[k] = { on: e.on, ts: tempo(e.ts) }; }
  if (Object.keys(vesp).length) out.vesp = vesp;
  return out;
}

function mesclaLicao(a: ProgressoLicao | undefined, b: ProgressoLicao | undefined): ProgressoLicao {
  if (!a || !b) return (a || b)!;
  const zerado = Math.max(a.zerado || 0, b.zerado || 0);
  const est: NonNullable<ProgressoLicao['est']> = { ...(a.est || {}) };
  for (const [id, v] of Object.entries(b.est || {})) if (!est[id] || v.ts > est[id].ts) est[id] = v;
  const parei = (b.parei?.ts || 0) > (a.parei?.ts || 0) ? b.parei : a.parei;
  const quiz = (b.quiz?.ts || 0) > (a.quiz?.ts || 0) ? b.quiz : a.quiz;
  const recente = <T extends { ts: number }>(x: Record<string, T> | undefined, y: Record<string, T> | undefined): Record<string, T> => {
    const o: Record<string, T> = { ...(x || {}) };
    for (const [k, v] of Object.entries(y || {})) if (!o[k] || v.ts > o[k].ts) o[k] = v;
    return o;
  };
  // o que é anterior ao "zerar" mais recente sai dos dois lados (as marcas e os palpites ficam)
  return normalizaLicao({ est, parei, quiz, zerado, marcas: recente(a.marcas, b.marcas), palpites: recente(a.palpites, b.palpites) }) || {};
}

/** Une dois progressos do livro (dois aparelhos, arquivo importado): por parada, fica a mudança mais recente; nada some. */
export function mesclaLivro(a: unknown, b: unknown): ProgressoLivro {
  const x = normalizaLivro(a), y = normalizaLivro(b);
  const out: ProgressoLivro = { t: {} };
  for (const id of new Set([...Object.keys(x.t), ...Object.keys(y.t)])) out.t[id] = mesclaLicao(x.t[id], y.t[id]);
  const ult = (y.ult?.ts || 0) > (x.ult?.ts || 0) ? y.ult : x.ult;
  if (ult) out.ult = ult;
  const vesp: NonNullable<ProgressoLivro['vesp']> = { ...(x.vesp || {}) };
  for (const [k, v] of Object.entries(y.vesp || {})) if (!vesp[k] || v.ts > vesp[k].ts) vesp[k] = v;
  if (Object.keys(vesp).length) out.vesp = vesp;
  return out;
}

const base = (p: ProgressoLivro | undefined): ProgressoLivro => (p && obj(p.t) ? p : { t: {} });
function comLicao(p: ProgressoLivro | undefined, topico: string, f: (l: ProgressoLicao) => ProgressoLicao): ProgressoLivro {
  const b = base(p);
  return { ...b, t: { ...b.t, [topico]: f(b.t[topico] || {}) } };
}

/** O aluno abriu um tópico do livro: é de onde ele continua na próxima visita. Sem mudança, devolve o mesmo objeto. */
export function abreTopico(p: ProgressoLivro | undefined, topico: string, agora = Date.now()): ProgressoLivro {
  const b = base(p);
  if (b.ult?.id === topico && p === b) return b;
  return { ...b, ult: { id: topico, ts: agora } };
}

/** O aluno abriu uma parada (ou andou um passo nela): a fita "parei aqui" vai para ela e o passo fica guardado, para a
 *  parada reabrir onde ele estava. Sem `passo`, o passo já guardado dessa parada continua. Sem mudança, devolve o mesmo objeto. */
export function abreParada(p: ProgressoLivro | undefined, topico: string, bloco: string, agora = Date.now(), passo?: number): ProgressoLivro {
  const b = base(p);
  const at = b.t[topico]?.parei, mesma = at?.id === bloco;
  const np = passo !== undefined ? (passo > 0 ? passo : undefined) : mesma ? at!.p : undefined;
  if (mesma && at!.p === np && b.ult?.id === topico && p === b) return b;
  return { ...comLicao(b, topico, (l) => ({ ...l, parei: { id: bloco, ts: agora, ...(np ? { p: np } : {}) } })), ult: { id: topico, ts: agora } };
}

/** Grava o estado de uma parada. O livro não pergunta mais se o aluno entendeu (R9): a tela usa `marcaLida`. */
export function marcaParada(p: ProgressoLivro | undefined, topico: string, bloco: string, e: EstadoParada, agora = Date.now()): ProgressoLivro {
  return comLicao(p, topico, (l) => ({ ...l, est: { ...(l.est || {}), [bloco]: { e, ts: agora } } }));
}

/** O aluno chegou ao fim da parada: ela fica lida. Parada que já tem estado salvo ("Entendi" ou "Ainda não" de antes,
 *  ou lida) não é regravada: devolve o mesmo objeto. */
export function marcaLida(p: ProgressoLivro | undefined, topico: string, bloco: string, agora = Date.now()): ProgressoLivro {
  const b = base(p), l = b.t[topico], at = l?.est?.[bloco];
  if (at && at.ts > (l?.zerado || 0)) return b;
  return marcaParada(b, topico, bloco, 'ok', agora);
}

/* ---------- fichas da Folha de véspera ("Levar para a véspera") ---------- */

/** Chave de uma ficha: a de fórmulas de uma parada ("<tópico>:<parada>") ou a ficha "Cuidado" de um tópico sem lição ("<tópico>"). */
export const chaveFicha = (topico: string, bloco?: string): string => (bloco ? `${topico}:${bloco}` : topico);
/** Leva a ficha para a véspera (`on`) ou tira de lá. Sem mudança, devolve o mesmo objeto. */
export function levaVespera(p: ProgressoLivro | undefined, chave: string, on: boolean, agora = Date.now()): ProgressoLivro {
  const b = base(p);
  if (!!b.vesp?.[chave]?.on === on) return b;
  return { ...b, vesp: { ...(b.vesp || {}), [chave]: { on, ts: agora } } };
}
/** As fichas que estão na véspera, na ordem em que o aluno as levou. */
export function fichasVespera(p: ProgressoLivro | undefined): string[] {
  return Object.entries(base(p).vesp || {}).filter(([, v]) => v.on).sort((a, b) => a[1].ts - b[1].ts || (a[0] < b[0] ? -1 : 1)).map(([k]) => k);
}

/** Resposta `j` à pergunta `i` do Confira (de `n` perguntas). Pergunta já respondida não muda. */
export function respondeConfira(p: ProgressoLivro | undefined, topico: string, n: number, i: number, j: number, agora = Date.now()): ProgressoLivro {
  return comLicao(p, topico, (l) => {
    const r = Array.from({ length: n }, (_, k) => l.quiz?.r[k] ?? null);
    if (i < 0 || i >= n || r[i] !== null) return l;
    r[i] = j;
    return { ...l, quiz: { r, ts: agora } };
  });
}

/** "Refazer" o Confira: as respostas saem; as paradas ficam. */
export function refazConfira(p: ProgressoLivro | undefined, topico: string, n: number, agora = Date.now()): ProgressoLivro {
  return comLicao(p, topico, (l) => ({ ...l, quiz: { r: Array.from({ length: n }, () => null), ts: agora } }));
}

/** "Zerar o progresso" do capítulo (pedido expresso do aluno no mapa): paradas, fita e Confira. */
export function zeraLicao(p: ProgressoLivro | undefined, topico: string, agora = Date.now()): ProgressoLivro {
  return comLicao(p, topico, (l) => ({ ...(l.marcas ? { marcas: l.marcas } : {}), ...(l.palpites ? { palpites: l.palpites } : {}), zerado: agora }));
}

/** "Desfazer" depois de zerar: as paradas, a fita e o Confira de antes voltam, com a data de agora (para valerem
 *  depois do zerar também ao juntar com outro aparelho). O que o aluno fez depois de zerar fica. */
export function restauraLicao(p: ProgressoLivro | undefined, topico: string, antes: ProgressoLicao | undefined, agora = Date.now()): ProgressoLivro {
  if (!antes) return base(p);
  return comLicao(p, topico, (l) => ({
    ...l,
    ...(antes.est ? { est: { ...Object.fromEntries(Object.entries(antes.est).map(([b, v]) => [b, { e: v.e, ts: agora }])), ...(l.est || {}) } } : {}),
    ...(antes.parei && !l.parei ? { parei: { ...antes.parei, ts: agora } } : {}),
    ...(antes.quiz && !l.quiz ? { quiz: { r: antes.quiz.r, ts: agora } } : {}),
  }));
}

/* ---------- marca-texto do aluno ---------- */

const LETRA_MARCA = /[\p{L}\p{N}°º]/u;
/** Acerta um trecho selecionado para palavras inteiras (sem espaço nas pontas); null se sobrar menos de 2 letras. */
export function palavrasInteiras(t: string, s0: number, e0: number): [number, number] | null {
  let s = Math.max(0, Math.min(t.length, s0)), e = Math.max(0, Math.min(t.length, e0));
  while (s < e && /\s/.test(t[s])) s++;
  while (e > s && /\s/.test(t[e - 1])) e--;
  if (e <= s) return null;
  while (s > 0 && LETRA_MARCA.test(t[s - 1]) && LETRA_MARCA.test(t[s])) s--;
  while (e < t.length && LETRA_MARCA.test(t[e - 1]) && LETRA_MARCA.test(t[e])) e++;
  return e - s >= 2 ? [s, e] : null;
}
export const chaveMarca = (bloco: string, pi: number): string => `${bloco}:${pi}`;

/** Passa o marca-texto num trecho do parágrafo `pi` da parada (texto corrido em `par`). Trechos que se tocam viram um só. */
export function marcaTrecho(p: ProgressoLivro | undefined, topico: string, bloco: string, pi: number, par: string, s0: number, e0: number, agora = Date.now()): ProgressoLivro {
  const f = palavrasInteiras(par, s0, e0);
  if (!f) return base(p);
  return comLicao(p, topico, (l) => {
    const k = chaveMarca(bloco, pi), salvas = l.marcas?.[k]?.f || [];
    // marca cujo trecho o texto de hoje não tem mais nesse lugar (a lição foi reescrita) fica como está: não se junta à
    // nova nem é regravada (princípio 7)
    const vale = (x: Faixa) => par.slice(x[0], x[1]) === x[2];
    const todas = [...salvas.filter(vale).map((x): [number, number] => [x[0], x[1]]), f].sort((a, b) => a[0] - b[0]);
    const j: [number, number][] = [todas[0]];
    for (const x of todas.slice(1)) { const u = j[j.length - 1]; if (x[0] <= u[1]) u[1] = Math.max(u[1], x[1]); else j.push(x); }
    return { ...l, marcas: { ...(l.marcas || {}), [k]: { f: [...salvas.filter((x) => !vale(x)), ...j.map(([a, b]): Faixa => [a, b, par.slice(a, b)])], ts: agora } } };
  });
}
/** Apaga a marca de número `n` da lista salva do parágrafo `pi` (a tela acha o par pela `origem` da vista; a lista vazia
 *  fica guardada, com a data, para a mescla saber que foi apagada). */
export function apagaMarca(p: ProgressoLivro | undefined, topico: string, bloco: string, pi: number, n: number, agora = Date.now()): ProgressoLivro {
  return comLicao(p, topico, (l) => {
    const k = chaveMarca(bloco, pi), at = l.marcas?.[k];
    if (!at) return l;
    return { ...l, marcas: { ...(l.marcas || {}), [k]: { f: at.f.filter((_, i) => i !== n), ts: agora } } };
  });
}
/** Guarda o palpite escrito na pergunta de uma parada (texto vazio apaga). Não é corrigido. */
export function guardaPalpite(p: ProgressoLivro | undefined, topico: string, bloco: string, texto: string, agora = Date.now()): ProgressoLivro {
  const t = texto.replace(/\s+/g, ' ').trim().slice(0, PALPITE_MAX);
  const b0 = base(p);
  if ((b0.t[topico]?.palpites?.[bloco]?.t || '') === t) return b0;
  return comLicao(p, topico, (l) => ({ ...l, palpites: { ...(l.palpites || {}), [bloco]: { t, ts: agora } } }));
}

/**
 * Tópico sem lição: quantos pontos do resumo ficam na página esquerda (o resto vai para a direita, antes de "Cuidado"
 * e dos botões). `itens` = altura de cada ponto; `cabeE` e `cabeD` = o que cada página já tem além dos pontos (cabeçalho;
 * "Cuidado", imagem e botões); `vao` = espaço entre a lista e o que vem depois dela, na direita.
 * Escolhe a divisão que cabe nas duas páginas mais perto da metade (como a Folha de véspera: metade e o resto). Se
 * nenhuma couber, `cabe` vem falso e o corte é o que menos transborda.
 */
export function divideResumo(itens: number[], o: { cabeE: number; cabeD: number; vao: number; altE: number; altD: number }): { corte: number; cabe: boolean } {
  const n = itens.length, meio = Math.ceil(n / 2);
  if (!n) return { corte: 0, cabe: o.cabeE <= o.altE + .5 && o.cabeD <= o.altD + .5 };
  let melhor = { corte: meio, sobra: Infinity, dist: Infinity };
  for (let c = 1; c <= n; c++) {
    const e = o.cabeE + itens.slice(0, c).reduce((a, x) => a + x, 0);
    const d = o.cabeD + (c < n ? itens.slice(c).reduce((a, x) => a + x, 0) + o.vao : 0);
    const sobra = Math.max(0, e - o.altE - .5) + Math.max(0, d - o.altD - .5), dist = Math.abs(c - meio);
    if (sobra < melhor.sobra - .01 || (Math.abs(sobra - melhor.sobra) <= .01 && dist < melhor.dist)) melhor = { corte: c, sobra, dist };
  }
  return { corte: melhor.corte, cabe: melhor.sobra === 0 };
}

/**
 * Fichário: quantos itens de uma lista (os pontos do tópico, as paradas da Folha de véspera) ficam na folha esquerda; o
 * resto continua na direita. `alt` = altura de cada item, em pautas; `livreE` e `livreD` = pautas livres em cada folha.
 * `cheia`: a esquerda recebe o máximo que cabe (a direita tem a figura); senão, metade e o resto. Só vale divisão em que
 * as duas folhas cabem; se nenhuma couber, a esquerda fica cheia e a direita leva o que sobra (a folha rola por dentro).
 */
export function divideItens(alt: number[], livreE: number, livreD: number, cheia = false): number {
  const n = alt.length, soma = (a: number, b: number) => alt.slice(a, b).reduce((x, y) => x + y, 0);
  const cabem: number[] = [];
  for (let c = 0; c <= n; c++) if (soma(0, c) <= livreE && soma(c, n) <= livreD) cabem.push(c);
  if (cabem.length) {
    if (cheia) return cabem[cabem.length - 1];
    const meio = Math.ceil(n / 2);
    return cabem.reduce((m, c) => (Math.abs(c - meio) < Math.abs(m - meio) || (Math.abs(c - meio) === Math.abs(m - meio) && c > m) ? c : m));
  }
  let c = n;
  while (c > 0 && soma(0, c) > livreE) c--;
  return c;
}

/** O progresso de um capítulo como a tela usa: só as paradas que existem na lição, e o Confira do tamanho certo. */
export interface VistaLicao {
  est: Record<string, EstadoParada>; parei: string | null; quiz: (number | null)[];
  /** paradas lidas (R9): tudo o que tem estado salvo, 'ok' ou 'dep' */
  lida: Record<string, boolean>;
  /** passo (a contar do zero) onde o aluno estava na parada em que parou */
  pareiPasso: number;
  /** trechos marcados por parágrafo ("<parada>:<nº>"), já conferidos com o texto atual da lição */
  marcas: Record<string, [number, number][]>;
  /** de onde vem cada marca mostrada, na mesma ordem de `marcas`: o parágrafo e a posição na lista salva (para apagar a certa) */
  origem: Record<string, { pi: number; n: number }[]>;
  /** palpite escrito em cada parada */
  palpites: Record<string, string>;
}

/** todas as posições de `trecho` em `t`, sempre em palavras inteiras ("as" não é achado dentro de "Passe") */
function ocorrencias(t: string, trecho: string): number[] {
  const out: number[] = [], letra = (c: string | undefined) => !!c && LETRA_MARCA.test(c);
  if (!trecho) return out;
  for (let i = t.indexOf(trecho); i >= 0; i = t.indexOf(trecho, i + 1)) {
    const f = i + trecho.length;
    if (!(letra(t[i - 1]) && letra(t[i])) && !(letra(t[f - 1]) && letra(t[f]))) out.push(i);
  }
  return out;
}
/** Quando o texto da lição muda, um trecho curto ("o ângulo", "Se o") aparece em qualquer frase, e a marca iria parar num
 *  lugar que o aluno não marcou. Por isso só muda de lugar o trecho comprido o bastante para ser reconhecido: 9 letras no
 *  mesmo parágrafo, 20 em outro. O que é mais curto só aparece no lugar exato onde foi marcado. */
const MUDA_NO_PARAGRAFO = 9, MUDA_DE_PARAGRAFO = 20;

export function vistaDaLicao(p: ProgressoLivro | undefined, l: Licao): VistaLicao {
  const pl = base(p).t[l.id] || {};
  const ids = new Set(l.blocos.map((b) => b.id));
  const est: Record<string, EstadoParada> = {}, lida: Record<string, boolean> = {};
  for (const [id, v] of Object.entries(pl.est || {})) if (ids.has(id)) { est[id] = v.e; lida[id] = true; }
  const parei = pl.parei && ids.has(pl.parei.id) ? pl.parei.id : null;
  const quiz = l.confira.map((q, i) => { const r = pl.quiz?.r[i]; return typeof r === 'number' && r < q.alts.length ? r : null; });
  // marca-texto: o trecho guardado tem de estar no texto atual. Se o texto mudou, a marca vai para onde o trecho está:
  // no mesmo parágrafo (quando aparece ali uma vez só) ou, se saiu dele, em outro parágrafo da mesma parada (quando
  // aparece uma vez só em todos os outros). Sem lugar certo, ela deixa de aparecer, sem ser apagada do que está salvo
  const marcas: VistaLicao['marcas'] = {}, origem: VistaLicao['origem'] = {};
  for (const b of l.blocos) {
    const puros = b.texto.map(textoPuro), postas: { s: number; e: number; pi: number; n: number }[][] = puros.map(() => []);
    for (const [k, m] of Object.entries(pl.marcas || {})) {
      const c = k.lastIndexOf(':'), pi = +k.slice(c + 1);
      if (c < 0 || k.slice(0, c) !== b.id || !Number.isInteger(pi) || pi < 0) continue;
      const t = puros[pi] ?? '';
      m.f.forEach(([s, e, trecho], n) => {
        if (trecho && t.slice(s, e) === trecho) { postas[pi].push({ s, e, pi, n }); return; }
        if (trecho.length < MUDA_NO_PARAGRAFO) return;
        const aqui = ocorrencias(t, trecho);
        if (aqui.length === 1) { postas[pi].push({ s: aqui[0], e: aqui[0] + trecho.length, pi, n }); return; }
        if (aqui.length > 1 || trecho.length < MUDA_DE_PARAGRAFO) return;
        const fora = puros.flatMap((u, pj) => (pj === pi ? [] : ocorrencias(u, trecho).map((i): [number, number] => [pj, i])));
        if (fora.length === 1) postas[fora[0][0]].push({ s: fora[0][1], e: fora[0][1] + trecho.length, pi, n });
      });
    }
    postas.forEach((fs, pj) => {
      if (!fs.length) return;
      fs.sort((x, y) => x.s - y.s);
      marcas[chaveMarca(b.id, pj)] = fs.map((x): [number, number] => [x.s, x.e]);
      origem[chaveMarca(b.id, pj)] = fs.map((x) => ({ pi: x.pi, n: x.n }));
    });
  }
  const palpites: Record<string, string> = {};
  for (const [id, v] of Object.entries(pl.palpites || {})) if (ids.has(id) && v.t) palpites[id] = v.t;
  return { est, lida, parei, pareiPasso: parei ? pl.parei!.p || 0 : 0, quiz, marcas, origem, palpites };
}

/** Os trechos que o aluno marcou numa parada, na ordem do texto (para a Folha de véspera). */
export function trechosMarcados(v: VistaLicao, b: BlocoLicao): { pi: number; s: number; e: number }[] {
  return b.texto.flatMap((_, pi) => (v.marcas[chaveMarca(b.id, pi)] || []).map(([s, e]) => ({ pi, s, e })));
}
export const totalMarcas = (v: VistaLicao): number => Object.values(v.marcas).reduce((a, x) => a + x.length, 0);

/** A parada que o botão principal do mapa abre: onde o aluno parou (se ainda não leu até o fim) ou a primeira que ele
 *  não leu; com todas lidas, a chegada (posição = número de paradas). */
export function proximaParada(v: VistaLicao, l: Licao): number {
  const B = l.blocos;
  const ip = v.parei ? B.findIndex((b) => b.id === v.parei) : -1;
  if (ip >= 0 && !v.lida[v.parei!]) return ip;
  const i = B.findIndex((b) => !v.lida[b.id]);
  return i < 0 ? B.length : i;
}

/** Quantas paradas da lição o aluno já leu até o fim. */
export function contaLidas(v: VistaLicao, l: Licao): number {
  return l.blocos.filter((b) => v.lida[b.id]).length;
}

export const temProgresso = (v: VistaLicao): boolean => Object.keys(v.lida).length > 0 || !!v.parei;

/* ============================================================ endereços */

/** Endereço de um tópico do livro, de uma página dupla dele e, se pedido, do passo. */
export function rotaLivro(m: MateriaId, topico?: string | null, o: { p?: string; passo?: number | 'tudo'; duvida?: boolean } = {}): string {
  const q = new URLSearchParams();
  if (o.p && o.p !== 'mapa') q.set('p', o.p);
  if (o.passo !== undefined) q.set('passo', String(o.passo));
  if (o.duvida) q.set('duvida', '1');
  const s = q.toString();
  return `/m/${m}/geral${topico ? '/' + encodeURIComponent(topico) : ''}${s ? '?' + s : ''}`;
}
export const rotaSumario = (m: MateriaId): string => `/m/${m}/geral/sumario`;

/** O tópico que abre ao entrar no livro: o último aberto (se ainda existe), senão o primeiro com a lição completa,
 *  senão nenhum (abre o sumário). */
export function topicoInicial(p: ProgressoLivro | undefined, existe: (id: string) => boolean, comLicao: string[]): string | null {
  const u = base(p).ult?.id;
  if (u && existe(u)) return u;
  return comLicao.find(existe) || null;
}

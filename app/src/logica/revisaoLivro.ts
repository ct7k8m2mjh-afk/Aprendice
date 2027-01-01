/**
 * REVISÃO EM LIVRO (folhas organizadas, aprovadas pelo dono em 22/12/2026: `rev-fichario-organizado`).
 * Regras puras da tela `telas/RevisaoLivro.tsx`, testadas em `testes/revisaoLivro.test.ts`:
 * - a lição de um tópico: as paradas (cada uma é uma folha de logica/folha.ts), os grupos do mapa e o Confira
 *   (formato em docs/revisao/FORMATO-LICAO.md; um JSON por lição em docs/revisao/<m>/licoes/<id>.json);
 * - a busca do livro (palavra inteira ou começo de palavra: "seno" não acha "cosseno");
 * - o progresso do aluno (EstadoMateria.livro: campo opcional; nada do que existia muda de formato). R9 (dono,
 *   21/12/2026): o livro não pergunta se o aluno entendeu; a parada fica "lida" quando ele segue adiante, e o que
 *   estava salvo como "Entendi" ('ok') ou "Ainda não" ('dep') é lido como lida, sem mexer no que está salvo.
 * Os ids de tópico e de parada não mudam: são a chave do progresso (princípio 7).
 */
import { existeNoVocabulario, montaVocabulario, parecidas, type Tolera, type Vocabulario } from './parecidas';
import { camposDaFolha, paragrafosDaFolha, textoFolha, validaFolha, type Folha } from './folha';
import type { MateriaId } from '../dados/tipos';
import type { Capitulo, TopicoGeral, PaginaBusca } from './revisaoGeral';

/* ============================================================ quais matérias abrem no livro */

/** Matérias cuja revisão geral abre no livro. As outras continuam na tela de tópicos (telas/RevisaoGeral.tsx). */
export const MATERIAS_COM_LIVRO: readonly MateriaId[] = ['mat'];
export function temLivro(m: string | undefined | null): boolean { return !!m && (MATERIAS_COM_LIVRO as readonly string[]).includes(m); }

/* ============================================================ formato da lição */

/** Uma parada da lição: a folha organizada (logica/folha.ts) com o id, que não muda, e a pergunta de "Errei uma questão". */
export interface BlocoLicao extends Folha { id: string; pergunta: string }
export interface PerguntaConfira {
  p: string; alts: string[]; certa: number; porque: string;
  /** a parada de onde ela vem */
  bloco: string;
  /** onde a resposta do aluno fica guardada (sem ele, a posição na lista). Não muda quando a pergunta muda de ordem; pergunta
   *  nova ou com outro enunciado ganha um número que nenhuma teve, e a resposta antiga não aparece nela. */
  lugar?: number;
}
export interface RefTopico { id: string; titulo: string }
export interface Licao {
  id: string;
  materia: MateriaId;
  capitulo: string;
  titulo: string;
  /** o que o aluno aprende aqui, em uma frase (mapa) */
  resumo: string;
  /** as paradas em grupos, na ordem em que se estuda */
  grupos: { titulo: string; paradas: string[] }[];
  antes?: RefTopico[];
  depois?: RefTopico[];
  na_prova?: { total: number; texto: string; provas: string[] };
  blocos: BlocoLicao[];
  confira: PerguntaConfira[];
}

const txt = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;

/** Confere uma lição. Devolve a lista de erros (vazia = válida). `figuras` = os desenhos que o site sabe fazer. */
export function validaLicao(l: unknown, figuras?: readonly string[]): string[] {
  const er: string[] = [];
  const o = l as Partial<Licao> | null;
  if (!o || typeof o !== 'object') return ['a lição não é um objeto'];
  for (const k of ['id', 'materia', 'capitulo', 'titulo', 'resumo'] as const) if (!txt(o[k])) er.push(`falta "${k}"`);
  if (!Array.isArray(o.blocos) || !o.blocos.length) er.push('falta "blocos"');
  const ids = new Set<string>();
  (Array.isArray(o.blocos) ? o.blocos : []).forEach((b, i) => {
    const onde = `parada ${i + 1}${b && txt(b.id) ? ` (${b.id})` : ''}`;
    if (!b || typeof b !== 'object') { er.push(`${onde}: não é um objeto`); return; }
    for (const k of ['id', 'pergunta'] as const) if (!txt(b[k])) er.push(`${onde}: falta "${k}"`);
    if (txt(b.id)) { if (ids.has(b.id)) er.push(`${onde}: id repetido`); ids.add(b.id); }
    er.push(...validaFolha(b, onde, figuras));
  });
  const nos = (Array.isArray(o.grupos) ? o.grupos : []).flatMap((g) => g?.paradas || []);
  if (nos.join('|') !== (o.blocos || []).map((b) => b?.id).join('|')) er.push('os "grupos" têm de trazer todas as paradas, uma vez cada, na ordem delas');
  if (!Array.isArray(o.confira) || !o.confira.length) er.push('falta "confira"');
  const vagas = new Set<number>();
  (Array.isArray(o.confira) ? o.confira : []).forEach((q, i) => {
    const onde = `confira ${i + 1}`;
    if (!q || !txt(q.p) || !txt(q.porque)) { er.push(`${onde}: falta a pergunta ou o porquê`); return; }
    if (!Array.isArray(q.alts) || q.alts.length < 2 || q.alts.length > 4 || !q.alts.every(txt)) er.push(`${onde}: de 2 a 4 alternativas`);
    else {
      if (!Number.isInteger(q.certa) || q.certa < 0 || q.certa >= q.alts.length) er.push(`${onde}: "certa" tem de ser a posição de uma alternativa`);
      if (new Set(q.alts.map(textoFolha)).size !== q.alts.length) er.push(`${onde}: alternativas repetidas (só uma pode estar certa)`);
    }
    if (!ids.has(q.bloco)) er.push(`${onde}: "bloco" (${q.bloco}) não é o id de uma parada`);
    const vaga = lugarConfira(q, i);
    if (!Number.isInteger(vaga) || vaga < 0 || vaga > 60) er.push(`${onde}: "lugar" tem de ser um número de 0 a 60`);
    if (vagas.has(vaga)) er.push(`${onde}: "lugar" repetido`);
    vagas.add(vaga);
  });
  return er;
}

/* ============================================================ páginas duplas */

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

/* ============================================================ busca (palavra inteira ou começo de palavra) */

/** minúsculas e sem acento, mantendo o tamanho do texto sempre que possível (para marcar o trecho no original) */
export function nrm(s: string): string { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
/** as palavras da busca, sem a pontuação das pontas; o ordinal e o grau valem como o número ("1º grau" acha "1.º grau") */
export function tokens(s: string): string[] {
  return nrm(s).replace(/(\d)\.?[ºª°]/g, '$1').split(/\s+/).map((k) => k.replace(/^[,;:.…!?"“”]+|[,;:.…!?"“”]+$/g, '')).filter(Boolean);
}

const partes = (s: string): string[] => nrm(s).split(/[^a-z0-9]+/);
/** As palavras em que a busca do livro procura: títulos, nomes de página, termos de busca e capítulos. */
export function vocabularioDosCapitulos(caps: Capitulo[]): Vocabulario {
  return montaVocabulario(caps.flatMap((c) => [c.capitulo, ...c.topicos.flatMap((t) => [t.titulo, ...t.busca, ...(t.pags || []).flatMap((p) => [p.t, ...(p.b || [])])])]).flatMap(partes));
}
/** As palavras das paradas de uma lição. */
export function vocabularioDaLicao(l: Licao): Vocabulario {
  return montaVocabulario(l.blocos.flatMap((b) => [b.pergunta, ...camposDaFolha(b).map(textoFolha)]).flatMap(partes));
}
/** As palavras digitadas, com a que não existe em nenhum dos vocabulários trocada pela mais parecida do livro ("bascara" vira
 *  "bhaskara"; a mesma tolerância da busca do topo, logica/parecidas.ts). `tolera`: a palavra escrita certo, ou que existe em
 *  outro lugar do site ("mitose", na busca do topo), não é erro de grafia. A que não tem parecida fica como foi escrita. */
export function tokensCertos(toks: string[], vocs: Vocabulario[], tolera?: Tolera): string[] {
  return toks.map((k) => {
    if (vocs.some((v) => existeNoVocabulario(v, k)) ) return k;
    return vocs.flatMap((v) => parecidas(v, k)).filter((x) => !tolera || tolera(k, x.w)).sort((a, b) => a.custo - b.custo)[0]?.w ?? k;
  });
}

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

/** `pag` = página dupla do tópico que trata do que foi buscado (começa em 0; 0 = abre do começo) */
export interface AchadoTopico { t: TopicoGeral; c: Capitulo; ci: number; vias: string[]; peso: number; pag: number }

/** A página dupla do tópico que trata do que foi buscado, com o texto em que achou (o título dela ou um termo só dela):
 *  a que tem todas as palavras ou, se nenhuma tem, a que tem as que faltam no título do tópico. null quando não há, quando o
 *  título do tópico já diz tudo ou quando a busca é outro nome do tópico ("PA"): aí o livro abre do começo. Quem escreve o
 *  título inteiro de uma página ("Propriedades do logaritmo") vai para ela, mesmo que o título do tópico tenha as palavras. */
export function paginaDoTopico(t: TopicoGeral, toks: string[]): { pag: number; via: string } | null {
  const tit = nrm(t.titulo), falta = toks.filter((k) => !temTok(tit, k)), q = toks.join(' ');
  if (!t.pags) return null;
  const igual = tokens(t.titulo).join(' ') === q ? -1 : t.pags.findIndex((p) => tokens(p.t).join(' ') === q);
  if (igual >= 0) return { pag: igual, via: t.pags[igual].t };
  if (!falta.length) return null;
  const acha = (ks: string[]) => {
    for (const campo of [(p: PaginaBusca) => [p.t], (p: PaginaBusca) => p.b || []]) {
      for (let pag = 0; pag < t.pags!.length; pag++) {
        const via = campo(t.pags![pag]).find((x) => { const n = nrm(x); return ks.every((k) => temTok(n, k)); });
        if (via) return { pag, via };
      }
    }
    return null;
  };
  const r = acha(toks) || acha(falta);
  return r && t.busca.some((b) => nrm(b) === q) && nrm(r.via) !== q ? null : r;
}
/** O que vai no endereço para abrir na página achada (`?p=2`); nada quando é a primeira. */
export const paradaDaPagina = (pag: number): { p?: string } => (pag > 0 ? { p: String(pag + 1) } : {});

/** A palavra aparece inteira ("reta" em "Equação da reta", e não em "retângulo")? Quem tem a palavra inteira vem antes. */
const palavraInteira = (n: string, k: string): boolean => {
  for (let i = achaTok(n, k); i >= 0; i = achaTok(n, k, i + 1)) if (fimPalavra(n, i + k.length) === i + k.length) return true;
  return false;
};

/** Quanto o tópico combina com a busca: palavra no título do tópico, no título de uma página ou nos termos de busca do índice
 *  (`capitulo`: também vale o nome do capítulo). null = falta alguma palavra. `vias` = onde achou, fora do título. */
export function pontuaTopico(t: TopicoGeral, toks: string[], capitulo = ''): { vias: string[]; peso: number; pag: number; soTitulo: boolean } | null {
  const tit = nrm(t.titulo), bs = t.busca.map(nrm), capN = nrm(capitulo), pg = paginaDoTopico(t, toks);
  const vias: string[] = pg ? [pg.via] : [], pagN = pg ? nrm(pg.via) : '';
  let peso = bs.includes(toks.join(' ')) ? 2 : 0, soTitulo = true; // o nome que o índice dá ao tópico ("PA") pesa mais
  const exata = !!pg && tokens(pg.via).join(' ') === toks.join(' '); // o título inteiro da página vem antes de tudo
  if (exata) peso += 6;
  for (const k of toks) {
    if (temTok(tit, k)) { peso += (k.length > 2 && tit.startsWith(k) ? 3 : 2) + ([tit, ...bs].some((x) => palavraInteira(x, k)) ? 1.5 : 0); continue; }
    if (pg) { soTitulo = false; peso += 1.5 + (palavraInteira(pagN, k) ? 1.5 : 0); continue; }
    const cheia = bs.findIndex((x) => palavraInteira(x, k)), j = cheia >= 0 ? cheia : bs.findIndex((x) => temTok(x, k));
    if (j >= 0) { soTitulo = false; peso += 1 + (cheia >= 0 ? 1.5 : 0); if (!vias.includes(t.busca[j])) vias.push(t.busca[j]); continue; }
    if (temTok(capN, k)) { soTitulo = false; continue; }
    return null;
  }
  return { vias: vias.slice(0, 2), peso, pag: pg ? pg.pag : 0, soTitulo: soTitulo || exata };
}

/** Tópicos do livro que têm todas as palavras: no título (peso maior), no título de uma página, nos termos de busca ou no nome do capítulo. */
export function achaTopicos(caps: Capitulo[], toks: string[]): AchadoTopico[] {
  const out: AchadoTopico[] = [];
  if (!toks.length) return out;
  caps.forEach((c, ci) => c.topicos.forEach((t) => {
    const r = pontuaTopico(t, toks, c.capitulo);
    if (r) out.push({ t, c, ci, vias: r.vias, peso: r.peso, pag: r.pag });
  }));
  return out;
}

export interface AchadoParada { b: BlocoLicao; i: number; trecho: string }

/** Dentro da lição: as paradas em que todas as palavras aparecem, com o trecho onde a primeira foi achada. */
export function achaParadas(l: Licao, toks: string[]): AchadoParada[] {
  if (!toks.length) return [];
  const out: AchadoParada[] = [];
  l.blocos.forEach((b, i) => {
    const cs = [b.pergunta, ...camposDaFolha(b)].map((x) => { const t = textoFolha(x); return { txt: t, n: nrm(t) }; });
    if (!toks.every((k) => cs.some((c) => temTok(c.n, k)))) return;
    const c = cs.find((x) => temTok(x.n, toks[0]))!, p = achaTok(c.n, toks[0]), a = Math.max(0, p - 44);
    const trecho = c === cs[0] ? c.txt : (a ? '…' : '') + c.txt.slice(a, p + 70).trim() + (p + 70 < c.txt.length ? '…' : '');
    out.push({ b, i, trecho });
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
  /** a parada onde o aluno parou (`p`, o passo dentro dela, vem de antes de 22/12/2026 e continua guardado) */
  parei?: { id: string; ts: number; p?: number };
  quiz?: { r: (number | null)[]; ts: number };
  zerado?: number;
  /** marca-texto do aluno (extra aprovado pelo dono em 13/12/2026): por parágrafo ("<parada>:<nº do parágrafo>"), os
   *  trechos marcados e o momento da última mudança. São anotações, não progresso: "zerar o progresso" não as apaga. */
  marcas?: Record<string, { f: Faixa[]; ts: number }>;
  /** o palpite que o aluno escreveu na pergunta de cada parada (até 22/12/2026). A folha organizada não tem mais a
   *  pergunta de abertura; o que foi escrito continua guardado */
  palpites?: Record<string, { t: string; ts: number }>;
}
/** Trecho marcado: começo e fim no texto corrido do parágrafo (`textoFolha`) e o próprio trecho, para reencontrá-lo se
 *  o texto da lição for corrigido depois. */
export type Faixa = [number, number, string];
export const PALPITE_MAX = 240;
/** Progresso do livro de uma matéria (EstadoMateria.livro): por tópico (id de geral.json) e o último tópico aberto. */
export interface ProgressoLivro {
  t: Record<string, ProgressoLicao>; ult?: { id: string; ts: number };
  /** fichas que o aluno levou para a Folha de véspera ("Levar para a véspera"; Fichário, 22/12/2026): por chave
   *  (`chaveFicha`), se está na véspera e o momento da mudança. Campo novo e opcional. */
  vesp?: Record<string, { on: boolean; ts: number }>;
  /** "Tenho pouco tempo" no tabuleiro (28/12/2026): ligado ou não, e quando mudou. Campo novo e opcional. */
  curto?: { on: boolean; ts: number };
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
  const c = obj(o.curto);
  if (c && typeof c.on === 'boolean' && tempo(c.ts)) out.curto = { on: c.on, ts: tempo(c.ts) };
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
  const curto = (y.curto?.ts || 0) > (x.curto?.ts || 0) ? y.curto : x.curto;
  if (curto) out.curto = curto;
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

/** O aluno abriu uma parada: a marca "parou aqui" vai para ela. Sem mudança, devolve o mesmo objeto. */
export function abreParada(p: ProgressoLivro | undefined, topico: string, bloco: string, agora = Date.now()): ProgressoLivro {
  const b = base(p);
  if (b.t[topico]?.parei?.id === bloco && b.ult?.id === topico && p === b) return b;
  return { ...comLicao(b, topico, (l) => ({ ...l, parei: { id: bloco, ts: agora } })), ult: { id: topico, ts: agora } };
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
/** Liga ou desliga "Tenho pouco tempo" (o tabuleiro só com as casas que mais caem). */
export function trocaCurto(p: ProgressoLivro | undefined, on: boolean, agora = Date.now()): ProgressoLivro {
  return { ...base(p), curto: { on, ts: agora } };
}
/** As fichas que estão na véspera, na ordem em que o aluno as levou. */
export function fichasVespera(p: ProgressoLivro | undefined): string[] {
  return Object.entries(base(p).vesp || {}).filter(([, v]) => v.on).sort((a, b) => a[1].ts - b[1].ts || (a[0] < b[0] ? -1 : 1)).map(([k]) => k);
}

/** Onde fica guardada a resposta da pergunta `i` do Confira, e quantos lugares a lição usa. */
export const lugarConfira = (q: PerguntaConfira, i: number) => q.lugar ?? i;
export const lugaresConfira = (l: Licao) => Math.max(...l.confira.map(lugarConfira)) + 1;

/** Resposta `j` no lugar `i` do Confira (de `n` lugares). Pergunta já respondida não muda. */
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

/** O progresso de um capítulo como a tela usa: só as paradas que existem na lição, e o Confira do tamanho certo. */
export interface VistaLicao {
  est: Record<string, EstadoParada>; parei: string | null; quiz: (number | null)[];
  /** paradas lidas (R9): tudo o que tem estado salvo, 'ok' ou 'dep' */
  lida: Record<string, boolean>;
  /** trechos marcados por parágrafo ("<parada>:<nº>"), já conferidos com o texto atual da lição */
  marcas: Record<string, [number, number][]>;
  /** de onde vem cada marca mostrada, na mesma ordem de `marcas`: o parágrafo e a posição na lista salva (para apagar a certa) */
  origem: Record<string, { pi: number; n: number }[]>;
  /** trechos salvos que não têm lugar no texto de hoje (a lição foi reescrita), por parada: aparecem na Folha de véspera */
  soltas: Record<string, string[]>;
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

/** A parada "inverso" do ciclo (M10.4) saiu de dentro da parada "reducao" em 22/12/2026: quem já tinha lido a antiga não perde o
 *  "estudado" (princípio 7). Quem lê a "reducao" depois dessa hora ainda tem a "inverso" pela frente. */
const INVERSO_SAIU = Date.UTC(2026, 11, 22, 21);
export function estDaLicao(topico: string, pl: ProgressoLicao | undefined): NonNullable<ProgressoLicao['est']> {
  const est = pl?.est || {}, r = est.reducao;
  return topico === 'M10.4' && r && !est.inverso && r.ts < INVERSO_SAIU ? { ...est, inverso: r } : est;
}

export function vistaDaLicao(p: ProgressoLivro | undefined, l: Licao): VistaLicao {
  const pl = base(p).t[l.id] || {};
  const ids = new Set(l.blocos.map((b) => b.id));
  const est: Record<string, EstadoParada> = {}, lida: Record<string, boolean> = {};
  for (const [id, v] of Object.entries(estDaLicao(l.id, pl))) if (ids.has(id)) { est[id] = v.e; lida[id] = true; }
  const parei = pl.parei && ids.has(pl.parei.id) ? pl.parei.id : null;
  const quiz = l.confira.map((q, i) => { const r = pl.quiz?.r[lugarConfira(q, i)]; return typeof r === 'number' && r < q.alts.length ? r : null; });
  // marca-texto: o trecho guardado tem de estar no texto atual. Se o texto mudou, a marca vai para onde o trecho está:
  // no mesmo parágrafo (quando aparece ali uma vez só) ou, se saiu dele, em outro parágrafo da mesma parada (quando
  // aparece uma vez só em todos os outros). Sem lugar certo, ela deixa de aparecer, sem ser apagada do que está salvo
  const marcas: VistaLicao['marcas'] = {}, origem: VistaLicao['origem'] = {}, soltas: VistaLicao['soltas'] = {};
  for (const b of l.blocos) {
    const solta = (x: string) => { if (x) (soltas[b.id] ||= []).push(x); };
    const puros = paragrafosDaFolha(b).map(textoFolha), postas: { s: number; e: number; pi: number; n: number }[][] = puros.map(() => []);
    for (const [k, m] of Object.entries(pl.marcas || {})) {
      const c = k.lastIndexOf(':'), pi = +k.slice(c + 1);
      if (c < 0 || k.slice(0, c) !== b.id || !Number.isInteger(pi) || pi < 0) continue;
      const t = puros[pi] ?? '';
      m.f.forEach(([s, e, trecho], n) => {
        if (trecho && t.slice(s, e) === trecho) { postas[pi].push({ s, e, pi, n }); return; }
        if (trecho.length < MUDA_NO_PARAGRAFO) { solta(trecho); return; }
        const aqui = ocorrencias(t, trecho);
        if (aqui.length === 1) { postas[pi].push({ s: aqui[0], e: aqui[0] + trecho.length, pi, n }); return; }
        if (aqui.length > 1 || trecho.length < MUDA_DE_PARAGRAFO) { solta(trecho); return; }
        const fora = puros.flatMap((u, pj) => (pj === pi ? [] : ocorrencias(u, trecho).map((i): [number, number] => [pj, i])));
        if (fora.length === 1) postas[fora[0][0]].push({ s: fora[0][1], e: fora[0][1] + trecho.length, pi, n }); else solta(trecho);
      });
    }
    postas.forEach((fs, pj) => {
      if (!fs.length) return;
      fs.sort((x, y) => x.s - y.s);
      marcas[chaveMarca(b.id, pj)] = fs.map((x): [number, number] => [x.s, x.e]);
      origem[chaveMarca(b.id, pj)] = fs.map((x) => ({ pi: x.pi, n: x.n }));
    });
  }
  return { est, lida, parei, quiz, marcas, origem, soltas };
}

/** Os trechos que o aluno marcou numa parada, na ordem do texto (para a Folha de véspera). */
export function trechosMarcados(v: VistaLicao, b: BlocoLicao): { pi: number; s: number; e: number }[] {
  return paragrafosDaFolha(b).flatMap((_, pi) => (v.marcas[chaveMarca(b.id, pi)] || []).map(([s, e]) => ({ pi, s, e })));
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
export function rotaLivro(m: MateriaId, topico?: string | null, o: { p?: string; duvida?: boolean } = {}): string {
  const q = new URLSearchParams();
  if (o.p && o.p !== 'mapa') q.set('p', o.p);
  if (o.duvida) q.set('duvida', '1');
  const s = q.toString();
  return `/m/${m}/geral${topico ? '/' + encodeURIComponent(topico) : ''}${s ? '?' + s : ''}`;
}
export const rotaSumario = (m: MateriaId): string => `/m/${m}/geral/sumario`;

/** A página dupla (ou a parada da lição) em que o aluno parou naquele tópico: é nela que "Continuar" abre. `paradas` = os
 *  ids das paradas, se o tópico tem lição. Sem nada guardado, abre do começo. */
export function paginaParada(p: ProgressoLivro | undefined, topico: string, paradas?: readonly string[]): { p?: string } {
  const id = base(p).t[topico]?.parei?.id;
  if (!id) return {};
  const i = paradas ? paradas.indexOf(id) : -1;
  if (i >= 0) return { p: 's' + (i + 1) };
  const n = /^p(\d+)$/.exec(id);
  return n && +n[1] > 1 ? { p: n[1] } : {};
}

/** O tópico que abre ao entrar no livro: o último aberto (se ainda existe), senão o primeiro na ordem de estudo,
 *  senão nenhum (abre o sumário). `ids` = os tópicos do índice, em ordem. */
export function topicoInicial(p: ProgressoLivro | undefined, ids: readonly string[]): string | null {
  const u = base(p).ult?.id;
  return u && ids.includes(u) ? u : ids[0] || null;
}

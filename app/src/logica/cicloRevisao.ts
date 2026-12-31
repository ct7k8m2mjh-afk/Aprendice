/**
 * MÉTODO APRENDICE DE REVISÃO — fase 1 (docs/estrategia-revisao.md, pilar 1; comandos 24 e 26 do dono).
 * Ciclo de 5 tempos para cada conteúdo, sem DOM (testado em testes/revisaoSlides.test.ts):
 *   1. pergunta primeiro — 2 ou 3 questões reais do conteúdo, no nível do aluno, ANTES dos slides;
 *   2. ver acontecer — os slides (menos o "fixe"); conceito com frase-chave e fórmula pedem a tentativa antes de mostrar;
 *   3. lembrar sem olhar — as 3 linhas do slide "fixe" viram 3 lacunas;
 *   4. aplicar em questão nova — 1 a 3 questões reais diferentes das do tempo 1, do mesmo conteúdo;
 *   5. voltar no dia certo — o conteúdo ganha a data de volta.
 * As respostas às questões entram também em `q[id].tent` (ctx "slides"): o que o aluno erra entra na
 * revisão espaçada que já existe (logica/revisao.ts). A certeza saiu da tela (dono, 02/12/2026): o `conf` antigo fica nos
 * dados, mas não decide mais nada.
 * Fase 2 (pilar 2): a volta do conteúdo usa a escada abaixo encurtada pela data da prova (logica/revisao.ts, intervalo).
 */
import type { Questao } from '../dados/tipos';
import type { Slide, TemaRevisao } from '../dados/revisao';
import type { AndamentoRevisao, EstadoMateria, Lembrou, RespRevisao, RevisaoConteudo, SessaoRevisao } from '../estado/tipos';
import { nivelDe, NIVEIS, type Nivel } from './nivel';
import { ultimaResposta } from './respostas';
import { emNDias, intervalo, SEM_AGENDA, type Agenda } from './revisao';

export const TEMPOS = ['Pergunta primeiro', 'Ver acontecer', 'Lembrar sem olhar', 'Aplicar', 'Voltar'] as const;
/** dias até o conteúdo voltar, por etapa (sem data de prova; com data, encurtados por `intervalo`) */
export const VOLTA_DIAS = [1, 3, 7, 16, 35];
export const MAX_SESSOES = 20;
export const CTX_SLIDES = 'slides';

/* ============================================================ escolha das questões */

/** Nível do aluno no conteúdo: o primeiro nível (do básico ao avançado) ainda não firme (menos de 70% de acerto na
 *  última tentativa de cada questão feita, ou nada feito). Tudo firme: avançado. */
export function nivelDoAluno(qs: Questao[], s: EstadoMateria | undefined): Nivel {
  for (const { id } of NIVEIS) {
    const l = qs.filter((q) => nivelDe(q.dif) === id);
    if (!l.length) continue;
    let feitas = 0, certas = 0;
    for (const q of l) {
      const t = ultimaResposta(s?.q[q.id]);
      if (!t) continue;
      feitas++;
      if (t.ok) certas++;
    }
    if (!feitas || certas / feitas < 0.7) return id;
  }
  return 'avancado';
}

const ORDEM_NIVEL: Nivel[] = ['basico', 'intermediario', 'avancado'];

/** Ordena para escolher: nível mais perto do alvo, nunca respondida antes, respondida há mais tempo, mais fácil, id. */
function ordenaPara(qs: Questao[], alvo: Nivel, s: EstadoMateria | undefined): Questao[] {
  const ia = ORDEM_NIVEL.indexOf(alvo);
  const ult = (q: Questao) => ultimaResposta(s?.q[q.id])?.ts || 0;
  return [...qs].sort((a, b) => {
    const da = Math.abs(ORDEM_NIVEL.indexOf(nivelDe(a.dif)) - ia), db = Math.abs(ORDEM_NIVEL.indexOf(nivelDe(b.dif)) - ia);
    return da - db || ult(a) - ult(b) || a.dif - b.dif || a.id.localeCompare(b.id);
  });
}

/**
 * Questões do ciclo: `pre` (tempo 1) e `apl` (tempo 4), sem repetir. Com 9 ou mais questões no conteúdo, 3 antes;
 * senão 2 (1 se houver só 1 ou 2). Aplicação: até 2 (3 com 12 ou mais), um nível acima do alvo quando existe.
 */
export function escolheQuestoes(qs: Questao[], s: EstadoMateria | undefined): { nivel: Nivel; pre: string[]; apl: string[] } {
  const validas = qs.filter((q) => !q.retirada && !q.pendente);
  const nivel = nivelDoAluno(validas, s);
  const nPre = validas.length >= 9 ? 3 : validas.length >= 3 ? 2 : Math.min(1, validas.length);
  const pre = ordenaPara(validas, nivel, s).slice(0, nPre).map((q) => q.id);
  const resto = validas.filter((q) => !pre.includes(q.id));
  const acima = ORDEM_NIVEL[Math.min(2, ORDEM_NIVEL.indexOf(nivel) + 1)];
  const nApl = Math.min(resto.length, validas.length >= 12 ? 3 : 2);
  const apl = ordenaPara(resto, acima, s).slice(0, nApl).map((q) => q.id);
  return { nivel, pre, apl };
}

/* ============================================================ slides do ciclo */

export interface SlidesDoCiclo {
  /** tempo 2: tudo menos o fixe, na ordem do arquivo (o índice é o do arquivo) */
  ver: { s: Slide; k: number }[];
  /** tempo 3: o slide fixe (o último, se houver mais de um) */
  fixe: { s: Slide; k: number } | null;
}

export function slidesDoCiclo(slides: Slide[]): SlidesDoCiclo {
  const ver: { s: Slide; k: number }[] = [];
  let fixe: { s: Slide; k: number } | null = null;
  slides.forEach((s, k) => { if (s.tipo === 'fixe') fixe = { s, k }; else ver.push({ s, k }); });
  return { ver, fixe };
}

/** Slides que pedem a tentativa antes de mostrar (pilar 1, tempo 3 dentro dos slides): conceito com frase-chave
 *  (completar) e fórmula (escolher entre 3). */
export function pedeTentativa(s: Slide): 'frase' | 'formula' | null {
  if (s.tipo === 'formula' && s.formula) return 'formula';
  if (s.tipo === 'conceito' && s.destaque) return 'frase';
  return null;
}

/** 3 opções de fórmula: a certa e duas de outros slides de fórmula do tema (outros conteúdos primeiro), embaralhadas
 *  de forma estável (a mesma ordem cada vez que o slide abre). */
export function opcoesFormula(tema: TemaRevisao, sub: string, k: number): { opcoes: string[]; certa: number } {
  const certa = tema.slides[sub]?.[k]?.formula || '';
  const outras: string[] = [];
  const subs = Object.keys(tema.slides).sort((a, b) => (a === sub ? 1 : 0) - (b === sub ? 1 : 0));
  for (const x of subs) for (const s of tema.slides[x]) if (s.formula && s.formula !== certa && (s.tipo === 'formula' || s.tipo === 'conceito') && !outras.includes(s.formula)) outras.push(s.formula);
  // as distratoras: das outras, as de tamanho mais parecido (não dá para acertar pelo comprimento)
  const dist = outras.sort((a, b) => Math.abs(a.length - certa.length) - Math.abs(b.length - certa.length) || a.localeCompare(b)).slice(0, 2);
  const todas = [certa, ...dist];
  // cada opção recebe uma nota própria. A conta de antes somava só 2 de uma opção para a outra, e a certa saía em primeiro em 87 dos
  // 108 slides (31/12/2026)
  const nota = (f: string) => { let h = 2166136261; for (const c of `${sub}#${k}#${f}`) h = Math.imul(h ^ c.codePointAt(0)!, 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; };
  const ordem = todas.map((_, i) => i).sort((a, b) => nota(todas[a]) - nota(todas[b]) || a - b);
  return { opcoes: ordem.map((i) => todas[i]), certa: ordem.indexOf(0) };
}

/* ============================================================ lacunas ("lembrar sem olhar") */

const FUNCAO = new Set(['e', 'de', 'da', 'do', 'das', 'dos', 'o', 'a', 'os', 'as', 'com', 'no', 'na', 'nos', 'nas', 'em', 'um', 'uma', 'é', 'são', 'que', 'se', 'por', 'para', 'ao', 'à']);

/**
 * Divide a frase em pista (fica à vista) e lacuna (o aluno lembra): até o primeiro ":" na primeira metade da frase; senão
 * até o primeiro "=" no primeiro terço; senão as primeiras palavras (cerca de 30% da frase, sem terminar em "e", "de"...).
 */
export function lacuna(frase: string): { pista: string; falta: string } {
  const f = frase.trim();
  const n = f.length;
  const dp = f.indexOf(':');
  if (dp > 0 && dp <= n * 0.55 && dp < n - 3) return { pista: f.slice(0, dp + 1), falta: f.slice(dp + 1).trim() };
  const ig = f.indexOf('=');
  if (ig > 0 && ig <= n * 0.4 && ig < n - 3) return { pista: f.slice(0, ig + 1), falta: f.slice(ig + 1).trim() };
  const palavras = f.split(' ');
  let k = 1;
  while (k < palavras.length - 1 && palavras.slice(0, k).join(' ').length < n * 0.3) k++;
  while (k > 1 && FUNCAO.has(palavras[k - 1].toLowerCase())) k--;
  // uma palavra só não é pergunta ("Filosofia ___"): a pista vai até a primeira pausa da frase ("Preconceito é ideia; ___") ou ganha a palavra seguinte
  if (termos(palavras.slice(0, k).join(' ')).length < 2) {
    const pausa = [/[;:]$/, /,$/].map((r) => palavras.findIndex((w, i) => i > 0 && i < palavras.length - 1 && r.test(w)) + 1)
      .find((p) => p && palavras.slice(0, p).join(' ').length <= n * 0.7);
    if (pausa) k = pausa;
    else while (k < palavras.length - 1 && (termos(palavras.slice(0, k).join(' ')).length < 2 || FUNCAO.has(palavras[k - 1].toLowerCase()))) k++;
    // "Filosofia é busca, não posse": a resposta é o que vem antes do "não"; a pista para no verbo ("Filosofia é ___")
    const verbo = palavras[k].toLowerCase() === 'não' ? palavras.findIndex((w, i) => i < k && /^(?:é|são)$/.test(w)) + 1 : 0;
    if (verbo) k = verbo;
  }
  return { pista: palavras.slice(0, k).join(' '), falta: palavras.slice(k).join(' ') };
}

export function linhasFixe(s: Slide | null | undefined): string[] {
  return (s?.texto || '').split('\n').map((x) => x.trim()).filter(Boolean);
}

const SEM_ACENTO = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '');
/** palavras e símbolos que contam na conferência (sem acento, sem pontuação, sem palavras de ligação) */
export function termos(x: string): string[] {
  const t = SEM_ACENTO(x.toLowerCase())
    .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080))
    .replace(/[²³]/g, (c) => (c === '²' ? '2' : '3'))
    .replace(/[·×*]/g, ' ')
    .replace(/[^a-z0-9α-ωδθπ=+\-−/ ]/g, ' ')
    .replace(/−/g, '-');
  return t.split(/\s+/).filter((w) => w && !FUNCAO.has(w) && w.length > 0);
}

/** Confere o que o aluno escreveu na lacuna: proporção dos termos da resposta que aparecem no que ele escreveu.
 *  É sugestão: quem decide é o aluno (botões Lembrei / Quase / Não lembrei). */
export function confereLacuna(falta: string, escrito: string, pista = ''): Lembrou {
  // "busca, não posse": quem escreve "busca" lembrou; o contraste do fim não conta contra ele
  const certo = falta.replace(/,\s+não\s[^,;:.]*\.?$/, ''), alvo = [...new Set(termos(certo).map(singular))];
  if (!alvo.length || !escrito.trim()) return 'e';
  const tem = new Set(termos(escrito).map(singular));
  const p = alvo.filter((w) => tem.has(w)).length / alvo.length;
  // o "não" muda tudo: "é formado por células" não lembra "não é formado por células". Vale a primeira afirmação
  // ("vem de outra, não do nada" não nega nada), e o "não" que já está na pista pode ser repetido
  const contrario = nega(primeira(certo)) ? !nega(escrito) : nega(primeira(escrito)) && !nega(falta) && !nega(pista);
  return p >= 0.6 && !contrario ? 'a' : p >= 0.3 ? 'q' : 'e';
}
/** singular e plural são a mesma palavra: células e célula, reações e reação, vegetais e vegetal, íons e íon, flores e flor */
const singular = (w: string) => (w.length < 4 ? w : w.length > 4 && /(?:[oa]es|[ae]is)$/.test(w) ? w.replace(/[oa]es$/, 'ao').replace(/([ae])is$/, '$1l')
  : w.replace(/([rz])es?$/, '$1').replace(/(?:ns?|m)$/, 'n').replace(/s$/, ''));
const nega = (x: string) => termos(x).some((w) => /^(?:nao|sem|nem|nunca|jamais|nenhuma?)$/.test(w));
const primeira = (x: string) => x.split(/[;:,.]/).find((c) => c.trim()) ?? '';

/* ============================================================ resultado e volta */

export function sessaoBoa(x: Pick<SessaoRevisao, 'apl' | 'lembrou' | 'pre'>): boolean {
  const lemb = Object.values(x.lembrou);
  const naoLembrou = lemb.filter((v) => v === 'e').length;
  const errouApl = x.apl.some((r) => !r.ok);
  return !errouApl && naoLembrou <= Math.floor(lemb.length / 4);
}

/** Próxima volta do conteúdo: sessão boa sobe um degrau (1ª boa: 3 dias); ruim volta ao começo (amanhã). */
export function proximaVolta(r: RevisaoConteudo | undefined, boa: boolean, ts: number, ag: Agenda = SEM_AGENDA): { etapa: number; vence: number } {
  const etapa = boa ? Math.min(VOLTA_DIAS.length - 1, r && r.hist.length ? r.etapa + 1 : 1) : 0;
  return { etapa, vence: emNDias(ts, intervalo(VOLTA_DIAS[etapa], ts, ag)) };
}

export function novoAndamento(pre: string[], apl: string[], agora = Date.now()): AndamentoRevisao {
  return { ts0: agora, seg: 0, fase: pre.length ? 0 : 1, i: 0, idsPre: pre, idsApl: apl, pre: [], lembrou: {}, apl: [] };
}

/** Fecha a sessão: grava no histórico do conteúdo, calcula a volta e limpa o andamento. */
export function fechaSessao(r: RevisaoConteudo | undefined, a: AndamentoRevisao, agora = Date.now(), ag: Agenda = SEM_AGENDA): RevisaoConteudo {
  const sessao: SessaoRevisao = { ts: agora, seg: a.seg, pre: a.pre, lembrou: a.lembrou, apl: a.apl };
  const v = proximaVolta(r, sessaoBoa(sessao), agora, ag);
  return { etapa: v.etapa, vence: v.vence, hist: [...(r?.hist || []), sessao].slice(-MAX_SESSOES), and: null };
}

export function resumoSessao(x: Pick<SessaoRevisao, 'apl' | 'lembrou' | 'pre'>) {
  const lemb = Object.values(x.lembrou);
  const conta = (l: RespRevisao[]) => ({ certas: l.filter((r) => r.ok).length, total: l.length });
  return { pre: conta(x.pre), apl: conta(x.apl), lembrou: { a: lemb.filter((v) => v === 'a').length, q: lemb.filter((v) => v === 'q').length, e: lemb.filter((v) => v === 'e').length, total: lemb.length } };
}

/** Conteúdos com revisão vencida (para a tela Revisão). */
export function revisoesVencidas(s: EstadoMateria | undefined, agora = Date.now()): string[] {
  return Object.entries(s?.revs || {}).filter(([, r]) => r.hist.length && r.vence <= agora).map(([sub]) => sub).sort();
}

/**
 * Slide que responde a uma questão errada no tempo 1 (pilar 1.2, auditoria M4): o de mais palavras próprias em comum
 * com o texto da questão (5 letras ou mais, sem acento). Só marca quando a ligação é clara: 3 palavras ou mais e à
 * frente do segundo colocado; senão nenhum slide é marcado (melhor não marcar que marcar o errado).
 */
export function slideDaQuestao(textoQuestao: string, slides: { s: Slide; k: number }[]): number | null {
  const pal = (x: string) => new Set(termos(x).filter((w) => w.length >= 5 && !/^\d+$/.test(w)));
  const q = pal(textoQuestao);
  if (q.size < 3) return null;
  const notas = slides.filter(({ s }) => s.tipo !== 'na_prova').map(({ s, k }) => {
    const w = pal([s.titulo, s.texto, s.destaque, ...(s.legenda || [])].filter(Boolean).join(' '));
    let n = 0;
    for (const x of w) if (q.has(x)) n++;
    return { k, n };
  }).sort((a, b) => b.n - a.n);
  if (!notas.length || notas[0].n < 3 || (notas[1] && notas[1].n >= notas[0].n)) return null;
  return notas[0].k;
}

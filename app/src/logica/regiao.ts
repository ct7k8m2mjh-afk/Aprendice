/**
 * Região das provas (pedido do dono, 09/11/2026): "o aluno que irá fazer uma prova no Sul pratica com provas do Sul;
 * o aluno que irá fazer em São Paulo pratica com provas de São Paulo". Princípio 4: a prova manda.
 *
 * Regiões de prática: Nacional (ENEM), São Paulo (separado), Sudeste sem SP (RJ, MG, ES), Sul, Nordeste, Norte,
 * Centro-Oeste. Cada questão do banco traz a região da prova dela (`rg`, gravado por scripts/converte.py).
 *
 * A "região das minhas provas" do aluno vem sozinha das provas-alvo (todas de SP -> São Paulo; mistura -> as regiões
 * delas) e pode ser trocada à mão (pref.regioes). Onde o aluno pratica, o padrão é "Minha região": as questões das
 * regiões dele + Nacional (ENEM). Os chips trocam para "Todas as regiões" ou uma região só (pref.filtroRegiao).
 * Nunca deixa o aluno sem questão: sem nenhuma da região, a lista volta a ser a de todas as regiões (com aviso).
 */
import type { Questao } from '../dados/tipos';
import type { ProvaCatalogo } from '../dados/provas';

export type RegiaoId = 'nac' | 'sp' | 'se' | 'sul' | 'ne' | 'no' | 'co';
/** Filtro escolhido nos chips: a região do aluno (+ ENEM), todas, ou uma região só. */
export type FiltroRegiao = 'minha' | 'todas' | RegiaoId;

export const REGIOES_PRATICA: { id: RegiaoId; nome: string; curto: string }[] = [
  { id: 'nac', nome: 'Nacional (ENEM)', curto: 'Nacional' },
  { id: 'sp', nome: 'São Paulo', curto: 'São Paulo' },
  { id: 'se', nome: 'Sudeste (RJ, MG, ES)', curto: 'Sudeste' },
  { id: 'sul', nome: 'Sul', curto: 'Sul' },
  { id: 'ne', nome: 'Nordeste', curto: 'Nordeste' },
  { id: 'no', nome: 'Norte', curto: 'Norte' },
  { id: 'co', nome: 'Centro-Oeste', curto: 'Centro-Oeste' },
];
const IDS = new Set<string>(REGIOES_PRATICA.map((r) => r.id));
export function ehRegiao(x: unknown): x is RegiaoId { return typeof x === 'string' && IDS.has(x); }
export function ehFiltro(x: unknown): x is FiltroRegiao { return x === 'minha' || x === 'todas' || ehRegiao(x); }

export function nomeRegiao(r: RegiaoId, curto = true): string {
  const x = REGIOES_PRATICA.find((y) => y.id === r)!;
  return curto ? x.curto : x.nome;
}

const REGIAO_DA_UF: Record<string, RegiaoId> = {
  SP: 'sp', RJ: 'se', MG: 'se', ES: 'se', PR: 'sul', SC: 'sul', RS: 'sul',
  BA: 'ne', SE: 'ne', AL: 'ne', PE: 'ne', PB: 'ne', RN: 'ne', CE: 'ne', PI: 'ne', MA: 'ne',
  AM: 'no', PA: 'no', AC: 'no', RO: 'no', RR: 'no', AP: 'no', TO: 'no',
  GO: 'co', MT: 'co', MS: 'co', DF: 'co',
};
/** Escolas antigas do protótipo (sem rg no banco da prévia de arquivo único): todas de São Paulo, menos o ENEM. */
const ESCOLA_REGIAO: Record<string, RegiaoId> = {
  'ENEM': 'nac', 'Enem': 'nac', 'Fuvest': 'sp', 'Unesp': 'sp', 'Santa Casa (FCMSCSP)': 'sp', 'Albert Einstein': 'sp',
  'São Camilo': 'sp', 'Famema': 'sp', 'FMJ (Jundiaí)': 'sp', 'Fatec': 'sp', 'Sírio-Libanês': 'sp', 'Fema': 'sp',
};

export function regiaoDaUf(uf: string | null | undefined): RegiaoId | null { return (uf && REGIAO_DA_UF[uf.toUpperCase()]) || null; }

/** Região de prática de uma prova do catálogo (ENEM = Nacional; SP fica separado do Sudeste). */
export function regiaoDaProva(p: Pick<ProvaCatalogo, 'uf' | 'regiao'>): RegiaoId | null {
  if (p.regiao === 'Nacional') return 'nac';
  return regiaoDaUf(p.uf);
}

/** Região da prova de uma questão (rg do banco; na falta, pela escola). null: sem região conhecida (passa em todo filtro). */
export function regiaoDaQuestao(q: Pick<Questao, 'escola'> & { rg?: string }): RegiaoId | null {
  return ehRegiao(q.rg) ? q.rg : ESCOLA_REGIAO[q.escola] || null;
}

/** Regiões das provas-alvo (sem repetir, na ordem da lista). Só ENEM -> ['nac']. Sem provas-alvo -> []. */
export function regioesDasProvas(ids: string[], catalogo: Pick<ProvaCatalogo, 'id' | 'uf' | 'regiao'>[]): RegiaoId[] {
  const out: RegiaoId[] = [];
  for (const id of ids) {
    const p = catalogo.find((x) => x.id === id);
    const r = p ? regiaoDaProva(p) : null;
    if (r && !out.includes(r)) out.push(r);
  }
  // ENEM vale em todo lugar: com outra região junto, a região dele já entra pelo "Minha região"
  return out.length > 1 ? out.filter((r) => r !== 'nac') : out;
}

/** A "região das minhas provas": a escolhida à mão (pref.regioes) ou a das provas-alvo. [] = sem região (vê tudo). */
export function minhasRegioes(pref: { regioes?: RegiaoId[] | null }, provasAlvo: string[], catalogo: Pick<ProvaCatalogo, 'id' | 'uf' | 'regiao'>[]): RegiaoId[] {
  const manual = (pref.regioes || []).filter(ehRegiao);
  return manual.length ? manual : regioesDasProvas(provasAlvo, catalogo);
}

/** Conjunto de regiões que o filtro deixa passar (null: todas). "Minha região" = as do aluno + Nacional (ENEM). */
export function regioesDoFiltro(f: FiltroRegiao, minhas: RegiaoId[]): Set<RegiaoId> | null {
  if (f === 'todas') return null;
  if (f === 'minha') return minhas.length ? new Set<RegiaoId>([...minhas, 'nac']) : null;
  return new Set([f]);
}

export function passa(q: Pick<Questao, 'escola'> & { rg?: string }, conj: Set<RegiaoId> | null): boolean {
  if (!conj) return true;
  const r = regiaoDaQuestao(q);
  return !r || conj.has(r);
}

/** Abaixo disto, num conteúdo ou nível, o aluno vê o aviso "poucas questões da sua região". */
export const POUCAS = 5;

export interface Filtrado<T> {
  /** a lista para praticar: só da região; sem nenhuma da região, a lista inteira (reserva) */
  l: T[];
  /** quantas da região */
  daRegiao: number;
  /** quantas no total (todas as regiões) */
  total: number;
  /** a lista é a de todas as regiões porque a região não tem nenhuma */
  reserva: boolean;
  /** há poucas da região e existem outras: mostrar o aviso discreto com "ver de outras regiões" */
  poucas: boolean;
}

/** A mesma questão em dois cadernos da mesma prova (UEA por área, Unitins caderno 1 e 2) ou repetida em outra prova aparece uma vez
 *  só na lista: fica a indicada em `rep` (scripts/converte.py, marca_repetidas) ou, se ela não está nesta lista, a primeira das cópias.
 *  Os ids e as respostas do aluno não mudam, e a prova inteira continua com a dela (31/12/2026). */
export function semRepetidas<T extends { id?: string; rep?: string }>(l: T[]): T[] {
  if (!l.some((q) => q.rep)) return l;
  const ja = new Set(l.filter((q) => !q.rep).map((q) => q.id));
  return l.filter((q) => { if (!q.rep) return true; if (ja.has(q.rep)) return false; ja.add(q.rep); return true; });
}

/** Aplica o filtro de região com reserva: nunca devolve vazio se a lista inteira tem questões. */
export function filtraRegiao<T extends Pick<Questao, 'escola'> & { id?: string; rg?: string; rep?: string }>(lista: T[], conj: Set<RegiaoId> | null): Filtrado<T> {
  const l = semRepetidas(lista);
  if (!conj) return { l, daRegiao: l.length, total: l.length, reserva: false, poucas: false };
  const f = semRepetidas(lista.filter((q) => passa(q, conj)));
  const reserva = !f.length && l.length > 0;
  return { l: reserva ? l : f, daRegiao: f.length, total: l.length, reserva, poucas: f.length < POUCAS && l.length > f.length };
}

/** Fila de revisão (dono, 07/12/2026): só as da região, sem a reserva de outras regiões. As de fora entram só quando o
 *  aluno pede ("Ver de outras regiões", filtro "todas"); assim a fila diminui de verdade ao revisar. */
export function soDaRegiao<T extends Pick<Questao, 'escola'> & { id?: string; rg?: string; rep?: string }>(l: T[], conj: Set<RegiaoId> | null): T[] {
  return semRepetidas(conj ? l.filter((q) => passa(q, conj)) : l);
}

/** Nome do filtro para o aluno ("São Paulo e ENEM", "todas as regiões"...). */
export function descreveFiltro(f: FiltroRegiao, minhas: RegiaoId[]): string {
  if (f === 'todas' || (f === 'minha' && !minhas.length)) return 'todas as regiões';
  if (f === 'minha') {
    const nomes = minhas.filter((r) => r !== 'nac').map((r) => nomeRegiao(r));
    return juntaE([...nomes, 'ENEM']);
  }
  return f === 'nac' ? 'ENEM' : nomeRegiao(f);
}

/** O filtro com a preposição certa: "de São Paulo", "do Sul", "do ENEM", "de todas as regiões". */
export function deFiltro(f: FiltroRegiao, minhas: RegiaoId[]): string {
  const de = (n: string) => (n === 'São Paulo' || n === 'todas as regiões' ? 'de ' : 'do ') + n;
  if (f === 'todas' || (f === 'minha' && !minhas.length)) return de('todas as regiões');
  if (f === 'minha') return juntaE([...minhas.filter((r) => r !== 'nac').map((r) => de(nomeRegiao(r))), de('ENEM')]);
  return de(f === 'nac' ? 'ENEM' : nomeRegiao(f));
}

export function juntaE(l: string[]): string {
  return l.length <= 1 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
}

/** Quantas questões a lista do Treino geral da matéria procura ter na região antes de completar com as de outras. */
export const TREINO_REGIAO_N = 40;

/**
 * Questões do Treino geral de uma matéria para o filtro do aluno. A lista base (essencial.abc: as questões reais dos
 * temas que mais caem) foi montada com o banco antigo, quase todo de São Paulo; por isso, na região do aluno:
 * 1. as da lista base que são da região;
 * 2. completa com questões da região, dos mesmos temas da lista base, níveis 1 a 6, primeiro as com resolução comentada
 *    (ordem estável pelo id, sem sorteio aqui);
 * 3. sem nenhuma da região, a lista base inteira (nunca deixa o aluno sem treino).
 * Sem filtro (todas as regiões), é a lista base.
 */
export function questoesTreinoGeral<T extends Pick<Questao, 'id' | 'escola' | 'modulo' | 'dif' | 'origem'> & { rg?: string; rep?: string; cr?: 1; pendente?: string; retirada?: true }>(
  abc: string[], banco: T[], conj: Set<RegiaoId> | null,
): string[] {
  const porId = new Map(banco.map((q) => [q.id, q]));
  const umaSo = (ids: string[]) => semRepetidas(ids.map((id) => ({ id, rep: porId.get(id)?.rep }))).map((x) => x.id);
  if (!conj) return umaSo(abc);
  const base = abc.filter((id) => { const q = porId.get(id); return !!q && passa(q, conj); });
  if (base.length < TREINO_REGIAO_N) {
    const temas = new Set(abc.map((id) => porId.get(id)?.modulo).filter(Boolean));
    const ja = new Set(base);
    const extra = banco.filter((q) => !ja.has(q.id) && q.origem === 'prova' && !q.pendente && !q.retirada && q.dif <= 6
      && (!temas.size || temas.has(q.modulo)) && regiaoDaQuestao(q) !== null && conj.has(regiaoDaQuestao(q)!))
      .sort((a, b) => (a.cr ? 0 : 1) - (b.cr ? 0 : 1) || a.id.localeCompare(b.id));
    const cabem = umaSo([...base, ...extra.map((q) => q.id)]);
    return cabem.length ? cabem.slice(0, Math.max(TREINO_REGIAO_N, base.length)) : umaSo(abc);
  }
  return umaSo(base);
}

/** Um tema (ou qualquer grupo de conteúdos) pelo filtro de região — o critério ÚNICO de contagem do site (revisão de
 *  19/11/2026, item 3 das matérias): cada conteúdo vira a sua lista de prática (`filtraRegiao`, com a reserva de todas as
 *  regiões quando o conteúdo não tem nenhuma da região), e o tema é a soma dessas listas. Matéria, faixa de temas, tema,
 *  lista de conteúdos e aviso usam esta mesma conta, para nenhum número contradizer outro. */
export interface FiltradoTema<T> extends Filtrado<T> {
  /** a lista de prática de cada conteúdo */
  porSub: Map<string, Filtrado<T>>;
  /** conteúdos que praticam com as de todas as regiões por não terem nenhuma da região */
  subsReserva: number;
}
export function filtraTema<T extends Pick<Questao, 'escola'> & { id?: string; rg?: string; rep?: string }>(subs: string[], questoesDe: (sub: string) => T[], conj: Set<RegiaoId> | null): FiltradoTema<T> {
  const porSub = new Map<string, Filtrado<T>>();
  const l: T[] = [];
  let daRegiao = 0, total = 0, subsReserva = 0;
  for (const id of subs) {
    const f = filtraRegiao(questoesDe(id), conj);
    if (!f.total) continue;
    porSub.set(id, f);
    l.push(...f.l);
    daRegiao += f.daRegiao; total += f.total;
    if (f.reserva) subsReserva++;
  }
  const reserva = !!conj && !daRegiao && total > 0;
  return { l, daRegiao, total, reserva, poucas: !!conj && !reserva && daRegiao < POUCAS && total > daRegiao, porSub, subsReserva };
}

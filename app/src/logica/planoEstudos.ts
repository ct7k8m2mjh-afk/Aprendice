/**
 * Plano de estudos do Início (Aaron, 24/12/2026): o aluno monta o que vai estudar hoje em dois toques, a matéria e
 * depois o tema, ou a Revisão do dia. Até 4 itens. O plano vale no dia em que foi montado e fica guardado no estado do
 * aluno (Estado.planoEstudos, campo opcional). Nada aqui muda resposta, fila ou progresso.
 */
import type { MateriaId, Questao } from '../dados/tipos';
import type { EstadoMateria, MarcoPlano, PlanoEstudos } from '../estado/tipos';
import { iniDia } from './revisao';
import { feita as questaoFeita, respostas } from './respostas';
import { filtraTema, type RegiaoId } from './regiao';
import { minutosDe } from './hoje';
import { MATERIAS } from '../dados/materias';

export const MAX_PLANO = 4;
/** o item "Revisão do dia" */
export const REV = 'rev';
/** cada tema do plano é uma sessão de até 10 questões */
export const QUESTOES_POR_TEMA = 10;

export const chaveTema = (m: MateriaId, mod: string) => `${m}|${mod}`;

/** "mat|M01" -> { m: 'mat', mod: 'M01' }; a Revisão do dia e chaves quebradas dão null. */
export function temaDaChave(k: string): { m: MateriaId; mod: string } | null {
  const i = k.indexOf('|');
  if (i <= 0 || i === k.length - 1) return null;
  const m = k.slice(0, i);
  // chave de uma matéria que o site não tem (dado estragado ou de outra versão): não vira rota quebrada
  if (!MATERIAS.some((x) => x.id === m)) return null;
  return { m: m as MateriaId, mod: k.slice(i + 1) };
}

export function planoVazio(agora = Date.now()): PlanoEstudos { return { dia: iniDia(agora), itens: [], feitas: [] }; }

/** O plano de hoje: o guardado, se foi montado hoje; senão, vazio (no dia seguinte o plano recomeça). */
export function planoDoDia(guardado: PlanoEstudos | null | undefined, agora = Date.now()): PlanoEstudos {
  const hoje = iniDia(agora);
  if (!guardado || guardado.dia !== hoje || !Array.isArray(guardado.itens)) return planoVazio(agora);
  const itens = [...new Set(guardado.itens.filter((k) => typeof k === 'string' && (k === REV || !!temaDaChave(k))))].slice(0, MAX_PLANO);
  const marcos: Record<string, MarcoPlano> = {};
  for (const k of itens) { const x = guardado.marcos?.[k]; if (x && typeof x.t === 'number' && typeof x.n === 'number') marcos[k] = x; }
  return { dia: hoje, itens, feitas: (guardado.feitas || []).filter((k) => itens.includes(k)), marcos };
}

export type Alternou = 'entrou' | 'saiu' | 'cheio';

/** Põe ou tira um item. Com 4 itens, nada entra ("cheio"). Quem sai leva junto a marca de feito. */
export function alternaItem(p: PlanoEstudos, k: string, marco?: { t: number; n: number }): { plano: PlanoEstudos; r: Alternou } {
  if (p.itens.includes(k)) return { plano: tiraItem(p, k), r: 'saiu' };
  if (p.itens.length >= MAX_PLANO) return { plano: p, r: 'cheio' };
  return { plano: { ...p, itens: [...p.itens, k], marcos: marco ? { ...p.marcos, [k]: { t: marco.t, n: marco.n } } : p.marcos }, r: 'entrou' };
}

export function tiraItem(p: PlanoEstudos, k: string): PlanoEstudos {
  const marcos = { ...p.marcos };
  delete marcos[k];
  return { ...p, itens: p.itens.filter((x) => x !== k), feitas: p.feitas.filter((x) => x !== k), marcos };
}

/**
 * O item se marca como feito sozinho (Aaron, 24/12/2026) quando o aluno responde as questões do dia daquele item:
 * num tema, tantas questões do tema quantas a sessão tinha quando ele entrou no plano, respondidas desde então; na
 * Revisão do dia, quando as revisões de hoje acabam. Só uma vez por item: se o aluno desmarcar, o site não insiste.
 * `respondidas`: questões do item respondidas desde que entrou (tema); `restam`: revisões de hoje ainda por fazer (Revisão).
 */
export function cumpriuSozinho(p: PlanoEstudos, k: string, o: { respondidas?: number; restam?: number }): boolean {
  const marco = p.marcos?.[k];
  if (!marco || marco.a || marco.n <= 0 || p.feitas.includes(k) || !p.itens.includes(k)) return false;
  return k === REV ? o.restam === 0 : (o.respondidas ?? 0) >= marco.n;
}

/** Marca como feitos os itens que o aluno cumpriu (e anota que o site já marcou cada um). Sem nada a marcar, devolve o mesmo plano. */
export function marcaCumpridos(p: PlanoEstudos, cumpridos: string[]): PlanoEstudos {
  const l = cumpridos.filter((k) => p.itens.includes(k) && p.marcos?.[k] && !p.marcos[k].a);
  if (!l.length) return p;
  const marcos = { ...p.marcos };
  for (const k of l) marcos[k] = { ...marcos[k], a: 1 };
  return { ...p, feitas: [...new Set([...p.feitas, ...l])], marcos };
}

/** Marca (ou desmarca) um item do plano como feito. */
export function marcaFeita(p: PlanoEstudos, k: string, feita: boolean): PlanoEstudos {
  if (!p.itens.includes(k)) return p;
  const sem = p.feitas.filter((x) => x !== k);
  return { ...p, feitas: feita ? [...sem, k] : sem };
}

/** A próxima tarefa por fazer depois da posição `de` (dando a volta); -1 quando todas estão feitas. */
export function proximaPorFazer(p: PlanoEstudos, de: number): number {
  const n = p.itens.length;
  for (let k = 1; k <= n; k++) { const j = (de + k) % n; if (!p.feitas.includes(p.itens[j])) return j; }
  return -1;
}

type QuestaoLeve = Pick<Questao, 'id' | 'sub' | 'escola'> & { rg?: string };

export interface TarefaTema {
  /** a questão que "Começar" abre: a primeira por fazer, do conteúdo mais fácil ao mais difícil; com tudo feito, a primeira do tema */
  destino: string | null;
  /** questões da sessão: as que faltam no tema, até 10; com o tema todo feito, uma sessão de até 10 para refazer */
  questoes: number;
  minutos: number;
  /** questões do tema ainda sem resposta (na região do aluno) */
  porFazer: number;
  /** tamanho da sessão se o tema entrasse no plano agora (até 10) */
  sessao: number;
  /** questões do tema respondidas desde que ele entrou no plano (0 sem marco) */
  respondidas: number;
  /** tema todo feito: as questões que "Começar" abre em branco de novo */
  refaz?: string[];
}

/**
 * Um tema do plano: a questão que abre e o tamanho da sessão. A mesma regra do botão "Começar" da tela do tema
 * (telas/Tema.tsx): questões da região do aluno, conteúdo a conteúdo, na ordem do "Treine sua evolução".
 */
export function tarefaDoTema(subs: string[], questoesDe: (sub: string) => QuestaoLeve[], s: EstadoMateria | undefined, conj: Set<RegiaoId> | null, segPorQuestao: number, marco?: MarcoPlano): TarefaTema {
  const ft = filtraTema(subs, questoesDe, conj);
  const feita = (id: string) => questaoFeita(s?.q[id]);
  let alvo: string | null = null, primeira: string | null = null, porFazer = 0;
  for (const sub of subs) {
    const l = ft.porSub.get(sub)?.l || [];
    if (!primeira && l.length) primeira = l[0].id;
    for (const q of l) if (!feita(q.id)) { porFazer++; if (!alvo) alvo = q.id; }
  }
  const total = ft.l.length;
  const sessao = Math.min(QUESTOES_POR_TEMA, porFazer || total);
  // respondidas desde que o tema entrou no plano (em qualquer região: o que vale é ter estudado o tema)
  let respondidas = 0;
  if (marco && s) for (const sub of subs) for (const q of questoesDe(sub)) if (respostas(s.q[q.id]).some((t) => t.ts >= marco.t)) respondidas++;
  // com o tema já no plano, a sessão é a de quando ele entrou e o cartão mostra o que falta dela
  const questoes = marco && marco.n > 0 ? (respondidas >= marco.n ? marco.n : Math.max(1, Math.min(marco.n - respondidas, porFazer || marco.n))) : sessao;
  return { destino: alvo || primeira, questoes, minutos: questoes ? minutosDe(questoes, segPorQuestao) : 0, porFazer, sessao, respondidas, ...(alvo || !primeira ? {} : { refaz: ft.l.map((x) => x.id) }) };
}

/** Para onde vai o botão de um item do plano. Um lugar só, para trocar fácil se o dono decidir outro destino. */
export function destinoDoItem(k: string, o: { revisao: string; destinoTema: string | null }): string {
  if (k === REV) return o.revisao;
  const t = temaDaChave(k);
  if (!t) return '/';
  return o.destinoTema ? `/m/${t.m}/q/${o.destinoTema}?ctx=escada` : `/m/${t.m}/tema/${t.mod}`;
}

/**
 * Para onde vai "Revisar": as revisões de hoje abrem direto (a mesma conta do bloco "Revisão de hoje" do Início);
 * com a meta do dia já feita e fila sobrando, abre a fila; sem nada vencido, a aba Revisão.
 */
export function destinoDaRevisao(n: number, fila: number): string {
  if (n > 0) return n < fila ? `/inicio/revisar?seguir=&n=${n}` : '/inicio/revisar?seguir=';
  return fila > 0 ? '/inicio/revisar?seguir=' : '/revisao';
}

const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export interface ItemBusca { k: string; titulo: string; materia: string; alvo: string }

/**
 * Busca de assunto no plano: acha os temas pelo nome do tema, de um conteúdo dele ou da matéria (sem acento, todas as
 * palavras digitadas). Primeiro os temas cujo nome começa com o que foi digitado, depois os que contêm, depois os achados
 * por um conteúdo. Com menos de 2 letras, nada.
 */
export function buscaTemas(texto: string, materias: { id: MateriaId; nome: string; temas: { id: string; nome: string; subs: string[] }[] }[], max = 12): ItemBusca[] {
  const ts = semAcento(texto.trim()).split(/\s+/).filter(Boolean);
  if (ts.join('').length < 2) return [];
  const ach: [number, ItemBusca][] = [];
  for (const m of materias) for (const t of m.temas) {
    const nome = semAcento(t.nome);
    const tudo = semAcento(`${t.nome} ${m.nome} ${t.subs.join(' ')}`);
    if (!ts.every((x) => tudo.includes(x))) continue;
    const pos = nome.startsWith(ts[0]) ? 0 : nome.includes(ts[0]) ? 1 : 2;
    // achado por um conteúdo do tema: mostra qual, para o aluno entender por que o tema apareceu
    const sub = pos === 2 ? t.subs.find((x) => ts.some((y) => semAcento(x).includes(y))) : undefined;
    ach.push([pos, { k: chaveTema(m.id, t.id), titulo: t.nome, materia: m.nome, alvo: sub ? `${m.nome}, ${sub}` : m.nome }]);
  }
  return ach.sort((a, b) => a[0] - b[0]).slice(0, max).map((x) => x[1]);
}

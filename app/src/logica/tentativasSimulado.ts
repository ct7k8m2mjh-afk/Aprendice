/**
 * O simulado de PROVA INTEIRA conta como estudo (30/12/2026): cada questão da prova que tem casa no banco vira uma
 * tentativa (ctx 'simulado') na matéria dela, como já era no simulado por conteúdo. Sem isso, o erro da prova não voltava
 * na revisão e a prova não aparecia na meta nem no desempenho.
 *
 * Casa da questão: o mesmo id no banco, ou a irmã dela (conteudo/duplicatas-provas.json: a mesma questão, que já estava
 * no banco com outro id). Sem casa: a de matéria fora das nove, a anulada, a indisponível e a que está fora do ar. Elas
 * ficam no resultado da prova e não viram tentativa.
 *
 * O momento de cada tentativa sai do próprio resultado (a hora da resposta, `ts` do item, ou a hora da entrega), então
 * gravar o mesmo resultado de novo, neste ou em outro aparelho, dá a mesma tentativa, e a junção por momento
 * (estado/migracao.ts, mesclaQ) nunca a repete.
 */
import type { MateriaId } from '../dados/tipos';
import type { MateriaRevisao } from '../dados/conteudo';
import type { Estado, EstadoQuestao, ItemSimulado, SimuladoFeito, Tentativa } from '../estado/tipos';
import { estadoMateriaVazio } from '../estado/tipos';
import { passa, type RegiaoId } from './regiao';

/** id da questão no ar -> matéria dela */
export type Casas = ReadonlyMap<string, MateriaId>;
/** id da questão na prova -> "matéria/id" da irmã que está no banco */
export type Irmas = Readonly<Record<string, string>>;
export interface Casa { m: MateriaId; id: string }

/** As questões no ar das matérias (só elas: `banco` já vem sem as escondidas do aluno, dados/conteudo.ts). */
export function casasDoBanco(mats: { id: MateriaId; banco: { id: string }[] }[]): Casas {
  const c = new Map<string, MateriaId>();
  for (const mc of mats) for (const q of mc.banco) c.set(q.id, mc.id);
  return c;
}

export function casaDoItem(it: Pick<ItemSimulado, 'id'>, casas: Casas, irmas: Irmas | null | undefined): Casa | null {
  const alvo = irmas?.[it.id];
  const id = alvo ? alvo.slice(alvo.indexOf('/') + 1) : it.id;
  const m = casas.get(id);
  return m ? { m, id } : null;
}

/** As tentativas de um simulado de prova inteira entregue, uma por questão com casa. `seg`: segundos por questão, quando
 *  se sabe (o resultado guardado não traz). */
export function tentativasDoSimulado(f: Pick<SimuladoFeito, 'ts' | 'itens'>, casas: Casas, irmas: Irmas | null | undefined, seg: (id: string) => number = () => 0): (Casa & { t: Tentativa })[] {
  const out: (Casa & { t: Tentativa })[] = [];
  const vistas = new Set<string>();
  for (const it of f.itens) {
    if (!it.p) continue;
    const c = casaDoItem(it, casas, irmas);
    if (!c || vistas.has(c.id)) continue; // a mesma questão por dois caminhos conta uma vez
    vistas.add(c.id);
    // em branco: entra como erro, no momento da entrega
    out.push({ ...c, t: { letra: it.letra, ok: it.ok, ts: (it.letra && it.ts) || f.ts, seg: it.letra ? seg(it.id) : 0, ctx: 'simulado' } });
  }
  return out;
}

/** Onde voltam as questões erradas ou em branco de um resultado (na prova inteira, só as que têm casa). `noInicio`: as que a
 *  Revisão de hoje mostra, pela mesma conta dela, só a região do aluno (`conj`; dono, 07/12/2026). `soNaMateria`: as de
 *  prova de outra região, que voltam só em "Revise seus erros" da matéria, onde não há filtro de região. */
export function entraramNaRevisao(itens: SimuladoFeito['itens'], mats: Pick<MateriaRevisao, 'id' | 'banco' | 'retiradas'>[], irmas: Irmas | null | undefined, conj: Set<RegiaoId> | null): { noInicio: number; soNaMateria: number } {
  const casas = casasDoBanco(mats);
  const erradas = new Set(itens.filter((x) => !x.ok).map((x) => (x.p ? casaDoItem(x, casas, irmas)?.id : x.id)));
  const n = { noInicio: 0, soNaMateria: 0 };
  for (const mc of mats) {
    for (const q of mc.banco) if (erradas.has(q.id)) n[passa(q, conj) ? 'noInicio' : 'soNaMateria']++;
    n.noInicio += (mc.retiradas || []).filter((q) => erradas.has(q.id)).length; // no lugar dela volta outra do conteúdo
  }
  return n;
}

/** Junta uma tentativa ao histórico da questão, em ordem de tempo; a que já está lá (mesmo momento) não entra de novo. */
function junta(eq: EstadoQuestao | undefined, t: Tentativa): EstadoQuestao {
  if (!eq) return { tent: [t] };
  if (eq.tent.some((x) => x.ts === t.ts)) return eq;
  return { ...eq, tent: [...eq.tent, t].sort((a, b) => a.ts - b.ts) };
}

export function gravaTentativas(materias: Estado['materias'], novas: (Casa & { t: Tentativa })[]): Estado['materias'] {
  const out = { ...materias };
  const mexidas = new Set<MateriaId>();
  for (const { m, id, t } of novas) {
    if (!mexidas.has(m)) { const s = out[m] || estadoMateriaVazio(); out[m] = { ...s, q: { ...s.q } }; mexidas.add(m); }
    out[m]!.q[id] = junta(out[m]!.q[id], t);
  }
  return out;
}

/** Resultado de prova inteira que ainda não foi levado às matérias (entregue antes de 30/12/2026, ou sem rede para saber
 *  as irmãs). */
export const porTrazer = (f: SimuladoFeito): boolean => !f.naRevisao && f.itens.some((x) => x.p);

/** Traz, uma vez, as respostas dos simulados de prova inteira já entregues. Repetir não muda nada: o resultado fica
 *  marcado, e a mesma tentativa (mesmo momento) não entra duas vezes. */
export function trazSimulados(e: Estado, casas: Casas, irmas: Irmas): Estado {
  if (!e.simuladosFeitos.some(porTrazer)) return e;
  let materias = e.materias;
  const simuladosFeitos = e.simuladosFeitos.map((f) => {
    if (!porTrazer(f)) return f;
    materias = gravaTentativas(materias, tentativasDoSimulado(f, casas, irmas));
    return { ...f, naRevisao: 1 as const };
  });
  return { ...e, materias, simuladosFeitos };
}

/** Os momentos das respostas dadas em prova inteira. "Continue de onde parou" não olha para elas: a prova mistura as
 *  matérias e não diz em que conteúdo o aluno parou de estudar. */
export function momentosDeProva(e: Pick<Estado, 'simuladosFeitos'>): Set<number> {
  const s = new Set<number>();
  for (const f of e.simuladosFeitos || []) for (const x of f.itens) if (x.p) s.add((x.letra && x.ts) || f.ts);
  return s;
}

/**
 * Revisão de hoje do Início: as questões vencidas de TODAS as matérias numa fila só (30/12/2026). Antes a sessão corria
 * uma matéria inteira, na ordem do menu, e só passava à seguinte quando ela zerava: com muita fila em Matemática, o aluno
 * nunca chegava às outras.
 *
 * Quais entram hoje: as que venceram há mais tempo; entre as que venceram no mesmo dia, uma de cada matéria por vez.
 * Em que ordem: uma de cada matéria por vez, a mais antiga dela primeiro (intercalação, docs/estrategia-revisao.md).
 *
 * A sessão é montada uma vez, ao abrir, e fica guardada na aba do navegador: o contador ("3 de 14") e a barra são os da
 * sessão prometida no Início, e responder não muda a lista no meio do caminho. Não é progresso do aluno.
 */
import type { Letra, MateriaId } from '../dados/tipos';
import type { MateriaRevisao } from '../dados/conteudo';
import { estadoMateriaVazio, type Estado } from '../estado/tipos';
import { vencidasComData } from './estatisticas';
import { iniDia, type Agenda } from './revisao';
import { soDaRegiao, type RegiaoId } from './regiao';

/** `letra`: a resposta dada nesta sessão (só na sessão aberta); `chance` e `seg`: a última tentativa de quem errou (logica/historico.ts) */
export interface ItemRevisao { m: MateriaId; id: string; letra?: Letra; chance?: boolean; seg?: Letra }
interface Vencida extends ItemRevisao { vence: number }

/** As vencidas de todas as matérias, na ordem em que entram na sessão do dia. */
export function vencidasDeTodas(mats: MateriaRevisao[], e: Pick<Estado, 'materias'>, agora: number, ag: Agenda, conj: Set<RegiaoId> | null): Vencida[] {
  const l: (Vencida & { dia: number; vez: number; ordem: number })[] = [];
  mats.forEach((mc, ordem) => {
    const venc = vencidasComData(mc, e.materias[mc.id] || estadoMateriaVazio(), agora, ag);
    const daRegiao = new Set(soDaRegiao(venc.map((x) => x.q), conj));
    const porDia = new Map<number, number>();
    for (const { q, vence } of venc) {
      if (!daRegiao.has(q)) continue;
      const dia = iniDia(vence), vez = porDia.get(dia) || 0;
      porDia.set(dia, vez + 1);
      l.push({ m: mc.id, id: q.id, vence, dia, vez, ordem });
    }
  });
  return l.sort((a, b) => a.dia - b.dia || a.vez - b.vez || a.ordem - b.ordem).map(({ m, id, vence }) => ({ m, id, vence }));
}

/** Uma de cada matéria por vez, começando pela matéria da questão que venceu há mais tempo. */
export function alternaMaterias<T extends { m: MateriaId }>(l: T[]): T[] {
  const filas = new Map<MateriaId, T[]>();
  for (const x of l) { const f = filas.get(x.m); if (f) f.push(x); else filas.set(x.m, [x]); }
  const out: T[] = [];
  for (let k = 0; out.length < l.length; k++) for (const f of filas.values()) if (k < f.length) out.push(f[k]);
  return out;
}

/** A sessão do dia: as `n` primeiras da fila (0 = a fila inteira), alternando as matérias. */
export function sessaoDoDia(mats: MateriaRevisao[], e: Pick<Estado, 'materias'>, agora: number, ag: Agenda, conj: Set<RegiaoId> | null, n = 0): ItemRevisao[] {
  const todas = vencidasDeTodas(mats, e, agora, ag, conj);
  return alternaMaterias(n > 0 ? todas.slice(0, n) : todas).map(({ m, id }) => ({ m, id }));
}

/* ============================================================ a sessão aberta, guardada na aba */

const CHAVE = 'aprendice.revisaoDoDia';
let aberta: ItemRevisao[] | null = null;

export function guardaSessao(l: ItemRevisao[]): void {
  aberta = l;
  try { sessionStorage.setItem(CHAVE, JSON.stringify(l)); } catch { /* sem armazenamento: fica só na memória */ }
}

export function sessaoAberta(): ItemRevisao[] {
  if (!aberta) {
    try {
      const l = JSON.parse(sessionStorage.getItem(CHAVE) || '[]');
      aberta = Array.isArray(l) ? l.filter((x) => x && typeof x.m === 'string' && typeof x.id === 'string') : [];
    } catch { aberta = []; }
  }
  return aberta;
}

/** A resposta fica junto da questão, na sessão: "Questão anterior" e F5 a reabrem corrigida, sem pedir outra resposta. A
 *  sessão nova começa sem respostas; por isso não serve a resposta da visita (logica/historico.ts), que pode ser de ontem. */
export function anotaResposta(m: MateriaId, id: string, letra: Letra, mais?: Pick<ItemRevisao, 'chance' | 'seg'>): void {
  guardaSessao(sessaoAberta().map((x) => (x.m === m && x.id === id ? { ...x, letra, ...mais } : x)));
}

/** Endereço de uma questão da sessão do dia (`seguir` é a marca dela; sem a marca, a revisão é só da matéria). */
export const enderecoDaRevisao = (x: ItemRevisao): string => `/m/${x.m}/q/${x.id}?ctx=revisao&seguir=`;

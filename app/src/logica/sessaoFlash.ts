/**
 * Ordem dos cartões de uma sessão de flashcards (a mesma agenda da revisão espaçada, logica/revisao.ts): primeiro os
 * vencidos (do que venceu há mais tempo ao mais recente), depois os novos (os de maior peso primeiro). A aba Flashcards
 * (todas as matérias, ou as escolhidas) usa a mesma regra da sessão por matéria; os novos de várias matérias entram
 * alternados, para a rodada misturar as matérias.
 */
import type { Flashcard, MateriaId } from '../dados/tipos';
import type { FlashRec } from '../estado/tipos';
import { flashVencido } from './revisao';
import { propostaAtual } from './proposta';

export const N_SESSAO_FLASH = 20;

/** Vencidos (o que venceu antes vem antes) e novos (nunca respondidos; peso maior antes) de uma lista de cartões. */
export function vencidosENovos<T extends Pick<Flashcard, 'id' | 'peso'>>(cartoes: T[], flash: Record<string, FlashRec | undefined>, agora = Date.now()): { venc: T[]; novos: T[] } {
  const venc = cartoes.filter((c) => flashVencido(flash[c.id], agora)).sort((a, b) => flash[a.id]!.vence - flash[b.id]!.vence);
  const novos = cartoes.filter((c) => !flash[c.id]?.hist?.length).sort((a, b) => (b.peso || 0) - (a.peso || 0));
  return { venc, novos };
}

export interface ItemRodada { m: MateriaId; id: string }

/** A rodada da aba Flashcards: os vencidos de todas as matérias pela data em que venceram, depois os novos, uma matéria
 *  de cada vez (na ordem do menu), até n cartões. */
export function montaRodadaFlash(materias: { m: MateriaId; cartoes: Pick<Flashcard, 'id' | 'peso'>[]; flash: Record<string, FlashRec | undefined> }[], n = N_SESSAO_FLASH, agora = Date.now(),
  /** cartão que abre a rodada (chave temporária de proposta "carta=<id>", logica/proposta.ts; só para os prints) */
  primeira: string | undefined = propostaAtual().carta): ItemRodada[] {
  const venc: (ItemRodada & { vence: number })[] = [];
  const novos: ItemRodada[][] = [];
  for (const x of materias) {
    const l = vencidosENovos(x.cartoes, x.flash, agora);
    l.venc.forEach((c) => venc.push({ m: x.m, id: c.id, vence: x.flash[c.id]!.vence }));
    novos.push(l.novos.map((c) => ({ m: x.m, id: c.id })));
  }
  venc.sort((a, b) => a.vence - b.vence);
  const out: ItemRodada[] = venc.slice(0, n).map(({ m, id }) => ({ m, id }));
  for (let k = 0; out.length < n && novos.some((l) => k < l.length); k++) {
    for (const l of novos) if (k < l.length && out.length < n) out.push(l[k]);
  }
  if (primeira) {
    const dono = materias.find((x) => x.cartoes.some((c) => c.id === primeira));
    if (dono) return [{ m: dono.m, id: primeira }, ...out.filter((x) => x.id !== primeira)].slice(0, Math.max(1, n));
  }
  return out;
}

/** Quantos cartões cada matéria tem para hoje (vencidos + novos). */
export function paraHoje(cartoes: Pick<Flashcard, 'id' | 'peso'>[], flash: Record<string, FlashRec | undefined>, agora = Date.now()): number {
  const l = vencidosENovos(cartoes, flash, agora);
  return l.venc.length + l.novos.length;
}

/** Minutos no ritmo de um cartão a cada 11 s (o tempo médio de responder uma palavra e ler a correção). */
export function minutosFlash(n: number): number { return Math.max(1, Math.round((n * 11) / 60)); }

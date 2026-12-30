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

/** O endereço da aba Flashcards numa matéria só (o botão da matéria, a revisão); c = o cartão que abre a rodada (a busca). */
export function linkFlash(m: string, c?: string | null): string {
  return '/flashcards?' + new URLSearchParams({ m, ...(c ? { c } : {}) });
}

export interface RodadaGuardada<N = string> { /** o pedido: as matérias da rodada (e o cartão da busca) */ k: string; fila: ItemRodada[]; i: number; res: Record<string, N> }
/** quantas rodadas a visita guarda: a de todas as matérias não se perde quando o aluno abre a de uma só */
const N_GUARDADAS = 4;
/** As rodadas guardadas, da mais nova para a mais antiga. Aceita o formato de antes, de uma rodada só. */
export function lidasRodadas<N>(texto: string | null): RodadaGuardada<N>[] {
  try {
    const x = JSON.parse(texto || 'null'), l = Array.isArray(x) ? x : [x];
    return l.filter((r) => r && typeof r.k === 'string' && Array.isArray(r.fila) && r.fila.length > 0 && typeof r.i === 'number');
  } catch { return []; }
}
/** A lista com esta rodada na frente (a vazia não se guarda: ao voltar, a aba olha de novo o que há para rever). */
export function comRodada<N>(l: RodadaGuardada<N>[], r: RodadaGuardada<N>): RodadaGuardada<N>[] {
  return [...(r.fila.length ? [r] : []), ...l.filter((x) => x.k !== r.k)].slice(0, N_GUARDADAS);
}
/** A rodada guardada deste pedido continua de onde parou; a que já terminou só vale ao recarregar a página: quem chega de
 *  novo pelo botão ou pelo menu começa outra, em vez de rever o "Rodada concluída". */
export function retomaRodada<N>(l: RodadaGuardada<N>[], k: string, recarregou: boolean): RodadaGuardada<N> | null {
  const r = l.find((x) => x.k === k);
  return r && (r.i < r.fila.length || recarregou) ? r : null;
}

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

export interface ResumoBaralho<T> { total: number; venc: number; novos: number; /** na memória: 2 acertos espaçados ou mais e fora da hora de rever */ firmes: number; /** quantos entram na próxima sessão */ sessao: number; /** o cartão que abre a sessão */ primeiro?: T }
/** O baralho de uma matéria ou de um tema: quantos estão para rever, quantos são novos, quantos já estão na memória, e o
 *  cartão que abre a próxima sessão, pela mesma regra dela: só os vencidos, se houver; senão, os novos. Com tudo em dia,
 *  o primeiro é o que volta antes (só para a capa ter desenho). */
export function resumoBaralho<T extends Pick<Flashcard, 'id' | 'peso'>>(cartoes: T[], flash: Record<string, FlashRec | undefined>, agora = Date.now(), n = N_SESSAO_FLASH): ResumoBaralho<T> {
  const { venc, novos } = vencidosENovos(cartoes, flash, agora);
  const fila = venc.length ? venc : novos;
  const firmes = cartoes.filter((c) => (flash[c.id]?.etapa || 0) >= 2 && !flashVencido(flash[c.id], agora)).length;
  const primeiro = fila[0] ?? [...cartoes].sort((a, b) => (flash[a.id]?.vence || 0) - (flash[b.id]?.vence || 0))[0];
  return { total: cartoes.length, venc: venc.length, novos: novos.length, firmes, sessao: Math.min(n, fila.length), primeiro };
}

/** Quantos cartões cada matéria tem para hoje (vencidos + novos). */
export function paraHoje(cartoes: Pick<Flashcard, 'id' | 'peso'>[], flash: Record<string, FlashRec | undefined>, agora = Date.now()): number {
  const l = vencidosENovos(cartoes, flash, agora);
  return l.venc.length + l.novos.length;
}

/** Minutos no ritmo de um cartão a cada 11 s (o tempo médio de responder uma palavra e ler a correção). */
export function minutosFlash(n: number): number { return Math.max(1, Math.round((n * 11) / 60)); }

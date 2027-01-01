/** Questões marcadas em "Revisar depois": a lista de cada matéria (dono, 07/12/2026: fora da aba Revisão). */
import type { MateriaCarregada } from '../dados/conteudo';
import type { MateriaId, Questao } from '../dados/tipos';
import type { EstadoMateria } from '../estado/tipos';
import { feita, ultimaResposta } from './respostas';

export const rotaMarcadas = (m: MateriaId | string) => `/m/${m}/marcadas`;

/** A última marcada vem primeiro, como a fita que acabou de ser colada. As marcadas antes de 01/2027 não têm a data: ficam no fim, na ordem do banco. */
export function marcadasDe(mc: Pick<MateriaCarregada, 'banco'>, s: Pick<EstadoMateria, 'q'>): Questao[] {
  return mc.banco.filter((q) => s.q[q.id]?.rev).sort((a, b) => (s.q[b.id].revEm || 0) - (s.q[a.id].revEm || 0));
}

/** O nome do tema diz a alternativa certa? "Literatura: do Barroco ao Simbolismo" numa questão cuja certa é "barroco" (a palavra, ou a família dela). */
const sem = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function temaEntrega(q: Pick<Questao, 'alts' | 'gab'>, nome: string): boolean {
  const raiz = (x: string | undefined) => (sem(x || '').match(/[a-z]{6,}/g) || []).map((p) => p.slice(0, 6)), t = raiz(nome), outras = Object.entries(q.alts || {}).filter(([l]) => l !== q.gab).flatMap(([, x]) => raiz(x));
  return raiz(q.alts?.[q.gab]).some((p) => t.includes(p) && !outras.includes(p));
}

/** As marcadas separadas por tema, na ordem em que os temas aparecem na lista (o da última marcada primeiro). A que o nome do tema entregaria vai
 *  para o fim, sem ele. */
export function marcadasPorTema(mc: Pick<MateriaCarregada, 'banco' | 'conteudo'>, s: Pick<EstadoMateria, 'q'>): { id: string; nome: string; l: Questao[] }[] {
  const g = new Map<string, Questao[]>(), nome = (id: string) => mc.conteudo.modulos.find((x) => x.id === id)?.nome || '', fim: Questao[] = [];
  for (const q of marcadasDe(mc, s)) if (temaEntrega(q, nome(q.modulo))) fim.push(q); else g.set(q.modulo, [...(g.get(q.modulo) || []), q]);
  return [...[...g].map(([id, l]) => ({ id, nome: nome(id), l })), ...(fim.length ? [{ id: 'outras', nome: g.size ? 'Outras' : '', l: fim }] : [])];
}

/** O conteúdo da marcada: só depois de respondida (antes, o nome pode dizer a resposta) e nunca quando ele entrega a certa: toda marcada abre em
 *  branco, para refazer, acertada ou não. Vazio: a tela mostra só a prova. */
export function conteudoMarcada(q: Questao, eq: EstadoMateria['q'][string] | undefined, nome: string | undefined): string {
  return !nome || !feita(eq) || (q.ent || 0) & 1 ? '' : nome.charAt(0).toUpperCase() + nome.slice(1);
}

/** O que aconteceu na última vez: é o que ajuda a escolher por onde começar. */
export function situacao(eq: EstadoMateria['q'][string] | undefined): 'nova' | 'certa' | 'errada' {
  return !eq || !feita(eq) ? 'nova' : ultimaResposta(eq)?.ok ? 'certa' : 'errada';
}

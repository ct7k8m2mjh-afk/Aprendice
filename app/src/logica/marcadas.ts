/** Questões marcadas em "Revisar depois": a lista de cada matéria (dono, 07/12/2026: fora da aba Revisão). */
import type { MateriaCarregada } from '../dados/conteudo';
import type { MateriaId, Questao } from '../dados/tipos';
import type { EstadoMateria } from '../estado/tipos';
import { rotuloNaFila } from './escada';
import { fonteDaQuestao } from './numeroProva';
import { feita, ultimaResposta } from './respostas';

export const rotaMarcadas = (m: MateriaId | string) => `/m/${m}/marcadas`;

/** A última marcada vem primeiro, como a fita que acabou de ser colada. As marcadas antes de 01/2027 não têm a data: ficam no fim, na ordem do banco. */
export function marcadasDe(mc: Pick<MateriaCarregada, 'banco'>, s: Pick<EstadoMateria, 'q'>): Questao[] {
  return mc.banco.filter((q) => s.q[q.id]?.rev).sort((a, b) => (s.q[b.id].revEm || 0) - (s.q[a.id].revEm || 0));
}

/** As marcadas separadas por tema, na ordem em que os temas aparecem na lista (o da última marcada primeiro). */
export function marcadasPorTema(mc: Pick<MateriaCarregada, 'banco' | 'conteudo'>, s: Pick<EstadoMateria, 'q'>): { id: string; nome: string; l: Questao[] }[] {
  const g = new Map<string, Questao[]>();
  for (const q of marcadasDe(mc, s)) g.set(q.modulo, [...(g.get(q.modulo) || []), q]);
  return [...g].map(([id, l]) => ({ id, nome: mc.conteudo.modulos.find((x) => x.id === id)?.nome || '', l }));
}

/** O conteúdo da marcada: só depois de respondida (antes, o nome pode dizer a resposta) e nunca quando ele entrega a certa de uma questão que
 *  espera ser refeita. Vazio: a tela mostra só a prova. */
export function conteudoMarcada(q: Questao, eq: EstadoMateria['q'][string] | undefined, nome: string | undefined, naFila: boolean): string {
  if (!nome || !feita(eq)) return '';
  const r = rotuloNaFila(q, 1, nome.charAt(0).toUpperCase() + nome.slice(1), naFila);
  return r === fonteDaQuestao(q) ? '' : r;
}

/** O que aconteceu na última vez: é o que ajuda a escolher por onde começar. */
export function situacao(eq: EstadoMateria['q'][string] | undefined): 'nova' | 'certa' | 'errada' {
  return !eq || !feita(eq) ? 'nova' : ultimaResposta(eq)?.ok ? 'certa' : 'errada';
}

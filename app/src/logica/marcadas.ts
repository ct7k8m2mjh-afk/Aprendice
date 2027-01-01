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

/** O conteúdo da marcada: só depois de respondida (antes, o nome pode dizer a resposta) e nunca quando ele entrega a certa: toda marcada abre em
 *  branco, para refazer, acertada ou não. Vazio: a tela mostra só a prova. */
export function conteudoMarcada(q: Questao, eq: EstadoMateria['q'][string] | undefined, nome: string | undefined): string {
  return !nome || !feita(eq) || (q.ent || 0) & 1 ? '' : nome.charAt(0).toUpperCase() + nome.slice(1);
}

/** O que aconteceu na última vez: é o que ajuda a escolher por onde começar. */
export function situacao(eq: EstadoMateria['q'][string] | undefined): 'nova' | 'certa' | 'errada' {
  return !eq || !feita(eq) ? 'nova' : ultimaResposta(eq)?.ok ? 'certa' : 'errada';
}

/** As marcadas pelo que aconteceu da última vez, na ordem em que vale rever: a que errou, a que falta responder, a que acertou. Sem o nome do tema, que
 *  às vezes é a própria resposta ("Iluminismo", "Guerra Fria"). */
export const SITUACOES = ['errada', 'nova', 'certa'] as const;
export function marcadasPorSituacao(mc: Pick<MateriaCarregada, 'banco'>, s: Pick<EstadoMateria, 'q'>): { id: (typeof SITUACOES)[number]; l: Questao[] }[] {
  const l = marcadasDe(mc, s); return SITUACOES.map((id) => ({ id, l: l.filter((q) => situacao(s.q[q.id]) === id) })).filter((g) => g.l.length);
}

/** A sessão aberta pela lista, com a ordem de quando ela abriu: responder muda a questão de grupo, e recarregar a tela não pode mudar o lugar nem pular
 *  questão. Vale até o aluno voltar à lista ou à página da matéria. */
const SESSAO = 'aprendice.marcadas';
export function guardaSessao(m: MateriaId, ids: string[]): void { try { sessionStorage.setItem(SESSAO, JSON.stringify({ m, ids })); } catch { /* sem memória da aba: a ordem é refeita */ } }
export function sessaoMarcadas(m: MateriaId): string[] { try { const x = JSON.parse(sessionStorage.getItem(SESSAO) || 'null'); return x?.m === m && Array.isArray(x.ids) ? x.ids : []; } catch { return []; } }
export function esqueceSessao(): void { try { sessionStorage.removeItem(SESSAO); } catch { /* idem */ } }

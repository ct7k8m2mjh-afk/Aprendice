/**
 * "Questão feita" tem um sentido só no site: a que o aluno respondeu. A deixada em branco no simulado (letra null) entra
 * na revisão como erro, mas não é uma questão feita nem uma resposta (dono, 07/12/2026; 30/12/2026: a Meta da semana
 * dizia 8 e o desempenho, 10, para o mesmo simulado). Toda contagem de feitas, acertos e "próxima por fazer" passa aqui.
 */
import type { EstadoQuestao, Tentativa } from '../estado/tipos';

export const respondida = (t: Tentativa): boolean => t.letra !== null;

/** As respostas da questão, sem as deixadas em branco. */
export function respostas(eq: EstadoQuestao | undefined): Tentativa[] { return eq?.tent.filter(respondida) || []; }

/** A última resposta da questão (a que diz se o aluno a acerta hoje); undefined se nunca respondeu. */
export function ultimaResposta(eq: EstadoQuestao | undefined): Tentativa | undefined {
  const t = eq?.tent;
  if (t) for (let i = t.length - 1; i >= 0; i--) if (respondida(t[i])) return t[i];
  return undefined;
}

export const feita = (eq: EstadoQuestao | undefined): boolean => !!ultimaResposta(eq);

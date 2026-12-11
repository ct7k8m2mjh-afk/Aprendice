/**
 * Número da questão na prova (decisão d03 do dono, 02/12/2026): "o número da questão precisa ser visto apenas nos
 * simulados". Fora do simulado (treino, conteúdo, revisão) a questão mostra a fonte (prova e ano, princípio 1), sem o
 * número; no simulado (execução e resultado) o número continua. O número segue nos dados (`n`, `nq`), sem mudança.
 */
import { createContext, useContext } from 'react';
import { ehQuestaoAprendice, numeroQuestao, type Questao } from '../dados/tipos';

/** true só dentro das telas de simulado (SimuladoExec, SimuladoResultado). */
export const NumeroDaProva = createContext(false);
export const useNumeroDaProva = () => useContext(NumeroDaProva);

/** "questão 12" quando a tela mostra o número; '' fora do simulado ou sem número. */
export function rotuloNumero(q: Pick<Questao, 'n' | 'nq'>, comNumero: boolean): string {
  return comNumero && q.n ? `questão ${numeroQuestao(q)}` : '';
}

/** "Fuvest 2024" (fora do simulado) ou "Fuvest 2024 · questão 12" (no simulado). */
export function fonteDaQuestao(q: Pick<Questao, 'escola' | 'ano' | 'n' | 'nq'> & Partial<Pick<Questao, 'origem'>>, comNumero = false, sep = ' · '): string {
  // Questão Aprendice: só a identificação, nunca fonte (dono, 02/12/2026)
  if (ehQuestaoAprendice(q)) return 'Questão Aprendice';
  const n = rotuloNumero(q, comNumero);
  return `${q.escola} ${q.ano}${n ? sep + n : ''}`;
}

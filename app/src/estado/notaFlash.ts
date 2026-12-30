import type { MateriaId } from '../dados/tipos';
import { agendaDe, marcaFlash, marcaFlashTreino } from '../logica/revisao';
import { atualizaMateria, pegaEstado } from './loja';

/** Guarda a nota de um flashcard (acertou, quase, errou) e a data em que ele volta. treino: o treino extra, com tudo em dia
 *  (acertar antes da hora não muda a data; logica/revisao.ts). */
export function notaFlash(m: MateriaId, id: string, n: 'a' | 'q' | 'e', origem: string, treino = false) {
  atualizaMateria(m, (s) => ({ ...s, flash: { ...s.flash, [id]: (treino ? marcaFlashTreino : marcaFlash)(s.flash[id], n, Date.now(), origem, agendaDe(pegaEstado())) } }));
}

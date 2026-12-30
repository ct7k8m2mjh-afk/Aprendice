import type { MateriaId } from '../dados/tipos';
import { agendaDe, marcaFlash } from '../logica/revisao';
import { atualizaMateria, pegaEstado } from './loja';

/** Guarda a nota de um flashcard (acertou, quase, errou) e a data em que ele volta. */
export function notaFlash(m: MateriaId, id: string, n: 'a' | 'q' | 'e', origem: string) {
  atualizaMateria(m, (s) => ({ ...s, flash: { ...s.flash, [id]: marcaFlash(s.flash[id], n, Date.now(), origem, agendaDe(pegaEstado())) } }));
}

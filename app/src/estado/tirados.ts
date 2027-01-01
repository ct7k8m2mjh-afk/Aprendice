// Os flashcards que o aluno tirou das sessões com o "Não" de "Curtiu este cartão?": trazer de volta, e desfazer.
import type { MateriaId } from '../dados/tipos';
import type { EstadoMateria } from './tipos';
import { atualizaMateria } from './loja';

/** Os votos destes cartões mudam; o progresso (datas e acertos) não é tocado. g = 0: trazido de volta. Nunca apaga o voto:
 *  ao juntar com a nuvem, um voto apagado voltaria. */
export function votaCartoes(s: EstadoMateria, ids: string[], g: 0 | -1, ts = Date.now()): EstadoMateria {
  return { ...s, flg: { ...s.flg, ...Object.fromEntries(ids.map((id) => [id, { ...s.flg[id], g, ts }])) } };
}
export const trazDeVolta = (m: MateriaId, ids: string[]) => atualizaMateria(m, (s) => votaCartoes(s, ids, 0));
export const tiraDeNovo = (m: MateriaId, ids: string[]) => atualizaMateria(m, (s) => votaCartoes(s, ids, -1));

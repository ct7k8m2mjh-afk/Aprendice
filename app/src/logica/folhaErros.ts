import type { ErroAluno, ResumoErros } from './resumoErros';

/** linhas dos outros erros na fila do bloco "Revise seus erros"; o que passar disso vira "e mais N" */
export const MAX_FILA = 2;

export interface FolhaErros {
  /** o erro do aluno mostrado na folha; null quando não há (sem erros, ou só substitutas de retiradas para hoje) */
  erro: ErroAluno | null;
  /** a questão da folha (é a que o bloco abre em "há questões para hoje"); null sem erros */
  folhaId: string | null;
  /** a folha é a questão que entrou hoje no lugar de uma retirada (não é um erro do aluno com volta marcada para hoje) */
  substituta: boolean;
  /** os outros erros da fila que têm letra marcada a mostrar, na ordem do resumo, até MAX_FILA */
  fila: ErroAluno[];
  /** quantos outros erros ficaram fora das linhas ("e mais N"): os que passam de MAX_FILA e os sem letra a mostrar */
  resto: number;
}

/** O que a folha e a fila do bloco "Revise seus erros" mostram. Com questão para hoje, a folha é a questão por onde a
 *  revisão começa (`primeira`), a mesma que o clique abre; sem nenhuma, a próxima a voltar. Nada aqui lê o gabarito. */
export function folhaErros(er: ResumoErros): FolhaErros {
  const cheio = !!er.primeira;
  // a primeira só conta como erro do aluno se a volta dela é hoje (senão ela é a substituta de uma retirada)
  const erro = (cheio ? (er.erros.find((x) => x.id === er.primeira && x.hoje) ?? er.erros.find((x) => x.hoje)) : er.erros[0]) ?? null;
  const folhaId = erro?.id ?? (cheio ? er.primeira : null);
  const outros = er.erros.filter((x) => x !== erro && x.id !== folhaId); // a folha não volta na fila
  const fila = outros.filter((x) => x.letra !== undefined).slice(0, MAX_FILA);
  return { erro, folhaId, substituta: cheio && !erro, fila, resto: outros.length - fila.length };
}

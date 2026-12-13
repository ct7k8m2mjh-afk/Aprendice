import type { ErroAluno, ResumoErros } from './resumoErros';

/** letras dos outros erros na fila do bloco "Revise seus erros"; o que passar disso vira "+N" */
export const MAX_FILA = 5;

export interface FolhaErros {
  /** o erro do aluno mostrado na folha; null quando não há (sem erros, ou só substitutas de retiradas para hoje) */
  erro: ErroAluno | null;
  /** a questão da folha (é a que o bloco abre em "há questões para hoje"); null sem erros */
  folhaId: string | null;
  /** a folha é uma questão nova do mesmo conteúdo, que entrou no lugar de uma retirada (o aluno ainda não a respondeu) */
  nova: boolean;
  /** os outros erros da fila, na ordem do resumo, até MAX_FILA */
  fila: ErroAluno[];
  /** quantos erros a mais ficaram fora da fila ("+N") */
  resto: number;
}

/** O que a folha e a fila do bloco "Revise seus erros" mostram. Com questão para hoje, a folha é a questão por onde a
 *  revisão começa (`primeira`), a mesma que o clique abre; sem nenhuma, a próxima a voltar. Nada aqui lê o gabarito. */
export function folhaErros(er: ResumoErros, respondida: (id: string) => boolean): FolhaErros {
  const cheio = !!er.primeira;
  const erro = (cheio ? (er.erros.find((x) => x.id === er.primeira) ?? er.erros.find((x) => x.hoje)) : er.erros[0]) ?? null;
  const folhaId = erro?.id ?? (cheio ? er.primeira : null);
  const nova = cheio && !erro && !!folhaId && !respondida(folhaId);
  const outros = er.erros.filter((x) => x !== erro);
  return { erro, folhaId, nova, fila: outros.slice(0, MAX_FILA), resto: Math.max(0, outros.length - MAX_FILA) };
}

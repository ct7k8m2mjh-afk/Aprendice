import type { ErroAluno, ResumoErros } from './resumoErros';

export interface FolhaErros {
  /** o erro do aluno mostrado na folha; null quando não há (sem erros, ou só substitutas de retiradas para hoje) */
  erro: ErroAluno | null;
  /** a questão da folha (é a que o bloco abre em "há questões para hoje"); null sem erros */
  folhaId: string | null;
  /** a folha é a questão que entrou hoje no lugar de uma retirada (não é um erro do aluno com volta marcada para hoje) */
  substituta: boolean;
}

/** O que a folha do bloco "Revise seus erros" mostra. Com questão para hoje, a folha é a questão por onde a
 *  revisão começa (`primeira`), a mesma que o clique abre; sem nenhuma, a próxima a voltar. Nada aqui lê o gabarito. */
export function folhaErros(er: ResumoErros): FolhaErros {
  const cheio = !!er.primeira;
  // a primeira só conta como erro do aluno se a volta dela é hoje (senão ela é a substituta de uma retirada)
  const erro = (cheio ? (er.erros.find((x) => x.id === er.primeira && x.hoje) ?? er.erros.find((x) => x.hoje)) : er.erros[0]) ?? null;
  const folhaId = erro?.id ?? (cheio ? er.primeira : null);
  return { erro, folhaId, substituta: cheio && !erro };
}

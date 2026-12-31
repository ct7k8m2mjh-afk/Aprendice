import type { Letra } from '../dados/tipos';

/**
 * "Errou? Tente mais uma vez" (proposta `ideia-segunda-chance`, roteiro em docs/coordenacao/ideias/segunda-chance.md; só vai ao ar com o
 * Aprovo do dono): quem erra ganha a dica da questão e mais uma tentativa antes da correção. Só a primeira resposta é guardada: o erro
 * volta na revisão mesmo quando a segunda acerta. Nada muda no simulado nem no formato do progresso.
 */

/** A dica que cita a letra de uma alternativa entrega ou descarta resposta: nessas questões a correção abre direto, como hoje. */
const CITA_LETRA = /\b(?:[Aa]lternativas?|[Ll]etras?|[Oo]p(?:ção|ções)|[Ii]te(?:m|ns)|[Gg]abarito)\s+["“(]?[A-E]\b(?!\s*[=+\-−·×/])|\([A-E]\)/;
export const dicaServe = (dica?: string | null): dica is string => !!dica?.trim() && !CITA_LETRA.test(dica);

/** A conta de quem marca aquela letra, escrita por um especialista: a fila de números como o aluno a leu, os que ele pegou (do 1º ao
 *  último, no lápis dele) e a conta que fez. A caneta vermelha marca só o que está errado; aqui, a fila fora de ordem (a conta está certa). */
export interface FolhaDoErro { fila: string[]; pegou: [number, number]; cima: string; baixo: string; da: string; erro: 'fila'; /** o que o leitor de tela diz da marca */ marca: string }
const FOLHAS: Record<string, Partial<Record<Letra, FolhaDoErro>>> = {
  // ENEM 2021, questão 148: a mediana tirada do meio do quadro, na ordem dos anos
  P7f8a7b01: { A: { fila: ['15', '16', '13', '15', '16', '11', '11', '18', '12', '17', '24', '20'], pegou: [5, 6], cima: '11 + 11', baixo: '2', da: '11', erro: 'fila', marca: 'A caneta sublinha a fila inteira.' } },
};
export const folhaDoErro = (id: string, l: Letra): FolhaDoErro | undefined => FOLHAS[id]?.[l];

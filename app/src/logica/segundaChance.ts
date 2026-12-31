import type { Letra } from '../dados/tipos';

/**
 * "Errou? Tente mais uma vez" (proposta `ideia-segunda-chance`, roteiro em docs/coordenacao/ideias/segunda-chance.md; só vai ao ar com o
 * Aprovo do dono): quem erra ganha a dica da questão e uma única tentativa a mais antes da correção. Só a primeira resposta é guardada:
 * depois dela, acertando ou não, a questão entra como errada e fica nos erros para rever (pedido do dono, 31/12/2026). Nada muda no simulado nem no formato do progresso.
 */

/**
 * A dica não pode entregar nem descartar resposta. Com qualquer letra de A a E solta ("Na B, complete o quadrado…", "Compare C e D"), a
 * correção abre direto, como hoje: em 238 dicas a letra solta era a certa. A regra é larga de propósito (pega também o ponto B e o C=O):
 * quem fica de fora não perde nada do que já tem. "A" e "E" que abrem a frase são o artigo e o "e" ("A tabela está…", "E, antes de…").
 */
const SOLTA = /(?<![\p{L}\d])[A-E](?![\p{L}\d])/gu, ABRE_FRASE = /(?:^|[.!?:;…]\s*["“‘']?\s*|["“‘'(]\s*)$/;
export function dicaServe(dica?: string | null): dica is string {
  if (!dica?.trim()) return false;
  for (const m of dica.matchAll(SOLTA)) {
    const antes = dica.slice(0, m.index), depois = dica.slice(m.index! + 1);
    if (!(ABRE_FRASE.test(antes) && (m[0] === 'A' ? /^ \p{Ll}{2,}/u : m[0] === 'E' ? /^[ ,] ?\p{L}/u : /^\b$/).test(depois))) return false;
  }
  return true;
}

/** A conta de quem marca aquela letra, escrita por um especialista: a fila de números como o aluno a leu, os que ele pegou (do 1º ao
 *  último, no lápis dele) e a conta que fez. A caneta vermelha marca só o que está errado; aqui, a fila fora de ordem (a conta está certa). */
export interface FolhaDoErro { fila: string[]; pegou: [number, number]; cima: string; baixo: string; da: string; erro: 'fila'; /** o que o leitor de tela diz da marca */ marca: string }
const FOLHAS: Record<string, Partial<Record<Letra, FolhaDoErro>>> = {
  // ENEM 2021, questão 148: a mediana tirada do meio do quadro, na ordem dos anos
  P7f8a7b01: { A: { fila: ['15', '16', '13', '15', '16', '11', '11', '18', '12', '17', '24', '20'], pegou: [5, 6], cima: '11 + 11', baixo: '2', da: '11', erro: 'fila', marca: 'A caneta sublinha a fila inteira.' } },
};
export const folhaDoErro = (id: string, l: Letra): FolhaDoErro | undefined => FOLHAS[id]?.[l];

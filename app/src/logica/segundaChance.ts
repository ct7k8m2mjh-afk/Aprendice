/**
 * "Errou? Tente mais uma vez" (proposta `ideia-segunda-chance`, roteiro em docs/coordenacao/ideias/segunda-chance.md; só vai ao ar com o Aprovo
 * do dono): quem erra a primeira resposta ganha a dica da questão e uma tentativa a mais antes da correção.
 */
import type { Letra } from '../dados/tipos';

/** a dica que cita a letra de uma alternativa entrega ou descarta resposta: nessa questão a correção abre direto, como antes */
const CITA_LETRA = /(?:\b(?:alternativas?|letras?|op(?:ção|ções)|it(?:em|ens)|gabarito)\s+["“(]?[A-E]\b(?!\s*[=+\-−·×/]))|\([A-E]\)/;
export const dicaServe = (dica?: string | null): dica is string => !!dica && dica.trim().length > 0 && !CITA_LETRA.test(dica);

/** A folha com a conta do engano, marcada por um especialista para aquela letra daquela questão. `circula` = do 1º ao último número circulado */
export interface FolhaDoErro { numeros: string[]; circula: [number, number]; cima: string; baixo: string; da: string }
const FOLHAS: Record<string, Partial<Record<Letra, FolhaDoErro>>> = {
  // ENEM 2021, questão 148: a mediana tirada do meio do quadro, na ordem dos anos
  P7f8a7b01: { A: { numeros: ['15', '16', '13', '15', '16', '11', '11', '18', '12', '17', '24', '20'], circula: [5, 6], cima: '11 + 11', baixo: '2', da: '11' } },
};
export const folhaDoErro = (id: string, l: Letra): FolhaDoErro | undefined => FOLHAS[id]?.[l];

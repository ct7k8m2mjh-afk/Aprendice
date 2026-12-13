/**
 * Registro das figuras animadas da revisão em livro, por nome. A lição pede a figura pelo nome (campo `figura` de
 * docs/revisao/<m>/licoes/<id>.json); para um tópico novo ganhar a sua, basta escrever o motor (interface em tipos.ts)
 * e acrescentar uma linha aqui. Nenhuma tela muda.
 */
import { CICLO } from './ciclo';
import type { TipoFigura } from './tipos';

export const FIGURAS: Record<string, TipoFigura> = {
  ciclo: CICLO,
};

export function figura(nome: string): TipoFigura | null { return Object.prototype.hasOwnProperty.call(FIGURAS, nome) ? FIGURAS[nome] : null; }

/** cenas de uma figura registrada (null = a figura não existe); usada na validação da lição */
export function cenasDaFigura(nome: string): readonly string[] | null { return figura(nome)?.cenas || null; }

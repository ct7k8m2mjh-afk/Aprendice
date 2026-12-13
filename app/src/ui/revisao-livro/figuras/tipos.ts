/**
 * Figuras animadas da revisão em livro: um motor por figura, todos com a mesma interface, atrás de um registro por nome
 * (registro.ts). A lição diz só o nome da figura (`figura`) e, em cada parada, a cena (`cena`) e os movimentos (`mov`).
 */

/** Movimento: lista de [valor, milissegundos]. O valor é o que a figura sabe mostrar (no ciclo, o ângulo em graus). */
export type RotaFigura = [number, number][];

/** O que a figura avisa quando muda. `valor` é o valor inteiro mais próximo (no ciclo, graus); `faixa` é a parte da
 *  figura em que ele está (no ciclo, o quadrante de 1 a 4; 0 quando o ponto está em cima de um eixo). */
export interface EventoFigura { valor: number; faixa: number; cena: string }

export interface MotorFigura {
  /** mostra a cena; `parada` = sem tocar a animação (fica no fim dela) */
  cena(nome: string, parada?: boolean): void;
  /** leva a figura até o valor em `ms` milissegundos (0 = na hora) */
  vai(valor: number, ms?: number): void;
  aoMudar(fn: (ev: EventoFigura) => void): void;
  /** pára a animação em curso */
  para(): void;
  valor(): number;
  /** põe o foco do teclado no controle da figura (o ponto que o aluno move) */
  foca(): void;
  /** quanto as letras da figura estão aumentadas (420 / largura em px): os rótulos se afastam do traço na mesma medida */
  escala(k: number): void;
}

export interface TipoFigura {
  /** cenas que a lição pode pedir */
  cenas: readonly string[];
  /** cena em que o aluno mexe à vontade ("Mexer na figura") */
  cenaLivre: string;
  /** frases curtas da página */
  dica: string;
  dicaLivre: string;
  /** atalhos da figura livre: valores para onde o aluno leva o controle com um clique */
  atalhos: { texto: string; valores: number[]; rotulo: (v: number) => string };
  cria(el: HTMLElement, op?: { arrastar?: boolean; cena?: string }): MotorFigura;
}

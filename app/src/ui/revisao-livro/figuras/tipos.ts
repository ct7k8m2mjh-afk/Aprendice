/**
 * Figuras animadas da revisão em livro: um motor por figura, atrás de um registro por nome (registro.ts). A lição diz só
 * o nome da figura (`figura`) e, em cada parada, a cena (`cena`) e os movimentos (`mov`).
 * No Fichário (22/12/2026) a figura fica na pauta: o tamanho dela é um número inteiro de pautas (`n`), e a leitura fica
 * embaixo (figura grande) ou ao lado (figura pequena). Quem escolhe o tamanho é a medida da folha (fichario/folga.ts).
 */

/** Movimento: lista de [valor, milissegundos]. O valor é o que a figura sabe mostrar (no ciclo, o ângulo em graus). */
export type RotaFigura = [number, number][];

/** Como montar a figura do ciclo. */
export interface OpCiclo {
  /** tamanho: o raio vale 32·n − 16 (n de 2 a 6) */
  n: number;
  /** a leitura fica ao lado da figura (figura pequena), não embaixo */
  lado: boolean;
  /** sem a linha da dica em cima: o botão "Tocar de novo" fica na 1.ª linha da leitura */
  semDica: boolean;
  cena: string;
  /** ângulo em que a figura nasce (sem ele, o fim do roteiro da cena) */
  ang?: number;
  largura?: number;
  arrastar?: boolean;
  /** folha do exemplo: sem o arco de 1 rad, e com o raio e os valores do exemplo */
  exemplo?: boolean;
  /** ângulos que a folha usa: a leitura reserva as linhas da mais comprida (a folha não pula quando o ponto anda) */
  angs?: number[];
  /** o raio do exemplo (parada do comprimento do arco): a leitura mostra o arco com ele */
  raioEx?: { r: number; un: string };
  linhasLeg?: number;
}

/** O que a figura avisa quando muda. `quadrante` vale 0 quando o ponto está em cima de um eixo. */
export interface EventoCiclo { graus: number; cos: number; sen: number; quadrante: number; cena: string }

export interface MotorCiclo {
  /** mostra a cena e toca o roteiro dela; `semTocar`: fica no fim do roteiro; 'fica': fica no ângulo em que está */
  cena(nome: string, semTocar?: boolean | 'fica'): MotorCiclo;
  /** toca uma lista de movimentos, um depois do outro */
  toca(lista: RotaFigura): MotorCiclo;
  /** leva o ponto até o ângulo em `ms` milissegundos (0 = na hora) */
  angulo(graus: number, ms?: number): MotorCiclo;
  /** o que ainda falta tocar (para a figura refeita continuar de onde a anterior parou) */
  pendente(): RotaFigura;
  aoMudar(fn: (ev: EventoCiclo) => void): MotorCiclo;
  para(): void;
  valor(): number;
  cenaAtual(): string;
  cenas: string[];
  n: number;
  lado: boolean;
  R: number;
}

export interface TipoFigura {
  /** cenas que a lição pode pedir */
  cenas: readonly string[];
  /** cena em que o aluno mexe à vontade */
  cenaLivre: string;
  /** o roteiro de uma cena */
  rot(cena: string): RotaFigura;
}

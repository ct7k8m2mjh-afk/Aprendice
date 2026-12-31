/**
 * Degrau da escada "Treine sua evolução" (pedido da coordenação, revisão de 19/11/2026): o título de cada degrau
 * (`conceito`) resume o que a questão cobra e, muitas vezes, o caminho da resposta. Ele só aparece DEPOIS que o aluno
 * respondeu aquela questão; antes, o degrau mostra a fonte (prova · ano · questão), que não entrega nada.
 */
import { type Questao } from '../dados/tipos';
import { fonteDaQuestao } from './numeroProva';

export function fonteDegrau(q: Pick<Questao, 'escola' | 'ano' | 'n' | 'nq'>): string {
  // sem o número da questão: ele só aparece no simulado (decisão d03 do dono, 02/12/2026)
  return fonteDaQuestao(q);
}

/**
 * A questão que espera ser refeita não pode chegar com a resposta escrita na lista: "Barroco e Arcadismo" numa cuja certa é "barroco" (31/12/2026).
 * Quando o nome do conteúdo (`qual` = 1) ou o conceito (`qual` = 2) traz a certa e nenhuma outra, a lista mostra a fonte no lugar; nos outros casos,
 * nada muda. Vale para o que se vê e para o que o leitor de tela diz.
 */
export function rotuloNaFila(q: Pick<Questao, 'escola' | 'ano' | 'n' | 'nq' | 'ent'>, qual: 1 | 2, rotulo: string, naFila: boolean): string {
  return naFila && (q.ent || 0) & qual ? fonteDegrau(q) : rotulo;
}

/** Título e linha de apoio do degrau. Respondida: o conceito (ou a fonte, se não houver) e a fonte embaixo.
 *  Não respondida (ou indisponível), ou na fila para refazer com um conceito que entrega a certa: só a fonte. */
export function textoDegrau(q: Pick<Questao, 'escola' | 'ano' | 'n' | 'nq' | 'conceito' | 'ent'>, respondida: boolean, naFila = false): { titulo: string; apoio: string } {
  const fonte = fonteDegrau(q), titulo = respondida && q.conceito ? rotuloNaFila(q, 2, q.conceito, naFila) : fonte;
  return { titulo, apoio: titulo === fonte ? '' : fonte };
}

/** Revisão > Marcadas (revisão de 20/11/2026, dados 4): a mesma regra do degrau. O `conceito` (até 80 letras) só
 *  aparece em questão que o aluno já respondeu; marcada sem responder mostra só a matéria e a fonte. */
export function conceitoMarcada(q: Pick<Questao, 'escola' | 'ano' | 'n' | 'nq' | 'conceito' | 'ent'>, respondida: boolean, naFila = false): string {
  const t = textoDegrau(q, respondida, naFila);
  return t.apoio ? t.titulo.slice(0, 80) : '';
}

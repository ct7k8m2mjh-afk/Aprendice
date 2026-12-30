import { DESENHOS_2D } from '../dados/ilustracoesFlash';
import type { Flashcard } from '../dados/tipos';

/** maior pergunta que ainda dá para ler no cartão encolhido do botão de Flashcards (até quatro linhas, na letra grande) */
export const MAX_PREVIA = 64;

/** Os cartões que passam dentro do botão de Flashcards da matéria: perguntas curtas, com o desenho pronto e sem figura, uma
 *  por tema enquanto houver temas, trocando a cada dia. Matéria sem desenho pronto: as perguntas curtas, sem desenho, como
 *  na aba. Com menos cartões do que o pedido, vêm os que há; sem nenhum, a lista vem vazia. */
export function previasFlash(flash: Flashcard[], n = 5, dia = Math.floor(Date.now() / 864e5), comDesenho: (id: string) => boolean = (id) => !!DESENHOS_2D[id]): Flashcard[] {
  const curtos = flash.filter((c) => !c.img && c.frente.length <= MAX_PREVIA);
  const l = curtos.some((c) => comDesenho(c.id)) ? curtos.filter((c) => comDesenho(c.id)) : curtos;
  const umPorTema: Flashcard[] = [], resto: Flashcard[] = [], vistos = new Set<string>();
  for (const c of l) { if (vistos.has(c.mod)) resto.push(c); else { vistos.add(c.mod); umPorTema.push(c); } }
  const gira = <T,>(x: T[]) => (x.length ? x.slice(dia % x.length).concat(x.slice(0, dia % x.length)) : x);
  return gira(umPorTema).concat(gira(resto)).slice(0, n);
}

import type { Flashcard, Modulo } from '../dados/tipos';

/** maior pergunta que cabe em três linhas no cartão pequeno do botão de Flashcards */
export const MAX_PREVIA = 72;

/** Os cartões que passam dentro do botão de Flashcards da matéria: 4 perguntas curtas e sem figura, uma por tema enquanto
 *  houver temas, trocando a cada dia. Com menos de 4 cartões curtos, eles se repetem; sem nenhum, a lista vem vazia. */
export function previasFlash(flash: Flashcard[], modulos: Pick<Modulo, 'id' | 'nome'>[], dia = Math.floor(Date.now() / 864e5)): { c: Flashcard; tema: string }[] {
  const nomeTema = new Map(modulos.map((x) => [x.id, x.nome]));
  const curtos = flash.filter((c) => !c.img && c.frente.length <= MAX_PREVIA);
  if (!curtos.length) return [];
  const umPorTema: Flashcard[] = [], resto: Flashcard[] = [], vistos = new Set<string>();
  for (const c of curtos) { if (vistos.has(c.mod)) resto.push(c); else { vistos.add(c.mod); umPorTema.push(c); } }
  const gira = <T,>(l: T[], n: number) => (l.length ? l.slice(n % l.length).concat(l.slice(0, n % l.length)) : l);
  const fila = gira(umPorTema, dia).concat(gira(resto, dia));
  return [0, 1, 2, 3].map((i) => fila[i % fila.length]).map((c) => ({ c, tema: nomeTema.get(c.mod) || '' }));
}

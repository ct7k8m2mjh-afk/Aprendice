import type { MateriaId } from '../dados/tipos';

/**
 * Regras do seletor "Escolha sua matéria" em botões (aprovado pelo dono em 18/12/2026; telas/FlashcardsGeral.tsx): um
 * clique escolhe uma matéria só; Ctrl/Shift + clique ou "Juntar várias" montam uma escolha de várias, que só vale depois
 * do Aplicar.
 */

/** A rodada é de todas quando não há escolha ou quando a escolha cobre todas as que têm cartões. */
export function ehTodas(inicial: MateriaId[], ids: MateriaId[]): boolean {
  return !inicial.length || ids.every((m) => inicial.includes(m));
}

/** O que já vem marcado para juntar: a escolha atual, quando ela não é "todas" (com todas, nada marcado: junta-se do zero). */
export function marcadasIniciais(inicial: MateriaId[], ids: MateriaId[]): MateriaId[] {
  return ehTodas(inicial, ids) ? [] : ids.filter((m) => inicial.includes(m));
}

/** O Aplicar aparece quando há matéria marcada e a marcação é diferente da que já estava. */
export function mudouEscolha(sel: MateriaId[], antes: MateriaId[]): boolean {
  return sel.length > 0 && (sel.length !== antes.length || sel.some((m) => !antes.includes(m)));
}

/** As marcadas na ordem do menu (a ordem do clique não importa). */
export function naOrdem(ids: MateriaId[], sel: MateriaId[]): MateriaId[] {
  return ids.filter((m) => sel.includes(m));
}

/** Liga ou desliga uma matéria na marcação. */
export function alterna(sel: MateriaId[], m: MateriaId): MateriaId[] {
  return sel.includes(m) ? sel.filter((x) => x !== m) : [...sel, m];
}

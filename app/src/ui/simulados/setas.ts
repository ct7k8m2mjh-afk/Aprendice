import type { KeyboardEvent } from 'react';

/**
 * Setas do teclado dentro de um grupo de escolha (role="radiogroup"): direita e baixo vão para a próxima opção, esquerda
 * e cima para a anterior, dando a volta; a opção que recebe o foco já fica escolhida, como num grupo de rádio.
 * Home e End vão para a primeira e a última.
 */
export function setasDoGrupo(ev: KeyboardEvent<HTMLElement>): void {
  const passo = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
  if (!passo && ev.key !== 'Home' && ev.key !== 'End') return;
  const atual = (ev.target as HTMLElement).closest<HTMLElement>('[role="radio"]');
  if (!atual) return;
  const todos = [...ev.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')];
  if (todos.length < 2) return;
  ev.preventDefault();
  const i = todos.indexOf(atual);
  const alvo = ev.key === 'Home' ? todos[0] : ev.key === 'End' ? todos[todos.length - 1] : todos[(i + passo + todos.length) % todos.length];
  alvo.focus();
  if (alvo !== atual) alvo.click();
}

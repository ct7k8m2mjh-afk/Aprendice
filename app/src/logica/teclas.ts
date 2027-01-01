import type { Letra } from '../dados/tipos';
/** a alternativa da tecla: A a E, ou 1 a 5; o mesmo na questão, no Treino geral e no simulado */
export const letraDaTecla = (key: string): Letra | undefined => {
  const k = key.toUpperCase(); if (k.length !== 1) return undefined;
  const i = '12345'.indexOf(k); return i >= 0 ? ('ABCDE'[i] as Letra) : 'ABCDE'.includes(k) ? (k as Letra) : undefined;
};
/** depois de confirmar, quanto tempo o Enter e o clique esperam: "Próxima" nasce no lugar de "Confirmar", e o segundo toque não pode pular a correção */
export const ESPERA_DEPOIS_DE_CONFIRMAR = 900;
/** clique duplo em "Próxima questão": até quando o segundo clique, no mesmo lugar, não vale na questão nova; no flashcard, até quando o segundo Enter não pula a correção */
export const ESPERA_DO_CLIQUE_DUPLO = 600;
/** A letra solta o botão clicado antes ("Tela cheia", o marcador, "Noite"…): senão o Enter apertava aquele botão de novo, e a resposta de quem usou o mouse
 *  e depois o teclado nunca era confirmada (01/01/2027). Com o foco já numa alternativa, ele passa para a da letra: o anel nunca fica na errada */
export const focoDaLetra = (l: Letra, alvo: EventTarget | null) => {
  const botao = alvo instanceof Element && !document.querySelector('.lupa') ? alvo.closest<HTMLElement>('button, a, summary, [role="button"]') : null;
  if (botao?.closest('.q-resp [role="radio"]')) requestAnimationFrame(() => document.querySelectorAll<HTMLElement>('.q-resp [role="radio"]')['ABCDE'.indexOf(l)]?.focus({ preventScroll: true }));
  else botao?.blur();
};

import type { Letra } from '../dados/tipos';
/** a alternativa da tecla: A a E, ou 1 a 5; o mesmo na questão, no Treino geral e no simulado */
export const letraDaTecla = (key: string): Letra | undefined => {
  const k = key.toUpperCase(); if (k.length !== 1) return undefined;
  const i = '12345'.indexOf(k); return i >= 0 ? ('ABCDE'[i] as Letra) : 'ABCDE'.includes(k) ? (k as Letra) : undefined;
};
/** depois de confirmar, quanto tempo o Enter e o clique esperam: "Próxima" nasce no lugar de "Confirmar", e o segundo toque não pode pular a correção */
export const ESPERA_DEPOIS_DE_CONFIRMAR = 900;
/** clique duplo em "Próxima questão": até quando o segundo clique, no mesmo lugar, não vale na questão nova */
export const ESPERA_DO_CLIQUE_DUPLO = 600;
/** A letra leva o foco à alternativa quando ele estava em outro botão (quem clicou em "Tela cheia", no marcador ou em "Noite" e depois respondeu pelo
 *  teclado): senão o Enter apertava aquele botão de novo, e a resposta nunca era confirmada (01/01/2027) */
export const focoNaAlternativa = (l: Letra, alvo: EventTarget | null, sempre = false) => {
  const botao = alvo instanceof Element ? alvo.closest('button, a, summary, [role="button"]') : null;
  if (!sempre && (!botao || botao.getAttribute('role') === 'radio')) return;
  requestAnimationFrame(() => document.querySelectorAll<HTMLElement>('.q-resp [role="radio"]')['ABCDE'.indexOf(l)]?.focus({ preventScroll: true }));
};

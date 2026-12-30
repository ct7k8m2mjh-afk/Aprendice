// O cartão do botão Flashcards é o cartão de verdade, encolhido (dono, 30/12/2026: "O flash card precisa ser igual como
// realmente é no botão"): a mesma árvore de peças e classes, os mesmos textos e as mesmas cores do cartão da aba. Se o
// cartão mudar e a miniatura não, este teste acusa.
import { describe, expect, it } from 'vitest';
import { act, createElement, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { FlashcardView } from '../ui/Cartoes';
import { CartaoVitrine, N_VITRINE, PalcoCartoes } from '../ui/CartaoVitrine';
import type { Flashcard, MateriaId } from '../dados/tipos';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const c = { id: 'bio-d001', mod: 'B01', sub: 'B01.1', frente: 'Como se chama o rompimento da hemácia?', verso: 'Hemólise' } as Flashcard;
const c2 = { ...c, id: 'bio-d002', frente: 'Que organela digere partes velhas da célula?' } as Flashcard;

function desenha(e: ReactElement): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  act(() => createRoot(el).render(createElement(MemoryRouter, null, e)));
  return el;
}
/** as peças do cartão: as classes de cada elemento, na ordem e na profundidade, sem o que só o leitor de tela lê */
function pecas(e: Element, nivel = 0): string[] {
  if (e.classList.contains('sr') || e.closest('svg')) return [];
  const cl = [...e.classList].filter((x) => x.startsWith('fcard') && !/^fcard-(perg-|leque-anda|sobe)/.test(x)).join('.');
  const txt = e.tagName === 'INPUT' ? (e as HTMLInputElement).placeholder : [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  return [`${nivel} ${cl} ${txt}`, ...[...e.children].flatMap((x) => pecas(x, nivel + 1))];
}

describe('o cartão do botão Flashcards', () => {
  it('tem as mesmas peças, textos e cores do cartão da aba, na mesma ordem', () => {
    for (const m of ['bio', 'mat', 'fs'] as MateriaId[]) {
      const aba = desenha(createElement(FlashcardView, { m, c, todos: [c], aoNotar: () => {}, proximos: [{ m }, { m }, { m }], semLinha: true })).querySelector('.fcard-mesa')!;
      const mini = desenha(createElement(CartaoVitrine, { m, c, leque: [m, m, m] })).querySelector('.fcard-mesa')!;
      expect(pecas(mini)).toEqual(pecas(aba));
      expect(mini.querySelector('.fcard')!.getAttribute('style')).toBe(aba.querySelector('.fcard')!.getAttribute('style'));
      expect(mini.querySelector('.fcard-leque')!.innerHTML).toBe(aba.querySelector('.fcard-leque')!.innerHTML);
    }
  });
  it('é só para olhar: nada de campo, botão ou link dentro do link', () => {
    const el = desenha(createElement(PalcoCartoes, { itens: [{ m: 'bio', c }, { m: 'qui', c: c2 }] }));
    expect(el.querySelectorAll('input, button, a, label, [tabindex], h1, h2, h3')).toHaveLength(0);
    expect(el.querySelector('.fv-palco')!.getAttribute('aria-hidden')).toBe('true');
  });
  it('a volta tem sempre o mesmo número de cartões (o tempo está no CSS); sem cartão, o lugar fica reservado', () => {
    expect(desenha(createElement(PalcoCartoes, { itens: [{ m: 'bio', c }, { m: 'bio', c: c2 }] })).querySelectorAll('.fv-vez')).toHaveLength(N_VITRINE);
    const vazio = desenha(createElement(PalcoCartoes, { itens: [] }));
    expect([vazio.querySelectorAll('.fv-vez').length, vazio.querySelectorAll('.fv-palco').length]).toEqual([0, 1]);
  });
});

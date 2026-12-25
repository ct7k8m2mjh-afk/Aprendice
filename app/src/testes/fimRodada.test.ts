// O fim da rodada de flashcards (proposta de 24/12/2026, pedido do dono: "Deixe 1000x melhor tudo"): um cartão com os
// cartões para rever em miniatura (errei primeiro, depois quase), quantos o aluno acertou e os botões, com o foco no primeiro.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { FimRodada, type ItemFim } from '../ui/FimRodada';
import type { Flashcard } from '../dados/tipos';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const carta = (id: string, verso: string, mod = 'B01'): Flashcard => ({ id, mod, sub: mod + '.1', frente: 'Pergunta de ' + verso + '?', verso } as Flashcard);
const item = (id: string, verso: string, nota: ItemFim['nota'], m: ItemFim['m'] = 'bio'): ItemFim => ({ m, c: carta(id, verso), nota });

describe('fim da rodada de flashcards', () => {
  let raiz: Root | null = null;
  const monta = (itens: ItemFim[]) => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    raiz = createRoot(el);
    act(() => raiz!.render(createElement(MemoryRouter, null, createElement(FimRodada, { itens }, createElement('button', { type: 'button', className: 'btn' }, 'Nova rodada'), createElement('a', { href: '#/', className: 'btn sec' }, 'Ir para o início')))));
    return el;
  };
  afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; });

  it('conta os acertos, mostra para rever os errados e depois os de quase, e leva cada um ao "Revise este conteúdo"', () => {
    const el = monta([item('a1', 'Auxina', 'a'), item('q1', 'Hemólise', 'q'), item('e1', 'Meia-vida', 'e', 'fis'), item('a2', 'Lisossomo', 'a'), item('e2', 'Bomba de sódio-potássio', 'e')]);
    expect(el.querySelector('.ffim-num')?.getAttribute('aria-label')).toBe('2 de 5 acertos');
    expect([...el.querySelectorAll('.ffim-pal')].map((x) => x.textContent)).toEqual(['Meia-vida', 'Bomba de sódio-potássio', 'Hemólise']);
    expect([...el.querySelectorAll('a.ffim-mini')].map((x) => x.getAttribute('href'))).toEqual(['/m/fis/tema/B01?aba=revisao', '/m/bio/tema/B01?aba=revisao', '/m/bio/tema/B01?aba=revisao']);
    expect(el.querySelector('a.ffim-mini.ffim-q')?.getAttribute('aria-label')).toBe('Hemólise: foi quase. Revise este conteúdo');
    expect(el.querySelector('.ffim-leg')?.textContent).toBe('2 acertei1 quase2 errei');
    expect(el.querySelector('.ffim-txt')?.textContent).toContain('voltam ainda hoje');
    // o resultado vem antes da lista para o leitor de tela, e o foco vai ao primeiro botão
    expect([...el.querySelectorAll('h2, h3')].map((x) => x.tagName)).toEqual(['H2', 'H3']);
    expect(document.activeElement?.textContent).toBe('Nova rodada');
  });
  it('sem erro nenhum: sem "Para rever", os últimos cartões em leque e só "acertei" na legenda', () => {
    const el = monta(Array.from({ length: 7 }, (_, k) => item('a' + k, 'Palavra' + k, 'a')));
    expect(el.querySelector('.ffim-grade')).toBeNull();
    expect(el.querySelectorAll('.ffim-leque .ffim-mini').length).toBe(5);
    expect(el.querySelector('.ffim-leg')?.textContent).toBe('7 acertei');
    expect(el.querySelector('.ffim-txt')?.textContent).toBe('Nenhum erro. Os cartões voltam na data marcada.');
  });
  it('tudo errado, tudo quase ou um cartão só: sem "0 acertei" e sem falar em "os demais"', () => {
    const txt = (itens: ItemFim[]) => { const el = monta(itens); const r = [el.querySelector('.ffim-leg')?.textContent, el.querySelector('.ffim-txt')?.textContent]; act(() => raiz?.unmount()); raiz = null; return r; };
    expect(txt([item('e1', 'Auxina', 'e'), item('e2', 'Osmose', 'e')])).toEqual(['2 errei', 'Todos voltam ainda hoje.']);
    expect(txt([item('e1', 'Auxina', 'e')])).toEqual(['1 errei', 'Ele volta ainda hoje.']);
    expect(txt([item('q1', 'Auxina', 'q'), item('q2', 'Osmose', 'q')])).toEqual(['2 quase', 'Todos voltam amanhã.']);
  });
  it('o Enter que ainda é do último cartão não aperta "Nova rodada"; depois de 0,8 s, aperta', () => {
    const agora = vi.spyOn(performance, 'now').mockReturnValue(1000);
    const el = monta([item('a1', 'Auxina', 'a')]);
    const b = el.querySelector('button')!;
    const enter = (repeat = false) => { const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, repeat }); act(() => { b.dispatchEvent(ev); }); return ev.defaultPrevented; };
    expect(enter()).toBe(true);
    agora.mockReturnValue(1900);
    expect(enter()).toBe(false);
    expect(enter(true)).toBe(true);
    agora.mockRestore();
  });
  it('muitos para rever: 8 miniaturas e "+N cartões"', () => {
    const el = monta(Array.from({ length: 13 }, (_, k) => item('e' + k, 'Palavra' + k, 'e')));
    expect(el.querySelectorAll('.ffim-mini').length).toBe(8);
    expect(el.querySelector('.ffim-mais')?.textContent).toBe('+5cartões');
  });
});

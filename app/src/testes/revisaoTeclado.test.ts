// 31/12/2026: na revisão em slides, o teclado perdia o lugar. O campo some ao conferir e o foco voltava ao começo da página (24 toques de Tab até os
// botões); no passo 3, o campo da linha seguinte não recebia o foco.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { Slide, TemaRevisao } from '../dados/revisao';
import type { Lembrou } from '../estado/tipos';
import { Lacuna, SlideRevisao } from '../ui/revisao/SlideRevisao';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const S = { tipo: 'conceito', titulo: 'Teoria celular', texto: 'Texto.', destaque: 'Omnis cellula ex cellula: toda célula vem de outra.' } as unknown as Slide;

describe('o teclado na frase para lembrar', () => {
  let raiz: Root, el: HTMLElement;
  beforeEach(() => { el = document.createElement('div'); document.body.append(el); raiz = createRoot(el); });
  afterEach(async () => { await act(async () => raiz.unmount()); el.remove(); });
  const tecla = (alvo: EventTarget, key: string, repeat = false) => act(async () => { alvo.dispatchEvent(new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true })); });

  it('Enter confere e o foco vai para as notas; a nota devolve o foco ao slide', async () => {
    await act(async () => raiz.render(createElement(SlideRevisao, { m: 'bio', tema: { id: 'B01', slides: { 'B01.3': [S] } } as unknown as TemaRevisao, sub: 'B01.3', k: 0, s: S, pos: 1, total: 6, aoLembrar: () => {} })));
    const campo = el.querySelector<HTMLInputElement>('#rv-frase')!;
    expect(document.activeElement).not.toBe(campo); // o slide abre para ler, sem puxar o foco
    await act(async () => campo.focus()); await tecla(campo, 'Enter');
    expect(document.activeElement).toBe(el.querySelector('.rv-notas'));
    await tecla(document.activeElement!, '2');
    expect(document.activeElement).toBe(el.querySelector('.rv-slide'));
  });
  it('no passo 3, a linha seguinte recebe o foco', async () => {
    const Duas = () => { const [v, setV] = useState<Lembrou | undefined>(); return createElement('div', null, createElement(Lacuna, { frase: 'Um: dois três.', id: 'l0', valor: v, aoResponder: setV }), createElement('div', { hidden: !v }, createElement(Lacuna, { frase: 'Quatro: cinco seis.', id: 'l1', foco: !!v, aoResponder: () => {} }))); };
    await act(async () => raiz.render(createElement(Duas)));
    const campo = el.querySelector<HTMLInputElement>('#l0')!;
    await act(async () => campo.focus()); await tecla(campo, 'Enter'); await tecla(document.activeElement!, '3');
    expect(document.activeElement).toBe(el.querySelector('#l1'));
    // tecla que ele ainda segura não confere nem escreve na linha nova; a de verdade, sim
    const novo = el.querySelector<HTMLInputElement>('#l1')!, tres = new KeyboardEvent('keydown', { key: '3', repeat: true, bubbles: true, cancelable: true });
    await tecla(novo, 'Enter', true); novo.dispatchEvent(tres);
    expect([el.querySelector('#l1') === novo, tres.defaultPrevented]).toEqual([true, true]);
    await tecla(novo, 'Enter'); expect(el.querySelector('#l1')).toBeNull();
  });
});

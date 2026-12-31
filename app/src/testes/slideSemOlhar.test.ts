// Proposta `slide-sem-olhar` (31/12/2026): a frase para lembrar pedia "complete de memória" com o texto que a respondia logo em cima
// ("Virchow afirmou que toda célula vem de outra" sobre "Omnis cellula ex cellula: ___"). O texto se cobre enquanto o aluno completa.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { Slide, TemaRevisao } from '../dados/revisao';
import type { Lembrou } from '../estado/tipos';
import { SlideRevisao } from '../ui/revisao/SlideRevisao';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const VIRCHOW = { tipo: 'conceito', titulo: 'Teoria celular em três frases', texto: 'Virchow, em 1855, afirmou que toda célula vem de outra.', destaque: 'Omnis cellula ex cellula: toda célula vem de outra.', legenda: ['1855: Virchow'], fonte: 'L1-F1-C05 p. 92' } as unknown as Slide;

describe('a frase para lembrar, sem olhar', () => {
  let raiz: Root, el: HTMLElement; let disse: Lembrou[];
  beforeEach(() => { el = document.createElement('div'); document.body.append(el); raiz = createRoot(el); disse = []; });
  afterEach(async () => { await act(async () => raiz.unmount()); el.remove(); });
  const abre = (s: Slide, lembrou?: Lembrou) => act(async () => raiz.render(createElement(SlideRevisao, { m: 'bio', tema: { id: 'B01', slides: { 'B01.3': [s] } } as unknown as TemaRevisao, sub: 'B01.3', k: 0, s, pos: 1, total: 6, lembrou, aoLembrar: (v: Lembrou) => { disse.push(v); } })));
  const campo = () => el.querySelector<HTMLInputElement>('#rv-frase')!;
  const cobertos = () => [...el.querySelectorAll('.rv-cobre.sim[aria-hidden="true"]')].map((x) => x.className.split(' ')[0]);
  const botao = (r: RegExp) => [...el.querySelectorAll('button')].find((b) => r.test(b.textContent || ''))!;
  const escreve = (v: string) => act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(campo(), v); campo().dispatchEvent(new Event('input', { bubbles: true })); });

  const rotulo = () => el.querySelector('.rv-tenta-p')?.textContent?.trim();

  it('abre com o texto à vista; entrar no campo não o tira, escrever sim', async () => {
    await abre(VIRCHOW);
    expect([cobertos().length, rotulo()]).toEqual([0, 'O texto some quando você escreve']);
    await act(async () => campo().focus());
    expect(cobertos()).toEqual([]);
    await escreve('t');
    expect([cobertos(), rotulo()]).toEqual([['rv-texto', 'rv-leg'], 'O texto volta quando você conferir']);
  });
  it('sair do campo com algo escrito mantém coberto; apagar tudo devolve o texto', async () => {
    await abre(VIRCHOW); await act(async () => campo().focus()); await escreve('toda célula'); await act(async () => campo().blur());
    expect(cobertos()).toEqual(['rv-texto', 'rv-leg']);
    await escreve(''); expect([cobertos().length, rotulo()]).toEqual([0, 'O texto some quando você escreve']);
  });
  it('conferir devolve o texto antes da nota, e o rótulo não manda completar de novo', async () => {
    await abre(VIRCHOW); await escreve('toda célula vem de outra');
    await act(async () => botao(/^Conferir/).click());
    expect([cobertos().length, rotulo()]).toEqual([0, 'Compare com o texto']);
    expect(el.querySelector('.nota.sugerida')!.textContent).toContain('Lembrei');
    await act(async () => el.querySelector<HTMLButtonElement>('.nota.n-a')!.click());
    expect([disse, cobertos().length, !!el.querySelector('.rv-destaque'), !!el.querySelector('.rv-tenta')]).toEqual([['a'], 0, true, false]);
  });
  it('"Não lembro: mostrar" também devolve o texto', async () => {
    await abre(VIRCHOW); await escreve('tod');
    await act(async () => botao(/Não lembro/).click());
    expect([cobertos().length, rotulo()]).toEqual([0, 'Compare com o texto']);
  });
  it('a descrição da foto cala enquanto ele escreve', async () => {
    await abre({ ...VIRCHOW, visual: { tipo: 'imagem', alt: 'Toda célula vem de outra', foto: { img: 'x.webp', autor: 'A', licenca: 'CC0', url: 'https://commons.wikimedia.org/x' } } } as unknown as Slide);
    const alt = () => el.querySelector('.rv-foto img')!.getAttribute('alt');
    expect(alt()).toBe('Toda célula vem de outra'); await escreve('t'); expect(alt()).toBe('');
    await escreve(''); expect(alt()).toBe('Toda célula vem de outra');
  });
  it('slide já respondido abre inteiro', async () => {
    await abre(VIRCHOW, 'a'); expect([campo(), cobertos().length, rotulo()]).toEqual([null, 0, undefined]);
  });
});

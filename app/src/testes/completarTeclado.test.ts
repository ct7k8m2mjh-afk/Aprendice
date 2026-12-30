// Frase de completar do Treino geral pelo teclado (defeito de 30/12/2026: depois de corrigir, o Enter não fazia nada e o
// aluno tinha de pegar o mouse). Enter corrige, e outro Enter confirma a nota sugerida e avança; nunca os dois no mesmo toque.
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { CompletarView, type Nota } from '../ui/Cartoes';
import type { Completar } from '../dados/tipos';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const C = { id: 'bio-k999', mod: 'B01', sub: 'B01.1', frase: 'A organela da respiração celular é a ___.', resp: 'mitocôndria', aceita: [] } as unknown as Completar;

let raiz: Root | null = null;
function monta() {
  const notas: [Nota, string][] = [];
  const el = document.createElement('div');
  document.body.appendChild(el);
  raiz = createRoot(el);
  act(() => raiz!.render(createElement(MemoryRouter, null, createElement(CompletarView, { m: 'bio', c: C, aoNotar: (n: Nota, o: string) => { notas.push([n, o]); } }))));
  const inp = el.querySelector<HTMLInputElement>('.cz-in')!;
  const escreve = (v: string) => act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(inp, v); inp.dispatchEvent(new Event('input', { bubbles: true })); });
  /** o Enter como o navegador faz: num botão, sem o padrão impedido, a tecla vira clique */
  const enter = (repeat = false) => act(() => {
    const alvo = (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body) as HTMLElement;
    const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, repeat });
    const seguiu = alvo.dispatchEvent(ev);
    if (seguiu && alvo.isConnected && alvo.tagName === 'BUTTON') alvo.click();
  });
  return { el, inp, notas, escreve, enter };
}
afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; localStorage.clear(); });

describe('frase de completar: Enter corrige, Enter avança', () => {
  for (const [resp, nota, nome] of [['mitocôndria', 'a', 'certa'], ['ribossomo', 'e', 'errada']] as const) {
    it(`resposta ${nome}`, () => {
      const t = monta();
      t.inp.focus();
      t.escreve(resp);
      t.enter();
      expect(t.el.querySelector('.fc-veredito')).not.toBeNull();
      expect(t.notas).toEqual([]); // o Enter que corrige não avança
      expect(document.activeElement?.classList.contains('sugerida')).toBe(true);
      t.enter(true); // a tecla continua apertada
      expect(t.notas).toEqual([]);
      t.enter();
      expect(t.notas).toEqual([[nota, 'local']]);
    });
  }
  it('"Não sei: ver a resposta" pelo teclado', () => {
    const t = monta();
    const b = [...t.el.querySelectorAll('button')].find((x) => x.textContent!.startsWith('Não sei'))!;
    b.focus();
    t.enter();
    expect(t.el.querySelector('.fc-veredito b')?.textContent).toBe('Resposta');
    expect(t.notas).toEqual([]);
    t.enter(true);
    expect(t.notas).toEqual([]);
    t.enter();
    expect(t.notas).toEqual([['e', 'nao-sei']]);
  });
  it('depois de clicar de novo na frase ou no fundo, Enter ainda avança', () => {
    const t = monta();
    t.inp.focus();
    t.escreve('mitocôndria');
    t.enter();
    t.inp.focus();
    t.enter(true);
    expect(t.notas).toEqual([]);
    t.enter();
    expect(t.notas).toEqual([['a', 'local']]);
    t.notas.length = 0;
    (document.activeElement as HTMLElement).blur();
    t.enter();
    expect(t.notas).toEqual([['a', 'local']]);
  });
  it('sem nada escrito, Enter não corrige nem avança; 1, 2 e 3 só levam o foco (dono, 01/12)', () => {
    const t = monta();
    t.inp.focus();
    t.enter();
    expect(t.el.querySelector('.fc-veredito')).toBeNull();
    t.escreve('ribossomo');
    t.enter();
    act(() => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: '3', bubbles: true, cancelable: true })); });
    expect(document.activeElement?.classList.contains('n-a')).toBe(true);
    expect(t.notas).toEqual([]);
    t.enter();
    expect(t.notas).toEqual([['a', 'local']]);
  });
});

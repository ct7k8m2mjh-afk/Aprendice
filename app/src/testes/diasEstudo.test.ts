// Os sete dias de estudo no cadastro e no painel do perfil (`meta-dias-de-estudo`; dono, 03/12/2026, aprovado em 01/01/2027).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { substituiSemMarcar, pegaEstado } from '../estado/loja';
import { estadoVazio, type Perfil } from '../estado/tipos';
import { MenuPerfil } from '../ui/MenuPerfil';
import { BoasVindas } from '../telas/BoasVindas';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let raiz: Root | null = null, el: HTMLElement;
function monta(x: () => JSX.Element | null) { el = document.body.appendChild(document.createElement('div')); raiz = createRoot(el); act(() => raiz!.render(createElement(MemoryRouter, null, createElement(x)))); }
const clica = (b: Element | null | undefined) => act(() => { (b as HTMLElement).click(); });
const dia = (nome: string) => el.querySelector(`.dias-est [aria-label="${nome}"]`);
const ligados = () => [...el.querySelectorAll('.dias-est [aria-pressed="true"]')].map((b) => b.textContent);
/** o site sem nenhuma questão: o cadastro já começa a carregar o banco */
const vazio = (url: string) => Promise.resolve({ ok: true, json: () => Promise.resolve(/banco\.json/.test(url) ? [] : { modulos: [], areas: [], flash: [], flashImg: [], essencial: { abc: [], completar: [] } }) });
beforeEach(() => { localStorage.clear(); vi.stubGlobal('fetch', vazio); window.scrollTo = (() => {}) as never; window.matchMedia = (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never; });
afterEach(() => { vi.unstubAllGlobals(); act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; });
const perfil: Perfil = { nome: 'Ana', email: 'a@x.com', provasAlvo: ['enem'], meta: 150, criadoEm: 1 };

describe('dias de estudo no painel do perfil', () => {
  it('conta antiga abre com os 7; desligar grava na hora e muda a frase; o último não desliga', () => {
    substituiSemMarcar({ ...estadoVazio(), perfil });
    monta(MenuPerfil);
    clica(el.querySelector('.perfil-chip'));
    expect(ligados()).toEqual(['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']);
    expect(pegaEstado().perfil!.dias).toBeUndefined();
    clica(dia('sábado')); clica(dia('domingo'));
    expect(pegaEstado().perfil!.dias!.d).toEqual([0, 1, 2, 3, 4]);
    expect(el.querySelector('.mpf-ritmo')!.textContent).toContain('30 por dia de estudo');
    for (const n of ['terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira']) clica(dia(n));
    clica(dia('segunda-feira'));
    expect(pegaEstado().perfil!.dias!.d).toEqual([0]);
    expect(dia('segunda-feira')!.getAttribute('aria-disabled')).toBe('true');
    expect(el.querySelector('.mpf-ritmo')!.textContent).toBe('Ligue outro dia antes de desligar este.');
    clica(dia('sábado'));
    expect(el.querySelector('.mpf-ritmo')!.textContent).toContain('75 por dia de estudo');
    expect(pegaEstado().perfil).toMatchObject({ nome: 'Ana', meta: 150, dias: { d: [0, 5] } });
  });
  it('a escolha nova vale mais que a guardada, mesmo que ela tenha vindo de um aparelho com o relógio adiantado', () => {
    const em = Date.now() + 864e5;
    substituiSemMarcar({ ...estadoVazio(), perfil: { ...perfil, dias: { d: [0, 1], em } } });
    monta(MenuPerfil);
    clica(el.querySelector('.perfil-chip'));
    clica(dia('terça-feira'));
    expect(pegaEstado().perfil!.dias).toEqual({ d: [0], em: em + 1 });
  });
});

describe('dias de estudo no cadastro', () => {
  it('os "por dia" dos cartões mudam na hora, e a escolha entra no perfil', async () => {
    substituiSemMarcar(estadoVazio());
    monta(BoasVindas);
    const campo = (id: string, v: string) => act(() => { const c = el.querySelector<HTMLInputElement>(id)!; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(c, v); c.dispatchEvent(new Event('input', { bubbles: true })); });
    campo('#ent-email', 'bia@x.com'); campo('#ent-senha', '123456');
    await act(async () => { el.querySelector<HTMLElement>('.l-botao')!.click(); await new Promise((r) => setTimeout(r, 60)); });
    clica([...el.querySelectorAll('button')].find((b) => /Continuar/.test(b.textContent || '')));
    const porDia = () => [...el.querySelectorAll('.bv-meta small')].map((x) => x.textContent);
    expect(porDia()).toEqual(['10 por dia', 'cerca de 22 por dia', 'cerca de 43 por dia']);
    clica(dia('sábado')); clica(dia('domingo'));
    expect(porDia()).toEqual(['14 por dia', '30 por dia', '60 por dia']);
    for (const n of ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira']) clica(dia(n));
    expect(el.querySelector('.bv-dias [role="status"]')!.textContent).toBe('Ligue outro dia antes de desligar este.');
    for (const n of ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira']) clica(dia(n));
    expect(el.querySelector('.bv-dias [role="status"]')!.textContent).toBe('');
    clica([...el.querySelectorAll('button')].find((b) => /Começar a estudar/.test(b.textContent || '')));
    expect(pegaEstado().perfil).toMatchObject({ email: 'bia@x.com', meta: 150, dias: { d: [0, 1, 2, 3, 4] } });
  });
});

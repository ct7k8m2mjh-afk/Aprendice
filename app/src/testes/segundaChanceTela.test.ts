// "Errou? Tente mais uma vez", com o pedido do dono de 31/12/2026 ("apenas UMA vez, depois a questao entra como errada e fica salva como erros para o
// usuario rever"): uma tentativa a mais, só uma, e o primeiro erro é o que fica guardado, acerte ou não a segunda.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QuestaoTela } from '../telas/Questao';
import { pegaEstado, substituiSemMarcar } from '../estado/loja';
import { estadoVazio } from '../estado/tipos';
import { resumoErros } from '../logica/resumoErros';
import type { MateriaRevisao } from '../dados/conteudo';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const q = (id: string, dif: number) => ({ id, escola: 'ENEM', ano: '2021', n: '1', banca: 'Inep', fase: '', enun: 'Quanto é 1 + 1?', alts: { A: '1', B: '2', C: '3', D: '4', E: '5' }, gab: 'B',
  modulo: 'M14', sub: 'M14.1', dif, degrau: 0, conceito: '', pista: 'Junte as duas parcelas.', url: '', origem: 'prova', figura: false, rg: 'nac' });
const res = { antes: [], passos: [{ faz: 'Some.', conta: '1 + 1 = 2', porque: '' }, { faz: 'Compare com as alternativas.', conta: '', porque: '' }], resposta: 'Alternativa B: 2.', erradas: { A: 'Esqueceu uma parcela.', C: 'Somou uma a mais.' }, armadilha: 'Parar antes da soma.' };
const ARQ: [RegExp, unknown][] = [
  [/mat\/banco\.json/, [q('PQ1', 1), q('PQ2', 2)]],
  [/mat\/materia\.json/, { id: 'mat', modulos: [{ id: 'M14', nome: 'Estatística', subs: [{ id: 'M14.1', nome: 'Médias' }], cartoes: [] }], areas: [], glossario: [], dic: [], flash: [], flashImg: [], essencial: { abc: [], completar: [] }, alias: {} }],
  [/mat\/res\/M14\.1\.json/, { PQ1: res, PQ2: res }],
];

let raiz: Root | null = null;
const espera = (ms = 0) => act(() => new Promise<void>((r) => { setTimeout(r, ms); }));
let relogio = 0;
beforeEach(() => {
  vi.stubGlobal('fetch', (u: string) => { const a = ARQ.find(([r]) => r.test(String(u))); return Promise.resolve({ ok: !!a, json: () => Promise.resolve(a ? structuredClone(a[1]) : {}) }); });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  Element.prototype.scrollIntoView = () => {};
  // a tela em duas colunas (computador): é onde a correção vem em partes
  const original = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation((e: Element, p?: string | null) => {
    const s = original(e, p);
    return e.classList.contains('q-grade') ? new Proxy(s, { get: (t, k) => (k === 'gridTemplateColumns' ? '600px 400px' : Reflect.get(t, k)) }) : s;
  });
  relogio = Date.now();
  vi.spyOn(Date, 'now').mockImplementation(() => relogio);
  sessionStorage.clear(); substituiSemMarcar(estadoVazio());
});
afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

async function abre() {
  const el = document.createElement('div');
  document.body.appendChild(el);
  raiz = createRoot(el);
  await act(async () => { raiz!.render(createElement(MemoryRouter, { initialEntries: ['/m/mat/q/PQ1'] }, createElement(Routes, null, createElement(Route, { path: '/m/:m/q/:id', element: createElement(QuestaoTela) })))); });
  await espera(20);
  /** a tecla como no navegador: Enter num botão com foco vira clique, se ninguém impediu */
  const tecla = (key: string, repeat = false) => act(() => {
    const alvo = document.activeElement as HTMLElement;
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, repeat });
    if (alvo.dispatchEvent(ev) && key === 'Enter' && alvo.isConnected && alvo.tagName === 'BUTTON') alvo.click();
  });
  const parte = () => el.querySelector('.resolucao:not([hidden]) .pg-pontos .sr')?.textContent ?? '';
  const botao = () => [...el.querySelectorAll<HTMLElement>('.pg-pe .btn')].pop()?.textContent?.trim();
  return { el, tecla, parte, botao };
}

describe('uma tentativa a mais, só uma', () => {
  const tent = () => pegaEstado().materias.mat?.q.PQ1?.tent;
  const SALVA = 'Entrou como errada e ficou nos seus erros para rever';
  const titulo = (el: HTMLElement) => el.querySelector('#res-tit')!.textContent!.replace(/\u00a0/g, ' ');
  const vivas = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('.alts .alt')].filter((b) => !b.disabled).map((b) => b.textContent!.trim()[0]);

  it('errou a primeira: dica, a letra riscada e nenhuma resposta à vista', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    expect(t.el.querySelector('.sc-tit')!.textContent).toBe('Não é a A. Você tem só mais uma tentativa.');
    expect(t.el.querySelector('.sc-dica')!.textContent).toContain('Junte as duas parcelas.');
    expect([vivas(t.el), t.el.querySelector('.resolucao'), t.el.querySelector('.certa')]).toEqual([['B', 'C', 'D', 'E'], null, null]);
    expect(tent()).toMatchObject([{ letra: 'A', ok: false }]);
  });
  it.each([['C', 'Você marcou A e depois C.'], ['B', 'Agora sim: é a B.']])('na segunda (%s) a correção abre, sem terceira, e a questão fica nos erros', async (letra, diz) => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera(); relogio += 1500;
    t.tecla(letra); t.tecla('Enter'); await espera();
    expect(titulo(t.el)).toContain(diz);
    expect(t.el.querySelector('.res-cab')!.textContent).toContain(SALVA);
    expect([vivas(t.el), t.el.querySelector('.sc-tit'), /Confirmar resposta/.test(t.el.textContent!)]).toEqual([[], null, false]);
    expect(tent()).toMatchObject([{ letra: 'A', ok: false }]); // uma resposta só, a errada
    // "Revise seus erros", na página da matéria: a questão está lá, com a letra do primeiro erro
    const er = resumoErros({ banco: [q('PQ1', 1), q('PQ2', 2)] } as unknown as MateriaRevisao, pegaEstado().materias.mat!, relogio);
    expect([er.emRevisao, er.erros.map((e) => [e.id, e.letra])]).toEqual([1, [['PQ1', 'A']]]);
  });
  it('"Ver a resposta" gasta a tentativa: corrige a letra que ele marcou, e a questão fica nos erros', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    await act(async () => { [...t.el.querySelectorAll('button')].find((b) => b.textContent === 'Ver a resposta')!.click(); });
    expect(titulo(t.el)).toBe('Você marcou A. A resposta correta é B.');
    expect(t.el.querySelector('.res-cab')!.textContent).toContain(SALVA);
    expect(tent()).toMatchObject([{ letra: 'A', ok: false }]);
  });
  it('sair no meio e voltar não dá outra tentativa', async () => {
    let t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    act(() => raiz?.unmount()); document.body.innerHTML = '';
    t = await abre();
    expect([vivas(t.el), t.el.querySelector('.sc-tit')]).toEqual([[], null]);
    expect(titulo(t.el)).toContain('A resposta correta é B.');
  });
  it('quem acerta de primeira não vê nada disso', async () => {
    const t = await abre();
    t.tecla('B'); t.tecla('Enter'); await espera();
    expect(titulo(t.el)).toBe('Você acertou');
    expect(t.el.textContent).not.toContain('Entrou como errada');
    expect(tent()).toMatchObject([{ letra: 'B', ok: true }]);
  });
});

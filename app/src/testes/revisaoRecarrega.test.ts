// 31/12/2026: na revisão da matéria ("Revise seus erros"), recarregar a página depois de responder reabria a questão em branco, e a nova resposta era
// gravada como outra tentativa. No conteúdo e na Revisão de hoje isso já não acontecia.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QuestaoTela } from '../telas/Questao';
import { pegaEstado, substituiSemMarcar } from '../estado/loja';
import { estadoVazio } from '../estado/tipos';
import { DIA } from '../logica/revisao';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const q = (id: string, dif: number) => ({ id, escola: 'ENEM', ano: '2021', n: '1', banca: 'Inep', fase: '', enun: 'Quanto é 1 + 1?', alts: { A: '1', B: '2', C: '3', D: '4', E: '5' }, gab: 'B',
  modulo: 'M14', sub: 'M14.1', dif, degrau: 0, conceito: '', pista: '', url: '', origem: 'prova', figura: false, rg: 'nac' });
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

async function abre(ctx = '?ctx=revisao') {
  const el = document.createElement('div');
  document.body.appendChild(el);
  raiz = createRoot(el);
  await act(async () => { raiz!.render(createElement(MemoryRouter, { initialEntries: [`/m/mat/q/PQ1${ctx}`] }, createElement(Routes, null, createElement(Route, { path: '/m/:m/q/:id', element: createElement(QuestaoTela) })))); });
  await espera(20);
  /** a tecla como no navegador: Enter num botão com foco vira clique, se ninguém impediu */
  const tecla = (key: string, repeat = false) => act(() => {
    const alvo = document.activeElement as HTMLElement;
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, repeat });
    if (alvo.dispatchEvent(ev) && key === 'Enter' && alvo.isConnected && alvo.tagName === 'BUTTON') alvo.click();
  });
  return { el, tecla };
}

describe('recarregar na revisão da matéria', () => {
  const fecha = () => { act(() => raiz?.unmount()); document.body.innerHTML = ''; };
  const livres = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('.alts .alt')].filter((b) => !b.disabled).length;
  it('reabre corrigida, sem outra resposta; quando a questão volta à revisão, abre em branco', async () => {
    let t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    fecha(); t = await abre();
    expect([livres(t.el), t.el.querySelector('.alt.errada')!.textContent![0]]).toEqual([0, 'A']);
    relogio += 1500; t.tecla('C'); await espera();
    expect(pegaEstado().materias.mat!.q.PQ1.tent).toHaveLength(1);
    fecha(); relogio += DIA; t = await abre();
    expect([livres(t.el), t.el.querySelector('.resolucao')]).toEqual([5, null]);
  });
  it('a resposta dada no conteúdo não fecha a questão na revisão', async () => {
    let t = await abre('');
    t.tecla('A'); t.tecla('Enter'); await espera();
    fecha(); t = await abre();
    expect(livres(t.el)).toBe(5);
  });
});

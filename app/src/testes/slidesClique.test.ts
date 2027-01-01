// 01/01/2027: na revisão em slides, o Enter não confirmava a resposta de quem tinha clicado na letra (ou em "Tela cheia") com o mouse; e o clique duplo
// caía no botão que nasce no lugar do primeiro: "Confirmar" pulava a correção, e "Não lembro: mostrar" gravava "Não lembrei" sem o aluno escolher.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { RevisaoSlides } from '../telas/RevisaoSlides';
import { pegaEstado, substituiSemMarcar } from '../estado/loja';
import { estadoVazio } from '../estado/tipos';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const q = (id: string, dif: number) => ({ id, escola: 'ENEM', ano: '2021', n: '1', banca: 'Inep', fase: '', enun: 'Quanto é 1 + 1?', alts: { A: '1', B: '2', C: '3', D: '4', E: '5' }, gab: 'B',
  modulo: 'M14', sub: 'M14.1', dif, degrau: 0, conceito: '', pista: '', url: '', origem: 'prova', figura: false, rg: 'nac' });
const ARQ: [RegExp, unknown][] = [
  [/mat\/banco\.json/, ['PQ1', 'PQ2', 'PQ3', 'PQ4'].map((id, i) => q(id, i * 2 + 1))],
  [/mat\/materia\.json/, { id: 'mat', modulos: [{ id: 'M14', nome: 'Estatística', subs: [{ id: 'M14.1', nome: 'Médias' }], cartoes: [] }], areas: [], glossario: [], dic: [], flash: [], flashImg: [], essencial: { abc: [], completar: [] }, alias: {} }],
  [/mat\/revisao\/M14\.json/, { id: 'M14', nome: 'Estatística', slides: { 'M14.1': [{ tipo: 'conceito', titulo: 'Média', texto: 'Some e divida.', destaque: 'Média: soma dividida pela quantidade.' }] } }],
];
let raiz: Root | null = null, relogio = 0;
const espera = (ms = 0) => act(() => new Promise<void>((r) => { setTimeout(r, ms); }));
beforeEach(() => {
  vi.stubGlobal('fetch', (u: string) => { const a = ARQ.find(([r]) => r.test(String(u))); return Promise.resolve({ ok: !!a, json: () => Promise.resolve(a ? structuredClone(a[1]) : {}) }); });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('scrollTo', () => {}); Element.prototype.scrollIntoView = () => {};
  relogio = Date.now(); vi.spyOn(Date, 'now').mockImplementation(() => relogio);
  sessionStorage.clear(); substituiSemMarcar(estadoVazio());
});
afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

async function abre() {
  const el = document.body.appendChild(document.createElement('div')); raiz = createRoot(el);
  await act(async () => { raiz!.render(createElement(MemoryRouter, { initialEntries: ['/m/mat/revisao/M14.1'] }, createElement(Routes, null, createElement(Route, { path: '/m/:m/revisao/:sub', element: createElement(RevisaoSlides) })))); });
  await espera(30);
  /** o clique do navegador: o foco vai para o botão, e `detail` conta os cliques no mesmo ponto */
  const clica = (e: Element, detail = 1) => act(() => { (e as HTMLElement).focus(); e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail })); });
  const tecla = (key: string) => act(() => { const alvo = document.activeElement as HTMLElement, ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }); if (alvo.dispatchEvent(ev) && key === 'Enter' && alvo.tagName === 'BUTTON') alvo.click(); });
  const botao = (n: RegExp) => [...el.querySelectorAll<HTMLElement>('button')].find((b) => n.test((b.textContent || '').trim()))!;
  const and = () => pegaEstado().materias.mat?.revs?.['M14.1']?.and;
  clica(botao(/^Começar a revisão/)); await espera();
  return { el, clica, tecla, botao, and };
}

describe('revisão em slides: mouse e teclado juntos', () => {
  it('clicou na letra com o mouse: o Enter confirma; clicou em "Tela cheia": a letra e o Enter também', async () => {
    const t = await abre();
    t.clica(t.el.querySelectorAll('.q-resp [role="radio"]')[1]); t.tecla('Enter'); await espera();
    expect(t.and()!.pre).toMatchObject([{ letra: 'B', ok: true }]);
    relogio += 2000; (document.activeElement as HTMLElement)?.blur(); t.tecla('Enter'); await espera();   // segue
    if (t.and()!.fase === 0) { t.clica(t.botao(/^Tela cheia/)); t.tecla('A'); t.tecla('Enter'); await espera(); expect(t.and()!.pre).toHaveLength(2); }
  });
  it('clique duplo em "Confirmar" mostra a correção, em vez de pular para a próxima', async () => {
    const t = await abre();
    t.clica(t.el.querySelectorAll('.q-resp [role="radio"]')[0]); t.clica(t.botao(/^Confirmar/));
    const i = t.and()!.i;
    t.clica(t.el.querySelector('.q-resp .btn-conf')!, 2);
    expect([t.and()!.fase, t.and()!.i, t.el.querySelector('.rv-veredito') !== null]).toEqual([0, i, true]);
    t.clica(t.el.querySelector('.q-resp .btn-conf')!, 1);
    expect([t.and()!.fase, t.and()!.i]).not.toEqual([0, i]);
  });
  it('clique duplo em "Não lembro: mostrar" não dá a nota; o clique seguinte dá', async () => {
    const t = await abre();
    for (let k = 0; k < 6 && t.and()!.fase === 0; k++) { t.clica(t.el.querySelectorAll('.q-resp [role="radio"]')[1]); t.clica(t.botao(/^Confirmar/)); await espera(); t.clica(t.el.querySelector('.q-resp .btn-conf')!); await espera(); }
    t.clica(t.botao(/^Não lembro: mostrar/)); await espera();
    const nao = () => t.botao(/^Não lembrei/);
    t.clica(nao(), 2);
    expect([nao() !== undefined, t.and()!.lembrou]).toEqual([true, {}]);
    t.clica(nao(), 1);
    expect(Object.values(t.and()!.lembrou)).toEqual(['e']);
  });
});

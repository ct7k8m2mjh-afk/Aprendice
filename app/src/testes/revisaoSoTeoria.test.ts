// A aba Revisão não tem questões (dono, 07/12/2026: "NAO VAI TER QUESTOES NA ABA REVISAO. ISSO. COLOQUE ISSO COMO
// REGRA"): os endereços antigos das partes que saíram levam ao lugar novo, sem tela vazia.
import { beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Revisao } from '../telas/Revisao';
import { estadoVazio } from '../estado/tipos';
import { pegaEstado, substituiSemMarcar } from '../estado/loja';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Onde() { const l = useLocation(); return createElement('i', { id: 'onde' }, l.pathname + l.search); }
function abre(endereco: string): { onde: string; el: HTMLElement } {
  const el = document.createElement('div');
  act(() => createRoot(el).render(createElement(MemoryRouter, { initialEntries: [endereco] }, createElement(Onde),
    createElement(Routes, null, createElement(Route, { path: '/revisao', element: createElement(Revisao) }), createElement(Route, { path: '*', element: null })))));
  return { onde: el.querySelector('#onde')!.textContent!, el };
}

describe('a aba Revisão é só teoria e a entrada dos flashcards', () => {
  beforeEach(() => { localStorage.clear(); substituiSemMarcar(estadoVazio()); });
  it('os endereços antigos levam ao lugar novo', () => {
    expect(['questoes', 'agenda', 'dominio', 'flash'].map((a) => abre('/revisao?aba=' + a).onde)).toEqual(['/', '/', '/', '/flashcards']);
    expect(abre('/revisao?seguir=').onde).toBe('/inicio/revisar?seguir=');
  });
  it('as marcadas: a matéria que tem mais; sem nenhuma, as matérias', () => {
    expect(abre('/revisao?aba=marcadas').onde).toBe('/materias');
    const q = (rev: boolean) => ({ rev, tent: [] }), e = estadoVazio();
    e.materias = { bio: { q: { P1: q(true) } }, his: { q: { H1: q(true), H2: q(true), H3: q(false) } } } as unknown as typeof e.materias;
    substituiSemMarcar(e);
    expect(abre('/revisao?aba=marcadas').onde).toBe('/m/his/marcadas');
  });
  it('a aba, ou um endereço que não existe, abre os nove cartazes, sem link de questão', () => {
    for (const a of ['/revisao', '/revisao?aba=', '/revisao?aba=xyz', '/revisao?aba=constructor']) {
      const { onde, el } = abre(a);
      expect(onde).toBe(a);
      expect(el.querySelectorAll('.rm-cz')).toHaveLength(9);
      expect(el.querySelectorAll('a[href*="/q/"], a[href*="/escada/"]')).toHaveLength(0);
    }
  });
  it('sair da tela antiga não muda nada do progresso do aluno', () => {
    const e = estadoVazio();
    e.materias = { bio: { q: { P1: { rev: true, tent: [{ letra: 'A', ok: false, ts: 1, seg: 9 }] } }, ult: 'P1', sims: [], flash: {}, flg: {}, sessoes: [] } } as typeof e.materias;
    substituiSemMarcar(e);
    const antes = JSON.stringify(pegaEstado());
    for (const a of ['questoes', 'agenda', 'dominio', 'flash']) abre('/revisao?aba=' + a);
    expect(JSON.stringify(pegaEstado())).toBe(antes);
  });
});

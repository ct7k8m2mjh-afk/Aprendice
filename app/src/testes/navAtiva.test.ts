import { describe, expect, it } from 'vitest';
import { destinoAba, destinoAtivo, materiaAtivaNoMenu } from '../logica/navAtiva';

describe('destino ativo do menu e das abas (revisão de 19/11/2026, casca 23 e 31)', () => {
  it('simulado em andamento e resultado ficam em Simulados', () => {
    expect(destinoAtivo('/simulado/agora')).toBe('/simulados');
    expect(destinoAtivo('/simulado/resultado/123')).toBe('/simulados');
    expect(destinoAtivo('/simulados')).toBe('/simulados');
  });
  it('a questão dentro da matéria é da matéria, também a que é para refazer; Revisão é só a aba (dono, 07/12/2026)', () => {
    // até 30/12/2026, com ctx=revisao, o menu marcava "Revisão" (regra de 19/11, anterior à decisão do dono)
    expect(destinoAtivo('/m/bio/q/P1')).toBe('/materias');
    expect(destinoAtivo('/m/bio/geral')).toBe('/materias');
    expect(destinoAtivo('/revisao')).toBe('/revisao');
  });
  it('início; a tela de perfil saiu (painel do nome, no topo; dono, 12/12/2026) e não é mais destino', () => {
    expect(destinoAtivo('/')).toBe('/');
    expect(destinoAtivo('/perfil')).toBe(null);
  });
});

describe('um destino ativo só (revisão de 20/11/2026, casca N4 e N6)', () => {
  it('na questão da matéria, só ela fica ativa', () => {
    expect(materiaAtivaNoMenu('/m/bio/q/P1', 'bio')).toBe(true);
    expect(materiaAtivaNoMenu('/m/bio', 'bio')).toBe(true);
    expect(materiaAtivaNoMenu('/m/bio', 'qui')).toBe(false);
  });
  it('Configurações não tem aba no celular: nenhuma das quatro fica ativa', () => {
    expect(destinoAba('/config')).toBe('/config');
    expect(destinoAtivo('/config')).toBe('/config');
    expect(destinoAba('/revisao')).toBe('/revisao');
  });
});

/* o menu de verdade, na questão que o "Revise seus erros" da matéria abre (defeito de 30/12/2026) */
import { afterEach, beforeEach, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { Casca } from '../ui/Casca';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('menu lateral: uma questão da matéria marca a matéria (dono, 07/12/2026)', () => {
  let raiz: Root | null = null;
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    vi.stubGlobal('scrollTo', () => {});
  });
  afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.unstubAllGlobals(); });
  const ativos = (rota: string) => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    raiz = createRoot(el);
    act(() => raiz!.render(createElement(MemoryRouter, { initialEntries: [rota] }, createElement(Casca, null, 'tela'))));
    return [...el.querySelectorAll('.lado .item-nav.ativo')].map((x) => x.textContent);
  };
  for (const [rota, item] of [
    ['/m/bio/q/P1?ctx=revisao', 'Biologia'],
    ['/m/bio/q/P1?ctx=revisao&seguir=mat&n=3', 'Biologia'],
    ['/m/bio/q/P1?ctx=escada', 'Biologia'],
    ['/revisao', 'Revisão'],
    ['/simulado/agora', 'Simulados'],
  ] as const) it(`${rota}: só ${item}`, () => expect(ativos(rota)).toEqual([item]));
});

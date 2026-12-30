// 30/12/2026: a "Revisão de hoje" do Início saía toda de uma matéria (a primeira do menu com fila) e a questão mostrava
// "1 de 33", a fila da matéria, quando o Início prometia 14. Agora a sessão junta as vencidas de todas as matérias, das
// mais antigas para as mais novas, alternando as matérias, e o contador e a barra são os da sessão.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import type { Letra, MateriaId } from '../dados/tipos';
import { pegaEstado, substituiSemMarcar } from '../estado/loja';
import { marcaRespondida } from '../logica/historico';
import { estadoMateriaVazio, estadoVazio, type Estado } from '../estado/tipos';
import { montaLeve, type LinhaIndice } from '../dados/conteudo';
import { alternaMaterias, enderecoDaRevisao, guardaSessao, sessaoAberta, sessaoDoDia } from '../logica/revisaoDoDia';
import { DIA, SEM_AGENDA } from '../logica/revisao';
import { RevisarHoje } from '../telas/Inicio';
import { QuestaoTela } from '../telas/Questao';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const MATS: MateriaId[] = ['mat', 'por', 'qui', 'bio', 'fis', 'his', 'geo', 'ing', 'fs'];
const COD: Record<string, string> = { mat: 'M01', bio: 'B01', his: 'H01' };
/** mat com 20 erros de 2 dias atrás; bio com 4 de 2 dias e 1 de 5 dias; his com 2 de ontem */
const AGORA = new Date(2026, 11, 30, 15).getTime();
const FILAS: Record<string, number[]> = { mat: Array(20).fill(3), bio: [3, 3, 3, 3, 6], his: [2, 2] };
const linhas = (m: string): LinhaIndice[] => (FILAS[m] || []).map((_, i) => [`${m}${i}`, `${COD[m]}.1`, 3, 0, 'nac']);
const errou = (dias: number) => ({ tent: [{ letra: 'B' as Letra, ok: false, ts: AGORA - dias * DIA, seg: 60 }] });
const estado = (meta = 98): Estado => ({ ...estadoVazio(), perfil: { nome: 'Ana', email: 'a@a', provasAlvo: ['enem'], meta, criadoEm: 1 },
  materias: Object.fromEntries(Object.entries(FILAS).map(([m, l]) => [m, { ...estadoMateriaVazio(), q: Object.fromEntries(l.map((d, i) => [`${m}${i}`, errou(d)])) }])) });
const leves = () => MATS.map((m) => montaLeve(m, linhas(m)));

describe('sessão da revisão de hoje', () => {
  it('as que venceram há mais tempo entram primeiro; no mesmo dia, uma de cada matéria por vez', () => {
    const l = sessaoDoDia(leves(), estado(), AGORA, SEM_AGENDA, null, 9);
    // bio4 venceu 3 dias antes das outras; depois mat e bio se alternam; his (de ontem) não cabe nas 9
    expect(l.map((x) => x.id)).toEqual(['bio4', 'mat0', 'bio0', 'mat1', 'bio1', 'mat2', 'bio2', 'mat3', 'bio3']);
  });
  it('sem tamanho, a fila inteira, com todas as matérias', () => {
    const l = sessaoDoDia(leves(), estado(), AGORA, SEM_AGENDA, null);
    expect(l).toHaveLength(27);
    expect(new Set(l.slice(0, 3).map((x) => x.m)).size).toBe(3);
  });
  it('alterna na ordem em que as matérias aparecem', () => {
    expect(alternaMaterias([{ m: 'mat', k: 1 }, { m: 'mat', k: 2 }, { m: 'bio', k: 3 }] as { m: MateriaId; k: number }[]).map((x) => x.k)).toEqual([1, 3, 2]);
  });
  it('fica guardada na aba (recarregar a página não muda a sessão)', () => {
    guardaSessao([{ m: 'mat', id: 'x' }]);
    expect(JSON.parse(sessionStorage.getItem('aprendice.revisaoDoDia')!)).toEqual([{ m: 'mat', id: 'x' }]);
    expect(sessaoAberta()).toEqual([{ m: 'mat', id: 'x' }]);
  });
});

describe('a questão aberta pela Revisão de hoje', () => {
  let raiz: Root | null = null, el: HTMLElement;
  const onde = { atual: '' };
  const Onde = () => { const l = useLocation(); onde.atual = l.pathname + l.search; return null; };
  const espera = async (f: () => boolean) => { for (let i = 0; i < 80 && !f(); i++) await act(async () => { await new Promise((r) => setTimeout(r, 10)); }); expect(f()).toBe(true); };
  const cont = () => el.querySelector('.t-cont')?.textContent || '';

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: AGORA });
    sessionStorage.clear(); localStorage.clear();
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    Element.prototype.scrollIntoView = () => {}; // o jsdom não tem
    vi.stubGlobal('fetch', (url: string) => {
      const u = String(url).replace(/^.*conteudo\//, '');
      const m = u.split('/')[0];
      const corpo = u === 'indice-inicio.json' ? { v: 1, m: Object.fromEntries(MATS.map((x) => [x, linhas(x)])) }
        : u.endsWith('/banco.json') ? linhas(m).map(([id, sub]) => ({ id, escola: 'ENEM', ano: '2023', n: '1', banca: 'Inep', fase: '', enun: id, alts: { A: 'a', B: 'b' }, gab: 'A', modulo: COD[m], sub, dif: 3, degrau: 0, conceito: '', pista: '', url: '', origem: 'prova', figura: false, rg: 'nac', transcricao: { enun: [{ a: 'e', t: id }], alts: { A: 'a', B: 'b' } } }))
        : u.endsWith('/materia.json') ? { modulos: [], areas: [], flash: [], flashImg: [], essencial: { abc: [], completar: [] } } : null;
      return Promise.resolve({ ok: !!corpo, json: () => Promise.resolve(corpo) });
    });
    substituiSemMarcar(estado());
    el = document.createElement('div'); document.body.appendChild(el);
  });
  afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.unstubAllGlobals(); vi.useRealTimers(); });
  const abre = (rota: string) => act(() => { raiz = createRoot(el); raiz.render(createElement(MemoryRouter, { initialEntries: ['/', rota] }, createElement(Onde), createElement(Routes, null,
    createElement(Route, { path: '/', element: createElement('p', null, 'inicio') }), createElement(Route, { path: '/inicio/revisar', element: createElement(RevisarHoje) }), createElement(Route, { path: '/m/:m/q/:id', element: createElement(QuestaoTela) })))); });
  const tecla = (key: string) => act(async () => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); });

  it('mostra a posição e o total da sessão do dia, passa de matéria sem voltar ao Início e termina nela', async () => {
    abre('/inicio/revisar?seguir=&n=3');
    await espera(() => cont() === '1 de 3');
    expect(onde.atual).toMatch(/^\/m\/bio\/q\/bio4\?ctx=revisao/);
    const barra = () => (el.querySelector('.q-barq .p i') as HTMLElement).style.width;
    expect(parseFloat(barra())).toBeCloseTo(100 / 3, 1);
    const vistas: string[] = [];
    for (const k of [2, 3]) {
      vistas.push(onde.atual.split('/')[2]);
      await tecla('a'); await tecla('Enter'); await tecla('ArrowRight');
      expect(el.textContent).not.toContain('Questão não encontrada');
      await espera(() => cont() === `${k} de 3`);
    }
    vistas.push(onde.atual.split('/')[2]);
    expect(vistas).toEqual(['bio', 'mat', 'bio']);
    expect(parseFloat(barra())).toBe(100);
    expect([...el.querySelectorAll('button')].some((b) => /Próxima questão/.test(b.textContent || ''))).toBe(false);
    await tecla('a'); await tecla('Enter'); await tecla('ArrowRight');
    await espera(() => onde.atual === '/');
  });

  it('o endereço puro (botão do resultado do simulado) abre a mesma sessão que o Início promete', async () => {
    abre('/inicio/revisar');
    await espera(() => cont() === '1 de 14'); // meta de 98 por semana: 14 por dia
  });

  it('endereço de uma questão sem a sessão aberta (outra aba, histórico) monta a de hoje, e não a fila inteira', async () => {
    guardaSessao([]);
    abre(enderecoDaRevisao({ m: 'mat', id: 'mat7' }));
    await espera(() => !!cont());
    expect(cont()).toBe('1 de 14'); // a fila tem 27
  });
  it('o endereço antigo, que dizia de quantas questões era a sessão, continua valendo', async () => {
    guardaSessao([]);
    abre('/m/mat/q/mat7?ctx=revisao&seguir=&n=5');
    await espera(() => cont() === '1 de 5');
  });

  const corrigida = () => [...el.querySelectorAll('.alts .alt')].map((x) => (/certa/.test(x.className) ? 'certa' : /errada/.test(x.className) ? 'errada' : ''));
  const anterior = () => act(async () => { (el.querySelector('.q-ant') as HTMLElement).click(); });
  it('"Questão anterior" e F5 reabrem corrigida a que o aluno acabou de responder, sem outra tentativa', async () => {
    abre('/inicio/revisar?seguir=&n=3');
    await espera(() => cont() === '1 de 3');
    await tecla('b'); await tecla('Enter'); await tecla('ArrowRight');
    await espera(() => cont() === '2 de 3');
    expect(corrigida()).toEqual(['', '']); // a seguinte abre em branco
    await tecla('a'); await tecla('Enter');
    await anterior();
    await espera(() => cont() === '1 de 3');
    expect(corrigida()).toEqual(['certa', 'errada']);
    expect(el.textContent).not.toContain('Confirmar resposta');
    // F5: a tela é montada de novo no mesmo endereço, com o que ficou na aba
    act(() => raiz?.unmount());
    abre(onde.atual);
    await espera(() => cont() === '1 de 3' && corrigida()[0] === 'certa');
    expect(JSON.parse(sessionStorage.getItem('aprendice.revisaoDoDia')!).map((x: { letra?: string }) => x.letra)).toEqual(['B', 'A', undefined]);
    await tecla('ArrowRight');
    await espera(() => cont() === '2 de 3' && corrigida()[0] === 'certa');
    expect(pegaEstado().materias.bio!.q.bio4.tent).toHaveLength(2); // o erro antigo e a resposta de hoje
  });
  it('a questão respondida antes, no conteúdo, abre em branco na revisão', async () => {
    marcaRespondida('bio4', 'B');
    abre('/inicio/revisar?seguir=&n=3');
    await espera(() => cont() === '1 de 3');
    expect(corrigida()).toEqual(['', '']);
    expect(el.textContent).toContain('Confirmar resposta');
  });
  it('na revisão de uma matéria ("Revise seus erros"), "Questão anterior" também reabre corrigida', async () => {
    abre('/m/mat/q/mat0?ctx=revisao');
    await espera(() => cont() === '1 de 20');
    await tecla('b'); await tecla('Enter'); await tecla('ArrowRight');
    await espera(() => cont() === '2 de 20');
    await tecla('a'); await tecla('Enter');
    await anterior();
    await espera(() => cont() === '1 de 20');
    expect(corrigida()).toEqual(['certa', 'errada']);
    expect(pegaEstado().materias.mat!.q.mat0.tent).toHaveLength(2);
  });
});

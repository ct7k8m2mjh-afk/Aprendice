// Enter na questão respondida (defeito de 30/12/2026: com a correção na parte 1 e o botão "Ver a resolução" à vista, o Enter
// pulava a resolução inteira). Enter faz o que o botão principal da correção faz: passa as partes, e só na última vai à
// próxima questão; também depois de confirmar com o mouse, e nunca com a tecla segurada.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QuestaoTela } from '../telas/Questao';
import { pegaEstado } from '../estado/loja';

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
let onde = '';
function Onde() { onde = useLocation().pathname; return null; }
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
  sessionStorage.clear();
});
afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

async function abre() {
  const el = document.createElement('div');
  document.body.appendChild(el);
  raiz = createRoot(el);
  await act(async () => { raiz!.render(createElement(MemoryRouter, { initialEntries: ['/m/mat/q/PQ1'] }, createElement(Onde), createElement(Routes, null, createElement(Route, { path: '/m/:m/q/:id', element: createElement(QuestaoTela) })))); });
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

describe('Enter na correção passa as partes antes da próxima questão', () => {
  it('pelo teclado: parte por parte, sem gravar resposta de novo', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    // sem medidas (jsdom), cada bloco da correção é uma parte: por que eu errei, resposta, resolução animada, as outras
    expect([t.parte(), t.botao()]).toEqual(['Parte 1 de 4', 'Ver a resposta']);
    t.tecla('Enter'); // logo depois de confirmar: não pula nada
    expect(t.parte()).toBe('Parte 1 de 4');
    relogio += 1500;
    t.tecla('Enter');
    expect([onde, t.parte(), t.botao()]).toEqual(['/m/mat/q/PQ1', 'Parte 2 de 4', 'Ver a resolução']);
    t.tecla('Enter', true); t.tecla('Enter', true); // tecla segurada
    expect(t.parte()).toBe('Parte 2 de 4');
    t.tecla('Enter');
    expect([onde, t.parte(), t.botao()]).toEqual(['/m/mat/q/PQ1', 'Parte 3 de 4', 'Continuar']);
    t.tecla('Enter');
    expect([onde, t.parte(), t.botao()]).toEqual(['/m/mat/q/PQ1', 'Parte 4 de 4', 'Próxima questão']);
    t.tecla('Enter');
    expect(onde).toBe('/m/mat/q/PQ2');
    expect(pegaEstado().materias.mat!.q.PQ1.tent.length).toBe(1);
  });
  it('ir à Teoria e voltar não recomeça a correção: ela fica na parte em que estava (30/12/2026)', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    relogio += 1500;
    t.tecla('Enter'); t.tecla('Enter');
    expect(t.parte()).toBe('Parte 3 de 4');
    const animada = t.el.querySelector('.ra');
    const aba = (n: string) => act(() => { [...t.el.querySelectorAll<HTMLElement>('[role="tab"]')].find((x) => x.textContent === n)!.click(); });
    aba('Teoria');
    expect(t.el.querySelector('.resolucao')!.hasAttribute('hidden')).toBe(true);
    aba('Resolução');
    expect([t.parte(), t.el.querySelector('.resolucao')!.hasAttribute('hidden')]).toEqual(['Parte 3 de 4', false]);
    expect(t.el.querySelector('.ra')).toBe(animada); // a mesma animação, não outra do zero
  });
  it('as bolinhas são um controle só: as setas passam as partes, sem ir à próxima questão (31/12/2026)', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    const fila = t.el.querySelector<HTMLElement>('.pg-fila')!;
    expect([fila.getAttribute('role'), fila.getAttribute('aria-valuenow'), fila.getAttribute('aria-valuemax'), t.el.querySelectorAll('.pg-ponto').length]).toEqual(['slider', '1', '4', 4]);
    fila.focus();
    t.tecla('ArrowRight'); t.tecla('ArrowRight');
    expect([onde, t.parte()]).toEqual(['/m/mat/q/PQ1', 'Parte 3 de 4']);
    t.tecla('End'); t.tecla('ArrowRight'); // na última não há para onde ir
    expect([onde, t.parte()]).toEqual(['/m/mat/q/PQ1', 'Parte 4 de 4']);
    t.tecla('Home'); t.tecla('ArrowLeft');
    expect([onde, t.parte()]).toEqual(['/m/mat/q/PQ1', 'Parte 1 de 4']);
  });
  it('confirmando com o mouse, o foco não fica em "Próxima questão" e o Enter mostra a resolução', async () => {
    const t = await abre();
    act(() => { (t.el.querySelectorAll('[role="radio"]')[0] as HTMLElement).click(); });
    const conf = t.el.querySelector<HTMLButtonElement>('.btn-conf')!;
    conf.focus();
    act(() => conf.click());
    await espera();
    relogio += 1500;
    t.tecla('Enter');
    expect([onde, t.parte()]).toEqual(['/m/mat/q/PQ1', 'Parte 2 de 4']);
  });
  // achados do revisor, 30/12/2026
  it('com a Teoria ou a Fonte aberta, Enter volta à resolução em vez de ir à próxima questão', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    relogio += 1500;
    for (const nome of ['Teoria', 'Fonte']) {
      const aba = [...t.el.querySelectorAll<HTMLElement>('.q-lado button')].find((b) => b.textContent?.trim() === nome)!;
      act(() => aba.click());
      expect(t.parte(), nome).toBe('');
      t.tecla('Enter'); // o foco está na página (o aluno clicou no texto), não na aba
      expect([onde, t.parte()], nome).toEqual(['/m/mat/q/PQ1', 'Parte 1 de 4']);
    }
    t.tecla('Enter');
    expect([onde, t.parte()]).toEqual(['/m/mat/q/PQ1', 'Parte 2 de 4']);
  });
  it('também com o foco na aba, como fica para quem a abriu com o mouse', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    relogio += 1500;
    const aba = [...t.el.querySelectorAll<HTMLElement>('.q-lado [role="tab"]')].find((b) => b.textContent?.trim() === 'Teoria')!;
    act(() => { aba.click(); aba.focus(); });
    t.tecla('Enter');
    expect([onde, t.parte()]).toEqual(['/m/mat/q/PQ1', 'Parte 1 de 4']);
  });
  it('fechada a Teoria com Enter, o Enter seguinte segue em frente, em vez de abrir a Teoria de novo', async () => {
    const t = await abre(), quadro = () => act(() => new Promise<void>((r) => { requestAnimationFrame(() => r()); }));
    const teoria = () => [...t.el.querySelectorAll<HTMLElement>('.q-lado [role="tab"]')].find((b) => b.textContent?.trim() === 'Teoria')!;
    t.tecla('B');
    act(() => { teoria().click(); teoria().focus(); });
    t.tecla('Enter'); await quadro(); t.tecla('Enter'); await espera(); await quadro();
    expect(pegaEstado().materias.mat!.q.PQ1.tent.at(-1)!.letra).toBe('B'); // antes, a resposta nunca era confirmada
    relogio += 1500;
    act(() => { teoria().click(); teoria().focus(); });
    t.tecla('Enter'); await quadro();
    expect(t.parte()).toMatch(/^Parte 1/);
    t.tecla('Enter');
    expect([teoria().getAttribute('aria-selected'), t.parte()]).toEqual(['false', expect.stringMatching(/^Parte 2/)]);
  });
  it('clicou num botão da barra com o mouse e respondeu pelo teclado: a letra solta o botão, e o Enter confirma (01/01/2027)', async () => {
    const t = await abre(), quadro = () => act(() => new Promise<void>((r) => { requestAnimationFrame(() => r()); }));
    const cheia = [...t.el.querySelectorAll<HTMLElement>('button')].find((b) => /^Tela cheia/.test(b.textContent?.trim() || b.getAttribute('aria-label') || ''))!;
    act(() => { cheia.focus(); cheia.click(); });
    act(() => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'D', shiftKey: true, bubbles: true, cancelable: true })); }); await quadro();
    expect(document.activeElement).toBe(cheia); // riscar não muda o foco
    t.tecla('A'); await quadro(); t.tecla('B'); await quadro();
    expect(document.activeElement).toBe(document.body); // como quem não clicou antes: nenhum anel de foco, nem na letra anterior
    t.tecla('Enter'); await espera();
    expect(pegaEstado().materias.mat!.q.PQ1.tent.at(-1)!.letra).toBe('B'); // antes, o Enter saía da tela cheia e a resposta nunca era confirmada
  });
  it('com o foco numa alternativa, a letra leva o foco junto: o anel não fica na letra anterior', async () => {
    const t = await abre(), quadro = () => act(() => new Promise<void>((r) => { requestAnimationFrame(() => r()); }));
    const radio = (i: number) => t.el.querySelectorAll<HTMLElement>('.q-resp [role="radio"]')[i];
    act(() => radio(0).focus());
    t.tecla('C'); await quadro();
    expect([document.activeElement, radio(2).getAttribute('aria-checked')]).toEqual([radio(2), 'true']);
  });
  it('clique duplo em "Confirmar" não pula a correção: o segundo clique cai no botão que nasce no mesmo lugar', async () => {
    const t = await abre();
    act(() => { (t.el.querySelectorAll('[role="radio"]')[0] as HTMLElement).click(); });
    act(() => t.el.querySelector<HTMLButtonElement>('.btn-conf')!.click());
    relogio += 120;
    // o navegador conta os cliques: o segundo de um clique duplo chega com detail 2, mesmo que o botão embaixo dele já seja outro
    const clica = (b: HTMLElement, detail: number) => act(() => { b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail })); });
    const proxima = () => t.el.querySelector<HTMLElement>('.q-cartao .btn-conf')!;
    clica([...t.el.querySelectorAll<HTMLElement>('.pg-pe .btn')].pop()!, 2);
    clica(proxima(), 2);
    expect([onde, t.parte()]).toEqual(['/m/mat/q/PQ1', 'Parte 1 de 4']);
    clica(proxima(), 1); // um clique novo, mesmo rápido, vale
    expect(onde).toBe('/m/mat/q/PQ2');
  });
  it('Enter segurado com o foco no botão do painel, ou no da próxima questão, não passa nada', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    relogio += 1500;
    const doPainel = () => [...t.el.querySelectorAll<HTMLElement>('.pg-pe .btn')].pop()!;
    const segura = () => { for (let i = 0; i < 6; i++) t.tecla('Enter', true); };
    act(() => { doPainel().focus(); doPainel().click(); });
    expect(t.parte()).toBe('Parte 2 de 4');
    doPainel().focus(); segura();
    expect([onde, t.parte()]).toEqual(['/m/mat/q/PQ1', 'Parte 2 de 4']);
    t.tecla('Enter'); // um toque passa uma parte, também pelo botão
    expect(t.parte()).toBe('Parte 3 de 4');
    act(() => doPainel().click());
    expect([t.parte(), t.botao()]).toEqual(['Parte 4 de 4', 'Próxima questão']);
    doPainel().focus(); segura();
    t.el.querySelector<HTMLElement>('.q-cartao .btn-conf')!.focus(); segura();
    expect(onde).toBe('/m/mat/q/PQ1');
  });
});

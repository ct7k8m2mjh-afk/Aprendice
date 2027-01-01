// "Errou? Tente mais uma vez", com o pedido do dono de 31/12/2026 ("apenas UMA vez, depois a questao entra como errada e fica salva como erros para o
// usuario rever"): uma tentativa a mais, só uma, e o primeiro erro é o que fica guardado, acerte ou não a segunda.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QuestaoTela } from '../telas/Questao';
import { pegaEstado, substituiSemMarcar, zera } from '../estado/loja';
import { esqueceVisita } from '../logica/historico';
import { estadoVazio } from '../estado/tipos';
import { resumoErros } from '../logica/resumoErros';
import type { MateriaCarregada, MateriaRevisao } from '../dados/conteudo';
import { desempenhoPorNivel, pontosFracos } from '../logica/nivel';
import { atividadeRecente, questoesVencidas, respostasPorDia, resumoMateria } from '../logica/estatisticas';
import { desempenhoPeriodo } from '../logica/inicio';
import { emNDias } from '../logica/revisao';
import { guardaSessao } from '../logica/revisaoDoDia';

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

async function abre(ctx = '') {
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
  const parte = () => el.querySelector('.resolucao:not([hidden]) .pg-pontos .sr')?.textContent ?? '';
  const botao = () => [...el.querySelectorAll<HTMLElement>('.pg-pe .btn')].pop()?.textContent?.trim();
  return { el, tecla, parte, botao };
}

describe('uma tentativa a mais, só uma', () => {
  const tent = () => pegaEstado().materias.mat?.q.PQ1?.tent;
  const SALVA = 'Conta como errada e fica em Revise seus erros';
  const titulo = (el: HTMLElement) => el.querySelector('#res-tit')!.textContent!.replace(/\u00a0/g, ' ');
  const vivas = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('.alts .alt')].filter((b) => !b.disabled).map((b) => b.textContent!.trim()[0]);

  it('errou a primeira: dica, a letra riscada e nenhuma resposta à vista', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    expect(t.el.querySelector('.sc-tit')!.textContent).toBe('Não é a A. Última tentativa.');
    expect(t.el.querySelector('.sc-dica')!.textContent).toContain('Junte as duas parcelas.');
    expect([vivas(t.el), t.el.querySelector('.resolucao'), t.el.querySelector('.certa')]).toEqual([['B', 'C', 'D', 'E'], null, null]);
    expect(tent()).toMatchObject([{ letra: 'A', ok: false }]);
  });
  it('clique duplo em "Confirmar": o segundo clique cai numa letra da última tentativa e não a marca; um clique novo marca', async () => {
    const t = await abre(), clica = (e: Element, detail: number) => act(() => { e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail })); });
    t.tecla('A'); clica(t.el.querySelector('.btn-conf')!, 1);
    relogio += 120;
    const d = () => t.el.querySelectorAll<HTMLElement>('.alts .alt')[3];
    clica(d(), 2);
    expect([t.el.querySelector('.sc-tit') !== null, d().getAttribute('aria-checked')]).toEqual([true, 'false']);
    clica([...t.el.querySelectorAll('button')].find((b) => b.textContent === 'Ver a resposta')!, 2);
    expect(t.el.querySelector('.resolucao')).toBeNull();
    clica(d(), 1);
    expect(d().getAttribute('aria-checked')).toBe('true');
  });
  it('confirmou com o foco no botão: o foco vai para o aviso, e o Tab segue dali para as letras', async () => {
    const t = await abre();
    t.tecla('A'); act(() => t.el.querySelector<HTMLElement>('.btn-conf')!.focus()); t.tecla('Enter'); await espera(30);
    expect(document.activeElement).toBe(t.el.querySelector('.sc'));
    expect(t.el.querySelector('.sc')!.getAttribute('tabindex')).toBe('-1');
  });
  it('confirmou com o foco na letra, que se apaga: o foco também vai para o aviso, e o Tab não cai em "Ver a resposta" (01/01/2027)', async () => {
    const t = await abre();
    act(() => t.el.querySelector<HTMLElement>('.alts .alt')!.focus()); t.tecla('A'); t.tecla('Enter'); await espera(30);
    expect(t.el.querySelector('.sc-tit')).not.toBeNull();
    expect(document.activeElement).toBe(t.el.querySelector('.sc'));
  });
  it('zerar o progresso esquece a visita: a questão abre em branco, e não como guardada nos erros (01/01/2027)', async () => {
    let t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera();
    act(() => { zera(); esqueceVisita(); guardaSessao([]); raiz?.unmount(); }); document.body.innerHTML = '';
    t = await abre();
    expect([vivas(t.el).length, t.el.querySelector('#res-tit')]).toEqual([5, null]);
  });
  it('dica longa que rola: o Tab para no aviso, para as setas rolarem', async () => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(300); vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
    const t = await abre(); t.tecla('A'); t.tecla('Enter'); await espera();
    expect(t.el.querySelector('.sc')!.getAttribute('tabindex')).toBe('0');
    expect(t.el.querySelector('.sc')!.classList.contains('tem-mais')).toBe(true); // a sombra diz que há mais embaixo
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
  it.each([['C'], ['B']])('a segunda (%s) conta como errada uma vez, e não duas, em todo lugar que conta', async (letra) => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera(); relogio += 1500;
    t.tecla(letra); t.tecla('Enter'); await espera();
    const e = pegaEstado(), m = e.materias.mat!, banco = [q('PQ1', 1), q('PQ2', 2)] as never[];
    const mc = { banco, porId: new Map([['PQ1', banco[0]], ['PQ2', banco[1]]]), porSub: new Map([['M14.1', banco]]), retiradas: new Map(), conteudo: { flash: [], flashImg: [] } } as unknown as MateriaCarregada;
    // nível: uma feita, nenhuma certa
    expect(desempenhoPorNivel(banco, m)[0]).toMatchObject({ feitas: 1, certas: 0, acerto: 0 });
    // "onde você mais erra" (fala a partir de 3 feitas no nível): com outros dois erros, 0% de acerto, e não um terço
    const tres = [...banco, q('PQ3', 2)] as never[], erro = { tent: [{ letra: 'A' as const, ok: false, ts: relogio, seg: 5 }] };
    expect(pontosFracos([{ ref: 'M14.1', qs: tres }], { ...m, q: { ...m.q, PQ2: erro, PQ3: erro } })).toEqual([{ ref: 'M14.1', nivel: 'basico', feitas: 3, acerto: 0 }]);
    // a matéria, o período, a meta da semana e a última atividade
    expect(resumoMateria(mc, m, relogio)).toMatchObject({ feitas: 1, acertos: 0, tentativas: 1, acertoTentativas: 0 });
    expect(desempenhoPeriodo(e, 7, relogio)).toEqual([{ m: 'mat', resolvidas: 1, acertos: 0 }]);
    expect([...respostasPorDia(e).values()]).toEqual([1]);
    expect(atividadeRecente(e)).toMatchObject([{ id: 'PQ1', ok: false }]);
    // revisão espaçada: volta amanhã, e não hoje
    expect([questoesVencidas(mc, m, relogio), questoesVencidas(mc, m, emNDias(relogio, 1) + 1000).map((x) => x.id)]).toEqual([[], ['PQ1']]);
  });
  it('a correção leva até "Revise seus erros"', async () => {
    const t = await abre();
    t.tecla('A'); t.tecla('Enter'); await espera(); relogio += 1500;
    t.tecla('C'); t.tecla('Enter'); await espera();
    expect(t.el.querySelector('.sc-erros')!.getAttribute('href')).toBe('/m/mat');
  });
  it('trocar de aba ou pausar, antes ou depois da segunda, não abre outra tentativa', async () => {
    const t = await abre(), aba = (n: string) => act(async () => { [...t.el.querySelectorAll<HTMLElement>('[role="tab"]')].find((x) => x.textContent!.includes(n))!.click(); });
    t.tecla('A'); t.tecla('Enter'); await espera(); relogio += 1500;
    for (const n of ['Teoria', 'Fonte', 'Responder']) await aba(n);
    t.tecla('P'); await espera(); t.tecla('P'); await espera();
    expect([vivas(t.el), t.el.querySelector('.sc-tit')!.textContent]).toEqual([['B', 'C', 'D', 'E'], 'Não é a A. Última tentativa.']);
    t.tecla('A'); expect(t.el.querySelector('.alt.sel')).toBeNull(); // a letra que já foi não responde
    t.tecla('C'); t.tecla('Enter'); await espera(); relogio += 1500;
    for (const n of ['Teoria', 'Fonte', 'Resolução']) await aba(n);
    t.tecla('P'); t.tecla('B'); await espera();
    expect([vivas(t.el), titulo(t.el)]).toEqual([[], 'Você marcou A e depois C. A resposta correta é B.']);
    expect(tent()).toHaveLength(1);
  });
  it.each([
    ['', '', 'Você marcou A. A resposta correta é B.'], ['', 'C', 'Você marcou A e depois C. A resposta correta é B.'], ['', 'B', 'Agora sim: é a B.'],
    ['?ctx=revisao', '', 'Você marcou A. A resposta correta é B.'], ['?ctx=revisao', 'C', 'Você marcou A e depois C. A resposta correta é B.'], ['?ctx=revisao', 'B', 'Agora sim: é a B.'],
  ])('recarregar ou voltar (%s, segunda "%s") reabre a mesma correção, sem outra tentativa', async (ctx, segunda, diz) => {
    let t = await abre(ctx);
    t.tecla('A'); t.tecla('Enter'); await espera();
    if (segunda) { relogio += 1500; t.tecla(segunda); t.tecla('Enter'); await espera(); }
    act(() => raiz?.unmount()); document.body.innerHTML = '';
    t = await abre(ctx);
    expect([vivas(t.el), t.el.querySelector('.sc-tit'), titulo(t.el)]).toEqual([[], null, diz]);
    expect(t.el.querySelector('.res-cab')!.textContent).toContain(SALVA);
    relogio += 1500; t.tecla('C'); await espera();
    expect(tent()).toMatchObject([{ letra: 'A', ok: false }]);
    expect(tent()).toHaveLength(1);
  });
  it('a Revisão de hoje e a da matéria são a mesma revisão: respondida numa, abre corrigida na outra', async () => {
    guardaSessao([{ m: 'mat', id: 'PQ1' }, { m: 'mat', id: 'PQ2' }]);
    const hoje = '?ctx=revisao&seguir=', materia = '?ctx=revisao', troca = async (ctx: string) => { act(() => raiz?.unmount()); document.body.innerHTML = ''; return abre(ctx); };
    let t = await abre(materia);
    t.tecla('A'); t.tecla('Enter'); await espera(); relogio += 1500; t.tecla('B'); t.tecla('Enter'); await espera();
    t = await troca(hoje); expect([vivas(t.el), titulo(t.el)]).toEqual([[], 'Agora sim: é a B.']);
    // e no outro sentido, no dia seguinte
    relogio += 86400000; guardaSessao([{ m: 'mat', id: 'PQ1' }]);
    t = await troca(hoje); expect(vivas(t.el)).toHaveLength(5);
    t.tecla('C'); t.tecla('Enter'); await espera();
    t = await troca(materia); expect([vivas(t.el), titulo(t.el)]).toEqual([[], 'Você marcou C. A resposta correta é B.']);
    expect(tent()!.map((x) => x.letra)).toEqual(['A', 'C']);
  });
  it('quem acerta de primeira não vê nada disso', async () => {
    const t = await abre();
    t.tecla('B'); t.tecla('Enter'); await espera();
    expect(titulo(t.el)).toBe('Você acertou');
    expect(t.el.textContent).not.toContain('Conta como errada');
    expect(tent()).toMatchObject([{ letra: 'B', ok: true }]);
  });
});

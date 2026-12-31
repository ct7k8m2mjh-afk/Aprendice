// "Resposta antes da hora" (varredura de 31/12/2026): nada na tela pode entregar a resposta de uma questão que o aluno ainda não respondeu.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, createElement, useLayoutEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { QuestaoTela } from '../telas/Questao';
import { opcoesFormula } from '../logica/cicloRevisao';
import { semPares, seRespondem } from '../logica/rodadaTreino';
import type { TemaRevisao } from '../dados/revisao';
import { exemploDaQuestao } from '../logica/exemploDaQuestao';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const q = (id: string, dif: number) => ({ id, escola: 'ENEM', ano: '2021', n: '1', banca: 'Inep', fase: '', enun: 'Quanto é 1 + 1?', alts: { A: '1', B: '2', C: '3', D: '4', E: '5' }, gab: id === 'PQ2' ? 'C' : 'B',
  modulo: 'M14', sub: 'M14.1', dif, degrau: 0, conceito: '', pista: '', url: '', origem: 'prova', figura: false, rg: 'nac' });
const res = { antes: [], passos: [{ faz: 'Some.', conta: '1 + 1 = 2', porque: '' }, { faz: 'Compare com as alternativas.', conta: '', porque: '' }], resposta: 'Alternativa B: 2.', erradas: { A: 'Esqueceu uma parcela.', C: 'Somou uma a mais.' }, armadilha: 'Parar antes da soma.' };
const ARQ: [RegExp, unknown][] = [
  [/mat\/banco\.json/, [q('PQ1', 1), q('PQ2', 2)]],
  [/mat\/materia\.json/, { id: 'mat', modulos: [{ id: 'M14', nome: 'Estatística', subs: [{ id: 'M14.1', nome: 'Médias' }], cartoes: [] }], areas: [], glossario: [], dic: [], flash: [], flashImg: [], essencial: { abc: [], completar: [] }, alias: {} }],
  [/mat\/res\/M14\.1\.json/, { PQ1: res, PQ2: res }],
];

let raiz: Root | null = null;
let vai: (para: string) => void = () => {};
/** o que está na tela no primeiro desenho de cada endereço, antes de qualquer efeito: é o que o aluno vê primeiro */
const primeiro: Record<string, string> = {};
function Espia() { const p = useLocation().pathname; vai = useNavigate(); useLayoutEffect(() => { primeiro[p] = document.body.innerHTML; }, [p]); return null; }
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


describe('a questão nova nunca nasce corrigida', () => {
  it('depois de responder uma, a seguinte já aparece em branco no primeiro desenho; voltar reabre a primeira corrigida', async () => {
    const el = document.createElement('div'); document.body.appendChild(el); raiz = createRoot(el);
    await act(async () => { raiz!.render(createElement(MemoryRouter, { initialEntries: ['/m/mat/q/PQ1'] }, createElement(Routes, null, createElement(Route, { path: '/m/:m/q/:id', element: createElement(QuestaoTela) })), createElement(Espia))); });
    await espera(20);
    const tecla = (key: string) => act(() => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); });
    tecla('A'); tecla('Enter'); await espera();
    expect(el.querySelectorAll('.alt.certa, .alt.errada')).toHaveLength(2);
    act(() => vai('/m/mat/q/PQ2?ctx=escada')); await espera(5);
    const d = document.createElement('div'); d.innerHTML = primeiro['/m/mat/q/PQ2'];
    expect(d.querySelectorAll('.alt').length).toBeGreaterThan(1);
    expect(d.querySelector('.alt.certa, .alt.errada, .alt.marcada, .resolucao')).toBeNull();
    expect(d.textContent).not.toMatch(/resposta correta|Você marcou|Você acertou|Médias/);
    act(() => vai('/m/mat/q/PQ1?ctx=escada')); await espera(5);
    expect(el.querySelectorAll('.alt.certa, .alt.errada')).toHaveLength(2);
  });
  it('o tempo Total soma só o que se levou respondendo, sem a leitura da correção', async () => {
    const el = document.createElement('div'); document.body.appendChild(el); raiz = createRoot(el);
    await act(async () => { raiz!.render(createElement(MemoryRouter, { initialEntries: ['/m/mat/q/PQ1'] }, createElement(Routes, null, createElement(Route, { path: '/m/:m/q/:id', element: createElement(QuestaoTela) })), createElement(Espia))); });
    await espera(20);
    const tecla = (key: string) => act(() => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); });
    relogio += 3000; tecla('A'); tecla('Enter'); await espera();
    relogio += 10000; act(() => vai('/m/mat/q/PQ2?ctx=escada')); await espera(5);
    relogio += 1000; await espera(600); // o relógio da tela anda de meio em meio segundo
    expect(el.querySelector('.crono-tot')!.textContent).toMatch(/0:04$/);
  });
  it('nenhuma tela zera a correção num efeito, que roda depois de a questão nova ser pintada', () => {
    for (const f of ['Questao', 'SimuladoExec', 'RevisaoSlides', 'Treino']) {
      const s = readFileSync(join(__dirname, '..', 'telas', f + '.tsx'), 'utf-8');
      for (const m of s.matchAll(/use(?:Layout)?Effect\(\(\) => \{([\s\S]*?)\}, \[/g)) expect(/setRevelado\(|setEscolha\((?:dada|r\?|feita)/.test(m[1]), `${f}: ${m[1].slice(0, 80)}`).toBe(false);
    }
  });
});

describe('aba Teoria: o exemplo que é a própria questão espera a resposta', () => {
  const Q = { escola: 'Unesp', ano: '2024', enun: 'Leia: “devemos dizê-las, mesmo que nos custem\namigos, a vida ou o sono”. A oração destacada exprime', alts: { A: 'causa.', B: 'condição.', C: 'concessão.' } };
  it('trecho citado que está no enunciado, ou a prova da questão', () => {
    expect(exemploDaQuestao('Real: “**mesmo que** nos custem amigos, a vida ou o sono”: **concessão**.', Q)).toBe(true);
    expect(exemploDaQuestao('Real: “soldado” e “exército” (Unesp 2024): parte e todo.', Q)).toBe(true);
    expect(exemploDaQuestao('Real: “mesmo que nos custem amigos...” → concessão.', Q)).toBe(true);
  });
  it('a escola do banco com o nome comprido', () => {
    expect(exemploDaQuestao('Real: trecho que confirma (Fernando Gabeira, Santa Casa 2018).', { ...Q, escola: 'Santa Casa (FCMSCSP)', ano: '2018' })).toBe(true);
    expect(exemploDaQuestao('Real: “veria” (Einstein 2023).', { ...Q, escola: 'Albert Einstein', ano: '2023' })).toBe(true);
  });
  it('exemplo de outra frase continua à vista', () => {
    expect(exemploDaQuestao('Criado: “Vou, mesmo que chova.” Concessão.', Q)).toBe(false);
    expect(exemploDaQuestao('Real: “a vida” é sujeito (Unesp 2023).', Q)).toBe(false);
    expect(exemploDaQuestao(undefined, Q)).toBe(false);
  });
});

describe('Treino geral: um item da rodada não responde outro', () => {
  const p = (texto: string, resp: string) => ({ texto, resp });
  it('mesma resposta, ou a resposta de um no enunciado do outro', () => {
    expect(seRespondem(p('Como se chama o método de Sócrates de fazer parir ideias?', 'Maiêutica'), p('O ofício da mãe, parteira, deu nome à ___', 'maieutica'))).toBe(true);
    expect(seRespondem(p('Que etapa da respiração ocorre no citosol?', 'Glicólise'), p('A quebra da glicose ocorre no ___', 'citosol'))).toBe(true);
    expect(seRespondem(p('Que cruzamento usa um homozigoto recessivo?', 'Cruzamento-teste'), p('Cruza-se com um homozigoto ___', 'recessivo'))).toBe(true);
    expect(seRespondem(p('Vasos que levam sangue do coração?', 'Artérias'), p('A ___ pulmonar leva sangue venoso', 'artéria'))).toBe(true);
  });
  it('número, sigla curta e pedaço de palavra não contam', () => {
    expect(seRespondem(p('Quantos vértices tem o octaedro?', '6'), p('O cubo tem 6 faces e ___ arestas', '12'))).toBe(false);
    expect(seRespondem(p('Que molécula guarda o código genético?', 'DNA'), p('O DNA fica no ___', 'núcleo'))).toBe(false);
    expect(seRespondem(p('Que processo gera gametas?', 'Meiose'), p('A mitose gera células ___', 'iguais'))).toBe(false);
  });
  it('pula os pares, mas a rodada nunca encolhe', () => {
    const f = [p('a ___', 'osmose'), p('b ___', 'mitose'), p('c ___', 'meiose')];
    expect(semPares(f, 2, (x) => x, [p('Passagem de água pela membrana?', 'Osmose')]).map((x) => x.resp)).toEqual(['mitose', 'meiose']);
    expect(semPares(f, 3, (x) => x, [p('Passagem de água pela membrana?', 'Osmose')]).map((x) => x.resp)).toEqual(['mitose', 'meiose', 'osmose']);
  });
});

describe('revisão em slides: a fórmula certa não tem lugar fixo', () => {
  it('em 300 slides, nenhuma posição passa de 45%, e a ordem é a mesma toda vez que o slide abre', () => {
    const slides: Record<string, { tipo: string; formula: string }[]> = {};
    for (let a = 0; a < 60; a++) slides[`F${String(a % 12 + 1).padStart(2, '0')}.${a % 5 + 1}${a}`] = Array.from({ length: 5 }, (_, k) => ({ tipo: 'formula', formula: `x_{${a}} = ${k + 2}y + ${a}` }));
    const t = { slides } as unknown as TemaRevisao, n = [0, 0, 0];
    for (const sub of Object.keys(slides)) for (let k = 0; k < 5; k++) { const o = opcoesFormula(t, sub, k); n[o.certa]++; expect(o.opcoes[o.certa]).toBe(slides[sub][k].formula); expect(opcoesFormula(t, sub, k)).toEqual(o); }
    for (const x of n) expect(x / 300).toBeLessThan(0.45);
  });
});

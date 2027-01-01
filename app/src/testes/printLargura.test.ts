// O tamanho da imagem da questão no computador (31/12/2026, defeitos achados na entrega das letras ao lado da imagem): recarregar ou voltar a uma questão
// respondida mostra a imagem igual, o que estava à vista antes da resposta continua, uma questão não herda nada da outra e o clique duplo em "Próxima
// questão" não age na questão nova. O jsdom não desenha: as medidas vêm de uma tela de mentira, com as mesmas peças da de verdade.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const q = (id: string, dif: number, dim: [number, number], enun = '') => ({ id, escola: 'ENEM', ano: '2021', n: '1', banca: 'Inep', fase: '', enun, alts: { A: '', B: '', C: '', D: '', E: '' }, gab: 'B', dim,
  modulo: 'M14', sub: 'M14.1', dif, degrau: 0, conceito: '', pista: '', url: '', origem: 'prova', figura: true, rg: 'nac' });
const res = { antes: [], passos: [{ faz: 'Some.', conta: '1 + 1 = 2', porque: '' }], resposta: 'Alternativa B: 2.', erradas: { A: 'Esqueceu uma parcela.' }, armadilha: '' };
const ARQ: [RegExp, unknown][] = [
  [/mat\/banco\.json/, [q('PQ1', 1, [700, 560]), q('PQ2', 2, [700, 900]), q('PQ3', 3, [700, 560], 'Qual é a média das notas do grupo?'), q('PQ4', 4, [700, 640]), q('PQ5', 5, [700, 740]), q('PQ6', 6, [700, 608])]],
  [/mat\/materia\.json/, { id: 'mat', modulos: [{ id: 'M14', nome: 'Estatística', subs: [{ id: 'M14.1', nome: 'Médias' }], cartoes: [] }], areas: [], glossario: [], dic: [], flash: [], flashImg: [], essencial: { abc: [], completar: [] }, nome: 'Matemática' }],
  [/mat\/res\/M14\.1\.json/, { PQ1: res, PQ2: res, PQ3: res, PQ4: res, PQ5: res, PQ6: res }],
];
const COL = 580, TOPO = 180, FIM = 640, PE = 43, RESP = 80, VER = 44;
let raiz: Root | null = null, onde = '', chegou = true, linha = 0, barra = 0, umaColuna = false;
function Onde() { onde = useLocation().pathname; return null; }
const espera = (ms = 0) => act(() => new Promise<void>((r) => { setTimeout(r, ms); }));
const largura = (pr: Element) => parseFloat(pr.closest<HTMLElement>('.q-cartao')!.style.getPropertyValue('--q-pw')) || COL;
const altura = (pr: Element) => { const i = pr.querySelector('img')!; return (largura(pr) * Number(i.getAttribute('height'))) / Number(i.getAttribute('width')); };
/** onde cada peça termina, na tela de mentira */
function fundo(e: Element): number {
  const pr = document.querySelector('.q-print')!, img = TOPO + altura(pr);
  if (e.matches('.q-cartao')) return FIM;
  if (e.matches('.q-print-img')) return img;
  if (e.matches('.q-print-pe, .q-print')) return img + PE;
  if (e.matches('.q-ver-txt')) return img + PE + VER;
  return 0;
}
beforeEach(() => {
  vi.stubGlobal('fetch', (u: string) => { const a = ARQ.find(([r]) => r.test(String(u))); return Promise.resolve({ ok: !!a, json: () => Promise.resolve(a ? structuredClone(a[1]) : {}) }); });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal('innerWidth', 1366); vi.stubGlobal('innerHeight', 657);
  Element.prototype.scrollIntoView = () => {};
  const original = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation((e: Element, p?: string | null) => new Proxy(original(e, p), { get: (t, k) => {
    if (k === 'gridTemplateColumns' && e.classList.contains('q-grade')) return umaColuna ? '620px' : '620px 400px';
    if ((k === 'paddingLeft' || k === 'paddingRight') && e.classList.contains('q-cartao')) return '20px';
    const v = Reflect.get(t, k); return typeof v === 'function' ? v.bind(t) : v;
  } }));
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) { return this.classList.contains('q-cartao') ? COL + 40 - (this.querySelector('.q-resp') ? barra : 0) : 0; });
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return this.classList.contains('q-cartao') ? COL + 42 : 0; });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return this.classList.contains('q-print-pe') ? PE : this.classList.contains('q-resp') ? (umaColuna ? (this.closest('.respondida') ? 158 : 138) : RESP) : this.classList.contains('q-ver-txt') ? VER : 0; });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) { return { top: this.matches('.q-print') ? TOPO : 0, bottom: document.querySelector('.q-print') ? fundo(this) : 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} } as DOMRect; });
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockImplementation(() => chegou);
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockImplementation(function (this: HTMLImageElement) { return chegou ? Number(this.getAttribute('width')) || 700 : 0; });
  vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockImplementation(function (this: HTMLImageElement) { return chegou ? Number(this.getAttribute('height')) || 700 : 0; });
  // `linha`: a distância entre as linhas do print (0: não dá para medir); enquanto a imagem não chega, a escala da letra não se sabe
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => (!linha ? null : { drawImage() {}, getImageData: (_x: number, _y: number, W: number, H: number) => {
    const data = new Uint8ClampedArray(W * H * 4).fill(255);
    for (let y = 0; y < H; y++) if (y % linha < linha / 2) data.fill(0, y * W * 4, (y + 1) * W * 4);
    return { data };
  } })) as never);
  sessionStorage.clear(); chegou = true; linha = 0; barra = 0; umaColuna = false;
});
afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

/** `f5`: a página de novo, sem nada na memória (só o que fica guardado na aba) */
async function abre(id = 'PQ1', f5 = false) {
  act(() => raiz?.unmount()); document.body.innerHTML = '';
  if (f5) vi.resetModules();
  const { QuestaoTela } = await import('../telas/Questao');
  const el = document.body.appendChild(document.createElement('div'));
  raiz = createRoot(el);
  await act(async () => { raiz!.render(createElement(MemoryRouter, { initialEntries: ['/m/mat/q/' + id] }, createElement(Onde), createElement(Routes, null, createElement(Route, { path: '/m/:m/q/:id', element: createElement(QuestaoTela) })))); });
  await espera(20);
  const tecla = (key: string) => act(() => { (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); });
  const pr = () => el.querySelector<HTMLElement>('.q-print')!;
  const clica = (alvo: Element, detail = 1) => act(() => { alvo.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail, clientX: 500, clientY: 600 })); });
  const proxima = () => [...el.querySelectorAll('.q-cartao .btn-conf')].find((b) => /Próxima/.test(b.textContent || ''))!;
  return { el, tecla, pr, clica, proxima };
}

describe('tamanho da imagem da questão', () => {
  it('a imagem não encolhe para mostrar a "Fonte": quando a linha da resposta só ocupa o lugar do pé, ela fica do mesmo tamanho', async () => {
    const t = await abre(), antes = largura(t.pr());
    expect(fundo(t.el.querySelector('.q-print-pe')!)).toBeLessThanOrEqual(FIM);
    t.tecla('a'); t.tecla('Enter'); await espera(400);
    expect(t.el.querySelector('.q-cartao .q-resp')).toBeTruthy();
    expect(largura(t.pr())).toBe(antes);
    expect(fundo(t.el.querySelector('.q-print-img')!)).toBeLessThanOrEqual(FIM - RESP + 2);
  });
  // a escala de leitura destas imagens é 700 px: o piso de 55% são 385
  it('legível primeiro: "Ver em texto" e a fonte ficam para rolar antes de a letra passar de 55% da escala de leitura para baixo', async () => {
    const t = await abre('PQ3'), ver = () => fundo(t.el.querySelector('.q-ver-txt')!);
    expect(ver()).toBeLessThanOrEqual(FIM);
    t.tecla('a'); t.tecla('Enter'); await espera(400);
    expect(largura(t.pr())).toBeGreaterThanOrEqual(385);
    expect(fundo(t.el.querySelector('.q-print-img')!)).toBeLessThanOrEqual(FIM - RESP + 2);
    expect(ver()).toBeGreaterThan(FIM - RESP);
  });
  it('legível primeiro: se com o pé não cabe a 55%, a questão aparece inteira e a "Fonte" fica para rolar', async () => {
    const t = await abre('PQ4'), antes = largura(t.pr());
    expect(fundo(t.el.querySelector('.q-print-pe')!)).toBeLessThanOrEqual(FIM);
    t.tecla('a'); t.tecla('Enter'); await espera(400);
    expect(largura(t.pr())).toBeLessThan(antes);
    expect(largura(t.pr())).toBeGreaterThanOrEqual(385);
    expect(fundo(t.el.querySelector('.q-print-img')!)).toBeLessThanOrEqual(FIM - RESP + 2);
    expect(fundo(t.el.querySelector('.q-print-pe')!)).toBeGreaterThan(FIM - RESP);
  });
  it('legível primeiro: se nem a questão cabe a 55%, a imagem não muda de tamanho e o cartão rola', async () => {
    const t = await abre('PQ5'), antes = largura(t.pr());
    expect(fundo(t.el.querySelector('.q-print-img')!)).toBeLessThanOrEqual(FIM);
    t.tecla('a'); t.tecla('Enter'); await espera(400);
    expect(t.el.querySelector('.q-cartao .q-resp')).toBeTruthy();
    expect(largura(t.pr())).toBe(antes);
    expect(largura((await abre('PQ5', true)).pr())).toBe(antes);   // e continua igual ao recarregar
  });
  it('a barra de rolagem que aparece com a resposta não muda a conta: a questão continua inteira, com movimento, e recarregar mantém a largura', async () => {
    barra = 10;
    const t = await abre('PQ4', true); t.tecla('a'); t.tecla('Enter'); await espera(20);
    expect(t.el.querySelector('.q-cartao')!.classList.contains('cede')).toBe(true);
    await espera(400);
    const w = largura(t.pr());
    expect(fundo(t.el.querySelector('.q-print-img')!)).toBeLessThanOrEqual(FIM - RESP + 2);
    expect(largura((await abre('PQ4', true)).pr())).toBe(w);
  });
  it('em uma coluna, a linha das letras cresce depois da resposta, e recarregar ou voltar mantém o tamanho em que o aluno deixou a imagem', async () => {
    umaColuna = true;
    const t = await abre('PQ6', true);
    expect(t.el.querySelector('.q-fixa')).toBeNull();
    t.tecla('a'); t.tecla('Enter'); await espera(100);
    act(() => { dispatchEvent(new Event('resize')); });   // o cartão cresceu: no navegador, quem avisa é o ResizeObserver
    const w = largura(t.pr());
    expect(w).toBeLessThan(COL);
    expect(largura((await abre('PQ6', true)).pr())).toBe(w);
  });
  it('recarregar a questão respondida mostra a imagem do mesmo tamanho, mesmo antes de ela chegar', async () => {
    linha = 40;
    const t = await abre('PQ2', true); t.tecla('a'); t.tecla('Enter'); await espera(400);
    const w = largura(t.pr());
    chegou = false;
    const f5 = await abre('PQ2', true);
    expect(f5.el.querySelector('.respondida')).toBeTruthy();
    expect(largura(f5.pr())).toBe(w);
    chegou = true; act(() => { f5.pr().querySelector('img')!.dispatchEvent(new Event('load')); });
    expect(largura(f5.pr())).toBe(w);
    expect(f5.el.querySelector('.q-cartao')!.classList.contains('cede')).toBe(false); // sem movimento
  });
  it('a questão abre do mesmo tamanho em toda carga, com a imagem na memória do navegador ou ainda a caminho', async () => {
    linha = 20;   // pelo palpite ela caberia inteira; pela medida, falta pouco: a imagem que chegava depois ficava presa ao palpite
    const w = largura((await abre('PQ4', true)).pr());
    sessionStorage.clear(); chegou = false;
    const t = await abre('PQ4', true);
    chegou = true; act(() => { t.pr().querySelector('img')!.dispatchEvent(new Event('load')); });
    expect(largura(t.pr())).toBe(w);
  });
  it('ir e voltar: cada questão com o tamanho dela, e a nova não herda o respiro tirado da anterior', async () => {
    const t = await abre(); t.tecla('a'); t.tecla('Enter'); await espera(400);
    const w = largura(t.pr());
    t.pr().classList.add('sem-respiro');
    t.clica(t.proxima()); await espera(20);
    expect(onde).toBe('/m/mat/q/PQ2');
    expect(t.pr().classList.contains('sem-respiro')).toBe(false);
    expect(largura(t.pr())).not.toBe(w);
    t.tecla('a'); t.tecla('Enter'); await espera(700);
    t.clica(t.el.querySelector('.q-ant')!); await espera(20);
    expect(onde).toBe('/m/mat/q/PQ1');
    expect(largura(t.pr())).toBe(w);
  });
});

describe('clique duplo em "Próxima questão"', () => {
  it('o segundo clique, no mesmo lugar, não amplia a imagem nem abre a fonte da questão nova; o clique seguinte vale', async () => {
    const t = await abre(); t.tecla('a'); t.tecla('Enter'); await espera(1000);
    t.clica(t.proxima()); await espera(20);
    expect(onde).toBe('/m/mat/q/PQ2');
    t.clica(t.el.querySelector('.q-print-img')!, 2);
    expect(document.querySelector('.lupa')).toBeNull();
    await espera(700);
    t.clica(t.el.querySelector('.q-print-img')!);
    expect(document.querySelector('.lupa')).toBeTruthy();
  });
});

// Chaves temporárias de proposta do flashcard (logica/proposta.ts): des=2d, lay=a|b|c (só com des=2d) e carta=<id>. Sem a
// chave nada muda; as chaves que viraram padrão em 18/12/2026 (cor, anel, pilha, menu, aviso, letra, prox) não são mais lidas; a rodada
// com carta começa pelo cartão pedido; a caneta que revela o desenho 2D cobre o desenho inteiro; com lay, o cartão leva o
// texto centralizado e o desenho no lugar da opção (embaixo, ao lado ou no canto), e a faixa encolhe do jeito de cada uma.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { lePropostaDe } from '../logica/proposta';
import { montaRodadaFlash } from '../logica/sessaoFlash';
import { caminhoPena } from '../ui/Desenho2D';
import { ajustaFaixa, FlashcardView } from '../ui/Cartoes';
import { DESENHOS_2D } from '../dados/ilustracoesFlash';
import { atualiza } from '../estado/loja';
import { estadoMateriaVazio } from '../estado/tipos';
import type { Flashcard } from '../dados/tipos';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('chaves de proposta', () => {
  it('lê do hash inteiro e da busca', () => {
    expect(lePropostaDe('#/flashcards?m=mat&des=2d&carta=mat-d001')).toEqual({ des: '2d', carta: 'mat-d001' });
    expect(lePropostaDe('?des=2d')).toEqual({ des: '2d' });
    expect(lePropostaDe('carta=mat-d001&des=2d')).toEqual({ des: '2d', carta: 'mat-d001' });
  });
  it('o botão da seta desenhada virou padrão (18/12/2026): prox não é mais lida, com nenhum valor', () => {
    for (const x of ['a', 'b', 'c', 'd']) expect(lePropostaDe('#/flashcards?prox=' + x)).toEqual({});
    expect(lePropostaDe('#/flashcards?des=2d&prox=d&carta=mat-d001')).toEqual({ des: '2d', carta: 'mat-d001' });
  });
  it('as chaves que viraram padrão em 18/12/2026 não são mais lidas', () => {
    expect(lePropostaDe('#/flashcards?letra=tom&des=2d&prox=d')).toEqual({ des: '2d' });
    expect(lePropostaDe('#/flashcards?letra=tom')).toEqual({});
    expect(lePropostaDe('#/flashcards?cor=materia&pilha=sem&menu=b&aviso=a&anel=sem')).toEqual({});
    expect(lePropostaDe('#/flashcards?carta=fs-d005').carta).toBe('fs-d005');
  });
  it('sem chave ou com valor fora da lista: nada', () => {
    expect(lePropostaDe('#/flashcards?m=mat')).toEqual({});
    expect(lePropostaDe('#/flashcards')).toEqual({});
    expect(lePropostaDe('')).toEqual({});
    expect(lePropostaDe(undefined)).toEqual({});
    expect(lePropostaDe('#/x?des=3d&prox=e&carta=<b>')).toEqual({});
  });
  it('carta abre a rodada; sem ela, a ordem de sempre', () => {
    const mats = [{ m: 'mat' as const, cartoes: [{ id: 'mat-a', peso: 3 }, { id: 'mat-b', peso: 2 }, { id: 'mat-d001', peso: 1 }], flash: {} }];
    expect(montaRodadaFlash(mats, 20, Date.now(), undefined).map((x) => x.id)).toEqual(['mat-a', 'mat-b', 'mat-d001']);
    expect(montaRodadaFlash(mats, 20, Date.now(), 'mat-d001').map((x) => x.id)).toEqual(['mat-d001', 'mat-a', 'mat-b']);
    expect(montaRodadaFlash(mats, 2, Date.now(), 'mat-d001').map((x) => x.id)).toEqual(['mat-d001', 'mat-a']);
    expect(montaRodadaFlash(mats, 20, Date.now(), 'bio-x').map((x) => x.id)).toEqual(['mat-a', 'mat-b', 'mat-d001']);
  });
});

describe('a caneta que revela o desenho', () => {
  const zigue = (d: string) => d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  it('sempre a mesma para o mesmo desenho, outra para outro', () => {
    expect(caminhoPena(1400, 602, 'mat-d001')).toEqual(caminhoPena(1400, 602, 'mat-d001'));
    expect(caminhoPena(1400, 602, 'mat-d001').d).not.toBe(caminhoPena(1400, 602, 'bio-d004').d);
  });
  it('passa da esquerda à direita e volta, de cima para baixo, e as passadas se sobrepõem', () => {
    for (const [w, h] of [[1400, 602], [1385, 1112], [1400, 820], [1400, 1158], [600, 1400]]) {
      const p = caminhoPena(w, h, 'x');
      expect(p.passadas).toBeGreaterThanOrEqual(4);
      expect(p.passadas).toBeLessThanOrEqual(8);
      expect(p.d.startsWith('M')).toBe(true);
      expect(p.largura).toBeGreaterThan(h / p.passadas); // passadas mais largas que o espaço entre elas
      const n = zigue(p.d);
      const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
      expect(Math.min(...xs)).toBeLessThan(0);
      expect(Math.max(...xs)).toBeGreaterThan(w);
      // a primeira e a última passadas, com a metade da largura, cobrem o alto e o pé do desenho
      expect(ys[0] - p.largura / 2).toBeLessThan(0);
      expect(ys[ys.length - 1] + p.largura / 2).toBeGreaterThan(h);
    }
  });
});

describe('chave lay (o lugar do desenho e o texto centralizado; pedido do dono em 20/12/2026)', () => {
  it('lê a, b e c só junto com des=2d', () => {
    for (const x of ['a', 'b', 'c'] as const) {
      expect(lePropostaDe('#/flashcards?m=mat&des=2d&lay=' + x + '&carta=mat-d001')).toEqual({ des: '2d', lay: x, carta: 'mat-d001' });
      expect(lePropostaDe('lay=' + x + '&des=2d')).toEqual({ des: '2d', lay: x });
    }
  });
  it('sem des=2d, lay não é lida (nada muda no site)', () => {
    for (const x of ['a', 'b', 'c']) {
      expect(lePropostaDe('#/flashcards?lay=' + x)).toEqual({});
      expect(lePropostaDe('#/flashcards?des=3d&lay=' + x + '&carta=mat-d001')).toEqual({ carta: 'mat-d001' });
    }
  });
  it('valor fora da lista: só o des=2d (o desenho como estava)', () => {
    for (const x of ['d', 'A', '', 'ab', '1', '<b>']) expect(lePropostaDe('#/flashcards?des=2d&lay=' + encodeURIComponent(x))).toEqual({ des: '2d' });
    expect(lePropostaDe('#/flashcards?des=2d')).toEqual({ des: '2d' });
  });
});

describe('o cartão com lay na tela', () => {
  const cartao = (id: string, frente: string, verso: string): Flashcard => ({ id, mod: 'B02', sub: 'B02.1', frente, verso, essencial: [verso.toLowerCase()] });
  // bio-d004 tem desenho 2D; bio-t01 não (cartão sem desenho: só o texto, sem buraco)
  const LISO = cartao('bio-d004', 'Que organela guarda as enzimas que fazem a digestão intracelular?', 'Lisossomo');
  const SEM = cartao('bio-t01', 'Como se chama o rompimento da hemácia colocada em água destilada?', 'Hemólise');
  let raiz: Root | null = null;
  let el: HTMLDivElement;
  const hashAntes = location.hash;
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
    atualiza((e) => ({ ...e, materias: { ...e.materias, bio: estadoMateriaVazio() } }));
    el = document.createElement('div');
    document.body.appendChild(el);
    raiz = createRoot(el);
  });
  afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.unstubAllGlobals(); location.hash = hashAntes; });
  const abre = (hash: string, c: Flashcard) => {
    location.hash = hash;
    act(() => raiz!.render(createElement(MemoryRouter, null, createElement(FlashcardView, { m: 'bio', c, todos: [LISO, SEM], aoNotar: () => {} }))));
  };
  const naoSei = () => act(() => ([...el.querySelectorAll('button')].find((b) => b.textContent === 'Não sei') as HTMLButtonElement).click());
  const topo = () => [...el.querySelector('.fcard-topo')!.children].map((x) => (x.classList.contains('fcard-perg') ? 'perg' : x.classList.contains('fcard-faixa') ? 'desenho' : x.className));

  it('o cartão de teste tem desenho 2D (e o outro não)', () => {
    expect(DESENHOS_2D[LISO.id]).toBeTruthy();
    expect(DESENHOS_2D[SEM.id]).toBeUndefined();
  });
  it.each(['a', 'b', 'c'] as const)('lay=%s: a classe da opção e a pergunta antes do desenho (também para o leitor de tela)', (x) => {
    abre('#/flashcards?des=2d&lay=' + x, LISO);
    const art = el.querySelector('.fcard')!;
    expect(art.classList.contains('fcard-lay')).toBe(true);
    expect(art.classList.contains('fcard-lay-' + x)).toBe(true);
    expect(topo()).toEqual(['perg', 'desenho']);
    expect(el.querySelector('.fcard-perg')?.textContent).toBe(LISO.frente);
  });
  it('na correção: em "a" o desenho sai; em "b" e "c" fica a miniatura', () => {
    for (const [x, mini] of [['a', false], ['b', true], ['c', true]] as const) {
      abre('#/flashcards?des=2d&lay=' + x, LISO);
      naoSei();
      expect(el.querySelector('.fcard-ver')?.textContent).toBe('Você errou');
      expect(el.querySelector('.fcard-pal')?.textContent).toBe('Lisossomo');
      expect(!!el.querySelector('.fcard-mini'), x).toBe(mini);
      expect(el.querySelector('.fcard-px')).toBeTruthy(); // o botão da seta continua dentro do cartão
      act(() => raiz!.render(createElement('div')));
    }
  });
  it.each(['a', 'b', 'c'] as const)('lay=%s, cartão sem desenho: só a pergunta (sem faixa, sem buraco) e, na correção, sem miniatura', (x) => {
    abre('#/flashcards?des=2d&lay=' + x, SEM);
    expect(topo()).toEqual(['perg']);
    naoSei();
    expect(el.querySelector('.fcard-mini')).toBeNull();
  });
  it('sem lay (só des=2d), e lay sem des=2d: o cartão como estava', () => {
    abre('#/flashcards?des=2d', LISO);
    expect(el.querySelector('.fcard')!.className).not.toContain('fcard-lay');
    expect(topo()).toEqual(['desenho', 'perg']);
    act(() => raiz!.render(createElement('div')));
    abre('#/flashcards?lay=b', LISO);
    expect(el.querySelector('.fcard')!.className).not.toContain('fcard-lay');
    expect(el.querySelector('.fcard-2d')).toBeNull();
  });
});

describe('a faixa encolhe do jeito de cada lay (ajustaFaixa)', () => {
  // cartão de mentira, com as medidas postas à mão: a mesa passa 20 px do pé da janela (900)
  const monta = (lay: '' | 'b' | 'c', faixaH: number, pergH: number) => {
    const mesa = document.createElement('div');
    const art = document.createElement('article');
    art.className = 'fcard' + (lay ? ' fcard-lay fcard-lay-' + lay : '');
    const topo = document.createElement('div');
    topo.className = 'fcard-topo';
    topo.style.paddingTop = '144px'; topo.style.paddingBottom = '144px';
    const perg = document.createElement('h2'); perg.className = 'fcard-perg';
    const faixa = document.createElement('figure'); faixa.className = 'fcard-palco fcard-faixa';
    topo.append(perg, faixa); art.append(topo); mesa.append(art); document.body.append(mesa);
    Object.defineProperty(faixa, 'offsetHeight', { value: faixaH, configurable: true });
    Object.defineProperty(perg, 'offsetHeight', { value: pergH, configurable: true });
    mesa.getBoundingClientRect = () => ({ bottom: 920, top: 300, left: 0, right: 1000, width: 1000, height: 620, x: 0, y: 300, toJSON: () => ({}) }) as DOMRect;
    return { art, topo, faixa };
  };
  beforeEach(() => { vi.stubGlobal('innerHeight', 900); vi.stubGlobal('scrollY', 0); });
  afterEach(() => { document.body.innerHTML = ''; vi.unstubAllGlobals(); });

  it('sem lay e em "a": a faixa ganha um --fk menor, na proporção do que falta', () => {
    const { art, faixa } = monta('', 200, 100);
    ajustaFaixa(art);
    const fk = parseFloat(getComputedStyle(art).getPropertyValue('--fk')) || 1;
    expect(parseFloat(faixa.style.getPropertyValue('--fk'))).toBeCloseTo(fk * (180 / 200), 3);
  });
  it('"b": encolher o desenho só ganha o que ele tem a mais que a pergunta (se a pergunta é mais alta, nada)', () => {
    const alta = monta('b', 264, 300);
    ajustaFaixa(alta.art);
    expect(alta.faixa.style.getPropertyValue('--fk')).toBe('');
    document.body.innerHTML = '';
    const baixa = monta('b', 264, 254); // sobra 10 px: corta 10, não 20
    ajustaFaixa(baixa.art);
    const fk = parseFloat(getComputedStyle(baixa.art).getPropertyValue('--fk')) || 1;
    expect(parseFloat(baixa.faixa.style.getPropertyValue('--fk'))).toBeCloseTo(fk * (254 / 264), 3);
  });
  it('"c": o desenho está no canto; quem encolhe é a reserva em cima e embaixo da pergunta, com ele (--fcd), até a metade', () => {
    const { art, topo, faixa } = monta('c', 91, 100);
    ajustaFaixa(art);
    expect(faixa.style.getPropertyValue('--fk')).toBe('');
    expect(parseFloat(topo.style.getPropertyValue('--fcd'))).toBeCloseTo((288 - 20) / 288, 3);
    // falta enorme: nunca abaixo da metade
    art.parentElement!.getBoundingClientRect = () => ({ bottom: 1600 }) as DOMRect;
    ajustaFaixa(art);
    expect(topo.style.getPropertyValue('--fcd')).toBe('0.5');
  });
  it('cabe na janela: nada muda (e o que um ajuste anterior pôs sai)', () => {
    const { art, topo } = monta('c', 91, 100);
    topo.style.setProperty('--fcd', '0.7');
    art.parentElement!.getBoundingClientRect = () => ({ bottom: 880 }) as DOMRect;
    ajustaFaixa(art);
    expect(topo.style.getPropertyValue('--fcd')).toBe('');
  });
});

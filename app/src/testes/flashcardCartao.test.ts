// Cartão do flashcard aprovado pelo dono em 16/12/2026 (modelo "Camadas"): resposta de uma palavra; a correção dá
// "Você acertou", "Foi quase" ou "Você errou", aceita acento ou letra trocada (com aviso e a marca num tom da matéria), e o
// número certo com a unidade errada não vale "certo" (qui-p15 e qui-p17 do piloto de uma palavra). Também a ordem da
// rodada da aba Flashcards e um teste de render do cartão (Enter corrige, Próximo cartão, Curtiu).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { criaCorretor } from '../logica/correcao';
import { montaRodadaFlash, vencidosENovos } from '../logica/sessaoFlash';
import { FlashcardView, PalavraCerta, tamanhoPalavra } from '../ui/Cartoes';
import { atualiza, pegaEstado } from '../estado/loja';
import { estadoMateriaVazio } from '../estado/tipos';
import type { Flashcard } from '../dados/tipos';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const cartao = (id: string, frente: string, verso: string, extra: Partial<Flashcard> = {}): Flashcard =>
  ({ id, mod: 'B01', sub: 'B01.1', frente, verso, essencial: [verso.toLowerCase()], ...extra });
const HEMO = cartao('bio-t01', 'Como se chama o rompimento da hemácia colocada em água destilada?', 'Hemólise', { aceita: ['hemolise'], quase: ['lise'] });
const BOMBA = cartao('bio-t02', 'Que proteína da membrana leva Na⁺ para fora e K⁺ para dentro da célula, gastando ATP?', 'Bomba de sódio-potássio',
  { aceita: ['bomba de sodio-potassio', 'bomba de sodio e potassio', 'bomba de na/k', 'na+/k+-atpase'] });
const AUXINA = cartao('bio-t03', 'Que hormônio vegetal faz o caule se curvar em direção à luz?', 'Auxina', { aceita: ['auxinas'] });
const MITO = cartao('bio-t04', 'Qual a principal função da mitocôndria?', 'Produção de energia', { essencial: ['energia'], aceita: ['produção de ATP', 'ATP'], quase: ['respiração celular'] });
const BIO = [HEMO, BOMBA, AUXINA, MITO];
// os dois cartões de Química do piloto de uma palavra (fabrica_saida/conteudo/flash-1palavra-piloto/qui-final.json)
const P15 = cartao('qui-p15', 'Qual é a concentração, em g/L, de 50 mg de soluto em 5 mL de solução?', '10 g/L',
  { mod: 'Q05', sub: 'Q05.1', essencial: ['10 g/L'], aceita: ['10', '10 g/l', '10g/L', '10 g·L⁻¹', '10 g por litro'] });
const P17 = cartao('qui-p17', 'Qual é o pH de uma solução com [H⁺] = 1,0 × 10⁻⁴ mol/L, a 25 °C?', '4',
  { mod: 'Q08', sub: 'Q08.6', essencial: ['4'], aceita: ['pH 4', 'pH = 4', 'pH=4', '4,0', 'quatro'] });

describe('veredito do cartão de uma palavra', () => {
  const corr = criaCorretor(BIO, [], 'bio');
  it('certo, quase (campo quase) e errado', () => {
    expect(corr(AUXINA, 'Auxina').veredito).toBe('certo');
    expect(corr(AUXINA, 'auxinas').veredito).toBe('certo');
    expect(corr(HEMO, 'Lise').veredito).toBe('quase');
    expect(corr(MITO, 'respiração celular').veredito).toBe('quase');
    expect(corr(BOMBA, 'Difusão').veredito).toBe('errado');
    expect(corr(HEMO, 'plasmólise').veredito).toBe('errado');
  });
  it('o comentário é curto e nunca explica (a tela mostra só o resultado e a palavra certa)', () => {
    expect(corr(AUXINA, 'Auxina').comentario).toBe('Você acertou.');
    expect(corr(HEMO, 'Lise').comentario).toBe('Foi quase.');
    expect(corr(BOMBA, 'Difusão').comentario).toBe('Você errou.');
  });
});

describe('grafia tolerada: acento ou letra trocada contam como certo, com aviso e marca', () => {
  const corr = criaCorretor(BIO, [], 'bio');
  it('sem acento: "Faltou o acento." e o ó marcado no tom da matéria', () => {
    const r = corr(HEMO, 'hemolise');
    expect(r.veredito).toBe('certo');
    expect(r.grafia?.aviso).toBe('Faltou o acento.');
    expect(r.grafia?.marcas).toEqual([{ i: 3, n: 1, tipo: 'acento' }]);
  });
  it('letra trocada: "Erro de digitação." e só o s marcado no tom da matéria', () => {
    const r = corr(HEMO, 'Hemólize');
    expect(r.veredito).toBe('certo');
    expect(r.grafia?.aviso).toBe('Erro de digitação.');
    expect(r.grafia?.marcas).toEqual([{ i: 6, n: 1, tipo: 'trocou' }]);
  });
  it('a palavra certa sai com o trecho de cada marca no tom da matéria', () => {
    const el = document.createElement('p');
    const raiz = createRoot(el);
    act(() => raiz.render(createElement(PalavraCerta, { texto: 'Hemólise', grafia: corr(HEMO, 'hemolise').grafia })));
    expect(el.textContent).toBe('Hemólise');
    expect([...el.querySelectorAll('.fcard-gm')].map((x) => x.textContent)).toEqual(['ó']);
    act(() => raiz.unmount());
  });
  it('o tamanho da palavra certa segue o comprimento (resposta longa quebra em linhas)', () => {
    expect(tamanhoPalavra('Auxina')).toBe('g');
    expect(tamanhoPalavra('Eutrofização')).toBe('g');
    expect(tamanhoPalavra('Bomba de sódio-potássio')).toBe('p');
    expect(tamanhoPalavra('Ponto de compensação fótico')).toBe('pp');
    expect(tamanhoPalavra('A água entra na hemácia por osmose até a membrana romper.')).toBe('frase');
  });
});

describe('número certo com a unidade errada não vale certo (qui-p15, qui-p17)', () => {
  const corr = criaCorretor([P15, P17], [], 'qui');
  it.each(['10 g/L', '10', '10 g/l', '10g/L', '10 g por litro', 'a concentração é 10 g/L'])('qui-p15 "%s" = certo', (r) => {
    expect(corr(P15, r).veredito).toBe('certo');
  });
  it.each(['10 mg/L', '10 g/mL', '10 mg/mL', '10 mol/L'])('qui-p15 "%s" não é certo (a unidade está na pergunta, mas é outra)', (r) => {
    expect(corr(P15, r).veredito).not.toBe('certo');
  });
  it.each(['4', 'pH 4', 'pH = 4', '4,0', 'quatro'])('qui-p17 "%s" = certo', (r) => {
    expect(corr(P17, r).veredito).toBe('certo');
  });
  it.each(['4 mol/L', '4 °C'])('qui-p17 "%s" não é certo', (r) => {
    expect(corr(P17, r).veredito).not.toBe('certo');
  });
  it('cartão sem unidade na resposta continua aceitando a unidade da pergunta', () => {
    const c = cartao('qui-t9', 'Quantos mols de O₂ reagem com 2 mols de H₂?', '1', { mod: 'Q01', sub: 'Q01.1', essencial: ['1'] });
    expect(criaCorretor([c], [], 'qui')(c, '1 mol').veredito).toBe('certo');
  });
});

describe('rodada da aba Flashcards (a mesma agenda da sessão por matéria)', () => {
  const agora = 10_000;
  const venc = (vence: number) => ({ etapa: 0, vence, hist: [{ ts: 1, v: 'e' as const }] });
  it('vencidos primeiro (o que venceu antes), depois os novos de maior peso', () => {
    const l = vencidosENovos([{ id: 'a', peso: 1 }, { id: 'b', peso: 3 }, { id: 'c' }, { id: 'd' }], { c: venc(900), d: venc(100) }, agora);
    expect(l.venc.map((x) => x.id)).toEqual(['d', 'c']);
    expect(l.novos.map((x) => x.id)).toEqual(['b', 'a']);
  });
  it('junta as matérias: vencidos de todas pela data, depois os novos alternados, até n', () => {
    const r = montaRodadaFlash([
      { m: 'mat', cartoes: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }], flash: {} },
      { m: 'bio', cartoes: [{ id: 'b1' }, { id: 'b2' }, { id: 'b3' }], flash: { b3: venc(50) } },
      { m: 'qui', cartoes: [{ id: 'q1' }], flash: { q1: venc(10) } },
    ], 5, agora);
    expect(r).toEqual([{ m: 'qui', id: 'q1' }, { m: 'bio', id: 'b3' }, { m: 'mat', id: 'm1' }, { m: 'bio', id: 'b1' }, { m: 'mat', id: 'm2' }]);
  });
});

describe('o cartão na tela: Enter corrige, Próximo cartão e Curtiu', () => {
  let raiz: Root | null = null;
  let el: HTMLDivElement;
  const notas: [string, string][] = [];
  beforeEach(() => {
    notas.length = 0;
    // "reduzir movimento": o Próximo cartão vai direto (sem esperar a animação)
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
    atualiza((e) => ({ ...e, materias: { ...e.materias, bio: estadoMateriaVazio() } }));
    el = document.createElement('div');
    document.body.appendChild(el);
    raiz = createRoot(el);
    act(() => raiz!.render(createElement(MemoryRouter, null, createElement(FlashcardView, {
      m: 'bio', c: HEMO, todos: BIO, proximos: [{ m: 'qui' }, { m: 'mat' }], resto: 7, aoNotar: (n: string, o: string) => { notas.push([n, o]); },
    }))));
  });
  afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.unstubAllGlobals(); });
  const escreve = (t: string) => {
    const inp = el.querySelector<HTMLInputElement>('.fcard-linha')!;
    act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(inp, t); inp.dispatchEvent(new Event('input', { bubbles: true })); });
    act(() => { inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
  };
  const botao = (t: string) => [...el.querySelectorAll('button')].find((b) => b.textContent?.startsWith(t)) as HTMLButtonElement;
  // o botão do próximo: o círculo com a seta desenhada, dentro do cartão (padrão desde 18/12/2026; o botão escuro saiu)
  const seta = () => el.querySelector<HTMLButtonElement>('.fcard .fcard-px')!;

  it('frente: só a pergunta, o campo de uma linha, Corrigir e Não sei; a pilha diz o próximo', () => {
    expect(el.querySelector('.fcard-perg')?.textContent).toBe(HEMO.frente);
    expect(el.querySelector('input.fcard-linha')?.getAttribute('type')).toBe('text');
    expect(botao('Corrigir')).toBeTruthy();
    expect(botao('Não sei')).toBeTruthy();
    expect(el.querySelector('.fcard-prox')?.textContent).toContain('Próximo: Química');
    expect(el.querySelector('.fcard-prox')?.textContent).toContain('+7 cartões');
    expect(el.querySelector('.fcard-faixa img')).toBeTruthy(); // sem desenho: a arte da matéria, nunca faixa vazia
  });
  it('acento: "Você acertou", a palavra certa com o ó marcado, o aviso, sem "Revise"; Próximo grava Acertei', () => {
    escreve('hemolise');
    expect(el.querySelector('.fcard-ver')?.textContent).toBe('Você acertou');
    expect(el.querySelector('.fcard-pal')?.textContent).toBe('Hemólise');
    expect(el.querySelector('.fcard-gm')?.textContent).toBe('ó');
    expect(el.querySelector('.fcard-aviso')?.textContent).toBe('Faltou o acento.');
    expect(el.querySelector('.fcard-revise')).toBeNull();
    expect(el.textContent).not.toContain('A resposta certa é');
    expect(el.querySelector('[aria-live]')?.textContent).toContain('Você acertou. Faltou o acento. Resposta certa: Hemólise.');
    expect(seta().getAttribute('aria-label')).toBe('Próximo cartão');
    expect(seta().getAttribute('aria-keyshortcuts')).toBe('Enter');
    expect(el.querySelector('.fcard-seg, .fcard-pos')).toBeNull();
    expect(document.activeElement).toBe(seta());
    act(() => seta().click());
    expect(notas).toEqual([['a', 'local']]);
  });
  it('quase: "Foi quase", "Revise este conteúdo"; sem "Discordo da correção" (saiu, dono 17/12/2026); a tecla 3 não muda a nota', () => {
    escreve('Lise');
    expect(el.querySelector('.fcard-ver')?.textContent).toBe('Foi quase');
    expect(el.querySelector('.fcard-revise')?.getAttribute('href')).toBe('/m/bio/tema/B01?aba=revisao');
    expect(el.querySelector('.fcard-px + .fcard-pxv')?.textContent).toBe('Volta amanhã');
    expect(el.textContent).not.toContain('Discordo');
    expect(el.querySelector('.fcard-nota')).toBeNull();
    act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '3', bubbles: true, cancelable: true })); });
    act(() => seta().click());
    expect(notas).toEqual([['q', 'local']]);
  });
  it('Não sei: "Você errou" e volta hoje; Curtiu "Não" tira o cartão das próximas sessões', () => {
    act(() => botao('Não sei').click());
    expect(el.querySelector('.fcard-ver')?.textContent).toBe('Você errou');
    expect(el.querySelector('.fcard-px + .fcard-pxv')?.textContent).toBe('Volta hoje');
    act(() => botao('Não').click());
    expect(pegaEstado().materias.bio?.flg[HEMO.id]?.g).toBe(-1);
    act(() => seta().click());
    expect(notas).toEqual([['e', 'nao-sei']]);
  });
  it('Enter fora de botão, na correção, passa ao próximo (como o clique na seta); no Treino geral a seta se chama "Continuar"', () => {
    escreve('Auxina');
    expect(notas).toEqual([]);
    act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    expect(notas).toEqual([['e', 'local']]);
    act(() => raiz!.render(createElement(MemoryRouter, null, createElement(FlashcardView, {
      m: 'bio', c: AUXINA, todos: BIO, rotuloProximo: 'Continuar', aoNotar: () => {},
    }))));
    escreve('Auxina');
    expect(seta().getAttribute('aria-label')).toBe('Continuar');
    expect(el.querySelector('.fcard-prox')).toBeNull();
  });
});

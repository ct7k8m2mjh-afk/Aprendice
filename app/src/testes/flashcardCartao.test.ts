// Cartão do flashcard aprovado pelo dono em 16/12/2026 (modelo "Camadas"): resposta de uma palavra; a correção dá
// "Você acertou", "Foi quase" ou "Você errou", aceita acento ou letra trocada (com aviso e a marca num tom da matéria), e o
// número certo com a unidade errada não vale "certo" (qui-p15 e qui-p17 do piloto de uma palavra). Também a ordem da
// rodada da aba Flashcards, um teste de render do cartão (Enter corrige, Próximo cartão, Curtiu) e o lugar do desenho
// (opção A, aprovada pelo dono em 20/12/2026): embaixo da pergunta, também para o leitor de tela; na correção ele sai; a
// figura do cartão com imagem no mesmo lugar (faz parte da pergunta); cartão sem desenho, só a pergunta; a faixa encolhe
// quando a pergunta é longa (ajustaFaixa); e as linhas da pergunta equilibradas, sem palavra sozinha na última (quebrasEm).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { criaCorretor } from '../logica/correcao';
import { montaRodadaFlash, vencidosENovos } from '../logica/sessaoFlash';
import { ajustaFaixa, ajustaPergunta, FlashcardView, PalavraCerta, quebrasEm, tamanhoPalavra, type PalavraMedida } from '../ui/Cartoes';
import { DESENHOS_2D } from '../dados/ilustracoesFlash';
import { Desenho2D } from '../ui/Desenho2D';
import desenhos2d from '../dados/desenhos2d.json';
import { existsSync } from 'node:fs';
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
  /** o aluno olha a correção antes de seguir: até 600 ms depois dela, o segundo Enter (ou clique) não conta */
  let passou = 0;
  const espera = () => { passou += 700; };
  beforeEach(() => {
    notas.length = 0;
    const agora = performance.now.bind(performance);
    vi.spyOn(performance, 'now').mockImplementation(() => agora() + passou);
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
  afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.unstubAllGlobals(); vi.restoreAllMocks(); });
  const escreve = (t: string) => {
    const inp = el.querySelector<HTMLInputElement>('.fcard-linha')!;
    act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(inp, t); inp.dispatchEvent(new Event('input', { bubbles: true })); });
    act(() => { inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
  };
  const botao = (t: string) => [...el.querySelectorAll('button')].find((b) => b.textContent?.startsWith(t)) as HTMLButtonElement;
  // o botão do próximo: o círculo com a seta desenhada, dentro do cartão (padrão desde 18/12/2026; o botão escuro saiu)
  const seta = () => el.querySelector<HTMLButtonElement>('.fcard .fcard-px')!;

  it('frente: a pergunta e a caixa de resposta (campo, Enviar resposta, Pedir pista e Ver gabarito); a linha diz o próximo', () => {
    expect(el.querySelector('.fcard-perg')?.textContent).toBe(HEMO.frente);
    expect(el.querySelector('input.fcard-linha')?.getAttribute('type')).toBe('text');
    // a caixa de resposta do modelo do dono (aprovada em 22/12/2026, no lugar de Corrigir e Não sei)
    expect(el.querySelector('.fcard-caixa label')?.textContent).toBe('Sua resposta');
    expect(botao('Enviar resposta').getAttribute('aria-disabled')).toBe('true');
    expect(botao('Pedir pista')).toBeTruthy();
    expect(botao('Ver gabarito')).toBeTruthy();
    expect(botao('Corrigir')).toBeUndefined();
    expect(botao('Não sei')).toBeUndefined();
    expect(el.querySelector('.fcard-prox')?.textContent).toContain('Próximo: Química');
    expect(el.querySelector('.fcard-prox')?.textContent).toContain('+7 cartões');
    // as cartas em leque atrás do cartão: uma para cada próximo cartão (até 3), fora da leitura de tela
    expect(el.querySelectorAll('.fcard-leque[aria-hidden] .fcard-lq').length).toBe(2);
    expect(el.querySelector('.fcard')!.className).toMatch(/\bfcard-n\b/);
    expect(el.querySelector('.fcard-faixa')).toBeNull(); // cartão sem desenho: só a pergunta, sem faixa vazia nem a arte da matéria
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
    espera(); act(() => seta().click());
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
    espera(); act(() => seta().click());
    expect(notas).toEqual([['q', 'local']]);
  });
  it('Pedir pista: um traço por letra, sem escrever nada da resposta e sem corrigir; campo vazio não envia', () => {
    act(() => botao('Enviar resposta').click());
    expect(el.querySelector('.fcard-corr')).toBeNull();
    expect(el.querySelector('.fcard-forca')).toBeNull();
    act(() => botao('Pedir pista').click());
    expect(el.querySelectorAll('.fcard-forca i').length).toBe(8); // Hemólise
    expect(el.querySelector('.fcard-forca')?.textContent).toBe('');
    expect(el.querySelector('.fcard')!.className).toMatch(/\bfcard-com-pista\b/);
    // o botão diz que a pista foi usada; quem usa leitor de tela ouve a conta das letras; o foco volta ao campo
    const usada = botao('Pista usada');
    expect(usada.getAttribute('aria-disabled')).toBe('true');
    // clicar de novo (duplo clique) não tira o foco do campo nem refaz a pista
    act(() => { usada.focus(); usada.click(); });
    expect(el.querySelectorAll('.fcard-forca i').length).toBe(8);
    expect(el.querySelector('.fcard-caixa [role="status"]')?.textContent).toBe('Pista: a palavra tem 8 letras.');
    expect(document.activeElement).toBe(el.querySelector('.fcard-linha'));
    // a forca completa: o que o aluno digita aparece em cima dos traços, uma letra em cada
    const campo = el.querySelector<HTMLInputElement>('.fcard-linha')!;
    act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(campo, 'hemo'); campo.dispatchEvent(new Event('input', { bubbles: true })); });
    expect([...el.querySelectorAll('.fcard-forca i')].map((i) => i.textContent || '_').join('')).toBe('hemo____');
    // movimento reduzido: sem a cena da lâmpada, os traços já prontos
    expect(el.querySelector('.fcard-cena')).toBeNull();
    expect(el.querySelector('.fcard-corr')).toBeNull();
    expect(notas).toEqual([]);
  });
  it('Ver gabarito: "Você errou" e volta hoje; Curtiu "Não" tira o cartão das próximas sessões', () => {
    act(() => botao('Ver gabarito').click());
    expect(el.querySelector('.fcard-ver')?.textContent).toBe('Você errou');
    expect(el.querySelector('.fcard-px + .fcard-pxv')?.textContent).toBe('Volta hoje');
    act(() => botao('Não').click());
    expect(pegaEstado().materias.bio?.flg[HEMO.id]?.g).toBe(-1);
    espera(); act(() => seta().click());
    expect(notas).toEqual([['e', 'nao-sei']]);
  });
  it('dois Enter (ou cliques) colados: o segundo não pula a correção; depois de um instante, passa', () => {
    escreve('Auxina');
    act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    act(() => seta().click());
    expect(notas).toEqual([]);
    expect(el.querySelector('.fcard-ver')?.textContent).toBe('Você errou');
    espera(); act(() => seta().click());
    expect(notas).toEqual([['e', 'local']]);
  });
  it('Enter fora de botão, na correção, passa ao próximo (como o clique na seta); no Treino geral a seta se chama "Continuar"', () => {
    escreve('Auxina');
    expect(notas).toEqual([]);
    espera();
    act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    expect(notas).toEqual([['e', 'local']]);
    act(() => raiz!.render(createElement(MemoryRouter, null, createElement(FlashcardView, {
      m: 'bio', c: AUXINA, todos: BIO, rotuloProximo: 'Continuar', aoNotar: () => {},
    }))));
    escreve('Auxina');
    expect(seta().getAttribute('aria-label')).toBe('Continuar');
    expect(el.querySelector('.fcard-prox')).toBeNull();
    expect(el.querySelector('.fcard-leque')).toBeNull(); // sem próximos (treino geral), sem leque
    // na aba Flashcards a linha do próximo vai para a barra do pé da tela: o cartão não a mostra, mas o leque fica
    act(() => raiz!.render(createElement(MemoryRouter, null, createElement(FlashcardView, {
      m: 'bio', c: HEMO, todos: BIO, proximos: [{ m: 'qui' }], resto: 3, semLinha: true, aoNotar: () => {},
    }))));
    expect(el.querySelector('.fcard-prox')).toBeNull();
    expect(el.querySelectorAll('.fcard-lq').length).toBe(1);
  });
});

describe('o desenho embaixo da pergunta (opção A, padrão desde 20/12/2026)', () => {
  // bio-d004 tem desenho 2D; bio-t01 não; bio-i01 é cartão com imagem (a figura faz parte da pergunta)
  const LISO = cartao('bio-d004', 'Que organela guarda as enzimas que fazem a digestão intracelular?', 'Lisossomo');
  const SEM = cartao('bio-t01', 'Como se chama o rompimento da hemácia colocada em água destilada?', 'Hemólise');
  const FIG = cartao('bio-i01', 'Qual parte do encéfalo é indicada pelo número 1?', 'Cerebelo', { img: 'bio-i01.svg', credito: 'Servier Medical Art, CC BY 3.0', tipo: 'identificar' });
  let raiz: Root | null = null;
  let el: HTMLDivElement;
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
    atualiza((e) => ({ ...e, materias: { ...e.materias, bio: estadoMateriaVazio() } }));
    el = document.createElement('div');
    document.body.appendChild(el);
    raiz = createRoot(el);
  });
  afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.unstubAllGlobals(); });
  const abre = (c: Flashcard, hash = '') => {
    if (hash) location.hash = hash;
    act(() => raiz!.render(createElement(MemoryRouter, null, createElement(FlashcardView, { m: 'bio', c, todos: [LISO, SEM, FIG], aoNotar: () => {} }))));
  };
  const naoSei = () => act(() => ([...el.querySelectorAll('button')].find((b) => b.textContent === 'Ver gabarito') as HTMLButtonElement).click());
  const topo = () => [...el.querySelector('.fcard-topo')!.children].map((x) =>
    (x.classList.contains('fcard-perg') ? 'pergunta' : x.classList.contains('fcard-comfig') ? 'figura' : x.classList.contains('fcard-2d') ? 'desenho' : x.className));

  it('os desenhos 2D vêm de dados/desenhos2d.json, com texto alternativo e o WebP em public/ilustracoes/flash2d', () => {
    // os desenhos de todos os cartões (aprovados pelo dono em 21/12/2026): mais de 500, com os 4 primeiros (18/12/2026)
    expect(Object.keys(desenhos2d).length).toBeGreaterThan(500);
    for (const id of ['bio-d004', 'fis-d001', 'mat-d001', 'qui-d018']) expect(Object.keys(desenhos2d)).toContain(id);
    for (const [id, d] of Object.entries(DESENHOS_2D)) {
      expect(d.alt.length, id).toBeGreaterThan(20);
      expect(existsSync(`public/ilustracoes/flash2d/${id}.webp`), id).toBe(true);
    }
    expect(DESENHOS_2D[LISO.id]).toBeTruthy();
    expect(DESENHOS_2D[SEM.id]).toBeUndefined();
    expect(DESENHOS_2D[FIG.id]).toBeUndefined();
    // o caminho antigo do desenho (faixa com fundo, miniatura) saiu, com os arquivos dele
    expect(existsSync('public/ilustracoes/flash')).toBe(false);
  });
  it('o fio claro do tema escuro é cortado pela mesma mancha de onde nasce: nunca falta um pedaço da reta', () => {
    const t = renderToStaticMarkup(createElement(Desenho2D, { dados: { src: '/x.webp', w: 640, h: 420 }, anima: false }));
    const f = t.slice(t.indexOf('id="fcard-contorno"'), t.indexOf('</filter>'));
    // engorda "a" e tira "a"; medido nos 537 desenhos com ferramentas/visual/fio-flashcards.py (antes, 474 tinham falha)
    expect(f).toMatch(/<feMorphology in="a" operator="dilate"[^>]*result="d"/);
    expect(f).toMatch(/<feComposite in="d" in2="a" operator="out"/);
    // borda suave, e não corte seco: numa reta no meio de um ponto da tela, o fio não pula de linha
    expect(f).toMatch(/result="a"><feFuncA type="linear"/);
  });
  it('frente: a pergunta e, depois dela, o desenho (a mesma ordem para o leitor de tela); sem classe de proposta', () => {
    abre(LISO);
    expect(topo()).toEqual(['pergunta', 'desenho']);
    expect(el.querySelector('.fcard-perg')?.textContent).toBe(LISO.frente);
    expect(el.querySelector('.fcard')!.className).not.toMatch(/fcard-lay/);
    // nada do caminho antigo: fundo, brilho, mancha, sombra, arte da matéria
    expect(el.querySelector('.fcard-brilho, .fcard-mancha, .fcard-motivo, .fcard-sombra, .fcard-des, .fcard-arte, .fcard-palco')).toBeNull();
  });
  it('a chave antiga des=2d&lay=b não muda nada: o cartão segue a opção A', () => {
    const antes = location.hash;
    abre(LISO, '#/flashcards?des=2d&lay=b');
    expect(topo()).toEqual(['pergunta', 'desenho']);
    expect(el.querySelector('.fcard')!.className).not.toMatch(/fcard-lay/);
    location.hash = antes;
  });
  it('correção: o desenho continua no quadro (dono, 22/12/2026), ao lado da palavra certa e do botão da seta', () => {
    abre(LISO);
    naoSei();
    expect(el.querySelector('.fcard-ver')?.textContent).toBe('Você errou');
    expect(el.querySelector('.fcard-pal')?.textContent).toBe('Lisossomo');
    expect(el.querySelector('.fcard-corr > .fcard-faixa.fcard-2d')).toBeTruthy();
    expect(el.querySelector('.fcard-mini')).toBeNull();
    expect(el.querySelector('.fcard-px')).toBeTruthy();
  });
  it('cartão sem desenho: só a pergunta (sem faixa nem buraco) e, na correção, nada no lugar', () => {
    abre(SEM);
    expect(topo()).toEqual(['pergunta']);
    expect(el.querySelector('.fcard-faixa, img')).toBeNull();
    naoSei();
    expect(el.querySelector('.fcard-faixa, .fcard-mini, img')).toBeNull();
  });
  it('cartão com imagem: a figura fica na frente, com o crédito no texto alternativo, e continua na correção', () => {
    abre(FIG);
    expect(topo()).toEqual(['pergunta', 'figura']);
    const img = el.querySelector<HTMLImageElement>('.fcard-faixa.fcard-comfig img.fcard-fig')!;
    expect(img.getAttribute('src')).toMatch(/bio\/flash_img\/bio-i01\.svg$/);
    expect(img.getAttribute('alt')).toBe('Figura da pergunta (Servier Medical Art, CC BY 3.0)');
    expect(img.closest('[aria-hidden]')).toBeNull();
    naoSei();
    expect(el.querySelector('.fcard-pal')?.textContent).toBe('Cerebelo');
    expect(el.querySelector('.fcard-corr > .fcard-faixa.fcard-comfig img.fcard-fig')?.getAttribute('alt')).toBe('Figura da pergunta (Servier Medical Art, CC BY 3.0)');
    expect(el.querySelector('.fcard-mini')).toBeNull();
  });
});

describe('a faixa do desenho encolhe quando a pergunta é longa (ajustaFaixa)', () => {
  // cartão de mentira, com as medidas postas à mão: a mesa passa 20 px do pé da janela (900)
  const monta = (faixaH: number, pe = 920) => {
    const mesa = document.createElement('div');
    const art = document.createElement('article'); art.className = 'fcard';
    const topo = document.createElement('div'); topo.className = 'fcard-topo';
    const perg = document.createElement('h2'); perg.className = 'fcard-perg';
    const faixa = document.createElement('figure'); faixa.className = 'fcard-faixa fcard-2d';
    topo.append(perg, faixa); art.append(topo); mesa.append(art); document.body.append(mesa);
    Object.defineProperty(faixa, 'offsetHeight', { value: faixaH, configurable: true });
    mesa.getBoundingClientRect = () => ({ bottom: pe }) as DOMRect;
    return { art, faixa, mesa };
  };
  beforeEach(() => { vi.stubGlobal('innerHeight', 900); vi.stubGlobal('scrollY', 0); });
  afterEach(() => { document.body.innerHTML = ''; vi.unstubAllGlobals(); });
  const fkDe = (e: HTMLElement) => parseFloat(getComputedStyle(e).getPropertyValue('--fk')) || 1;

  it('passa da janela: a faixa ganha um --fk menor, na proporção do que falta', () => {
    const { art, faixa } = monta(180);
    ajustaFaixa(art);
    expect(parseFloat(faixa.style.getPropertyValue('--fk'))).toBeCloseTo(fkDe(art) * (160 / 180), 3);
  });
  it('nunca abaixo da metade', () => {
    const { art, faixa } = monta(180, 1600);
    ajustaFaixa(art);
    expect(parseFloat(faixa.style.getPropertyValue('--fk'))).toBeCloseTo(fkDe(art) * 0.5, 3);
  });
  it('cabe na janela: nada muda (e o que um ajuste anterior pôs sai)', () => {
    const { art, faixa } = monta(180, 880);
    faixa.style.setProperty('--fk', '0.7');
    ajustaFaixa(art);
    expect(faixa.style.getPropertyValue('--fk')).toBe('');
  });
  it('sem faixa (cartão sem desenho): nada', () => {
    const { art, faixa } = monta(180);
    faixa.remove();
    expect(() => ajustaFaixa(art)).not.toThrow();
  });
});

describe('as linhas da pergunta: larguras parecidas e nunca uma palavra sozinha na última (dono, 20/12/2026)', () => {
  // palavras de mentira numa linha só: largura de cada uma e o espaço de 12 px entre elas
  const mede = (ws: number[]): PalavraMedida[] => { let x = 0; return ws.map((w) => { const p = { l: x, r: x + w }; x += w + 12; return p; }); };
  const larguras = (ps: PalavraMedida[], linhas: number[][]) => linhas.map((l) => ps[l[l.length - 1]].r - ps[l[0]].l);
  // "Como se chama o conjunto de todos os resultados possíveis de um experimento aleatório?" medido no cartão de 1440
  const MAT_D001 = mede([128, 57, 154, 29, 196, 57, 133, 59, 237, 207, 57, 72, 287, 236]);

  it('o exemplo do dono: três linhas quase iguais, e "aleatório?" nunca sozinha', () => {
    const [q] = quebrasEm(MAT_D001, 1046, 3);
    const ws = larguras(MAT_D001, q.linhas);
    expect(q.linhas.map((l) => l.length)).toEqual([6, 4, 4]);
    expect(q.linhas[2].length).toBeGreaterThanOrEqual(2);
    expect(Math.max(...ws) - Math.min(...ws)).toBeLessThan(0.05 * Math.max(...ws));
    expect(q.dif).toBeLessThan(0.05);
  });
  it('mantém o número de linhas pedido, nenhuma linha passa da largura e a última leva duas palavras ou mais', () => {
    const ps = mede([90, 160, 60, 200, 130, 70, 220, 50, 180, 95, 140]);
    for (const n of [2, 3, 4]) {
      const qs = quebrasEm(ps, 1046, n);
      expect(qs.length, String(n)).toBeGreaterThan(0);
      for (const q of qs) {
        expect(q.linhas).toHaveLength(n);
        expect(q.linhas.flat()).toEqual(ps.map((_, i) => i)); // todas as palavras, na ordem, nenhuma partida
        expect(Math.max(...larguras(ps, q.linhas))).toBeLessThanOrEqual(1046);
        expect(q.linhas[n - 1].length).toBeGreaterThanOrEqual(2);
      }
      // da melhor para a pior
      expect(qs.map((q) => q.dif)).toEqual([...qs.map((q) => q.dif)].sort((a, b) => a - b));
    }
  });
  it('prefere a quebra de larguras parecidas, sem partir palavra (o balance do navegador deixava 45% de diferença)', () => {
    // "Que isomeria espacial tem o but-2-eno, mas não o but-1-eno?" (1440): o navegador deixa "but-" subir para a 1ª
    // linha, então o balance dava "…tem o but-2-eno, / mas não o but-1-eno?" (883 / 485)
    const ps = mede([94, 195, 188, 89, 29, 245, 97, 85, 29, 249]);
    const [q] = quebrasEm(ps, 1046, 2);
    expect(q.linhas.map((l) => l.length)).toEqual([5, 5]);
    expect(q.dif).toBeLessThan(0.16);
  });
  it('entre quebras quase iguais, evita a linha que termina em artigo ("…é o / centro…"; revisão de 21/12/2026)', () => {
    const ts = ['Qual', 'parte', 'do', 'encéfalo', 'é', 'o', 'centro', 'da', 'fala?'];
    const ps = mede([110, 130, 60, 210, 40, 30, 250, 100, 230]);
    const [sem] = quebrasEm(ps, 1046, 2);
    expect(sem.linhas[0].length).toBe(6); // só pela largura, a 1ª linha terminaria no "o"
    const [com] = quebrasEm(ps.map((p, i) => ({ ...p, t: ts[i] })), 1046, 2);
    expect(com.linhas[0].length).toBe(5); // com o texto, a quebra fica antes do artigo
    expect(com.dif).toBeLessThan(sem.dif + 0.03);
  });
  it('o artigo só desempata: com diferença grande, ficam as linhas mais alinhadas (pedido do dono)', () => {
    const ts = ['Qual', 'parte', 'do', 'encéfalo', 'é', 'o', 'centro', 'da', 'fala?'];
    const ps = mede([110, 130, 60, 210, 40, 30, 250, 100, 246]).map((p, i) => ({ ...p, t: ts[i] }));
    const [q] = quebrasEm(ps, 1046, 2);
    expect(q.linhas[0].length).toBe(6);
    expect(q.dif).toBeLessThan(0.04);
  });
  it('sem quebra possível (palavra que não cabe, poucas palavras ou uma linha só): nada', () => {
    expect(quebrasEm(mede([600, 600, 600]), 1046, 2)).toEqual([]); // 1212 numa linha: não cabe
    expect(quebrasEm(mede([100, 100]), 1046, 2)).toEqual([]); // a última ficaria com uma palavra
    expect(quebrasEm(MAT_D001, 1046, 1)).toEqual([]);
  });
  it('sem layout (jsdom): ajustaPergunta não mexe na pergunta', () => {
    const h = document.createElement('h2');
    h.className = 'fcard-perg';
    h.textContent = 'Como se chama o conjunto de todos os resultados possíveis de um experimento aleatório?';
    document.body.append(h);
    ajustaPergunta(h);
    expect(h.querySelector('br')).toBeNull();
    expect(h.className).toBe('fcard-perg');
    expect(h.textContent).toBe('Como se chama o conjunto de todos os resultados possíveis de um experimento aleatório?');
    h.remove();
  });
  it('cartão novo, h2 novo (as quebras postas num texto nunca passam para o cartão seguinte)', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
    const el = document.createElement('div');
    document.body.appendChild(el);
    const raiz = createRoot(el);
    const A = cartao('bio-t01', 'Como se chama o rompimento da hemácia colocada em água destilada?', 'Hemólise');
    const B = cartao('bio-t03', 'Que hormônio vegetal faz o caule se curvar em direção à luz?', 'Auxina');
    const mostra = (c: Flashcard) => act(() => raiz.render(createElement(MemoryRouter, null, createElement(FlashcardView, { m: 'bio', c, todos: [A, B], aoNotar: () => {} }))));
    mostra(A);
    const h1 = el.querySelector('.fcard-perg');
    mostra(B);
    const h2 = el.querySelector('.fcard-perg');
    expect(h2?.textContent).toBe(B.frente);
    expect(h2).not.toBe(h1);
    act(() => raiz.unmount());
    el.remove();
    vi.unstubAllGlobals();
  });
});

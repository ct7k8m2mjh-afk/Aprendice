// 30/12/2026, resultado da prova inteira: a frase dizia que a resolução "entra depois de aprovada" com a resolução já lá;
// a questão em texto aparecia sem as alternativas; o 2º dia do ENEM contava de 1 a 90 (a prova vai de 91 a 180); e "Ir
// para a revisão" levava à aba Revisão, que não tem questões. E o print da próxima questão abria numa caixa vazia enorme.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ProvaCompleta, QuestaoProva } from '../dados/provasCompletas';
import { comoQuestao } from '../dados/provasCompletas';
import { substituiSemMarcar } from '../estado/loja';
import { estadoVazio, type SimuladoAndamento, type SimuladoFeito } from '../estado/tipos';
import { andamentoNaFolha, casasDaFolha, planoDaProva, posDoItem, ultimoDaFolha } from '../logica/simulados';
import { SimuladoExec } from '../telas/SimuladoExec';
import { SimuladoResultado } from '../telas/SimuladoResultado';
import { ImgPrint } from '../ui/QuestaoCartao';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const res = { passos: [{ faz: 'Passo da banca.', conta: '', porque: '' }], resposta: 'Porque sim.', erradas: { B: 'Troca o sinal.' } };
const texto = { enun: [{ a: 'e' as const, t: 'Enunciado em texto' }], alts: { A: 'reduz', B: 'aumenta', C: 'mantém', D: 'some', E: 'dobra' } };
const qp = (n: number, x: Partial<QuestaoProva> = {}): QuestaoProva => ({ id: 'P' + n, n, area: n <= 90 ? 'Linguagens' : 'Matemática', gab: 'A', paginas: [], texto: 't', print: `q/${n}.webp`, larg: 500, alt: 300, materia: n <= 90 ? 'por' : 'mat', conteudo: null, ...x } as QuestaoProva);
const prova = { id: 'enem-x', catalogoId: 'enem', escola: 'ENEM', ano: '2023', fase: '', titulo: 'ENEM 2023', banca: 'Inep', duracao_horas: null, alternativas: 5, total_oficial: 180, fontes: {}, nota: '',
  questoes: [qp(1), qp(2), qp(91, { transcricao: texto, res }), qp(92), qp(94, { outraMateria: 'Artes' })], fora: { anuladas: [93] } } as unknown as ProvaCompleta;
const itens = [{ m: 'mat', id: 'P91', letra: 'B', ok: false, p: 'enem-x' }, { m: 'mat', id: 'P92', letra: null, ok: false, p: 'enem-x' }, { m: 'mat', id: 'P94', letra: 'C', ok: false, p: 'enem-x' }] as SimuladoFeito['itens'];
const feito: SimuladoFeito = { sid: 'prova:enem-x:d2', titulo: 'ENEM 2023 · 2º dia', modo: 'prova', ts: 5, seg: 9, acertos: 0, total: 3, porMateria: {}, itens, naRevisao: 1 };

describe('número oficial da prova', () => {
  const plano = planoDaProva(prova, 'd2');
  it('o 2º dia do ENEM vai pelo número do caderno, com a anulada no lugar dela', () => {
    const casas = casasDaFolha(plano.itens, prova, plano.sid);
    expect(casas.map((c) => (c.anulada ? 'x' : '') + c.pos)).toEqual(['91', '92', 'x93', '94']);
    expect([posDoItem(casas, 0), ultimoDaFolha(casas)]).toEqual([91, 94]);
    expect([andamentoNaFolha(casas, 0), andamentoNaFolha(casas, 2)]).toEqual([1 / 4, 1]); // a barra segue o lugar na folha
  });
  it('com uma questão fora do ar no meio, as de depois não perdem o número (o print mostra o do caderno)', () => {
    const p = { ...prova, questoes: [qp(1), qp(2), qp(4)], fora: { indisponiveis: [3] } } as ProvaCompleta;
    expect(casasDaFolha([{ id: 'P1' }, { id: 'P2' }, { id: 'P4' }], p, 'prova:enem-x').map((c) => c.pos)).toEqual([1, 2, 4]);
  });
  it('"Refazer erradas" continua contando de 1', () => {
    expect(casasDaFolha([{ id: 'P91' }, { id: 'P94' }], { ...prova, fora: {} }, 'prova:enem-x:d2|refazer:5').map((c) => c.pos)).toEqual([1, 2]);
  });
});

describe('print com o lugar guardado', () => {
  it('a questão da prova leva o tamanho do print à imagem', () => {
    const q = comoQuestao(prova, prova.questoes[3]);
    expect(q.dim).toEqual([500, 300]);
    expect(renderToStaticMarkup(createElement(ImgPrint, { src: 'x.webp', alt: '', dim: q.dim }))).toMatch(/width="500" height="300"/);
  });
});

describe('telas do simulado de prova inteira', () => {
  let raiz: Root | null = null, el: HTMLElement, imagens: string[];
  const espera = async (f: () => boolean) => { for (let i = 0; i < 80 && !f(); i++) await act(async () => { await new Promise((r) => setTimeout(r, 10)); }); expect(f()).toBe(true); };
  const abre = (rota: string) => act(() => { raiz = createRoot(el); raiz.render(createElement(MemoryRouter, { initialEntries: [rota] }, createElement(Routes, null,
    createElement(Route, { path: '/simulado/agora', element: createElement(SimuladoExec) }), createElement(Route, { path: '/simulado/resultado/:ts', element: createElement(SimuladoResultado) })))); });
  beforeEach(() => {
    localStorage.clear(); imagens = [];
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal('Image', class { onload = null; set src(u: string) { imagens.push(u); } });
    vi.stubGlobal('fetch', (url: string) => {
      const u = String(url).replace(/^.*conteudo\//, '');
      const corpo = u === 'duplicatas-provas.json' ? { P92: 'mat/velha' } : u === 'provas/enem-x/prova.json' ? prova
        : u === 'mat/banco.json' ? [{ id: 'P91', sub: 'M01.1', dif: 3 }, { id: 'velha', sub: 'M01.1', dif: 3 }, { id: 'P94', sub: 'M01.1', dif: 3, outraMateria: 'Artes', pendente: 'x' }]
        : u.endsWith('/banco.json') ? [] : u.endsWith('/materia.json') ? { modulos: [], areas: [], flash: [], flashImg: [], essencial: { abc: [], completar: [] } } : null;
      return Promise.resolve({ ok: !!corpo, json: () => Promise.resolve(corpo) });
    });
    el = document.createElement('div'); document.body.appendChild(el);
  });
  afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; vi.unstubAllGlobals(); });

  it('resultado: a frase da revisão, o número oficial, as alternativas corrigidas e o destino do botão', async () => {
    substituiSemMarcar({ ...estadoVazio(), simuladosFeitos: [feito] });
    abre('/simulado/resultado/5');
    await espera(() => !!el.querySelector('.gabarito-grade'));
    // 3 erros, 2 na revisão: a de Artes não tem lugar nela
    expect(el.textContent).toContain('2 questões entraram na sua revisão, entre erros e em branco.');
    expect(el.textContent).not.toContain('entra depois de aprovada');
    expect([...el.querySelectorAll('.gabarito-grade .gq .num')].map((x) => x.textContent)).toEqual(['91', '92', '94']);
    expect([...el.querySelectorAll('a')].find((a) => a.textContent === 'Ir para a revisão')?.getAttribute('href')).toBe('/inicio/revisar');
    act(() => { (el.querySelector('.gabarito-grade .gq') as HTMLElement).click(); });
    expect(el.querySelector('.sr-pos')?.textContent).toBe('Questão 91 de 94');
    expect(el.querySelector('.q-cab-n')?.textContent).toBe('91');
    const alts = [...el.querySelectorAll('.alts.com-texto .alt')];
    expect(alts.map((x) => x.textContent)).toEqual(['Areduz', 'Baumenta', 'Cmantém', 'Dsome', 'Edobra']);
    expect(alts.map((x) => /certa/.test(x.className) ? 'certa' : /errada/.test(x.className) ? 'errada' : '')).toEqual(['certa', 'errada', '', '', '']);
    expect(alts.every((x) => (x as HTMLButtonElement).disabled)).toBe(true);
    expect(el.textContent).not.toContain('em revisão pela banca');
    // questão em print: as alternativas já estão na imagem; sem resolução, o aviso fica dentro dela
    act(() => { (el.querySelectorAll('.gabarito-grade .gq')[1] as HTMLElement).click(); });
    expect(el.querySelector('.alts')).toBeNull();
    expect(el.textContent).toContain('está em revisão pela banca do Aprendice');
  });

  it('prova: cabeçalho, barra e folha com o número oficial, e o print da próxima chega antes', async () => {
    const plano = planoDaProva(prova, 'd2');
    const simulado: SimuladoAndamento = { sid: plano.sid, titulo: plano.titulo, modo: 'prova', itens: plano.itens, resp: {}, marcadas: [], i: 0, limiteSeg: null, usadoSeg: 0, iniciadoEm: 1, pausado: false };
    substituiSemMarcar({ ...estadoVazio(), simulado });
    abre('/simulado/agora');
    await espera(() => !!el.querySelector('.q-cab-n'));
    expect(el.querySelector('.q-cab-n')?.textContent).toBe('91');
    expect(el.querySelector('.q-barq .t')?.textContent).toContain('Questão 91 de 94');
    expect((el.querySelector('.q-barq .p i') as HTMLElement).style.width).toBe('25%');
    expect([...el.querySelectorAll('.folha-resp .fr-q .num')].map((x) => x.textContent)).toEqual(['91', '92', '94']);
    expect(imagens.some((u) => u.endsWith('provas/enem-x/q/92.webp'))).toBe(true);
  });
});

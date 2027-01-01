// Questão mostrada em texto leva as alternativas em texto, em todas as telas (defeito de 30/12/2026: no Treino geral da
// matéria e no de todas as matérias a questão transcrita aparecia só com os botões A a E, sem o que cada letra dizia).
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement, useLayoutEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { QuestaoInline } from '../telas/Treino';
import { EnunciadoQuestao, questaoEmTexto } from '../ui/QuestaoCartao';
import { monta } from '../dados/conteudo';
import type { Letra, MateriaConteudo, MateriaId, Questao, TextoQuestao } from '../dados/tipos';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SRC = join(__dirname, '..');
const DEST = join(SRC, '..', 'public', 'conteudo');
const LETRAS: Letra[] = ['A', 'B', 'C', 'D', 'E'];
const base: Questao = { id: 'PT', escola: 'Unesp', ano: '2022', n: '7', banca: 'Vunesp', fase: '1ª fase', enun: 'Texto.', alts: { A: 'um', B: 'dois', C: 'três', D: 'quatro', E: 'cinco' },
  gab: 'B', modulo: 'P01', sub: 'P01.2', dif: 5, degrau: 0, conceito: '', pista: '', url: '', origem: 'prova', figura: false };
const emTexto: Questao = { ...base, transcricao: { enun: [{ t: 'Leia o texto.', a: 'e' }], alts: base.alts } };

let raiz: Root | null = null;
function monta1(m: MateriaId, q: Questao, ctx: string) {
  const mc = monta(m, [q], { id: m, modulos: [] } as unknown as MateriaConteudo, undefined, false);
  const el = document.createElement('div');
  document.body.appendChild(el);
  raiz = createRoot(el);
  act(() => raiz!.render(createElement(MemoryRouter, null, createElement(QuestaoInline, { mc, q, ctx, aoTerminar: () => {} }))));
  return el;
}
afterEach(() => { act(() => raiz?.unmount()); raiz = null; document.body.innerHTML = ''; });
const textos = (el: HTMLElement) => [...el.querySelectorAll('[role="radio"]')].map((b) => b.querySelector('.alt-t')?.textContent ?? null);

describe('questaoEmTexto: a regra única', () => {
  it('transcrição ou falta de print = em texto; print sem transcrição = print', () => {
    expect(questaoEmTexto(emTexto, '/x.webp')).toBe(true);
    expect(questaoEmTexto(emTexto, null)).toBe(true);
    expect(questaoEmTexto(base, null)).toBe(true);
    expect(questaoEmTexto(base, undefined)).toBe(true);
    expect(questaoEmTexto(base, '/x.webp')).toBe(false);
  });
});

describe('texto ou imagem se decide no primeiro desenho da questão (01/01/2027)', () => {
  // a que fala do sublinhado que o texto perdeu abre na imagem. Vindo dela, a de texto comprido nascia por um instante como imagem, o painel
  // media errado e a pergunta ficava no pé do texto (3 de 18 em 1366 × 657, até recarregar)
  const semMarca: Questao = { ...emTexto, id: 'PS', transcricao: { enun: [{ t: 'O trecho sublinhado expressa', a: 'e' }], alts: base.alts } };
  it('de uma para a outra, nos dois sentidos', () => {
    const el = document.createElement('div'), visto: string[] = [];
    document.body.appendChild(el);
    raiz = createRoot(el);
    function Olho({ q }: { q: Questao }) {
      useLayoutEffect(() => { visto.push(el.querySelector('.q-print') ? 'imagem' : 'texto'); }, [q.id]);
      return createElement(EnunciadoQuestao, { q, print: '/x.webp' });
    }
    for (const q of [emTexto, semMarca, emTexto]) act(() => raiz!.render(createElement(MemoryRouter, null, createElement(Olho, { q }))));
    expect(visto).toEqual(['texto', 'imagem', 'texto']);
  });
});

describe('"Ampliar" na linha de cima do cartão (01/01/2027)', () => {
  // no pé da imagem ele ficava fora da vista em 131 de 216 questões em 1366 × 657
  const abre = (q: Questao) => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    raiz = createRoot(el);
    act(() => raiz!.render(createElement(MemoryRouter, null, createElement(EnunciadoQuestao, { q, print: '/x.webp', acao: createElement('button', { className: 'q-marca' }) }))));
    return el;
  };
  it('com a imagem: antes do marcador, uma vez só, e no pé da imagem fica a fonte', () => {
    const el = abre(base);
    expect([...el.querySelectorAll('.q-meta button')].map((b) => b.className)).toEqual(['q-amplia', 'q-marca']);
    expect(el.querySelectorAll('.q-amplia')).toHaveLength(1);
    expect(el.querySelector('.q-print-pe')!.textContent).toMatch(/^Fonte:/);
    act(() => el.querySelector<HTMLButtonElement>('.q-amplia')!.click());
    expect(document.querySelector('.lupa-np, .lupa, [role="dialog"]')).not.toBeNull();
  });
  it('questão em texto não tem o botão, só quando mostra a imagem da prova', () => {
    const el = abre(emTexto);
    expect(el.querySelector('.q-amplia')).toBeNull();
    act(() => el.querySelector<HTMLButtonElement>('.q-ver-txt')!.click());
    expect(el.querySelector('.q-meta .q-amplia')).not.toBeNull();
  });
});

describe('o botão que abre a imagem diz o que ela é (São Camilo, 01/01/2027)', () => {
  it('"print da prova" só quando a imagem é do caderno, nunca a da página de quem publicou a resolução', () => {
    const rotulo = (url: string) => {
      const el = document.createElement('div');
      raiz = createRoot(el);
      act(() => raiz!.render(createElement(MemoryRouter, null, createElement(EnunciadoQuestao, { q: { ...emTexto, url }, print: '/x.webp' }))));
      const t = el.querySelector('.q-ver-txt')!.textContent!.trim();
      act(() => raiz!.unmount()); raiz = null;
      return t;
    };
    expect(rotulo('https://www.vunesp.com.br/')).toBe('Ver a questão original (print da prova)');
    expect(rotulo('https://vestibulares.estrategia.com/public/questoes/x/')).toBe('Ver a imagem da questão');
  });
});

describe('Treino geral: a questão em texto traz as alternativas', () => {
  for (const ctx of ['treino', 'misto', 'hoje']) {
    it(`${ctx}: as cinco alternativas aparecem escritas e a fonte vem embaixo delas`, () => {
      const el = monta1('por', emTexto, ctx);
      expect(textos(el)).toEqual(['um', 'dois', 'três', 'quatro', 'cinco']);
      expect(el.querySelector('.q-resp')!.classList.contains('com-texto')).toBe(true);
      const fontes = [...el.querySelectorAll('.q-fonte-linha')];
      expect(fontes.length).toBe(1);
      expect(el.querySelector('.q-resp')!.compareDocumentPosition(fontes[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
  }
  it('a questão com print continua só com as letras (o texto está na imagem)', () => {
    const el = monta1('por', base, 'treino');
    expect(textos(el)).toEqual([null, null, null, null, null]);
    expect(el.querySelector('.q-print')).not.toBeNull();
    expect(el.querySelector('.q-print-fonte')).not.toBeNull();
    expect(el.querySelector('.q-fonte-linha')).toBeNull();
  });
  // as questões do achado, com o texto que está no site
  const CASOS: [MateriaId, string][] = [['por', 'P7cdc55c2'], ['por', 'Pf528928'], ['bio', 'P831b9bb']];
  it.skipIf(!existsSync(join(DEST, 'por', 'txt')))('as questões do achado mostram as cinco alternativas', () => {
    for (const [m, id] of CASOS) {
      const q0 = (JSON.parse(readFileSync(join(DEST, m, 'banco.json'), 'utf-8')) as Questao[]).find((x) => x.id === id)!;
      const t = (JSON.parse(readFileSync(join(DEST, m, 'txt', q0.sub + '.json'), 'utf-8')) as Record<string, TextoQuestao>)[id];
      expect(t.transcricao, id).toBeTruthy();
      const q = { ...q0, enun: t.enun, transcricao: t.transcricao, alts: { ...q0.alts, ...t.transcricao!.alts }, txt: undefined } as Questao;
      const el = monta1(m, q, 'treino');
      const l = LETRAS.filter((x) => t.transcricao!.alts[x]);
      expect(l.length, id).toBeGreaterThan(3);
      expect(textos(el).filter((x) => x && x.trim()).length, id).toBe(l.length);
      act(() => raiz!.unmount()); raiz = null; document.body.innerHTML = '';
    }
  });
});

describe('nenhuma tela decide sozinha se a questão está em texto', () => {
  const arquivos = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : /\.tsx$/.test(n) ? [p] : [];
  });
  const telas = [...arquivos(join(SRC, 'telas')), ...arquivos(join(SRC, 'ui'))].filter((p) => !p.endsWith('QuestaoCartao.tsx'));
  it('mostrarTexto, fonteEmBaixo e a linha da fonte vêm sempre de questaoEmTexto', () => {
    let usos = 0;
    for (const p of telas) {
      const s = readFileSync(p, 'utf-8');
      // o nome guardado (const x = questaoEmTexto(...)) ou a chamada direta
      const nomes = [...s.matchAll(/const (\w+) = questaoEmTexto\(/g)].map((x) => x[1]);
      const vale = (e: string) => nomes.includes(e.trim()) || /^questaoEmTexto\(.*\)$/.test(e.trim());
      for (const x of s.matchAll(/(?:mostrarTexto|fonteEmBaixo)=\{([^}]*)\}/g)) { usos++; expect(vale(x[1]), `${p}: ${x[0]}`).toBe(true); }
      for (const x of s.matchAll(/\{([^{}]*)&& <LinhaFonte /g)) { usos++; expect(vale(x[1]), `${p}: ${x[0]}`).toBe(true); }
      // e a conta não é refeita em outro lugar da tela
      expect(/q\.transcricao\s*(\|\||&&|\?[^.])|(?<!!)!urlPrint\(/.test(s), p).toBe(false);
      if (/<RespostaCartao\b/.test(s)) expect(/questaoEmTexto\(/.test(s), `${p}: RespostaCartao sem questaoEmTexto`).toBe(true);
    }
    expect(usos).toBeGreaterThanOrEqual(10);
  });
});

// Decisão d03 do dono (02/12/2026): "o número da questão precisa ser visto apenas nos simulados". Fora do simulado
// (treino, conteúdo, revisão) a questão mostra a prova e o ano, sem o número; no simulado o número continua.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { NumeroDaProva, fonteDaQuestao } from '../logica/numeroProva';
import { EnunciadoQuestao, FonteQuestao, LinhaFonte } from '../ui/QuestaoCartao';
import { ResolucaoView } from '../ui/Resolucao';
import type { Questao, Resolucao } from '../dados/tipos';

beforeAll(() => {
  const orig = console.error;
  vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => { if (!String(a[0]).includes('useLayoutEffect')) orig(...a); });
});

const q = { id: 'P113600a', escola: 'São Camilo', ano: '2022', n: '37', banca: 'São Camilo', enun: 'Enunciado', alts: { A: 'a', B: 'b', C: 'c', D: 'd', E: 'e' },
  gab: 'C', modulo: 'B06', sub: 'B06.1', dif: 3, url: '' } as unknown as Questao;
const r = { passos: [{ faz: 'Lê o enunciado.' }], resposta: 'C', erradas: {} } as unknown as Resolucao;
const html = (el: ReactElement, noSimulado: boolean) =>
  renderToStaticMarkup(noSimulado ? createElement(NumeroDaProva.Provider, { value: true }, el) : el);

describe('número da questão da prova só no simulado (d03, 02/12/2026)', () => {
  it('fonte em texto: sem número fora do simulado, com número no simulado', () => {
    expect(fonteDaQuestao(q)).toBe('São Camilo 2022');
    expect(fonteDaQuestao(q, true)).toBe('São Camilo 2022 · questão 37');
    expect(fonteDaQuestao(q, true, ', ')).toBe('São Camilo 2022, questão 37');
    expect(fonteDaQuestao({ ...q, n: '' }, true)).toBe('São Camilo 2022');
  });

  it('cartão da questão: a etiqueta da fonte mostra a prova e o ano; o número só no simulado', () => {
    const fora = html(createElement(EnunciadoQuestao, { q, print: null }), false);
    expect(fora).toContain('São Camilo 2022');
    expect(fora).not.toMatch(/questão 37/);
    expect(html(createElement(EnunciadoQuestao, { q, print: null }), true)).toContain('questão 37');
  });

  it('linha da fonte embaixo da questão e aba Fonte seguem a mesma regra; a correção não repete a fonte (dono, 02/12/2026)', () => {
    const linha = (sim: boolean) => html(createElement(LinhaFonte, { q }), sim);
    expect(linha(false)).toContain('São Camilo 2022');
    expect(linha(false)).not.toMatch(/questão 37/);
    expect(linha(true)).toContain('São Camilo 2022 · questão 37');
    // a fonte saiu do meio da correção: nem no cabeçalho nem no rodapé
    const res = html(createElement(ResolucaoView, { q, r, marcada: 'C' }), true);
    expect(res).not.toContain('São Camilo');
    expect(res).not.toContain('Fonte:');
    const fonte = (sim: boolean) => html(createElement(FonteQuestao, { q }), sim);
    expect(fonte(false)).not.toContain('<dt>Questão</dt>');
    expect(fonte(true)).toContain('<dt>Questão</dt><dd>37</dd>');
  });

  it('nenhuma tela monta "questão N" com o número da prova por conta própria (usa logica/numeroProva.ts)', () => {
    const arquivos = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? arquivos(p) : /\.tsx?$/.test(n) && !/\.test\.ts$/.test(n) && n !== 'numeroProva.ts' ? [p] : [];
    });
    const raiz = join(__dirname, '..');
    const achados = arquivos(raiz).filter((f) => /questão \$\{(?:q\.n|numeroQuestao)|\['Questão', numeroQuestao\(q\)\]/.test(readFileSync(f, 'utf-8'))
      && !/comNumero && q\.n \? \[\['Questão'/.test(readFileSync(f, 'utf-8')));
    expect(achados).toEqual([]);
  });

  it('as telas de simulado ligam o número; as outras não', () => {
    const app = readFileSync(join(__dirname, '..', 'App.tsx'), 'utf-8');
    expect(app).toMatch(/<NumeroDaProva\.Provider value=\{true\}><SimuladoExec \/>/);
    expect(app).toMatch(/<NumeroDaProva\.Provider value=\{true\}><SimuladoResultado \/>/);
    expect(app.match(/NumeroDaProva\.Provider/g)?.length).toBe(4); // abre e fecha, duas rotas
  });
});

// Dono, 02/12/2026: Questão Aprendice não mostra fonte, crédito nem link de origem; só a identificação.
describe('Questão Aprendice sem fonte', () => {
  const qa = { ...q, escola: 'Questão Aprendice', ano: '', banca: '', origem: 'site', url: 'https://exemplo.com/origem' } as unknown as Questao;
  it('nem linha da fonte, nem crédito no enunciado, nem fonte na correção', () => {
    expect(html(createElement(LinhaFonte, { q: qa }), false)).toBe('');
    const en = html(createElement(EnunciadoQuestao, { q: qa, print: null }), false);
    expect(en).toContain('Questão Aprendice');
    expect(en).not.toContain('Fonte:');
    expect(en).not.toContain('©');
    expect(en).not.toContain('href');
    const res = html(createElement(ResolucaoView, { q: qa, r, marcada: 'C' }), false);
    expect(res).not.toContain('Fonte:');
    expect(res).not.toContain('href');
    expect(fonteDaQuestao(qa, true)).toBe('Questão Aprendice');
    expect(html(createElement(FonteQuestao, { q: qa }), false)).not.toContain('href');
  });
});

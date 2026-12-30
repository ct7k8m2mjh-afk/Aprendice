// O baralho da matéria (aprovado pelo dono em 30/12/2026, flash-baralho): a conta de cada montinho e as colunas da grade
import { describe, expect, it } from 'vitest';
import { enderecoAba, filaTreino, montaSessaoMateria, montaTreinoFlash, resumoBaralho } from '../logica/sessaoFlash';
import { marcaFlash, marcaFlashTreino, quandoVoltaTreino } from '../logica/revisao';
import { colunasBaralho } from '../ui/BaralhoMateria';
import type { FlashRec } from '../estado/tipos';

const AG = 1_800_000_000_000, D = 864e5;
const c = (id: string, peso = 1) => ({ id, peso });
const rec = (etapa: number, vence: number): FlashRec => ({ etapa, vence, hist: [{ ts: AG - D, v: 'a' }] }) as FlashRec;

describe('baralho da matéria', () => {
  it('com cartão vencido, a sessão é só dos vencidos, do mais antigo ao mais recente', () => {
    const r = resumoBaralho([c('a'), c('b'), c('n', 3)], { a: rec(0, AG - D), b: rec(1, AG - 3 * D) }, AG);
    expect([r.venc, r.novos, r.sessao, r.primeiro?.id]).toEqual([2, 1, 2, 'b']);
  });
  it('sem vencido, começa pelos novos de maior peso, até 20', () => {
    const l = Array.from({ length: 30 }, (_, k) => c('n' + k, k));
    const r = resumoBaralho(l, {}, AG);
    expect([r.sessao, r.primeiro?.id]).toEqual([20, 'n29']);
  });
  it('na memória: 2 acertos espaçados ou mais e fora da hora de rever (barra cheia nunca tem cartão para rever)', () => {
    const r = resumoBaralho([c('a'), c('b'), c('d')], { a: rec(2, AG + D), b: rec(3, AG - D), d: rec(1, AG + D) }, AG);
    expect([r.firmes, r.venc]).toEqual([1, 1]);
  });
  it('tudo em dia: nada na sessão, e a capa mostra o que volta antes', () => {
    const r = resumoBaralho([c('a'), c('b')], { a: rec(2, AG + 5 * D), b: rec(2, AG + D) }, AG);
    expect([r.sessao, r.primeiro?.id]).toEqual([0, 'b']);
  });
  it('colunas: a última fileira fica o mais cheia possível, com poucas fileiras', () => {
    expect([4, 8, 11, 12, 13, 16, 17].map(colunasBaralho)).toEqual([4, 4, 6, 6, 5, 6, 6]);
  });
});

describe('treino extra, com tudo em dia (proposta de 30/12/2026)', () => {
  it('acertar antes da hora não muda a data nem a etapa; o histórico cresce', () => {
    const x = rec(2, AG + 5 * D), y = marcaFlashTreino(x, 'a', AG, 'local');
    expect([y.etapa, y.vence, y.hist!.length]).toEqual([2, AG + 5 * D, 2]);
    expect(quandoVoltaTreino(x, 'a', AG)).toBe('volta em 5 dias, como estava');
  });
  it('erro e quase valem como sempre: hoje e amanhã', () => {
    const x = rec(3, AG + 5 * D);
    expect(marcaFlashTreino(x, 'e', AG)).toEqual(marcaFlash(x, 'e', AG));
    expect(marcaFlashTreino(x, 'q', AG)).toEqual(marcaFlash(x, 'q', AG));
    expect(quandoVoltaTreino(x, 'e', AG)).toBe('volta hoje');
  });
  it('cartão já vencido, no treino, segue a escala normal', () => {
    const x = rec(1, AG - D);
    expect(marcaFlashTreino(x, 'a', AG)).toEqual(marcaFlash(x, 'a', AG));
  });
  it('a fila começa pelos que voltam antes, e os respondidos hoje vão para o fim (outro treino traz outros)', () => {
    const f = { a: rec(2, AG + 5 * D), b: rec(2, AG + D), c: { ...rec(2, AG + 2 * D), hist: [{ ts: AG - 1000, v: 'a' as const }] } };
    expect(filaTreino([c('a'), c('b'), c('c')], f, AG).map((x) => x.id)).toEqual(['b', 'a', 'c']);
  });
  it('sem o treino, a capa segue como hoje (o que volta antes, mesmo respondido hoje); com ele, mostra o que abre o treino', () => {
    const f = { a: { ...rec(1, AG + D), hist: [{ ts: AG - 1000, v: 'a' as const }] }, b: rec(2, AG + 4 * D) };
    expect(resumoBaralho([c('a'), c('b')], f, AG).primeiro?.id).toBe('a');
    expect(resumoBaralho([c('a'), c('b')], f, AG, 20, true).primeiro?.id).toBe('b');
  });
});

describe('os flashcards na aba Flashcards (proposta de 30/12/2026)', () => {
  it('treino de todas as matérias: uma de cada vez, começando pela que tem o cartão que volta antes', () => {
    const l = montaTreinoFlash([
      { m: 'bio', cartoes: [c('b1'), c('b2')], flash: { b1: rec(2, AG + 3 * D), b2: rec(2, AG + 4 * D) } },
      { m: 'qui', cartoes: [c('q1'), c('q2'), c('q3')], flash: { q1: rec(2, AG + D), q2: rec(2, AG + 2 * D), q3: rec(2, AG + 9 * D) } },
    ], 20, AG);
    expect(l.map((x) => x.id)).toEqual(['q1', 'b1', 'q2', 'b2', 'q3']);
  });
  it('a sessão de uma matéria: só os vencidos, os vencidos e os novos, o treino, um tema e o cartão da busca', () => {
    const l = [{ ...c('v'), mod: 'B01' }, { ...c('n', 2), mod: 'B02' }, { ...c('d'), mod: 'B01' }];
    const f = { v: rec(1, AG - D), d: rec(2, AG + D) }, p = (so: '' | 'venc' | 'novos' | 'treino', mod = '', id = '') => montaSessaoMateria(l, f, { so, mod, c: id }, 20, AG);
    expect([p('venc'), p('novos'), p('treino', 'B01'), p('novos', '', 'd')]).toEqual([['v'], ['v', 'n'], ['v', 'd'], ['d', 'v', 'n']]);
  });
  it('os endereços de dentro da matéria levam para a aba, com o tema, o tipo e o cartão pedidos', () => {
    expect(enderecoAba('bio')).toBe('/flashcards?m=bio');
    expect(enderecoAba('bio', true, '?mod=B01&so=venc')).toBe('/flashcards?m=bio&mod=B01&so=venc');
    expect(enderecoAba('mat', true, '?c=mat-d010')).toBe('/flashcards?m=mat&c=mat-d010&so=novos');
  });
});

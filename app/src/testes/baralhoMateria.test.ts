// O baralho da matéria (proposta de 30/12/2026): a conta de cada montinho e as colunas da grade
import { describe, expect, it } from 'vitest';
import { resumoBaralho } from '../logica/sessaoFlash';
import { colunasBaralho } from '../ui/BaralhoMateria';
import type { FlashRec } from '../estado/tipos';

const AG = 1_800_000_000_000, D = 864e5;
const c = (id: string, peso = 1) => ({ id, peso });
const rec = (etapa: number, vence: number): FlashRec => ({ etapa, vence, hist: [{ ts: AG - D, v: 'a' }] }) as FlashRec;

describe('baralho da matéria', () => {
  it('com cartão vencido, a sessão é só dos vencidos, do mais antigo ao mais recente', () => {
    const r = resumoBaralho([c('a'), c('b'), c('n', 3)], { a: rec(0, AG - D), b: rec(1, AG - 3 * D) }, AG);
    expect([r.venc, r.novos, r.sessao, r.primeiro?.id]).toEqual([2, 1, 2, 'b']);
    expect(r.ordem.map((x) => x.id)).toEqual(['b', 'a', 'n']);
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

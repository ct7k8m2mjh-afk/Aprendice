import { describe, expect, it } from 'vitest';
import { reparte, type Peca } from '../ui/Paginas';

const p = (id: string, extra: Partial<Peca> = {}): Peca => ({ id, no: null, ...extra });
const alt = (o: Record<string, number>) => new Map(Object.entries(o));

describe('correção em partes (dono, 02/12/2026)', () => {
  it('tudo cabe: uma parte só, sem dividir', () => {
    expect(reparte([p('a'), p('b'), p('c')], alt({ a: 100, b: 100, c: 100 }), 400)).toEqual([[0, 1, 2]]);
  });
  it('divide só quando a próxima peça não cabe (conta o espaço entre blocos)', () => {
    expect(reparte([p('a'), p('b'), p('c')], alt({ a: 200, b: 190, c: 100 }), 400)).toEqual([[0], [1, 2]]);
  });
  it('peça colada (passo seguinte) não soma o espaço entre blocos', () => {
    expect(reparte([p('a'), p('b', { junto: true })], alt({ a: 200, b: 200 }), 400)).toEqual([[0, 1]]);
  });
  it('a resolução animada fica sozinha numa parte', () => {
    expect(reparte([p('a'), p('anim', { cheia: true }), p('c')], alt({ a: 50, c: 50 }), 400)).toEqual([[0], [1], [2]]);
  });
  it('peça maior que a parte não some: vai sozinha', () => {
    expect(reparte([p('a'), p('b')], alt({ a: 50, b: 900 }), 400)).toEqual([[0], [1]]);
  });
});

import { rotuloParte } from '../ui/Paginas';
describe('rótulo do botão de avançar', () => {
  it('diz o que vem na parte seguinte', () => {
    expect(rotuloParte('resposta')).toBe('Ver a resposta');
    expect(rotuloParte('animada')).toBe('Ver a resolução');
    expect(rotuloParte('passo-0')).toBe('Ver a resolução');
    expect(rotuloParte('passo-3')).toBe('Continuar');
    expect(rotuloParte('outras')).toBe('Continuar'); // o bloco chega fechado: não promete o que não mostra
    expect(rotuloParte('outras-B')).toBe('Continuar');
    expect(rotuloParte(undefined)).toBe('Continuar');
  });
});

import { janela } from '../ui/Paginas';
describe('bolinhas à vista (25/12/2026: com 7 partes ou mais elas passavam por cima dos botões)', () => {
  it('até 5 partes, todas aparecem', () => {
    for (let t = 1; t <= 5; t++) for (let a = 0; a < t; a++) expect(janela(t, a)).toEqual([0, t - 1]);
  });
  it('com mais de 5, são sempre 5, e a parte atual está entre elas', () => {
    for (let t = 6; t <= 20; t++) for (let a = 0; a < t; a++) {
      const [de, ate] = janela(t, a);
      expect(ate - de + 1).toBe(5);
      expect(de).toBeGreaterThanOrEqual(0);
      expect(ate).toBeLessThan(t);
      expect(a >= de && a <= ate).toBe(true);
    }
  });
  it('a atual fica no meio, menos no começo e no fim', () => {
    expect(janela(13, 0)).toEqual([0, 4]);
    expect(janela(13, 6)).toEqual([4, 8]);
    expect(janela(13, 12)).toEqual([8, 12]);
  });
});

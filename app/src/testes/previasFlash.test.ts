import { describe, expect, it } from 'vitest';
import { MAX_PREVIA, previasFlash } from '../logica/previasFlash';
import { cartoesDoPalco } from '../ui/inicio/FlashcardsInicio';
import type { Flashcard, MateriaConteudo } from '../dados/tipos';

const f = (id: string, mod: string, frente: string, img?: string): Flashcard => ({ id, mod, sub: mod + '.1', frente, verso: 'v', img });
const com = () => true;

describe('os cartões que passam no botão Flashcards da matéria', () => {
  it('sem cartões, a lista vem vazia', () => expect(previasFlash([], 5, 0, com)).toEqual([]));
  it('só perguntas curtas, com o desenho pronto e sem figura', () => {
    const l = previasFlash([f('1', 'A', 'curta?'), f('2', 'A', 'x'.repeat(MAX_PREVIA + 1)), f('3', 'B', 'com figura?', 'a.webp'), f('4', 'B', 'sem desenho?')], 5, 0, (id) => id !== '4');
    expect(l.map((c) => c.id)).toEqual(['1']);
  });
  it('matéria sem desenho pronto: as perguntas curtas, sem desenho', () => {
    expect(previasFlash([f('1', 'A', 'a?'), f('2', 'B', 'b?')], 5, 0, () => false).map((c) => c.id)).toEqual(['1', '2']);
  });
  it('uma por tema antes de repetir tema, até o número pedido', () => {
    const l = previasFlash([f('1', 'A', 'a1?'), f('2', 'A', 'a2?'), f('3', 'B', 'b1?'), f('4', 'C', 'c1?'), f('5', 'C', 'c2?')], 4, 0, com);
    expect(l.map((c) => c.mod)).toEqual(['A', 'B', 'C', 'A']);
  });
  it('troca a cada dia e não muda dentro do mesmo dia', () => {
    const cartoes = [f('1', 'A', 'a?'), f('2', 'B', 'b?'), f('3', 'C', 'c?')];
    expect(previasFlash(cartoes, 5, 1, com)[0].id).toBe('2');
    expect(previasFlash(cartoes, 5, 1, com)).toEqual(previasFlash(cartoes, 5, 1, com));
  });
});

describe('os cartões que passam no botão Flashcards do Início', () => {
  const mat = (id: string) => ({ flash: [f(id + '1', 'A', 'a?')], modulos: [] } as unknown as MateriaConteudo);
  it('um de cada matéria, sem repetir matéria, e começando por outra a cada dia', () => {
    const c = { bio: mat('b'), qui: mat('q'), mat: mat('m') };
    const dia0 = cartoesDoPalco(c, 0), dia1 = cartoesDoPalco(c, 1);
    expect(new Set(dia0.map((x) => x.m))).toEqual(new Set(['bio', 'qui', 'mat']));
    expect(dia0).toHaveLength(3);
    expect(dia1[0].m).not.toBe(dia0[0].m);
    expect(cartoesDoPalco({}, 0)).toEqual([]);
  });
});

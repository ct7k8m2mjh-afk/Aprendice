import { describe, expect, it } from 'vitest';
import { MAX_PREVIA, MAX_TEMA, previasFlash } from '../logica/previasFlash';
import type { Flashcard } from '../dados/tipos';

const f = (id: string, mod: string, frente: string, img?: string): Flashcard => ({ id, mod, sub: mod + '.1', frente, verso: 'v', img });
const mods = [{ id: 'A', nome: 'Tema A' }, { id: 'B', nome: 'Tema B' }, { id: 'C', nome: 'Tema C' }];

describe('prévias de flashcards no botão da matéria', () => {
  it('sem cartões, não há prévia', () => {
    expect(previasFlash([], mods)).toEqual([]);
  });
  it('deixa de fora cartão com figura e pergunta comprida', () => {
    const l = previasFlash([f('1', 'A', 'curta?'), f('2', 'A', 'x'.repeat(MAX_PREVIA + 1)), f('3', 'B', 'com figura?', 'a.webp')], mods, 0);
    expect(new Set(l.map((x) => x.c.id))).toEqual(new Set(['1']));
  });
  it('são sempre 4, uma por tema antes de repetir tema', () => {
    const l = previasFlash([f('1', 'A', 'a1?'), f('2', 'A', 'a2?'), f('3', 'B', 'b1?'), f('4', 'C', 'c1?'), f('5', 'C', 'c2?')], mods, 0);
    expect(l).toHaveLength(4);
    expect(l.slice(0, 3).map((x) => x.c.mod)).toEqual(['A', 'B', 'C']);
    expect(l[0].tema).toBe('Tema A');
  });
  it('com menos de 4 cartões curtos, repete', () => {
    expect(previasFlash([f('1', 'A', 'a?'), f('2', 'B', 'b?')], mods, 0).map((x) => x.c.id)).toEqual(['1', '2', '1', '2']);
  });
  it('troca a cada dia e não muda dentro do mesmo dia', () => {
    const cartoes = [f('1', 'A', 'a?'), f('2', 'B', 'b?'), f('3', 'C', 'c?')];
    expect(previasFlash(cartoes, mods, 1)[0].c.id).toBe('2');
    expect(previasFlash(cartoes, mods, 1)).toEqual(previasFlash(cartoes, mods, 1));
  });
  it('tema de nome comprido fica de fora enquanto sobram 4 cartões; se não sobram, entra', () => {
    const longo = { id: 'L', nome: 'x'.repeat(MAX_TEMA + 1) };
    const quatro = [f('1', 'A', 'a1?'), f('2', 'A', 'a2?'), f('3', 'B', 'b?'), f('4', 'C', 'c?'), f('5', 'L', 'l?')];
    expect(previasFlash(quatro, [...mods, longo], 0).map((x) => x.c.mod)).not.toContain('L');
    expect(previasFlash([f('1', 'A', 'a?'), f('5', 'L', 'l?')], [...mods, longo], 0).map((x) => x.c.mod)).toContain('L');
  });
});

import { describe, expect, it } from 'vitest';
import { questoesSortidas } from '../logica/inicio';

describe('questões sortidas de todas as matérias (Início)', () => {
  const listas = [
    { m: 'mat' as const, ids: ['m1', 'm2', 'm3'] },
    { m: 'bio' as const, ids: ['b1', 'b2'] },
    { m: 'his' as const, ids: [] },
  ];
  it('alterna as matérias e não repete questão', () => {
    const r = questoesSortidas(listas, () => false, 4, () => 0.3);
    expect(r).toHaveLength(4);
    expect(new Set(r.map((x) => x.id)).size).toBe(4);
    expect(new Set(r.slice(0, 2).map((x) => x.m)).size).toBe(2);
  });
  it('primeiro as que o aluno ainda não fez', () => {
    const r = questoesSortidas([{ m: 'mat', ids: ['m1', 'm2', 'm3'] }], (_m, id) => id !== 'm3', 1);
    expect(r).toEqual([{ m: 'mat', id: 'm3' }]);
  });
  it('para quando acabam as questões', () => {
    expect(questoesSortidas(listas, () => false, 50)).toHaveLength(5);
  });
});

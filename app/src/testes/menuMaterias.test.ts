// Seletor "Escolha sua matéria", propostas menu=a e menu=b (logica/menuMaterias.ts, logica/proposta.ts).
import { describe, expect, it } from 'vitest';
import { alterna, ehTodas, marcadasIniciais, mudouEscolha, naOrdem } from '../logica/menuMaterias';
import { lePropostaDe } from '../logica/proposta';
import type { MateriaId } from '../dados/tipos';

const ids: MateriaId[] = ['mat', 'por', 'qui', 'bio'];

describe('chave menu', () => {
  it('lê a e b; outro valor ou sem chave, nada', () => {
    expect(lePropostaDe('#/flashcards?menu=a')).toEqual({ menu: 'a' });
    expect(lePropostaDe('#/flashcards?m=bio&menu=b')).toEqual({ menu: 'b' });
    expect(lePropostaDe('#/flashcards?menu=c')).toEqual({});
    expect(lePropostaDe('#/flashcards')).toEqual({});
  });
});

describe('escolha de matérias', () => {
  it('sem escolha ou com todas: é "todas" e nada vem marcado para juntar', () => {
    expect(ehTodas([], ids)).toBe(true);
    expect(ehTodas(['bio', 'qui', 'por', 'mat'], ids)).toBe(true);
    expect(marcadasIniciais([], ids)).toEqual([]);
    expect(marcadasIniciais(ids, ids)).toEqual([]);
  });
  it('com uma escolha parcial, ela vem marcada (na ordem do menu)', () => {
    expect(ehTodas(['bio'], ids)).toBe(false);
    expect(marcadasIniciais(['bio', 'mat'], ids)).toEqual(['mat', 'bio']);
  });
  it('o Aplicar só aparece com marcação nova e não vazia', () => {
    expect(mudouEscolha([], [])).toBe(false);
    expect(mudouEscolha(['bio'], ['bio'])).toBe(false);
    expect(mudouEscolha([], ['bio'])).toBe(false);
    expect(mudouEscolha(['bio', 'qui'], ['bio'])).toBe(true);
    expect(mudouEscolha(['qui'], ['bio'])).toBe(true);
  });
  it('alterna e ordena', () => {
    expect(alterna(['bio'], 'qui')).toEqual(['bio', 'qui']);
    expect(alterna(['bio', 'qui'], 'bio')).toEqual(['qui']);
    expect(naOrdem(ids, ['bio', 'mat'])).toEqual(['mat', 'bio']);
  });
});

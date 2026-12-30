// Flashcard se estuda só na aba Flashcards (dono, 30/12/2026): o endereço da aba numa matéria e as rodadas guardadas
import { describe, expect, it } from 'vitest';
import { comRodada, lidasRodadas, linkFlash, retomaRodada, type RodadaGuardada } from '../logica/sessaoFlash';

const r = (k: string, i = 0, n = 3): RodadaGuardada => ({ k, i, res: {}, fila: Array.from({ length: n }, (_, j) => ({ m: 'bio' as const, id: k + j })) });

describe('flashcards na aba', () => {
  it('o botão da matéria abre a aba já nela; a busca, no cartão', () => {
    expect(linkFlash('bio')).toBe('/flashcards?m=bio');
    expect(linkFlash('mat', 'mat-d010')).toBe('/flashcards?m=mat&c=mat-d010');
    expect(linkFlash('mat', null)).toBe('/flashcards?m=mat');
  });
  it('a rodada de uma matéria não apaga a de todas, que continua de onde parou', () => {
    let l = comRodada([], r('todas', 2));
    l = comRodada(l, r('bio', 1));
    l = comRodada(l, r('bio', 2));
    expect(l.map((x) => [x.k, x.i])).toEqual([['bio', 2], ['todas', 2]]);
    expect(retomaRodada(l, 'todas', false)?.i).toBe(2);
    expect(retomaRodada(l, 'qui', false)).toBeNull();
  });
  it('a rodada terminada só volta ao recarregar a página: pelo botão, começa outra', () => {
    const l = [r('bio', 3)];
    expect(retomaRodada(l, 'bio', false)).toBeNull();
    expect(retomaRodada(l, 'bio', true)?.i).toBe(3);
  });
  it('a rodada vazia não se guarda, e guarda no máximo 4', () => {
    expect(comRodada([r('todas')], r('bio', 0, 0)).map((x) => x.k)).toEqual(['todas']);
    expect(['a', 'b', 'c', 'd', 'e'].reduce((l, k) => comRodada(l, r(k)), [] as RodadaGuardada[]).map((x) => x.k)).toEqual(['e', 'd', 'c', 'b']);
  });
  it('lê o formato de antes (uma rodada só) e não quebra com o que não entende', () => {
    expect(lidasRodadas(JSON.stringify(r('bio', 1))).map((x) => x.k)).toEqual(['bio']);
    expect([lidasRodadas(null), lidasRodadas('{'), lidasRodadas('[1,{"k":"x"}]')]).toEqual([[], [], []]);
  });
});

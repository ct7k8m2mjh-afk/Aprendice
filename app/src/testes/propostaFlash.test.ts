// Chave temporária de proposta do flashcard (logica/proposta.ts): só carta=<id>, que abre a rodada da aba Flashcards pelo
// cartão pedido (para os prints). As chaves que viraram padrão não são mais lidas: em 18/12/2026 cor, anel, pilha, menu,
// aviso, letra e prox; em 20/12/2026 des=2d e lay=a|b|c (a opção A, desenho embaixo da pergunta, é o cartão de sempre:
// testes em flashcardCartao.test.ts). Também a caneta que revela o desenho 2D: cobre o desenho inteiro.
import { describe, expect, it } from 'vitest';
import { lePropostaDe } from '../logica/proposta';
import { montaRodadaFlash } from '../logica/sessaoFlash';
import { caminhoPena } from '../ui/Desenho2D';

describe('chave de proposta', () => {
  it('lê carta do hash inteiro e da busca', () => {
    expect(lePropostaDe('#/flashcards?m=mat&carta=mat-d001')).toEqual({ carta: 'mat-d001' });
    expect(lePropostaDe('?carta=mat-d001')).toEqual({ carta: 'mat-d001' });
    expect(lePropostaDe('carta=fs-d005&m=fs')).toEqual({ carta: 'fs-d005' });
  });
  it('des e lay viraram padrão (20/12/2026): não são mais lidas, com nenhum valor', () => {
    for (const x of ['a', 'b', 'c']) {
      expect(lePropostaDe('#/flashcards?m=mat&des=2d&lay=' + x + '&carta=mat-d001')).toEqual({ carta: 'mat-d001' });
      expect(lePropostaDe('#/flashcards?lay=' + x)).toEqual({});
    }
    expect(lePropostaDe('#/flashcards?des=2d')).toEqual({});
    expect(lePropostaDe('des=2d&lay=a')).toEqual({});
  });
  it('as chaves que viraram padrão em 18/12/2026 também não são lidas', () => {
    for (const x of ['a', 'b', 'c', 'd']) expect(lePropostaDe('#/flashcards?prox=' + x)).toEqual({});
    expect(lePropostaDe('#/flashcards?letra=tom&des=2d&prox=d')).toEqual({});
    expect(lePropostaDe('#/flashcards?cor=materia&pilha=sem&menu=b&aviso=a&anel=sem')).toEqual({});
  });
  it('sem chave ou com valor fora do formato: nada', () => {
    expect(lePropostaDe('#/flashcards?m=mat')).toEqual({});
    expect(lePropostaDe('#/flashcards')).toEqual({});
    expect(lePropostaDe('')).toEqual({});
    expect(lePropostaDe(undefined)).toEqual({});
    expect(lePropostaDe('#/x?des=3d&prox=e&carta=<b>')).toEqual({});
    expect(lePropostaDe('#/x?carta=MAT-D001')).toEqual({});
  });
  it('carta abre a rodada; sem ela, a ordem de sempre', () => {
    const mats = [{ m: 'mat' as const, cartoes: [{ id: 'mat-a', peso: 3 }, { id: 'mat-b', peso: 2 }, { id: 'mat-d001', peso: 1 }], flash: {} }];
    expect(montaRodadaFlash(mats, 20, Date.now(), undefined).map((x) => x.id)).toEqual(['mat-a', 'mat-b', 'mat-d001']);
    expect(montaRodadaFlash(mats, 20, Date.now(), 'mat-d001').map((x) => x.id)).toEqual(['mat-d001', 'mat-a', 'mat-b']);
    expect(montaRodadaFlash(mats, 2, Date.now(), 'mat-d001').map((x) => x.id)).toEqual(['mat-d001', 'mat-a']);
    expect(montaRodadaFlash(mats, 20, Date.now(), 'bio-x').map((x) => x.id)).toEqual(['mat-a', 'mat-b', 'mat-d001']);
  });
});

describe('a caneta que revela o desenho', () => {
  const zigue = (d: string) => d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  it('sempre a mesma para o mesmo desenho, outra para outro', () => {
    expect(caminhoPena(1400, 602, 'mat-d001')).toEqual(caminhoPena(1400, 602, 'mat-d001'));
    expect(caminhoPena(1400, 602, 'mat-d001').d).not.toBe(caminhoPena(1400, 602, 'bio-d004').d);
  });
  it('passa da esquerda à direita e volta, de cima para baixo, e as passadas se sobrepõem', () => {
    for (const [w, h] of [[1400, 602], [1385, 1112], [1400, 820], [1400, 1158], [600, 1400]]) {
      const p = caminhoPena(w, h, 'x');
      expect(p.passadas).toBeGreaterThanOrEqual(4);
      expect(p.passadas).toBeLessThanOrEqual(8);
      expect(p.d.startsWith('M')).toBe(true);
      expect(p.largura).toBeGreaterThan(h / p.passadas); // passadas mais largas que o espaço entre elas
      const n = zigue(p.d);
      const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
      expect(Math.min(...xs)).toBeLessThan(0);
      expect(Math.max(...xs)).toBeGreaterThan(w);
      // a primeira e a última passadas, com a metade da largura, cobrem o alto e o pé do desenho
      expect(ys[0] - p.largura / 2).toBeLessThan(0);
      expect(ys[ys.length - 1] + p.largura / 2).toBeGreaterThan(h);
    }
  });
});

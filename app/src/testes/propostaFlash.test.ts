// Chaves temporárias de proposta do flashcard (logica/proposta.ts): des=2d, prox=d e carta=<id>. Sem a
// chave nada muda; as chaves que viraram padrão em 18/12/2026 (cor, anel, pilha, menu, aviso, letra) não são mais lidas; a rodada
// com carta começa pelo cartão pedido; a caneta que revela o desenho 2D cobre o desenho inteiro.
import { describe, expect, it } from 'vitest';
import { lePropostaDe } from '../logica/proposta';
import { montaRodadaFlash } from '../logica/sessaoFlash';
import { caminhoPena } from '../ui/Desenho2D';

describe('chaves de proposta', () => {
  it('lê do hash inteiro e da busca', () => {
    expect(lePropostaDe('#/flashcards?m=mat&des=2d&prox=d&carta=mat-d001')).toEqual({ des: '2d', prox: 'd', carta: 'mat-d001' });
    expect(lePropostaDe('?prox=d')).toEqual({ prox: 'd' });
    expect(lePropostaDe('prox=d&des=2d')).toEqual({ des: '2d', prox: 'd' });
  });
  it('as opções a, b e c do botão saíram', () => {
    for (const x of ['a', 'b', 'c']) expect(lePropostaDe('#/flashcards?prox=' + x)).toEqual({});
  });
  it('as chaves que viraram padrão em 18/12/2026 não são mais lidas', () => {
    expect(lePropostaDe('#/flashcards?letra=tom&des=2d&prox=d')).toEqual({ des: '2d', prox: 'd' });
    expect(lePropostaDe('#/flashcards?letra=tom')).toEqual({});
    expect(lePropostaDe('#/flashcards?cor=materia&pilha=sem&menu=b&aviso=a&anel=sem')).toEqual({});
    expect(lePropostaDe('#/flashcards?carta=fs-d005').carta).toBe('fs-d005');
  });
  it('sem chave ou com valor fora da lista: nada', () => {
    expect(lePropostaDe('#/flashcards?m=mat')).toEqual({});
    expect(lePropostaDe('#/flashcards')).toEqual({});
    expect(lePropostaDe('')).toEqual({});
    expect(lePropostaDe(undefined)).toEqual({});
    expect(lePropostaDe('#/x?des=3d&prox=e&carta=<b>')).toEqual({});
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

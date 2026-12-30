// Os cartões que o aluno tirou com "Não": trazer de volta, desfazer e juntar com a nuvem (proposta flash-tirados)
import { describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { BaralhoMateria } from '../ui/BaralhoMateria';
import { votaCartoes } from '../estado/tirados';
import { mesclaMateria } from '../estado/migracao';
import { estadoMateriaVazio, type FlashRec } from '../estado/tipos';
import { pegaEstado } from '../estado/loja';
import type { Flashcard } from '../dados/tipos';

Element.prototype.scrollIntoView ??= () => {}; // o jsdom não tem
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const rec = { etapa: 2, vence: 9e12, hist: [{ ts: 1, v: 'a' }] } as FlashRec;
const cartao = (id: string, mod = 'B01') => ({ id, peso: 1, mod, frente: 'Pergunta?', verso: 'Resposta' }) as unknown as Flashcard;

describe('cartões tirados', () => {
  it('trazer de volta muda só o voto: datas e acertos ficam', () => {
    const s = { ...estadoMateriaVazio(), flash: { a: rec }, flg: { a: { g: -1 as const, mod: 'B01', ts: 5 }, b: { g: -1 as const, ts: 5 }, c: { g: 1 as const, ts: 5 } } };
    const v = votaCartoes(s, ['a'], 0, 9);
    expect(v.flg).toEqual({ a: { g: 0, mod: 'B01', ts: 9 }, b: { g: -1, ts: 5 }, c: { g: 1, ts: 5 } });
    expect(v.flash).toBe(s.flash);
    expect(votaCartoes(v, ['a'], -1, 10).flg.a).toEqual({ g: -1, mod: 'B01', ts: 10 });
  });
  it('dois aparelhos: vale o voto mais recente, dos dois lados', () => {
    const com = (g: 1 | -1 | 0, ts: number) => ({ ...estadoMateriaVazio(), flg: { a: { g, ts } } });
    expect(mesclaMateria(com(0, 20), com(-1, 10)).flg.a.g).toBe(0);
    expect(mesclaMateria(com(-1, 10), com(0, 20)).flg.a.g).toBe(0);
    expect(mesclaMateria(com(-1, 30), com(0, 20)).flg.a.g).toBe(-1);
    // só num dos lados: não se perde
    expect(mesclaMateria(estadoMateriaVazio(), com(-1, 10)).flg.a.g).toBe(-1);
  });
  const desenha = (cartoes: Flashcard[], tirados: Flashcard[], aoEscolherOutra?: () => void) => {
    const el = document.createElement('div'); document.body.appendChild(el);
    act(() => createRoot(el).render(createElement(BaralhoMateria, { m: 'bio', nome: 'Biologia', cartoes, tirados, flash: {}, temas: [{ id: 'B01', nome: 'Citologia' }], voltando: false, aoEscolherOutra, aoComecar: () => {} })));
    return el;
  };
  it('todos tirados: a capa diz isso, traz de volta e leva a outra matéria; nunca "Tudo em dia"', () => {
    const outra = vi.fn(), el = desenha([], [cartao('bio-t1'), cartao('bio-t2')], outra), bt = [...el.querySelectorAll<HTMLButtonElement>('.bar-capa button')];
    expect(el.textContent).not.toContain('Tudo em dia');
    expect([el.querySelector('.bar-dia')!.textContent, ...bt.map((b) => b.textContent)]).toEqual(['Você tiroutodos os cartões', 'Trazer de volta', 'Outra matéria']);
    act(() => bt[1].click()); expect(outra).toHaveBeenCalledOnce();
    act(() => bt[0].click()); expect(['bio-t1', 'bio-t2'].map((id) => pegaEstado().materias.bio!.flg[id].g)).toEqual([0, 0]);
  });
  it('alguns tirados: a linha no pé, no singular e no plural', () => {
    const um = desenha([cartao('x')], [cartao('bio-t3')], () => {}), dois = desenha([cartao('x')], [cartao('bio-t3'), cartao('bio-t4')], () => {});
    expect([um, dois].map((e) => e.querySelector('.bar-tirados')!.textContent)).toEqual(['Você respondeu “Não” em 1 cartão, e ele saiu das sessões. Trazer de volta', 'Você respondeu “Não” em 2 cartões, e eles saíram das sessões. Trazer de volta']);
    expect(desenha([cartao('x')], [], () => {}).querySelector('.bar-tirados')).toBeNull();
  });
  it('sem a chave da proposta, a tela é a de hoje', () => {
    const el = desenha([cartao('x')], [cartao('bio-t3')]);
    expect(el.querySelector('.bar-tirados')).toBeNull();
    expect(el.querySelector('.bar-nota')!.textContent).toContain('1 cartão marcado com “Não” sai das próximas sessões.');
  });
});

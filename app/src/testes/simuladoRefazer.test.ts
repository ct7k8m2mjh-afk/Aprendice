import { describe, expect, it } from 'vitest';
import { classeCorSimulado, planoRefazer } from '../logica/simulados';

// "Refazer erradas" no resultado do simulado (proposta 2 aprovada pelo dono, 02/12/2026)
describe('planoRefazer', () => {
  const feito = {
    sid: 'conteudo:mat:M04.3,M04.4', titulo: 'Simulado de Matemática: 2 conteúdos', ts: 1000,
    itens: [
      { m: 'mat' as const, id: 'a', letra: 'B' as const, ok: true, a: 'Sistemas lineares' },
      { m: 'mat' as const, id: 'b', letra: 'A' as const, ok: false, a: 'Sistemas lineares' },
      { m: 'mat' as const, id: 'c', letra: null, ok: false, a: 'Inequações' },
      { m: 'mat' as const, id: 'd', letra: 'C' as const, ok: true, a: 'Inequações' },
    ],
  };

  it('só as erradas e as em branco, na mesma ordem', () => {
    const p = planoRefazer(feito, 180);
    expect(p.itens).toEqual([{ m: 'mat', id: 'b', a: 'Sistemas lineares' }, { m: 'mat', id: 'c', a: 'Inequações' }]);
    expect(p.segPorQuestao).toBe(180);
  });

  it('sid próprio, que mantém a cor da matéria e não acumula ao refazer de novo', () => {
    const p = planoRefazer(feito, 180);
    expect(p.sid).toBe('conteudo:mat:M04.3,M04.4|refazer:1000');
    expect(classeCorSimulado(p.sid)).toBe(' m-mat');
    expect(p.titulo).toBe('Refazer erradas · Simulado de Matemática: 2 conteúdos');
    const p2 = planoRefazer({ ...feito, sid: p.sid, titulo: p.titulo, ts: 2000 }, 180);
    expect(p2.sid).toBe('conteudo:mat:M04.3,M04.4|refazer:2000');
    expect(p2.titulo).toBe(p.titulo);
  });

  it('prova inteira: guarda a prova de cada item e não usa o sid da prova', () => {
    const p = planoRefazer({ sid: 'prova:enem-2023', titulo: 'ENEM 2023', ts: 5, itens: [{ id: 'q1', p: 'enem-2023', a: 'Matemática', m: 'mat', letra: 'A', ok: false }] }, 200);
    expect(p.itens).toEqual([{ id: 'q1', p: 'enem-2023', a: 'Matemática', m: 'mat' }]);
    expect(p.sid).not.toBe('prova:enem-2023');
  });

  it('sem erro, nada para refazer', () => {
    expect(planoRefazer({ ...feito, itens: feito.itens.filter((x) => x.ok) }, 180).itens).toEqual([]);
  });
});

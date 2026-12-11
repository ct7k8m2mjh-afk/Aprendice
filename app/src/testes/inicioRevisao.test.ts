import { describe, expect, it } from 'vitest';
import { metaDoDia, sessaoDeHoje, tempoCurto } from '../telas/Inicio';

describe('Revisão de hoje do Início', () => {
  it('meta do dia = meta semanal do cadastro dividida por 7', () => {
    expect(metaDoDia(70)).toBe(10);
    expect(metaDoDia(150)).toBe(21);
    expect(metaDoDia(300)).toBe(43);
    expect(metaDoDia(50)).toBe(7);
    expect(metaDoDia(undefined)).toBe(21);
  });
  it('para hoje: o que falta da meta do dia, nunca mais que a fila', () => {
    expect(sessaoDeHoje(61, 70, 0)).toBe(10);
    expect(sessaoDeHoje(61, 70, 4)).toBe(6);
    expect(sessaoDeHoje(61, 70, 10)).toBe(0);
    expect(sessaoDeHoje(61, 70, 25)).toBe(0);
    expect(sessaoDeHoje(5, 150, 0)).toBe(5);
    expect(sessaoDeHoje(0, 150, 0)).toBe(0);
  });
  it('tempo curto', () => {
    expect(tempoCurto(24)).toBe('cerca de 24 min');
    expect(tempoCurto(60)).toBe('cerca de 1 h');
    expect(tempoCurto(61)).toBe('cerca de 1 h 01');
  });
});

import { soDaRegiao } from '../logica/regiao';
import { respostasPorDia } from '../logica/estatisticas';
import type { Estado } from '../estado/tipos';

describe('fila de revisão e respostas do dia (dono, 07/12/2026)', () => {
  it('a fila de revisão não traz outras regiões sozinha, mesmo quando a da região zera', () => {
    const l = [{ escola: 'X', rg: 'sul' }, { escola: 'Y', rg: 'sul' }];
    expect(soDaRegiao(l, new Set(['sp'] as never[]))).toEqual([]);
    expect(soDaRegiao(l, null)).toHaveLength(2);
  });
  it('questão em branco de simulado não conta como resposta do dia', () => {
    const ts = new Date(2026, 11, 7, 10).getTime();
    const e = { materias: { mat: { q: { a: { tent: [{ letra: null, ok: false, ts, seg: 0 }] }, b: { tent: [{ letra: 'A', ok: true, ts, seg: 60 }] } } } } } as unknown as Estado;
    expect([...respostasPorDia(e).values()]).toEqual([1]);
  });
});

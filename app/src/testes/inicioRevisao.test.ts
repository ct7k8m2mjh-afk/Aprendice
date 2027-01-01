import { describe, expect, it } from 'vitest';
import { sessaoDeHoje, tempoCurto } from '../telas/Inicio';
import { diasDeEstudo, metaDeHoje, metaDoDia } from '../logica/perfil';

describe('Revisão de hoje do Início', () => {
  // dono, 03/12/2026: "se o usuario escolheu fazer 50 questoes por semana deve ser feito o calculo e dividir isso pela quantidade de dias que o
  // usuario escolheu estudar"; arredondada para cima, para a soma dos dias nunca ficar abaixo da meta
  it('meta do dia = meta da semana dividida pelos dias de estudo; sem a escolha, os 7', () => {
    expect([70, 150, 300, 50, undefined].map((m) => metaDoDia(m))).toEqual([10, 22, 43, 8, 22]);
    expect(metaDoDia(50, 5)).toBe(10);
    expect(metaDoDia(150, 5)).toBe(30);
    expect(metaDoDia(100, 3)).toBe(34);
    for (const m of [50, 70, 100, 150, 200, 300, 999]) for (let n = 1; n <= 7; n++) expect(metaDoDia(m, n) * n).toBeGreaterThanOrEqual(m);
  });
  it('a meta de hoje: conta antiga, 5 dias, dia fora e troca depois', () => {
    const quarta = new Date(2027, 0, 6, 10).getTime(), sabado = new Date(2027, 0, 9, 10).getTime();
    expect([metaDeHoje({ meta: 50 }, quarta), metaDeHoje({ meta: 50 }, sabado), metaDeHoje(null, quarta)]).toEqual([8, 8, 22]);
    const p = { meta: 50, dias: { d: [0, 1, 2, 3, 4], em: 1 } };
    expect([metaDeHoje(p, quarta), metaDeHoje(p, sabado)]).toEqual([10, 0]);
    expect(sessaoDeHoje(61, metaDeHoje(p, sabado), 0)).toBe(0);
    const depois = { meta: 50, dias: { d: [2, 5], em: 2 } };
    expect([metaDeHoje(depois, quarta), metaDeHoje(depois, sabado), metaDeHoje({ ...depois, meta: 70 }, sabado)]).toEqual([25, 25, 35]);
  });
  it('escolha vazia ou estragada vale a semana inteira', () => {
    for (const dias of [undefined, { d: [], em: 1 }, { d: [9, -1], em: 1 }, { d: 'x', em: 1 }, null]) expect(diasDeEstudo({ dias } as never)).toHaveLength(7);
    expect(diasDeEstudo({ dias: { d: [6, 0, 0, 8], em: 1 } })).toEqual([0, 6]);
  });
  it('para hoje: o que falta da meta do dia, nunca mais que a fila', () => {
    expect(sessaoDeHoje(61, 10, 0)).toBe(10);
    expect(sessaoDeHoje(61, 10, 4)).toBe(6);
    expect(sessaoDeHoje(61, 10, 10)).toBe(0);
    expect(sessaoDeHoje(61, 10, 25)).toBe(0);
    expect(sessaoDeHoje(5, 22, 0)).toBe(5);
    expect(sessaoDeHoje(0, 22, 0)).toBe(0);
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

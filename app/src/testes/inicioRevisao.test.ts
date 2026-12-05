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

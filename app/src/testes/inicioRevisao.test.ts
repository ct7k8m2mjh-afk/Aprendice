import { describe, expect, it } from 'vitest';
import { sessaoDeHoje, tempoCurto } from '../telas/Inicio';
import { minutosDe } from '../logica/hoje';

describe('Revisão de hoje do Início', () => {
  it('fila de até 40 min fica inteira', () => {
    expect(sessaoDeHoje(0, 180)).toBe(0);
    expect(sessaoDeHoje(1, 180)).toBe(1);
    expect(sessaoDeHoje(13, 180)).toBe(13); // 39 min
    expect(sessaoDeHoje(40, 60)).toBe(40);
  });
  it('fila maior vira a sessão de 25 min pelo ritmo do aluno, nunca maior que a fila', () => {
    expect(sessaoDeHoje(61, 150)).toBe(10);
    expect(sessaoDeHoje(214, 180)).toBe(8);
    expect(sessaoDeHoje(7, 360)).toBe(4); // 42 min de fila
    for (const seg of [60, 150, 360]) for (const f of [0, 1, 20, 300]) {
      const n = sessaoDeHoje(f, seg);
      expect(n).toBeLessThanOrEqual(f);
      expect(minutosDe(n, seg) <= 40 || n === 0).toBe(true);
    }
  });
  it('tempo curto', () => {
    expect(tempoCurto(24)).toBe('cerca de 24 min');
    expect(tempoCurto(60)).toBe('cerca de 1 h');
    expect(tempoCurto(61)).toBe('cerca de 1 h 01');
  });
});

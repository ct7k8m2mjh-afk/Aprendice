/** Número certo com unidade errada não sai "certo" (casos qui-p15 e qui-p17 do piloto, 16/12/2026). */
import { describe, expect, it } from 'vitest';
import { criaCorretor } from '../logica/correcao';
import type { Flashcard } from '../dados/tipos';

const p15: Flashcard = {
  id: 'qui-p15', mod: 'Q05', sub: 'Q05.1', frente: 'Qual é a concentração, em g/L, de 50 mg de soluto em 5 mL de solução?',
  verso: '10 g/L', essencial: ['10 g/L'], aceita: ['10', '10 g/l', '10g/L', '10 g·L⁻¹', '10 g por litro'],
};
const p17: Flashcard = {
  id: 'qui-p17', mod: 'Q08', sub: 'Q08.6', frente: 'Qual é o pH de uma solução com [H⁺] = 1,0 × 10⁻⁴ mol/L, a 25 °C?',
  verso: '4', essencial: ['4'], aceita: ['pH 4', 'pH = 4', 'pH=4', '4,0', 'quatro'],
};
const corr = criaCorretor([p15, p17]);
const v = (c: Flashcard, r: string) => corr(c, r).veredito;

describe('número com unidade', () => {
  it('a resposta certa continua certa', () => {
    for (const r of ['10 g/L', '10', '10 g/l', '10g/L', '10 g por litro']) expect(v(p15, r)).toBe('certo');
    for (const r of ['4', 'pH 4', 'pH = 4', '4,0']) expect(v(p17, r)).toBe('certo');
  });
  it('o mesmo número com outra unidade, mesmo que a unidade esteja na pergunta, não é certo', () => {
    for (const r of ['10 mg/L', '10 mol/L', '10 mL', '10 mg']) expect(v(p15, r)).not.toBe('certo');
    for (const r of ['4 mol/L', '4 °C', '4 mol']) expect(v(p17, r)).not.toBe('certo');
  });
});

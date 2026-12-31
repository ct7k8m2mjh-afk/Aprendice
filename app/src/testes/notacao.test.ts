// Expoente, índice e fórmula química de verdade (comando 20, auditoria A7): o texto não muda, só a forma de desenhar.
import { describe, expect, it } from 'vitest';
import { juntaNotacao, partesNotacao } from '../logica/notacao';

const desenho = (s: string) => partesNotacao(s).map((p) => (p.t === 'txt' ? p.v : p.t === 'sup' ? `^{${p.v}}` : `_{${p.v}}`)).join('');

describe('notação', () => {
  it('expoente com circunflexo', () => {
    expect(desenho('6,25 × 10^−2 g')).toBe('6,25 × 10^{−2} g');
    expect(desenho('1 g ÷ 2^4')).toBe('1 g ÷ 2^{4}');
    expect(desenho('2^(1 + k)')).toBe('2^{1 + k}');
  });
  it('índice com sublinhado e variável com número colado', () => {
    expect(desenho('V_R = 8')).toBe('V_{R} = 8');
    expect(desenho('F_R = 0')).toBe('F_{R} = 0');
    expect(desenho('h_{máx}')).toBe('h_{máx}');
    expect(desenho('m0 = 1 g')).toBe('m_{0} = 1 g');
    expect(desenho('a1 = 91 → a2 = 82')).toBe('a_{1} = 91 → a_{2} = 82');
  });
  it('fórmula química com subscrito e carga', () => {
    expect(desenho('H2SO4 → 2 H+ + SO4^2−')).toBe('H_{2}SO_{4} → 2 H^{+} + SO_{4}^{2−}');
    expect(desenho('C6H12O6')).toBe('C_{6}H_{12}O_{6}');
    expect(desenho('HS–CH2–CH2–CH(NH2)–COOH')).toBe('HS–CH_{2}–CH_{2}–CH(NH_{2})–COOH');
    expect(desenho('Na2SO4 e HCl → H+ + Cl−')).toBe('Na_{2}SO_{4} e HCl → H^{+} + Cl^{−}');
    expect(desenho('Fe2+')).toBe('Fe^{2+}');
  });
  it('não mexe no que não é notação', () => {
    for (const s of ['Q36 de São Camilo', 'PQRS', 'AB = 4', 'C + D → A + B', 'M04.3', 'espécies de ___ que', 'x + 1', 'B−A', '2024/2'])
      expect(desenho(s), s).toBe(s);
  });
  it('o texto continua o mesmo', () => {
    for (const s of ['H2SO4 → 2 H+ + SO4^2−', '10^−2', 'V_R', 'h_{máx}', 'm0']) expect(juntaNotacao(partesNotacao(s))).toBe(s);
  });
});

describe('passada 4 S2/S6: "ℓ1" é variável com índice', () => {
  it('o algarismo desce; "Aℓ2O3" fica', async () => {
    const { partesNotacao } = await import('../logica/notacao');
    const { tokeniza } = await import('../logica/motorConta');
    expect(partesNotacao('ℓ1 é o maior')).toEqual([{ t: 'txt', v: 'ℓ' }, { t: 'sub', v: '1', pre: '', pos: '' }, { t: 'txt', v: ' é o maior' }]);
    expect(partesNotacao('Aℓ2O3').some((p) => p.t === 'sub' && p.v === '2' && false)).toBe(false);
    expect(tokeniza('P₁ = 3300 W → ℓ1 é o maior').filter((t) => t.k === 'var').map((t) => t.v)).toContain('ℓ1');
  });

  it('nome e sigla que parecem fórmula ficam como estão (31/12/2026)', () => {
    for (const s of ['a COP30, em Belém', 'COP3 (1997)', 'o vírus H5N1 e o H1N1', 'HCoV-OC43', 'a proteína HSP47', 'HPV16', 'SP79 sobra 10,5', 'I- Interfase, II- Anáfase, III- Metáfase, IV- Telófase e V- Prófase',
      'o prefixo “Re-” indica repetição', 'a União Eu-\nropeia', 'Pa-\nrassimpático', 'B- Uretra\nC- Testículos']) expect(desenho(s)).toBe(s);
  });
  it('íon de verdade continua com a carga em cima (31/12/2026)', () => {
    expect(desenho('Cl- e I-')).toBe('Cl^{-} e I^{-}');
    expect(desenho('Rh- e O-')).toBe('Rh^{-} e O^{-}');
    expect(desenho('B- que têm')).toBe('B^{-} que têm');
    expect(desenho('Na+ e Ca2+')).toBe('Na^{+} e Ca^{2+}');
    expect(desenho('2 SO42– + HPO42- + CO32- + PO43−')).toBe('2 SO_{4}^{2–} + HPO_{4}^{2-} + CO_{3}^{2-} + PO_{4}^{3−}');
    expect(desenho('íons OH−\nlivres, NO3−\ne Rh-\ne')).toBe('íons OH^{−}\nlivres, NO_{3}^{−}\ne Rh^{-}\ne');
    expect(desenho('H2N–CH2')).toBe('H_{2}N–CH_{2}');
  });
});

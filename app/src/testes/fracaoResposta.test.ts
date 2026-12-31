import { describe, expect, it } from 'vitest';
import { fracoesDaResposta } from '../logica/fracaoResposta';

const v = (t: string, m = 'fis', frase = false) => fracoesDaResposta(t, m, frase).map((p) => (p.t === 'txt' ? p.v : p.t === 'frac' ? `[${p.n} ┃ ${p.d}]` : '')).join('');
// respostas do site em 30/12/2026 que ficavam com a fração na linha
describe('a fração de letras da resposta grande fica empilhada (30/12/2026)', () => {
  it('produto de letras, grupo e raiz', () => {
    expect(['xz/5 = 375.', 'ab/(1 − a).', 'y²/(√(x² − y²))', 'a.H/h', '√5 x²/5.'].map((t) => v(t, 'mat'))).toEqual(['[xz ┃ 5] = 375.', '[ab ┃ 1 − a].', '[y² ┃ √(x² − y²)]', '[a.H ┃ h]', '[√5 x² ┃ 5].']);
    expect(['Rgm/2.', 'hc/G', 'gu/v.', '2 CGmM/B².', 've/vp = √(1 − d/(2a)).', 'a razão |vA/vB| é 11.', 'L = √Δ/2A (tomado em módulo).'].map((t) => v(t)))
      .toEqual(['[Rgm ┃ 2].', '[hc ┃ G]', '[gu ┃ v].', '[2 CGmM ┃ B²].', '[ve ┃ vp] = √(1 − [d ┃ 2a]).', 'a razão |[vA ┃ vB]| é 11.', 'L = [√Δ ┃ 2A] (tomado em módulo).']);
  });
  it('coeficiente colado, produto no parêntese e pressão, volume e temperatura', () => {
    expect([v('2mg/A.'), v('são m/(mnp) e F²/(kmg)', 'fis', true), v('a nova pressão é P2 = P1V1/V2.', 'qui')]).toEqual(['[2mg ┃ A].', 'são [m ┃ mnp] e [F² ┃ kmg]', 'a nova pressão é P2 = [P1V1 ┃ V2].']);
    expect([v('ms³/kg² não confere', 'fis', true), v('2 m/s')]).toEqual(['ms³/kg² não confere', '2 m/s']);
  });
  it('concentrações da constante de equilíbrio', () => {
    expect(v('COCℓ₂ e Kc = [COCℓ₂] / [CO][Cℓ₂]', 'qui')).toBe('COCℓ₂ e Kc = [[COCℓ₂] ┃ [CO][Cℓ₂]]');
    expect(v('Keq = [Ag(NH₃)₂⁺][Cl⁻]/[NH₃]².', 'qui')).toBe('Keq = [[Ag(NH₃)₂⁺][Cl⁻] ┃ [NH₃]²].');
  });
  it('na explicação da correção também; a quantidade com unidade continua na linha', () => {
    expect(v('Começar a soma em f(0) = b: dá b/(1 − a), alternativa C, e a soma é ab/(1 − a).', 'mat', true)).toBe('Começar a soma em f(0) = b: dá [b ┃ 1 − a], alternativa C, e a soma é [ab ┃ 1 − a].');
    expect(v('Sai da fórmula −Δ/4a, sem dividir.', 'mat', true)).toBe('Sai da fórmula −[Δ ┃ 4a], sem dividir.');
    expect(v('Divida por q^2: pq/q^2 = p/q.', 'mat', true)).toBe('Divida por q^2: [pq ┃ q^2] = [p ┃ q].');
    expect(v('Trocar Kc = [C]/[B] pelo inverso.', 'qui', true)).toBe('Trocar Kc = [[C] ┃ [B]] pelo inverso.');
    for (const [t, m] of [['A taxa é de 2 μSv/h na viagem.', 'mat'], ['conduz cerca de 200 S/cm (siemens por centímetro)', 'qui'], ['o enunciado dá em kJ/(kg × K).', 'fis'], ['lê ng/mL como mg/L', 'qui'], ['Traduza 10% m/v', 'qui'], ['o par (R)/(S).', 'qui'], ['Mudam só R/S.', 'qui'], ['menor do NAD⁺/NADH', 'qui'], ['e 2^(1/ln 2) = e', 'mat'], ['o sinal em e^(−x²/2) está só no expoente', 'mat'], ['ela será 6 000^(1/x)', 'mat'], ['Mol/L vezes L', 'qui']] as const) expect(v(t, m, true)).toBe(t);
  });
  it('unidade, espécie, palavra e conjunto ficam na linha', () => {
    for (const [t, m] of [['J/(kg·K).', 'fis'], ['m³·s²/kg.', 'fis'], ['q = −1 × 10⁻⁸ C/g.', 'fis'], ['4 km/h².', 'fis'], ['(mL/min)/kg = mL/(min · kg).', 'mat'], ['2,5 cm³/g', 'fis'], ['20 000 °C/s.', 'fis'],
      ['Zn²⁺/Zn (E⁰ = −0,76 V).', 'qui'], ['duas pilhas Zn/Cu conectadas em série.', 'qui'], ['tinta rosa/vermelha', 'qui'], ['na posição orto e/ou para.', 'qui'], ['ciclodecano / decano', 'qui'], ['{x ∈ ℝ / x < 1}', 'mat'], ['o arranjo é Gm/gM', 'bio'], ['bicicleta/ciclista', 'geo']] as const) expect(v(t, m)).toBe(t);
  });
});

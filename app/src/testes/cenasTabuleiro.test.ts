import { describe, expect, it } from 'vitest';
import { CENAS_MAT } from '../ui/revisao-livro/cenas/mat';
import { AREAS_MAT } from '../logica/materiaInteira';

const casas = AREAS_MAT.flatMap((a) => a.casas.map((c) => c.nome));
const textos = (svg: string) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);

describe('cenas do tabuleiro de Matemática', () => {
  it('cada cena é de uma casa que existe no tabuleiro', () => {
    for (const nome of Object.keys(CENAS_MAT)) expect(casas).toContain(nome);
  });

  it('toda cena desenha do começo ao fim sem número quebrado, e o último quadro é a figura completa', () => {
    for (const [nome, c] of Object.entries(CENAS_MAT)) {
      expect(c.dur, nome).toBeGreaterThan(2);
      expect(c.dur, nome).toBeLessThanOrEqual(6);
      expect(c.legenda.length, nome).toBeLessThanOrEqual(64);
      expect(c.desc.length, nome).toBeGreaterThan(40);
      for (let s = 0; s <= c.dur + 0.001; s += 0.05) {
        const q = c.quadro(s);
        expect(q, `${nome} em ${s.toFixed(2)} s`).not.toMatch(/NaN|undefined|Infinity/);
      }
      // parado depois do fim: o quadro não muda mais
      expect(c.quadro(c.dur + 3), nome).toBe(c.quadro(c.dur));
      // no último quadro nada está pela metade
      expect(c.quadro(c.dur), nome).not.toMatch(/opacity="0\.\d/);
      expect(c.quadro(c.dur), nome).not.toMatch(/stroke-dashoffset="0\.\d/);
    }
  });

  it('nenhuma fração numa linha só', () => {
    for (const [nome, c] of Object.entries(CENAS_MAT)) for (const t of textos(c.quadro(c.dur))) expect(t, nome).not.toMatch(/\d\s*\/\s*\d/);
  });

  it('as contas das cenas fecham', () => {
    const fim = (n: string) => textos(CENAS_MAT[n].quadro(CENAS_MAT[n].dur));
    // 2x + 3 = 11 -> x = 4
    expect(fim('Equações e sistemas')).toEqual(expect.arrayContaining(['2x', '+ 3', '11', '− 3', '8', '2', 'x = 4']));
    expect(2 * 4 + 3).toBe(11); expect((11 - 3) / 2).toBe(4);
    // Pitágoras com 3, 4 e 5
    expect(fim('Triângulos')).toEqual(expect.arrayContaining(['9', '16', '25', '9 + 16 = 25']));
    expect(3 * 3 + 4 * 4).toBe(5 * 5);
    // raiz de 49
    expect(fim('Radiciação')).toEqual(expect.arrayContaining(['7 × 7 = 49', '49', '= 7']));
    expect((CENAS_MAT['Radiciação'].quadro(9).match(/<rect /g) || []).length).toBe(49);
    // f(x) = 2x
    expect(fim('Introdução às funções')).toEqual(expect.arrayContaining(['1', '2', '3', '4', '6', 'f(x) = 2x']));
    // y = x² − 4x + 3: raízes 1 e 3, vértice (2, −1)
    const f = (x: number) => x * x - 4 * x + 3;
    expect([f(1), f(3), f(2)]).toEqual([0, 0, -1]);
    expect(fim('Funções')).toEqual(expect.arrayContaining(['y = x² − 4x + 3', 'raízes: 1 e 3', 'vértice: (2, −1)']));
    // distância entre A(1, 1) e B(5, 4)
    expect(Math.hypot(5 - 1, 4 - 1)).toBe(5);
    expect(fim('Geometria analítica')).toEqual(expect.arrayContaining(['d² = 4² + 3²', 'd = 5']));
    // quadrado da soma
    expect(fim('Expressões numéricas e algébricas')).toEqual(expect.arrayContaining(['(a + b)²', '= a² + 2ab + b²']));
  });

  it('o seno termina a volta onde começou', () => {
    const c = CENAS_MAT['Trigonometria'];
    const p = c.quadro(c.dur).match(/<circle class="c-p" cx="([\d.]+)" cy="([\d.]+)"/)!;
    expect([+p[1], +p[2]]).toEqual([108, 100]);
  });
});

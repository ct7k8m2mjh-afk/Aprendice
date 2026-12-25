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
    expect(fim('Introdução à Geometria plana')).toEqual(expect.arrayContaining(['3', '4', '5', '9', '16', '25', '9 + 16 = 25']));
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

  it('o seno dá a volta inteira e para em 60°, com a altura à vista nos dois desenhos', () => {
    const c = CENAS_MAT['Trigonometria'];
    const pt = (s: number, cl: string) => { const p = c.quadro(s).match(new RegExp(`<circle class="${cl}" cx="([\\d.]+)" cy="([\\d.]+)"`))!; return [+p[1], +p[2]]; };
    expect(pt(4.5, 'c-p')).toEqual([108, 100]);
    expect(pt(c.dur, 'c-p')).toEqual([85, 60.16]);
    expect(pt(c.dur, 'c-p c-p2')).toEqual([156.67, 60.16]);
  });

  it('nas equações nunca aparece uma igualdade falsa nem um sinal de menos na frente do 8', () => {
    const c = CENAS_MAT['Equações e sistemas'];
    // "2x = 11" só fica inteiro na tela depois que o − 3 chegou ao lado do 11
    for (let s = 0; s < 2.15; s += 0.05) expect((c.quadro(s).match(/<text[^>]*y="78"[^>]*opacity="1"[^>]*>11</g) || []).length, `${s}`).toBe(0);
    // a barra da fração nasce no meio do 8 e só depois que ele subiu
    for (let s = 3.7; s < 4.8; s += 0.02) {
      const b = c.quadro(s).match(/<path class="c-l c-fino c-tinta"[^>]*d="M([\d.]+) 132L([\d.]+) 132"/);
      if (b) { expect((+b[1] + +b[2]) / 2).toBeCloseTo(178, 1); expect(c.quadro(s)).toMatch(/y="126"[^>]*>8</); }
      // o 2 só fica longe do x com a barra já aberta (nunca se lê "x = 8")
      const dois = c.quadro(s).match(/<text class="c-m c-mf" x="([\d.]+)"[^>]*>2</);
      if (dois && +dois[1] > 104) expect(b, s.toFixed(2)).toBeTruthy();
    }
  });
});

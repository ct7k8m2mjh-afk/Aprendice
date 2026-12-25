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

  it('Números, Funções e Geometria plana: as contas e as medidas do desenho fecham', () => {
    const fig = (n: string) => CENAS_MAT[n].quadro(CENAS_MAT[n].dur);
    const fim = (n: string) => textos(fig(n));
    // união: o elemento comum conta uma vez só, e no fim há um 3 só no desenho
    const A = [1, 2, 3], B = [3, 4];
    expect(fim('Teoria dos conjuntos')).toContain(`B = {${[...new Set([...A, ...B])].sort().join(', ')}}`);
    for (const v of [1, 2, 3, 4]) expect(fim('Teoria dos conjuntos').filter((t) => t === String(v))).toHaveLength(1);
    // dois aumentos de 10%
    expect(Math.round(100 * 1.1 * 1.1)).toBe(121);
    expect(fim('Matemática financeira')).toEqual(expect.arrayContaining(['100', '110', '121', '+ 10', '+ 11']));
    // 13 na base 2: 13 bolinhas e os algarismos
    expect((13).toString(2)).toBe('1101');
    expect((fig('Lógica e sistemas de numeração').match(/<circle /g) || []).length).toBe(13);
    expect(fim('Lógica e sistemas de numeração')).toEqual(['8', '4', '2', '1', ...(13).toString(2), '13 na base 2 é 1101']);
    // meia-vida: cada barra tem a metade da altura da anterior
    const barras = [...fig('Exponenciais e logaritmos').matchAll(/<path class="c-a[^>]*d="M[\d.]+ [\d.]+h34v([\d.]+)/g)].map((m) => +m[1]);
    expect(barras).toEqual([120, 60, 30, 15]);
    expect(fim('Exponenciais e logaritmos')).toEqual(expect.arrayContaining(['80 g', '40 g', '20 g', '10 g']));
    // soma da PA 1, 2, 3, 4, 5: duas escadas de 15 quadradinhos fazem 5 x 6
    expect((5 * (1 + 5)) / 2).toBe(1 + 2 + 3 + 4 + 5);
    expect((fig('Sequências numéricas').match(/h17v17/g) || []).length).toBe(5 * 6);
    expect(fim('Sequências numéricas')).toEqual(expect.arrayContaining(['6', '5 × (1 + 5)', '2', 'S = 15']));
    // os três cantos juntos fecham meia-volta: o conjunto vai de um lado ao outro da reta, em volta do mesmo ponto
    const cantos = [...fig('Triângulos').matchAll(/d="M106 184L([\d.]+) ([\d.]+)A40 40 0 0 0 ([\d.]+) ([\d.]+)Z/g)].map((m) => m.slice(1).map(Number)).sort((x, y) => y[0] - x[0]);
    expect(cantos).toHaveLength(3);
    expect(cantos[0].slice(0, 2)).toEqual([146, 184]); expect(cantos[0].slice(2)).toEqual(cantos[1].slice(0, 2));
    expect(cantos[1].slice(2)).toEqual(cantos[2].slice(0, 2)); expect(cantos[2].slice(2)).toEqual([66, 184]);
    // círculo: 16 fatias de raio 48; a fileira mede quase pi vezes r (com 16 fatias, menos de 1% de diferença)
    expect((fig('Áreas e polígonos').match(/A48 48 0 0 0/g) || []).length).toBe(16);
    expect(Math.abs((16 * 48 * Math.sin(Math.PI / 16)) / (Math.PI * 48) - 1)).toBeLessThan(0.01);
  });

  it('na união, os dois 3 nunca ficam colados lado a lado (se leria 33)', () => {
    for (let s = 1; s < 2.8; s += 0.02) {
      const t = [...CENAS_MAT['Teoria dos conjuntos'].quadro(s).matchAll(/x="([\d.]+)" y="([\d.]+)"[^>]*>3</g)].map((m) => [+m[1], +m[2]]);
      if (t.length === 2 && Math.abs(t[0][0] - t[1][0]) > 5) expect(Math.abs(t[0][0] - t[1][0]) > 22 || Math.abs(t[0][1] - t[1][1]) > 20, s.toFixed(2)).toBe(true);
    }
  });
});

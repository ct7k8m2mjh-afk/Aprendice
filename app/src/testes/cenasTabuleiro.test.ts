import { describe, expect, it } from 'vitest';
import { CENAS_MAT } from '../ui/revisao-livro/cenas/mat';
import { AREAS_MAT } from '../logica/materiaInteira';

const casas = AREAS_MAT.flatMap((a) => a.casas.map((c) => c.nome));
const textos = (svg: string) => [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);

describe('cenas do tabuleiro de Matemática', () => {
  it('as 30 casas têm cena, e cada cena é de uma casa que existe no tabuleiro', () => {
    expect(Object.keys(CENAS_MAT).sort()).toEqual([...casas].sort());
    expect(casas).toHaveLength(30);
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
    expect(fim('Ângulos, Pitágoras e semelhança')).toEqual(expect.arrayContaining(['3', '4', '5', '9', '16', '25', '9 + 16 = 25']));
    expect(3 * 3 + 4 * 4).toBe(5 * 5);
    // os 9 e os 16 quadradinhos param nas 25 casas do quadrado da hipotenusa, uma em cada casa
    const casa = [...CENAS_MAT['Ângulos, Pitágoras e semelhança'].quadro(4.3).matchAll(/translate\(([\d.]+) ([\d.]+)\) rotate\(36\.87 0 0\)/g)].map((m) => {
      const x = (+m[1] - 96) / 14, y = (+m[2] - 86) / 14; return `${(0.8 * x + 0.6 * y).toFixed(1)} ${(0.6 * x - 0.8 * y).toFixed(1)}`;
    });
    expect(new Set(casa).size).toBe(25); for (const c of casa) expect(c).toMatch(/^[0-4]\.5 [0-4]\.5$/);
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
    expect(fim('Geometria analítica')).toEqual(expect.arrayContaining(['4', '3', 'd² = 4² + 3²', 'd² = 25', 'd = 5']));
    // proporção: 2 copos de polpa para 3 de água; o dobro, 4 para 6
    expect(fim('Razão e proporção')).toEqual(expect.arrayContaining(['2', '3', '4', '6', '× 2']));
    expect(2 / 3).toBe(4 / 6);
  });

  it('o seno dá a volta inteira e para em 60°, com a altura à vista nos dois desenhos', () => {
    const c = CENAS_MAT['Trigonometria'];
    const pt = (s: number, cl: string) => { const p = c.quadro(s).match(new RegExp(`<circle class="${cl}" cx="([\\d.]+)" cy="([\\d.]+)"`))!; return [+p[1], +p[2]]; };
    expect(pt(4.5, 'c-p')).toEqual([108, 100]);
    expect(pt(c.dur, 'c-p')).toEqual([85, 60.16]);
    expect(pt(c.dur, 'c-p c-p2')).toEqual([156.67, 60.16]);
  });

  it('na onda do seno, a linha tracejada nunca passa por cima do 0°', () => {
    for (let s = 0; s <= 5.6; s += 0.02) {
      const q = CENAS_MAT['Trigonometria'].quadro(s), l = q.match(/<path class="c-pj" opacity="([\d.]+)" d="M[\d.]+ ([\d.]+)L/);
      if (q.includes('>0°<') && l && +l[1] > 0) expect(+l[2], s.toFixed(2)).toBeLessThan(108);
    }
  });

  it('nas equações nunca aparece uma igualdade falsa nem um sinal de menos na frente do 8', () => {
    const c = CENAS_MAT['Equações e sistemas'];
    // "2x = 11" só fica inteiro na tela depois que o − 3 chegou ao lado do 11
    for (let s = 0; s < 2.15; s += 0.05) expect((c.quadro(s).match(/<text[^>]*y="73"[^>]*opacity="1"[^>]*>11</g) || []).length, `${s}`).toBe(0);
    // a barra da fração nasce no meio do 8 e só depois que ele subiu
    for (let s = 3.7; s < 4.8; s += 0.02) {
      const b = c.quadro(s).match(/<path class="c-l c-fino c-tinta"[^>]*d="M([\d.]+) 124L([\d.]+) 124"/);
      if (b) { expect((+b[1] + +b[2]) / 2).toBeCloseTo(179, 1); expect(c.quadro(s)).toMatch(/y="117"[^>]*>8</); }
      // o 2 só fica longe do x com a barra já aberta (nunca se lê "x = 8")
      const dois = c.quadro(s).match(/<text class="c-m c-mf" x="([\d.]+)"[^>]*>2</);
      if (dois && +dois[1] > 118) expect(b, s.toFixed(2)).toBeTruthy();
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

  it('Segmento, isometrias, Geometria espacial, cônicas e contagem: as medidas do desenho fecham', () => {
    const fig = (n: string, s = CENAS_MAT[n].dur) => CENAS_MAT[n].quadro(s);
    const fim = (n: string) => textos(fig(n));
    // razão 8 : 4 = 2, e a barra de AS é feita de dois pedaços iguais a SB
    expect(fim('Razão de divisão de segmento')).toEqual(expect.arrayContaining(['AS', 'SB', '8', '4', '= 2']));
    expect((fig('Razão de divisão de segmento').match(/h80v16h-80Z/g) || []).length).toBe(3);
    const pt = (svg: string, c: string) => [...svg.matchAll(new RegExp(`<circle class="${c}" cx="([\\d.]+)" cy="([\\d.]+)"`, 'g'))].map((m) => [+m[1], +m[2]]);
    const [A, B, P] = pt(fig('Razão de divisão de segmento'), 'c-p[^"]*');
    expect((P[0] - A[0]) / (B[0] - P[0])).toBe(2);
    // isometrias: só deslocar, girar 90° e virar (x vira −x): nada muda de tamanho no fim
    const iso = fig('Isometrias');
    expect(iso).toMatch(/rotate\(-90 0 0\)/); expect(iso).toContain('d="M-8 0V-58L-35 -46L-8 -34"'); expect(iso).not.toMatch(/scale\(/);
    // três cones = um cilindro: o nível sobe um terço da altura por cone
    const nivel = (s: number) => { const m = fig('Geometria espacial', s).match(/d="M32 ([\d.]+)V178A42 8/); return m && fig('Geometria espacial', s).includes(`${m[0]} 0 0 0 116 178V${m[1]}Z`) ? 178 - +m[1] : 0; };
    expect([nivel(0.8), nivel(2.0), nivel(3.4), nivel(6)].map((v) => +(v / 70).toFixed(2))).toEqual([0, 0.33, 0.67, 1]);
    expect(fim('Geometria espacial')).toEqual(expect.arrayContaining(['V do cone', '=', 'A · h', '3']));
    // Euler no cubo: 8 vértices desenhados, 12 arestas (as tracejadas são as de trás) e 6 faces
    const cubo = fig('Geometria posicional e poliedros');
    expect((cubo.match(/<circle /g) || []).length).toBe(8); expect((cubo.match(/<path class="c-(l|pj)"/g) || []).length).toBe(12);
    expect(8 - 12 + 6).toBe(2); expect(fim('Geometria posicional e poliedros')).toEqual(['8', 'vértices', '12', 'arestas', '6', 'faces', '8 − 12 + 6', '= 2']);
    // pirâmide: o triângulo tirado de dentro é retângulo, com h e a na mesma escala (6 e 3)
    const tri = fig('Pirâmide regular e inscrições').match(/<path class="c-l" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)Z"/)!.slice(1).map(Number);
    expect(tri[0]).toBe(tri[2]); expect(tri[3]).toBe(tri[5]); expect((tri[3] - tri[1]) / (tri[4] - tri[2])).toBe(2);
    // elipse: em todo instante, a soma das distâncias aos focos é 2a = 160 e os dois pedaços da barra são essas distâncias
    for (let s = 0.6; s <= 5.8; s += 0.05) {
      const q = fig('Cônicas', s), [x, y] = pt(q, 'c-p')[0], d1 = Math.hypot(x - 102, y - 76), d2 = Math.hypot(x - 198, y - 76);
      expect(d1 + d2, s.toFixed(2)).toBeCloseTo(160, 1);
      const barra = [...q.matchAll(/151h([\d.]+)v16/g)].map((m) => +m[1]);
      expect(barra[0]).toBeCloseTo(d1, 1); expect(barra[1]).toBeCloseTo(d2, 1);
    }
    // 3 camisas x 2 calças: 6 combinações, mais as 3 camisas e as 2 calças de amostra
    expect((fig('Análise combinatória').match(/d="M-7 0/g) || []).length).toBe(3 + 6);
    expect((fig('Análise combinatória').match(/d="M-9 0H9/g) || []).length).toBe(2 + 6);
    expect(fim('Análise combinatória')).toEqual(['3 × 2 = 6']);
  });

  it('Contagem, estatística e Álgebra avançada: as contas fecham', () => {
    const fig = (n: string, s = CENAS_MAT[n].dur) => CENAS_MAT[n].quadro(s);
    const fim = (n: string) => textos(fig(n));
    // Pascal: as linhas são os coeficientes binomiais
    const bin = (n: number, k: number): number => (k === 0 || k === n ? 1 : bin(n - 1, k - 1) + bin(n - 1, k));
    const linhas = [0, 1, 2, 3, 4].flatMap((n) => Array.from({ length: n + 1 }, (_, k) => String(bin(n, k))));
    expect(fim('Fatorial e binômio de Newton')).toEqual([...linhas, '3 + 3 = 6']);
    // dois dados: 36 casas; as marcadas são exatamente os pares de soma 7
    const dados = fig('Probabilidade');
    expect((dados.match(/h22v22/g) || []).length).toBe(36);
    const marcas = [...dados.matchAll(/<circle class="c-p" cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => [(+m[2] - 36) / 24 + 0.5, (+m[1] - 32) / 24 + 0.5]);
    expect(marcas).toHaveLength(6); for (const [a, b] of marcas) expect(a + b).toBe(7);
    let sete = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === 7) sete++;
    expect(sete).toBe(6); expect(6 / 36).toBe(1 / 6);
    // nos dados, o par mostrado sempre soma 7
    for (let s = 1.5; s <= 5.8; s += 0.05) expect((fig('Probabilidade', s).match(/class="c-p2"/g) || []).length, s.toFixed(2)).toBe(7);
    // média: 16 blocos no começo e no fim; no fim, 4 em cada coluna
    expect((2 + 6 + 3 + 5) / 4).toBe(4);
    const colunas = (s: number) => { const c: Record<string, number> = {}; for (const m of fig('Estatística', s).matchAll(/<path class="c-a[^>]*d="M([\d.]+) /g)) c[m[1]] = (c[m[1]] || 0) + 1; return c; };
    expect(Object.values(colunas(1.2))).toEqual(expect.arrayContaining([2, 6, 3, 5])); expect(Object.values(colunas(5.4))).toEqual([4, 4, 4, 4]);
    // produto de matrizes
    const A = [[1, 2], [3, 4]], B = [[2, 0], [1, 3]], C = A.map((l) => [0, 1].map((j) => l[0] * B[0][j] + l[1] * B[1][j]));
    expect(C).toEqual([[4, 6], [10, 12]]);
    expect(fim('Álgebra linear')).toEqual(expect.arrayContaining(['4', '6', '10', '12', '×', '+']));
    // Briot-Ruffini: x² − 5x + 7 = (x − 2)(x − 3) + 1
    for (const x of [-2, 0, 1, 2, 5]) expect(x * x - 5 * x + 7).toBe((x - 2) * (x - 3) + 1);
    expect(fim('Polinômios')).toEqual(expect.arrayContaining(['+2', '−3', '−6', 'quociente', 'x − 3', 'resto', '1']));
    // cúbica: os três pontos marcados estão no eixo x, em −1, 1 e 2
    const r = [...fig('Equações polinomiais').matchAll(/<circle class="c-p" cx="([\d.]+)" cy="84"/g)].map((m) => (+m[1] - 118) / 46);
    expect(r).toEqual([-1, 1, 2]);
    // potências de i: cada conta da lista é um giro de 90°
    const vezesI = ([a, b]: number[]) => [-b || 0, a]; let z = [1, 0]; const nome = ([a, b]: number[]) => (b ? (b > 0 ? 'i' : '−i') : a > 0 ? '1' : '−1');
    for (let k = 0; k < 4; k++) { const w = vezesI(z); expect(fim('Números complexos')).toContain(`${nome(z)} · i = ${nome(w)}`); z = w; }
    expect(z).toEqual([1, 0]);
  });

  it('na matriz, o número que acende fica exatamente em cima do que já está ali; na cúbica, cada fator entra depois da raiz dele', () => {
    const m = CENAS_MAT['Álgebra linear'];
    for (let s = 1.4; s < 2.6; s += 0.02) for (const v of [1, 2]) {
      const ys = [...m.quadro(s).matchAll(new RegExp(`<text class="c-m( c-mf)?" x="[\\d.]+" y="([\\d.]+)"[^>]*>${v}<`, 'g'))].map((x) => +x[2]).filter((y) => y > 40 && y < 120);
      for (const y of ys) expect([66, 104], `${v} em ${s.toFixed(2)}`).toContain(y);
    }
    const c = CENAS_MAT['Equações polinomiais'], raizes = (s: number) => (c.quadro(s).match(/<circle class="c-p" cx="[\d.]+" cy="84"/g) || []).length, fatores = (s: number) => textos(c.quadro(s)).filter((x) => x.startsWith('(x')).length;
    for (let s = 0; s <= c.dur; s += 0.05) expect(fatores(s), s.toFixed(2)).toBeLessThanOrEqual(raizes(s));
    expect(textos(c.quadro(c.dur)).join('')).toContain('(x + 1)(x − 1)(x − 2)= 0');
  });
});

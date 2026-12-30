/**
 * O gráfico que nasce da conta (M05.2, página 1). Aqui se confere a matemática de cada quadro por outro caminho: a função vem
 * da forma fatorada, (x − 1)(x − 5), e tudo é lido do desenho, em pixels. O que vale para toda cena está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { corta, igualdades, leQuadro, linhasDe, mede, type Nome, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M05.2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

type Valores = Record<string, number>;
interface Trilha { nome: string; a: number; b: number; luz?: boolean }
interface Momento { ini: number; fim: number; fala: string; partes: { t: string; a: number }[]; trilhas: Trilha[] }
const C = cenaMjs as { alturas: number[]; linha: { M: Momento[]; dur: number }; numeros: () => Record<string, number | number[]>; desenho: (H: number, E?: Valores) => string };
const estado = (tempoMjs as { estado: (L: unknown, t: number) => { E: Valores; pedacos: { t: string; op: number }[] } }).estado;
const g = (x: number) => (x - 1) * (x - 5), num = (v: number) => String(v).replace('-', '−'), XS = [0, 1, 2, 3, 4, 5, 6];
const L = C.linha, M = L.M, q = (H: number, t: number) => leQuadro(C.desenho(H, estado(L, t).E));
const cada = (n: number, de = 0, ate = L.dur) => Array.from({ length: Math.floor((ate - de) * n) + 1 }, (_, i) => de + i / n);
const trilha = (k: number, nome: string) => { const x = M[k].trilhas.find((y) => y.nome === nome && !y.luz)!; return { a: M[k].ini + x.a, b: M[k].ini + x.b }; };
/** o palco lido do desenho pronto: a raiz 1, a raiz 5 e o vértice dão a escala */
const palco = (H: number) => {
  const Q = leQuadro(C.desenho(H)), [r1, r5] = Q.pontos.filter((p) => p.c === 'f-P').sort((a, b) => a.x - b.x), v = Q.pontos.find((p) => p.c === 'f-b2')!;
  const ex = (r5.x - r1.x) / 4, ey = (v.y - r1.y) / 4; return { X: (x: number) => r1.x + (x - 1) * ex, Y: (y: number) => r1.y - y * ey, ex, ey };
};
const px = (a: number, b: number, e: number, d: string) => expect(Math.abs(a - b), `${d}: ${a.toFixed(1)} e devia ser ${b.toFixed(1)}`).toBeLessThanOrEqual(e);
const curva = (Q: Quadro) => Q.tracos.filter((x) => x.c === 'f-arco');
/** os momentos: o expoente · reta ou parábola · o 0 · 1, 2 e 3 · 4, 5 e 6 · a curva · as raízes · o vértice */
const [EXPO, TIPO, ZERO, DESCE, SOBE, CURVA, RAIZ, MEIO] = [0, 1, 2, 3, 4, 5, 6, 7], daVez = (x: number) => (x ? (x <= 3 ? DESCE : SOBE) : ZERO);
/** o instante em que a parte de cada x acaba */
const fim = (x: number) => trilha(daVez(x), 'h' + x).b;
/** de 4 a 6: a conta de cada x numa linha só (a letra de cima fica: três linhas, ou duas na altura menor) */
const curta = (x: number) => `f( ${x} ) = ${x * x} − ${6 * x} + 5 = ${num(g(x))}`;
/** a conta com o x no lugar e, embaixo dela, a passagem (refeita aqui: x ao quadrado, 6 vezes x e o resultado pela forma fatorada) */
const conta = (x: number) => `f( ${x} ) = ${x}² − 6 · ${x} + 5`, passagem = (x: number) => `= ${x * x} − ${6 * x} + 5 = ${num(g(x))}`;
const linhas = (Q: Quadro, op: number) => linhasDe(Q.nomes.filter((n) => n.op > op && n.c.includes('f-mao')));
/** o que está escrito na linha da passagem (o que ainda desce para ela também conta) */
const naPassagem = (Q: Quadro, op = 0.02) => { const y = Q.nomes.find((n) => n.s.startsWith('f(x)'))!.y + 60; return Q.nomes.filter((n) => n.op > op && n.c.includes('f-mao') && n.y > y - 11 && n.y < y + 0.5).sort((a, b) => a.x0 - b.x0); };
/** o ponto do x inteiro, quando já está à vista */
const pontoDe = (Q: Quadro, X: (x: number) => number, x: number, op = 0.9) => Q.pontos.find((p) => p.c === 'f-A' && p.op > op && p.r > 5 && Math.abs(p.x - X(x)) < 0.2);
/** onde está a tinta de uma letra à mão (px a partir do começo dela, na letra de 28): a letra é inclinada e a tinta passa do lugar dela. Medido no navegador */
const TINTA: Record<string, [number, number]> = { x: [1.3, 11.8], 0: [3.5, 14.9], 1: [4.4, 14.9], 2: [3.1, 14.9], 3: [3.9, 14.9], 6: [3.5, 14.4] };
const tinta = (n: Nome, i: number) => { const x = n.x0 + (i ? mede(n.s.slice(0, i), 'c', 28).w : 0); return TINTA[n.s[i]].map((v) => x + v); };

it('os números da página: raízes 1 e 5, vértice (3, −4) e c = 5', () => {
  const N = C.numeros(); expect(N.raizes).toEqual([1, 5]); expect([N.xv, N.yv]).toEqual([3, -4]); expect(N.c).toBe(5); expect(N.alturas).toEqual(XS.map((x) => g(x) + 0));
});

describe.each(process.env.SABOTA ? [C.alturas[0], C.alturas.at(-1)!] : C.alturas)('altura %i', (H) => {
  const { X, Y } = palco(H);
  it('a figura pronta: a curva inteira em cima da função, o vértice no lugar e a mesma escala nos dois lados', () => {
    const Q = leQuadro(C.desenho(H)), c = curva(Q); expect(c.length).toBeGreaterThan(100);
    for (const s of c) for (const [x, y] of [[s.x1, s.y1], [s.x2, s.y2]]) px(y, Y(g((x - X(0)) / (X(1) - X(0)))), 0.6, `curva em x = ${x}`);
    px(c[0].x1 + c.at(-1)!.x2, 2 * X(3), 0.2, 'a curva é igual dos dois lados do 3'); expect(c[0].x1).toBeLessThan(X(0)); expect(c.at(-1)!.x2).toBeGreaterThan(X(6));
    const v = Q.pontos.find((p) => p.c === 'f-b2')!, e = Q.pontos.find((p) => p.c === 'f-A')!; px(v.x, X(3), 0.1, 'x do vértice'); px(e.x, X(0), 0.1, 'x do corte'); px(e.y, Y(5), 0.2, 'c = 5');
    expect(Q.nomes.map((n) => n.s)).toEqual(expect.arrayContaining(['f(x) = x² − 6x + 5', 'c = 5', 'vértice (3, −4)', 'eixo de simetria', 'parábola']));
    expect(Q.areas.filter((a) => a.c.startsWith('f-vez') || a.c === 'f-tri'), 'nenhuma luz fica acesa na figura pronta').toEqual([]);
  });
  it('cada nome está ao lado do ponto dele: uma raiz em cada ponto azul, c = 5 na altura 5, o vértice embaixo do ponto', () => {
    const Q = leQuadro(C.desenho(H)), meio = (n: Nome) => [(n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2], perto = (n: Nome) => { const [x, y] = meio(n); return [...Q.pontos].reverse().map((p) => ({ p, d: Math.hypot(p.x - x, p.y - y) })).sort((a, b) => a.d - b.d)[0]; };
    const r = Q.nomes.filter((n) => n.s === 'raiz').map(perto); expect(r.map((v) => v.p.c)).toEqual(['f-P', 'f-P']); for (const v of r) expect(v.d, 'a raiz longe do ponto dela').toBeLessThanOrEqual(45); expect(r[0].p.x).not.toBe(r[1].p.x);
    const c = Q.nomes.find((n) => n.s === 'c = 5')!, v = Q.nomes.find((n) => n.s.startsWith('vértice'))!, e = Q.nomes.find((n) => n.s === 'eixo de simetria')!;
    px(c.y, Y(5) + 7, 1, 'c = 5 na altura 5'); expect(X(0) - c.x1, 'c = 5 encostado no eixo y').toBeGreaterThan(8); expect(X(0) - c.x1).toBeLessThan(22);
    expect(perto(v).p.c).toBe('f-b2'); px(meio(v)[0], X(3), 1, 'o nome do vértice no meio'); expect(v.y0).toBeGreaterThan(Y(-4) + 9); expect(e.x0 - X(3), 'o nome do eixo de simetria ao lado dele').toBeGreaterThan(4); expect(e.x0 - X(3)).toBeLessThan(16);
  });
  it('o nome "parábola" fica ao lado da curva, sem encostar nela, entra quando o lápis passa e não sai mais', () => {
    const { a, b } = trilha(CURVA, 'lapis'), nome = (t: number) => q(H, t).nomes.find((n) => n.s === 'parábola'); expect(nome(a + 0.5 * (b - a))).toBeFalsy(); for (const t of cada(10, b)) expect(nome(t)?.op, `${t.toFixed(2)} s`).toBe(1);
    const n = nome(L.dur)!, d = Math.min(...curva(leQuadro(C.desenho(H))).map((r) => Math.hypot(Math.max(n.x0 - r.x2, 0, r.x2 - n.x1), Math.max(n.y0 - r.y2, 0, r.y2 - n.y1)))); expect(d).toBeGreaterThan(8); expect(d).toBeLessThan(30);
  });
  it('a caixinha azul fica no meio da letra que ela marca, com a letra inteira dentro, e não cobre a vizinha', () => {
    const ve = (t: number, x: string, y: number, onde: (n: Nome[]) => [Nome, number][]) => {
      const Q = q(H, t), N = onde(Q.nomes.filter((n) => n.c.includes('f-mao') && Math.abs(n.y - y) < 1)), K = Q.areas.filter((a) => a.c === 'f-vez' && a.op > 0.9 && a.pts[0][1] < y && a.pts[2][1] > y).map((a) => [a.pts[0][0], a.pts[1][0]]).sort((a, b) => a[0] - b[0]);
      expect(N.length, `${t.toFixed(2)} s`).toBe(3); expect(K.length, `${t.toFixed(2)} s: três caixinhas`).toBe(3);
      N.forEach(([n, i], k) => { const [a, b] = tinta(n, i), d = `${t.toFixed(2)} s: a caixinha ${k + 1} do ${x}`; px((K[k][0] + K[k][1]) / 2, (a + b) / 2, 1, d); expect(K[k][0], d).toBeLessThan(a); expect(K[k][1], d).toBeGreaterThan(b); });
      return { Q, K };
    };
    const L1 = leQuadro(C.desenho(H)).nomes.find((n) => n.s.startsWith('f(x)'))!.y, nos = (N: Nome[]) => N.filter((n) => n.s.startsWith('f(x)')).flatMap((n) => [...n.s].flatMap((c, i): [Nome, number][] => (c === 'x' ? [[n, i]] : [])));
    for (const t of [M[ZERO].ini + 0.3]) { const { Q, K } = ve(t, 'x', L1, nos), n = Q.nomes.find((v) => v.s.startsWith('f(x)'))!; expect(tinta(n, n.s.indexOf('6'))[1] - K[2][0], 'a caixinha do x cobre o 6').toBeLessThan(2); }
    for (const x of [0, 1, 2, 3]) ve(fim(x) - 1e-6, String(x), L1 + 30, (N) => N.filter((n) => n.op > 0.9 && (n.s === x + '²' || (n.s === String(x) && n.x0 < X(4) + 34))).sort((a, b) => a.x0 - b.x0).slice(0, 3).map((n) => [n, 0]));
  });
  it('o expoente 2 da função acende quando a frase fala dele: no começo, com a parábola pequena e com a curva', () => {
    const n = leQuadro(C.desenho(H)).nomes.find((v) => v.s.startsWith('f(x)'))!, x0 = n.x0 + mede('f(x) = x', 'c', 28).w, w = mede('²', 'c', 28), acesa = (t: number) => q(H, t).areas.filter((a) => a.c === 'f-vez' && a.op > 0.9 && a.pts[2][1] < n.y - 4);
    for (const t of [0.5, M[TIPO].fim - 0.1, trilha(CURVA, 'lapis').a + 0.3, M[CURVA].fim - 0.1]) { const K = acesa(t); expect(K.length, `${t.toFixed(2)} s`).toBe(1); const [[a, b], , [c, d]] = K[0].pts; px((a + c) / 2, x0 + w.w / 2 + 2, 1.6, 'no meio do 2'); expect(b).toBeLessThanOrEqual(n.y - w.sobe); expect(d).toBeGreaterThanOrEqual(n.y + w.desce); expect(b).toBeGreaterThanOrEqual(0); }
    for (const t of [trilha(TIPO, 'reta').b, M[DESCE].ini + 3, trilha(CURVA, 'lapis').a, M[RAIZ].fim - 0.1]) expect(acesa(t), `${t.toFixed(2)} s`).toEqual([]);
  });
  it('expoente 1 dá reta, e 2 dá parábola: cada desenho nasce com a frase dele, em cima do nome dele, e sai antes de os eixos entrarem', () => {
    const reta = trilha(TIPO, 'reta'), para = trilha(TIPO, 'para'), m = M[TIPO], nome = (Q: Quadro, s: string) => Q.nomes.find((n) => n.s === s && n.op > 0.02), lado = (Q: Quadro, c: string) => Q.tracos.filter((r) => r.c === c);
    let Q = q(H, para.a - 1e-6); expect(estado(L, para.a - 1e-6).pedacos.map((p) => p.op)).toEqual([1, 0]); expect(nome(Q, 'expoente 1')).toBeTruthy(); expect(nome(Q, 'expoente 2')).toBeFalsy(); expect(curva(Q)).toEqual([]);
    const r = lado(Q, 'f-c'); expect(r.length).toBe(1); expect(r[0].x2 - r[0].x1).toBeGreaterThan(100); expect(r[0].y2).toBeLessThan(r[0].y1); expect(reta.b).toBeLessThan(para.a);
    Q = q(H, m.fim - 0.1); const c = curva(Q), n1 = nome(Q, 'expoente 1')!, n2 = nome(Q, 'expoente 2')!, baixo = c.reduce((a, b) => (b.y2 > a.y2 ? b : a)), e = (c[0].y1 - baixo.y2) / (c[0].x1 - baixo.x2) ** 2;
    for (const s of c) px(s.y1, baixo.y2 + e * (s.x1 - baixo.x2) ** 2, 0.8, 'a pequena é uma parábola'); px(c[0].y1, c.at(-1)!.y2, 0.3, 'as duas pontas na mesma altura'); px((n2.x0 + n2.x1) / 2, baixo.x2, 1.5, 'o nome no meio da parábola'); expect(n1.x1).toBeLessThan(n2.x0 - 60); expect(n1.y).toBe(n2.y);
    expect([lado(Q, 'f-c')[0].op < 0.4, n1.op < 0.4, c[0].op, n2.op], 'a reta apaga e a parábola fica').toEqual([true, true, 1, 1]);
    for (const t of cada(60, M[ZERO].ini, trilha(ZERO, 'eixos').b)) { const F = q(H, t); if (F.nomes.some((n) => /^\d$/.test(n.s) && n.c.includes('f-t'))) expect(F.nomes.some((n) => n.s.startsWith('expoente')) || curva(F).length > 0, `${t.toFixed(2)} s`).toBe(false); }
  });
  it('os números do eixo ficam a 1 px do lugar, embaixo do eixo, e nenhuma barra passa por cima deles', () => {
    for (const t of cada(12, trilha(ZERO, 'eixos').b)) {
      const Q = q(H, t), eixo = Q.nomes.filter((n) => /^\d$/.test(n.s) && n.c.includes('f-t') && !n.c.includes('t-m') && n.y > Y(0) + 20 && n.y < Y(0) + 34); expect(eixo.map((n) => +n.s).sort(), `${t.toFixed(2)} s`).toEqual(XS);
      for (const n of eixo) { if (+n.s) px((n.x0 + n.x1) / 2, X(+n.s), 1, `${t.toFixed(2)} s: número ${n.s}`); for (const r of Q.tracos) if (r.c !== 'f-ax' || Math.abs(r.x1 - X(0)) > 1) expect(corta(n, r), `${t.toFixed(2)} s: um traço ${r.c} por cima do ${n.s}`).toBe(false); }
    }
  });
  it('cada x: a janela para no número dele, a barra vai do eixo até o y certo e, até o 3, a conta leva esse número nos três lugares e a passagem dele embaixo', () => {
    for (const x of XS) {
      const Q = q(H, fim(x) - 1e-6), v = g(x);
      expect(linhas(Q, 0.04).filter((s) => !s.startsWith('f(x)')), `x = ${x}`).toEqual(x <= 3 ? [conta(x), passagem(x)] : H > 240 ? [4, 5, 6].filter((v) => v <= x).map(curta) : { 4: [curta(4)], 5: [curta(4), curta(5)], 6: [curta(6), curta(5)] }[x]);
      const jan = Q.areas.filter((a) => a.c === 'f-vez' && a.op > 0.9).map((a) => (a.pts[0][0] + a.pts[1][0]) / 2); // três na conta (e três nas letras, com o 0) e uma no eixo
      expect(jan.some((c) => Math.abs(c - (x ? X(x) : X(0) - 14)) < 1.5), `x = ${x}: a janela no eixo`).toBe(true);
      const barra = Q.tracos.filter((r) => r.c === 'f-r' && r.op > 0.9 && Math.abs(r.x1 - X(x)) < 0.2), ponto = Q.pontos.find((p) => p.op > 0.9 && Math.abs(p.x - X(x)) < 0.2 && Math.abs(p.y - Y(v)) < 0.6);
      expect(ponto, `x = ${x}: o ponto em (${x}, ${v})`).toBeTruthy();
      if (v) { const ys = barra.flatMap((r) => [r.y1, r.y2]); px(v > 0 ? Math.max(...ys) : Math.min(...ys), Y(0), 0.2, `x = ${x}: a barra sai do eixo`); px(v > 0 ? Math.min(...ys) : Math.max(...ys), Y(v), 0.6, `x = ${x}: a barra chega na altura`); } else expect(barra).toEqual([]);
      if (x > 3 && v) { const par = Q.tracos.filter((r) => r.c === 'f-r' && r.op > 0.9 && Math.abs(r.x1 - X(6 - x)) < 0.2), alto = (R: typeof par) => R.reduce((s, r) => s + Math.abs(r.y2 - r.y1), 0); px(alto(par), alto(barra), 0.3, `x = ${x}: a gêmea do outro lado`); }
      if (x) expect(Q.nomes.some((n) => n.s === num(v) && n.c.includes('t-m') && n.op > 0.9 && Math.hypot((n.x0 + n.x1) / 2 - X(x), (n.y0 + n.y1) / 2 - Y(v)) < 42), `x = ${x}: o valor ao lado do ponto`).toBe(true);
    }
  });
  it('o lápis: ponta em cima da função, ritmo constante na curva, e só sai com todos os pontos no lugar', () => {
    const { a, b } = trilha(CURVA, 'lapis'), un = (x: number) => (x - X(0)) / (X(1) - X(0)), anda: number[] = []; let ant: [number, number] | null = null;
    for (const t of cada(30, a + 0.05, b)) {
      const Q = q(H, t), u = curva(Q).at(-1)!; px(u.y2, Y(g(un(u.x2))), 0.9, `${t.toFixed(2)} s: ponta na função`);
      if (ant) { expect(u.x2, `${t.toFixed(2)} s: sempre para a frente`).toBeGreaterThanOrEqual(ant[0]); if (t > a + 0.25 && t < b - 0.25) anda.push(Math.hypot(u.x2 - ant[0], u.y2 - ant[1])); } ant = [u.x2, u.y2];
    }
    expect(Math.max(...anda) / Math.min(...anda), 'ritmo constante').toBeLessThan(1.08);
    const Q = q(H, a); for (let x = 0; x <= 6; x += 0.5) expect(Q.pontos.some((p) => p.op > 0.9 && Math.abs(p.x - X(x)) < 0.2 && Math.abs(p.y - Y(g(x))) < 0.6), `ponto em x = ${x}`).toBe(true);
    expect(q(H, M[CURVA].fim - 0.01).pontos.filter((p) => ![0, 1, 3, 5].some((x) => Math.abs(p.x - X(x)) < 0.2)), 'depois do lápis só ficam os pontos com nome').toEqual([]);
  });
  it('as cores: na construção nada é azul nem terracota; depois, azul só na curva e nas raízes, terracota só no vértice', () => {
    for (const t of cada(10)) {
      const Q = q(H, t), s = `${t.toFixed(2)} s`;
      if (t < M[ZERO].ini) { expect(Q.pontos, s).toEqual([]); continue; }
      if (t > M[ZERO].ini + 0.25 && t < M[CURVA].ini) { expect(Q.pontos.filter((p) => p.c !== 'f-A'), s).toEqual([]); expect(Q.tracos.filter((r) => /f-(arco|sen|cos)/.test(r.c)), s).toEqual([]); expect(Q.nomes.filter((n) => n.c.some((c) => /^t-(p|sen|cos|f)$/.test(c))), s).toEqual([]); }
      for (const p of Q.pontos) { if (p.c === 'f-P') { px(p.y, Y(0), 0.1, s); expect([1, 5].some((r) => Math.abs(p.x - X(r)) < 0.2), s).toBe(true); } if (p.c === 'f-b2') { px(p.x, X(3), 0.1, s); px(p.y, Y(-4), 0.2, s); } }
      for (const r of Q.tracos) if (r.c === 'f-sen') { px(r.y1, Y(0), 0.1, s); expect(r.x1 >= X(1) - 0.1 && r.x1 <= X(5) + 0.1 && r.x2 >= X(1) - 0.1 && r.x2 <= X(5) + 0.1, s).toBe(true); }
      for (const n of Q.nomes) { if (n.c.includes('t-cos')) expect(['vértice (3, −4)', '= 3'], 'terracota só no vértice e no x dele').toContain(n.s); if (n.c.includes('f-mao') && n.c.includes('t-sen')) expect(['1', '5'], 'azul na conta só nas raízes').toContain(n.s); }
    }
  });
  it('o meio das raízes tem conta: 1 mais 5, sobre 2, que dá 3, em fração empilhada, longe do eixo e da curva', () => {
    const Q = leQuadro(C.desenho(H)), N = Q.nomes.filter((n) => n.c.includes('f-mao')), um = (s: string) => { const x = N.filter((n) => n.s === s); expect(x.length, s).toBe(1); return x[0]; }, [a, mais, b, dois, tres] = ['1', '+', '5', '2', '= 3'].map(um); expect((1 + 5) / 2).toBe(3);
    const barra = Q.tracos.filter((r) => r.c === 'f-r' && r.y1 === r.y2 && r.x1 < a.x0 && r.x2 > b.x1); expect(barra.length).toBe(1); const y = barra[0].y1, meio = (barra[0].x1 + barra[0].x2) / 2;
    expect([a.y, mais.y, b.y]).toEqual([a.y, a.y, a.y]); expect(a.x1).toBeLessThan(mais.x0); expect(mais.x1).toBeLessThan(b.x0); expect(Math.max(a.y1, b.y1)).toBeLessThan(y - 1); expect(dois.y0).toBeGreaterThan(y + 1); px((dois.x0 + dois.x1) / 2, meio, 0.5, 'o 2 no meio da barra'); px((a.x0 + b.x1) / 2, meio, 1, 'a soma no meio da barra');
    const igual = mede('=', 'c', 28); px(tres.y - (igual.sobe - igual.desce) / 2, y, 1.5, 'a barra na altura do ='); expect(tres.x0).toBeGreaterThan(barra[0].x2 + 4); expect(tres.x1).toBeLessThan(X(3) - 5); if (H >= 270) expect((tres.y - 23) % 30, 'na pauta').toBe(0);
    for (const n of [a, mais, b, dois, tres]) { const cx = { ...n, x0: n.x0 - 5, x1: n.x1 + 5, y0: n.y0 - 4, y1: n.y1 + 4 }; for (const r of Q.tracos) if (r !== barra[0]) expect(corta(cx, r), `"${n.s}" perto de ${r.c}`).toBe(false); }
  });
  it('do meio das raízes sai o eixo de simetria: os dois lados andam igual e se encontram no 3', () => {
    const { a, b } = trilha(MEIO, 'meio'); for (const t of cada(20, a + 0.1, b)) { const s = q(H, t).tracos.filter((r) => r.c === 'f-sen'); expect(s.length).toBe(2); px(s[0].x2 - X(1), X(5) - s[1].x2, 0.2, `${t.toFixed(2)} s`); }
    const s = q(H, b).tracos.filter((r) => r.c === 'f-sen'); px(s[0].x2, X(3), 0.1, 'encontro'); for (const r of leQuadro(C.desenho(H)).tracos) if (r.c === 'f-pj') { px(r.x1, X(3), 0.1, 'eixo de simetria'); px(r.x2, X(3), 0.1, 'eixo de simetria'); }
  });
});
it('a cor não chega de uma vez: as raízes e o vértice acendem aos poucos', () => {
  let ant = [0, 0];
  for (const t of cada(60, M[RAIZ].ini)) { const P = q(C.alturas[0], t).pontos, ag = ['f-P', 'f-b2'].map((c) => Math.max(0, ...P.filter((p) => p.c === c).map((p) => p.op))); ag.forEach((v, i) => expect(Math.abs(v - ant[i]), `${t.toFixed(2)} s`).toBeLessThan(0.3)); ant = ag; }
  expect(ant).toEqual([1, 1]);
});
describe.each(process.env.SABOTA ? [C.alturas[0]] : C.alturas)('a passagem, altura %i', (H) => {
  const { X, Y } = palco(H);
  it('cada termo aparece embaixo de onde saiu, na pauta; a linha começa pelo = e o resultado só entra com ela completa; e nunca há um x com a conta de outro (120 vezes por segundo)', () => {
    const y1 = leQuadro(C.desenho(H)).nomes.find((n) => n.s.startsWith('f(x)'))!.y, vistos = new Set<number>(); expect((y1 + 60) % 30).toBe(23);
    for (const t of cada(120, trilha(ZERO, 't0').b, M[SOBE].ini + 0.3)) {
      const Q = q(H, t), P = naPassagem(Q), d = `${t.toFixed(3)} s`; if (!P.length) continue;
      const deCima = Q.nomes.filter((n) => n.op > 0.02 && n.c.includes('f-mao') && n.y > y1 + 19 && n.y < y1 + 41), xs = new Set(deCima.filter((n) => /^\d²?$/.test(n.s)).map((n) => +n.s[0])); expect([...xs].length, `${d}: um x só na conta`).toBe(1);
      const x = [...xs][0], onde = (s: string, i = 0) => { const n = deCima.find((v) => v.s === s)!; return n.x0 + (i ? mede(s.slice(0, i), 'c', 28).w : 0); }, fimDo = deCima.filter((n) => n.s === String(x)).at(-1)!.x1; vistos.add(x);
      const quer: [string, number][] = [['=', onde(') =', 2)], [String(x * x), onde(x + '²')], ['−', onde('− 6 ·')], [String(6 * x), (onde('− 6 ·', 2) + fimDo) / 2 - mede(String(6 * x), 'c', 28).w / 2], ['+ 5', onde('+ 5')], ['=', onde('+ 5') + 37.5], [num(g(x)), onde('+ 5') + 55.5]];
      for (const n of P) expect(quer.some(([s, px]) => s === n.s && Math.abs(px - n.x0) < 1.5), `${d}: "${n.s}" na passagem do ${x}, em ${n.x0.toFixed(1)}`).toBe(true);
      const tem = P.map((n) => n.s), inteira = passagem(x).replace(/ = −?\d+$/, ''); expect(tem.length < 7 ? inteira.startsWith(tem.join(' ')) : tem.join(' ') === passagem(x), `${d}: "${tem.join(' ')}" fora da ordem de quem escreve`).toBe(true);
    }
    expect([...vistos]).toEqual([0, 1, 2, 3]);
  });
  it('a passagem não encosta em nada: 5 px até o que está por perto; e nada do desenho desce até a frase', () => {
    for (const t of cada(12)) {
      const Q = q(H, t), P = naPassagem(Q, 0.3), d = `${t.toFixed(2)} s`; let fundo = 0;
      for (const n of P) { const cx = { x0: n.x0 - 5, x1: n.x1 + 5, y0: n.y0 - 1, y1: n.y1 + 5 }, perto = (a: { x0: number; x1: number; y0: number; y1: number }) => a.x0 < cx.x1 && a.x1 > cx.x0 && a.y0 < cx.y1 && a.y1 > cx.y0;
        for (const r of [...Q.tracos.map((s) => ({ x0: Math.min(s.x1, s.x2), x1: Math.max(s.x1, s.x2), y0: Math.min(s.y1, s.y2), y1: Math.max(s.y1, s.y2) })), ...Q.pontos.map((p) => ({ x0: p.x - p.r, x1: p.x + p.r, y0: p.y - p.r, y1: p.y + p.r })), ...Q.nomes.filter((v) => !v.c.includes('f-mao'))]) expect(perto(r), `${d}: "${n.s}" a menos de 5 px de ${JSON.stringify(r)}`).toBe(false); }
      for (const n of Q.nomes) fundo = Math.max(fundo, n.y1); for (const r of Q.tracos) fundo = Math.max(fundo, r.y1 + r.e, r.y2 + r.e); for (const p of Q.pontos) fundo = Math.max(fundo, p.y + p.r); for (const a of Q.areas) fundo = Math.max(fundo, a.pts[2][1]);
      expect(fundo, `${d}: o desenho desce até ${fundo.toFixed(1)} e a frase começa em ${H}`).toBeLessThanOrEqual(H - 3);
    }
  });
  it('a frase não adianta o desenho: "o y dá", "desce" e "volta a subir" só entram com o que dizem já na tela', () => {
    const y = (Q: Quadro, x: number) => { const p = pontoDe(Q, X, x); return p ? (Y(0) - p.y) / (Y(0) - Y(1)) : NaN; }, valor = (Q: Quadro, x: number) => Q.nomes.some((n) => n.op > 0.9 && n.c.includes('t-m') && n.s === (x ? num(g(x)) : 'c = 5') && Math.abs((n.y0 + n.y1) / 2 - (g(x) ? Y(g(x)) : Y(0) - 22)) < 6);
    const entra = (k: number) => { const m = M[k]; expect(m.partes.length, m.fala).toBe(k === ZERO ? 2 : 4); let v = NaN; for (const t of cada(240, m.ini, m.fim)) if (estado(L, t).pedacos.at(-1)!.op > 0) { v = t; break; } return v; };
    // cada x entra na frase quando entra na conta
    for (const [k, de] of [[DESCE, 1], [SOBE, 4]]) [1, 2].forEach((i) => { expect(M[k].partes[i].t).toContain(String(de + i)); px(M[k].ini + M[k].partes[i].a, trilha(k, 't' + (de + i)).a, 0.01, M[k].fala); });
    // o y dá 5: a conta já deu 5
    let t = entra(ZERO), Q = q(H, t); expect(naPassagem(Q, 0.99).map((n) => n.s).join(' '), M[ZERO].fala).toBe(passagem(0));
    // o y desce: os quatro pontos no lugar, cada um mais baixo que o anterior, com o valor escrito
    t = entra(DESCE); Q = q(H, t); for (const x of [0, 1, 2, 3]) { expect(y(Q, x), `x = ${x}`).toBeCloseTo(g(x), 1); expect(valor(Q, x), `x = ${x}: o valor escrito`).toBe(true); }
    for (const x of [1, 2, 3]) expect(y(Q, x)).toBeLessThan(y(Q, x - 1)); for (const s of cada(30, M[DESCE].ini, t - 0.02)) expect(estado(L, s).pedacos[3].op, `${s.toFixed(2)} s`).toBe(0);
    // volta a subir: os sete pontos no lugar, e os dois lados com os mesmos y
    t = entra(SOBE); Q = q(H, t); for (const x of XS) { expect(y(Q, x), `x = ${x}`).toBeCloseTo(g(x), 1); expect(valor(Q, x), `x = ${x}: o valor escrito`).toBe(true); } for (const d of [1, 2, 3]) expect(y(Q, 3 + d)).toBeCloseTo(y(Q, 3 - d), 1);
    // e, com a frase inteira, as barras de que ela fala estão todas acesas
    for (const [k, xs] of [[DESCE, [0, 2, 3]], [SOBE, [0, 2, 3, 4, 6]]] as [number, number[]][]) { const F = q(H, M[k].fim - 1e-3).tracos.filter((r) => r.c === 'f-r' && r.op > 0.9); for (const x of xs) expect(F.some((r) => Math.abs(r.x1 - X(x)) < 0.2), `"${M[k].fala}": a barra do ${x} acesa`).toBe(true); }
  });
});
it('dá para ler: um termo por vez, a conta pronta de cada x fica 2 s na tela antes de o x trocar, a barra só cresce 1,6 s depois do resultado, e a conta espera o ponto chegar', () => {
  const H = C.alturas[0], { X } = palco(H), dt = 1 / 120;
  for (const x of [0, 1, 2, 3]) {
    let cima = 0, baixo = 0, tudo = 0, soma = 0, barra = 0, res = 0; const semRes = passagem(x).replace(/ = −?\d+$/, '');
    for (const t of cada(120, M[ZERO].ini, M[SOBE].ini)) {
      const Q = q(H, t), S = linhas(Q, 0.9); if (!S.includes(conta(x))) continue; cima += dt;
      if (S.some((s) => s.startsWith(semRes))) { baixo += dt; soma ||= t; } if (S.includes(passagem(x))) { tudo += dt; res ||= t; }
      if (!barra && Q.pontos.some((p) => p.op > 0.04 && Math.abs(p.x - X(x)) < 0.2)) barra = t;
    }
    expect(cima, `segundos da conta do ${x}`).toBeGreaterThanOrEqual(3.9); expect(baixo, `segundos da passagem do ${x}`).toBeGreaterThanOrEqual(2.4); expect(tudo, `segundos do resultado do ${x}`).toBeGreaterThanOrEqual(2);
    expect(res - soma, `x = ${x}: o resultado espera a passagem`).toBeGreaterThanOrEqual(0.4); expect(barra, `x = ${x}: a barra depois do resultado`).toBeGreaterThanOrEqual(res + 1.55);
    if (x < 3) expect(trilha(daVez(x + 1), 't' + (x + 1)).a - fim(x), `x = ${x}: o ponto e a conta dele juntos na tela`).toBeGreaterThanOrEqual(0.44);
    // o número novo fica um instante sozinho antes de a conta descer, e entre um termo e o outro passa quase meio segundo
    expect(trilha(daVez(x), 'c' + x).a - trilha(daVez(x), 't' + x).b, `x = ${x}: ver onde o número entrou`).toBeGreaterThanOrEqual(0.44);
    const quando = [String(x * x), String(6 * x), '+ 5'].map((s, i) => cada(120, trilha(daVez(x), 'c' + x).a, trilha(daVez(x), 'c' + x).b).find((t) => naPassagem(q(H, t), 0.5).filter((n) => n.s === s).length > (i === 1 && x === 0 ? 1 : 0))!); expect(quando[1] - quando[0]).toBeGreaterThanOrEqual(0.4); expect(quando[2] - quando[1]).toBeGreaterThanOrEqual(0.4);
  }
});
it('no meio das raízes, dá tempo de ver: os dois lados fechados no 3 e aceso por 1 s, com a conta, antes de o eixo sair', () => {
  const H = C.alturas[0], T = cada(120, M[MEIO].ini, L.dur), tem = (t: number, s: string, op = 0.9) => q(H, t).nomes.some((n) => n.op > op && n.c.includes('f-mao') && n.s === s), fecha = trilha(MEIO, 'meio').b, eixo = trilha(MEIO, 'eixo').a;
  expect(eixo - fecha, 'os dois lados inteiros, parados').toBeGreaterThanOrEqual(1); const s = q(H, eixo).tracos.filter((r) => r.c === 'f-sen'); expect(s.length).toBe(2); for (const r of s) expect(r.op).toBe(1);
  const soma = T.find((t) => tem(t, '1'))!, tres = T.find((t) => tem(t, '= 3', 0.02))!; expect(soma, 'a conta só depois de os lados se encontrarem').toBeGreaterThanOrEqual(fecha); expect(tres - soma).toBeGreaterThanOrEqual(0.2); expect(eixo - trilha(MEIO, 'tres').b, 'a conta pronta, parada').toBeGreaterThanOrEqual(1.59);
  for (const t of T) if (t < eixo - 0.01) for (const n of ['vértice (3, −4)', 'eixo de simetria']) expect(q(H, t).nomes.some((v) => v.s === n), `${t.toFixed(2)} s: "${n}" antes da conta`).toBe(false);
  const vez = trilha(MEIO, 'aMeio').a, Q = q(H, vez - 0.05), { X, Y } = palco(H); expect(Q.areas.some((a) => a.c === 'f-vez' && a.op > 0.9 && Math.abs((a.pts[0][0] + a.pts[1][0]) / 2 - X(3)) < 1 && a.pts[0][1] > Y(0)), 'o 3 do eixo aceso').toBe(true);
});
it('de 4 a 6 a conta vem antes da barra, e fica na tela para conferir', () => {
  const H = C.alturas[0], { X } = palco(H); for (const x of [4, 5, 6]) {
    let conta = 0, barra = 0, soma = 0; for (const t of cada(120, M[SOBE].ini, M[CURVA].ini)) { const Q = q(H, t); if (linhas(Q, 0.9).includes(curta(x))) { conta ||= t; soma += 1 / 120; } if (!barra && Q.pontos.some((p) => p.op > 0.04 && Math.abs(p.x - X(x)) < 0.2)) barra = t; }
    expect(conta, `a conta do ${x}`).toBeGreaterThan(0); expect(barra, `x = ${x}: a barra depois do resultado`).toBeGreaterThanOrEqual(conta + 1.55); expect(soma, `segundos da conta do ${x}`).toBeGreaterThanOrEqual(2);
  }
});
it('4, 5 e 6, um por vez: cada barra e a gêmea ficam prontas e acesas, sozinhas, antes de a próxima começar', () => {
  const H = C.alturas[0], { X, Y } = palco(H);
  for (const x of [4, 5, 6]) {
    let s = 0; for (const t of cada(120, M[SOBE].ini, M[SOBE].fim)) { const Q = q(H, t), p = [x, 6 - x].map((v) => Q.pontos.find((o) => o.op > 0.9 && o.r > 7 && Math.abs(o.x - X(v)) < 0.2 && Math.abs(o.y - Y(g(x))) < 0.6)); if (p.every(Boolean) && !(x < 6 && Q.pontos.some((o) => Math.abs(o.x - X(x + 1)) < 0.2))) s += 1 / 120; }
    expect(s, `segundos do ${x} e do ${6 - x} acesos juntos`).toBeGreaterThanOrEqual(0.2);
  }
});
it('"é uma parábola" só entra com o lápis, que faz a volta inteira, e com o expoente 2 aceso', () => {
  const m = M[CURVA], p = m.partes[1], l = trilha(CURVA, 'lapis'); expect(m.partes[0].t).toBe('Ligue os pontos:'); expect(p.t).toMatch(/é uma \*\*parábola\*\*\.$/); px(m.ini + p.a, l.a, 0.01, 'a frase com o lápis'); px(trilha(CURVA, 'a2').a, l.a, 0.01, 'o 2 com o lápis'); expect(l.b - l.a).toBeLessThanOrEqual(1.8);
});
it('a frase diz o que os y fazem: nos três primeiros x desce, nos três seguintes volta a subir, até os mesmos y', () => {
  const H = C.alturas[0], { X, Y } = palco(H), alto = (t: number) => XS.map((x) => { const p = pontoDe(q(H, t), X, x); return p ? (Y(0) - p.y) / (Y(0) - Y(1)) : NaN; }), tem = (t: number) => alto(t).flatMap((v, x) => (Number.isNaN(v) ? [] : [x]));
  const T = [ZERO, DESCE, SOBE].map((k) => tem(M[k].fim - 1e-6)); expect(T).toEqual([[0], [0, 1, 2, 3], XS]);
  const A = alto(M[SOBE].fim - 1e-6); for (let x = 1; x <= 6; x++) expect(x <= 3 ? A[x] < A[x - 1] : A[x] > A[x - 1], `de ${x - 1} a ${x}`).toBe(true); for (const d of [1, 2, 3]) expect(A[3 + d]).toBeCloseTo(A[3 - d], 1);
  const f = M.map((m) => m.fala), u = /por (\d): o y dá (−?\d)\./.exec(f[ZERO])!; expect(num(g(+u[1])), f[ZERO]).toBe(u[2]);
  // os x que a frase diz são os que ganham ponto naquele momento
  for (const k of [1, 2]) expect((f[ZERO + k].match(/\d/g) || []).map(Number), f[ZERO + k]).toEqual(T[k].filter((x) => !T[k - 1].includes(x)));
  expect(f[DESCE]).toMatch(/, o y desce\.$/); expect(f[SOBE]).toMatch(/, volta a subir\.$/); expect(f[RAIZ]).toMatch(/^Onde o y é 0, estão as raízes\.$/); expect(f[EXPO]).toMatch(/expoente do x é 2\.$/); expect(f[TIPO]).toBe('Expoente 1 dá reta, e 2 dá parábola.'); expect(f.join(' '), 'o y pode ser −3: "altura" confunde').not.toMatch(/altura/i);
});
it('nunca há conta errada na tela, nem enquanto os números trocam (120 vezes por segundo)', () => {
  let contas = 0; for (const t of cada(120, M[ZERO].ini, M[CURVA].ini + 0.3)) for (const s of linhasDe(q(C.alturas[0], t).nomes.filter((n) => n.op > 0.02))) for (const [conta, escrito, certo] of igualdades(s)) { contas++; expect(escrito, `${t.toFixed(3)} s: ${conta}`).toBe(certo); }
  expect(contas).toBeGreaterThan(300);
});
it('a linha do 0 se escreve da esquerda para a direita, embaixo da função, com um 0 embaixo de cada x', () => {
  for (const H of C.alturas) {
    const { a, b } = trilha(ZERO, 't0'), y = leQuadro(C.desenho(H)).nomes.find((n) => n.s.startsWith('f(x)'))!.y + 30; let antes = 0;
    for (const t of cada(60, a, b)) { const N = q(H, t).nomes.filter((n) => n.op > 0.02 && n.c.includes('f-mao') && n.y === y).sort((u, v) => u.x0 - v.x0); expect(conta(0).startsWith(N.map((n) => n.s).join(' ')), `${t.toFixed(2)} s: ${N.map((n) => n.s).join(' ')}`).toBe(true); expect(N.length).toBeGreaterThanOrEqual(antes); antes = N.length; }
    expect(linhasDe(q(H, b).nomes).find((s) => s.startsWith('f( '))).toBe(conta(0));
  }
});
it('o −4 do ponto mais baixo fica à vista, embaixo dele, do lápis até virar o vértice (3, −4)', () => {
  const em = (t: number) => estado(L, t).E, v = trilha(MEIO, 'eixo').a, lapis = trilha(CURVA, 'lapis').b;
  for (const H of C.alturas) for (const t of [lapis, M[RAIZ].ini + 1, v]) { const n = leQuadro(C.desenho(H, em(t))).nomes.filter((x) => x.s === '−4'); expect(n.length, `${H}, ${t.toFixed(2)} s`).toBe(1); expect(n[0].op).toBe(1); expect((n[0].x0 + n[0].x1) / 2).toBeCloseTo(palco(H).X(3), 0); }
  for (const H of C.alturas) expect(leQuadro(C.desenho(H, em(L.dur))).nomes.filter((x) => x.s === '−4').length, 'no fim, só o nome do vértice').toBe(0);
});

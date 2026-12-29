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
interface Momento { ini: number; fim: number; fala: string; trilhas: Trilha[] }
const C = cenaMjs as { alturas: number[]; linha: { M: Momento[]; dur: number }; numeros: () => Record<string, number | number[]>; desenho: (H: number, E?: Valores) => string };
const estado = (tempoMjs as { estado: (L: unknown, t: number) => { E: Valores } }).estado;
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
/** o instante em que a parte de cada x acaba */
const fim = (x: number) => { if (!x) return trilha(0, 'barra').b; const { a, b } = trilha(x <= 3 ? 1 : 2, 'x'); return a + (b - a) * ((x - 1) % 3 + 1) / 3; };
const conta = (x: number) => `f( ${x} ) = ${x}² − 6 · ${x} + 5 = ${num(g(x))}`;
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
    expect(Q.nomes.map((n) => n.s)).toEqual(expect.arrayContaining(['f(x) = x² − 6x + 5', 'c = 5', 'vértice (3, −4)', 'eixo de simetria']));
    expect(Q.areas.filter((a) => a.c.startsWith('f-vez') || a.c === 'f-tri'), 'nenhuma luz fica acesa na figura pronta').toEqual([]);
  });
  it('cada nome está ao lado do ponto dele: uma raiz em cada ponto azul, c = 5 na altura 5, o vértice embaixo do ponto', () => {
    const Q = leQuadro(C.desenho(H)), meio = (n: Nome) => [(n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2], perto = (n: Nome) => { const [x, y] = meio(n); return [...Q.pontos].reverse().map((p) => ({ p, d: Math.hypot(p.x - x, p.y - y) })).sort((a, b) => a.d - b.d)[0]; };
    const r = Q.nomes.filter((n) => n.s === 'raiz').map(perto); expect(r.map((v) => v.p.c)).toEqual(['f-P', 'f-P']); for (const v of r) expect(v.d, 'a raiz longe do ponto dela').toBeLessThanOrEqual(45); expect(r[0].p.x).not.toBe(r[1].p.x);
    const c = Q.nomes.find((n) => n.s === 'c = 5')!, v = Q.nomes.find((n) => n.s.startsWith('vértice'))!, e = Q.nomes.find((n) => n.s === 'eixo de simetria')!;
    px(c.y, Y(5) + 7, 1, 'c = 5 na altura 5'); expect(X(0) - c.x1, 'c = 5 encostado no eixo y').toBeGreaterThan(8); expect(X(0) - c.x1).toBeLessThan(22);
    expect(perto(v).p.c).toBe('f-b2'); px(meio(v)[0], X(3), 1, 'o nome do vértice no meio'); expect(v.y0).toBeGreaterThan(Y(-4) + 9); expect(e.x0 - X(3), 'o nome do eixo de simetria ao lado dele').toBeGreaterThan(4); expect(e.x0 - X(3)).toBeLessThan(16);
  });
  it('a caixinha azul fica no meio da letra que ela marca, com a letra inteira dentro, e não cobre a vizinha', () => {
    const ve = (t: number, x: string, y: number, onde: (n: Nome[]) => [Nome, number][]) => {
      const Q = q(H, t), N = onde(Q.nomes.filter((n) => n.c.includes('f-mao') && Math.abs(n.y - y) < 1)), K = Q.areas.filter((a) => a.c === 'f-vez' && a.op > 0.9 && a.pts[0][1] < y && a.pts[2][1] > y).map((a) => [a.pts[0][0], a.pts[1][0]]).sort((a, b) => a[0] - b[0]);
      expect(N.length, `${t.toFixed(2)} s`).toBe(3); expect(K.length, `${t.toFixed(2)} s: três caixinhas`).toBe(3);
      N.forEach(([n, i], k) => { const [a, b] = tinta(n, i), d = `${t.toFixed(2)} s: a caixinha ${k + 1} do ${x}`; px((K[k][0] + K[k][1]) / 2, (a + b) / 2, 1, d); expect(K[k][0], d).toBeLessThan(a); expect(K[k][1], d).toBeGreaterThan(b); });
      return { Q, K };
    };
    const L1 = leQuadro(C.desenho(H)).nomes.find((n) => n.s.startsWith('f(x)'))!.y, nos = (N: Nome[]) => N.filter((n) => n.s.startsWith('f(x)')).flatMap((n) => [...n.s].flatMap((c, i): [Nome, number][] => (c === 'x' ? [[n, i]] : [])));
    for (const t of [0.3, M[3].ini + 0.3]) { const { Q, K } = ve(t, 'x', L1, nos), n = Q.nomes.find((v) => v.s.startsWith('f(x)'))!; expect(tinta(n, n.s.indexOf('6'))[1] - K[2][0], 'a caixinha do x cobre o 6').toBeLessThan(2); }
    for (const x of [0, 1, 2, 3]) ve(fim(x) - 1e-6, String(x), L1 + 30, (N) => N.filter((n) => n.op > 0.9 && (n.s === x + '²' || (n.s === String(x) && n.x0 < X(4) + 34))).sort((a, b) => a.x0 - b.x0).slice(0, 3).map((n) => [n, 0]));
  });
  it('os números do eixo ficam a 1 px do lugar, embaixo do eixo, e nenhuma barra passa por cima deles', () => {
    for (const t of cada(12)) {
      const Q = q(H, t), eixo = Q.nomes.filter((n) => /^\d$/.test(n.s) && n.c.includes('f-t') && !n.c.includes('t-m') && n.y > Y(0) + 20 && n.y < Y(0) + 34); expect(eixo.map((n) => +n.s).sort(), `${t.toFixed(2)} s`).toEqual(XS);
      for (const n of eixo) { if (+n.s) px((n.x0 + n.x1) / 2, X(+n.s), 1, `${t.toFixed(2)} s: número ${n.s}`); for (const r of Q.tracos) if (r.c !== 'f-ax' || Math.abs(r.x1 - X(0)) > 1) expect(corta(n, r), `${t.toFixed(2)} s: um traço ${r.c} por cima do ${n.s}`).toBe(false); }
    }
  });
  it('cada x: a janela para no número dele, a barra vai do eixo até a altura certa e, até o 3, a conta leva esse número nos três lugares', () => {
    for (const x of XS) {
      const Q = q(H, fim(x) - 1e-6), linha = linhasDe(Q.nomes.filter((n) => n.op > 0.04)).find((s) => s.startsWith('f( ')), v = g(x);
      expect(linha, `x = ${x}`).toBe(x <= 3 ? conta(x) : undefined); // do 4 em diante o que se vê é a altura repetir a do outro lado
      const jan = Q.areas.filter((a) => a.c === 'f-vez' && a.op > 0.9).map((a) => (a.pts[0][0] + a.pts[1][0]) / 2); // três na conta (e três nas letras, com o 0) e uma no eixo
      expect(jan.some((c) => Math.abs(c - (x ? X(x) : X(0) - 14)) < 1.5), `x = ${x}: a janela no eixo`).toBe(true);
      const barra = Q.tracos.filter((r) => r.c === 'f-r' && r.op > 0.9 && Math.abs(r.x1 - X(x)) < 0.2), ponto = Q.pontos.find((p) => p.op > 0.9 && Math.abs(p.x - X(x)) < 0.2 && Math.abs(p.y - Y(v)) < 0.6);
      expect(ponto, `x = ${x}: o ponto em (${x}, ${v})`).toBeTruthy();
      if (v) { const ys = barra.flatMap((r) => [r.y1, r.y2]); px(v > 0 ? Math.max(...ys) : Math.min(...ys), Y(0), 0.2, `x = ${x}: a barra sai do eixo`); px(v > 0 ? Math.min(...ys) : Math.max(...ys), Y(v), 0.6, `x = ${x}: a barra chega na altura`); } else expect(barra).toEqual([]);
      if (x > 3 && v) { const par = Q.tracos.filter((r) => r.c === 'f-r' && r.op > 0.9 && Math.abs(r.x1 - X(6 - x)) < 0.2), alto = (R: typeof par) => R.reduce((s, r) => s + Math.abs(r.y2 - r.y1), 0); px(alto(par), alto(barra), 0.3, `x = ${x}: a gêmea do outro lado`); }
      if (x) expect(Q.nomes.some((n) => n.s === num(v) && n.c.includes('t-m') && n.op > 0.9 && Math.hypot((n.x0 + n.x1) / 2 - X(x), (n.y0 + n.y1) / 2 - Y(v)) < 42), `x = ${x}: o valor ao lado do ponto`).toBe(true);
    }
  });
  it('o lápis: ponta em cima da função, x em ritmo constante, e só passa por um ponto depois de ele estar no lugar', () => {
    const { a, b } = trilha(3, 'lapis'), x0 = curva(leQuadro(C.desenho(H)))[0].x1, x1 = 2 * X(3) - x0;
    for (const t of cada(30, a + 0.05, b)) {
      const Q = q(H, t), c = curva(Q), u = c.at(-1)!, x = (u.x2 - X(0)) / (X(1) - X(0)); px(u.x2, x0 + (x1 - x0) * (t - a) / (b - a), 0.3, `${t.toFixed(2)} s: x da ponta`); px(u.y2, Y(g(x)), 0.6, `${t.toFixed(2)} s: ponta na função`);
      for (const p of Q.pontos) if (p.c === 'f-A' && p.op > 0.5 && Math.abs(p.x - u.x2) < 3) px(p.y, Y(g((p.x - X(0)) / (X(1) - X(0)))), 0.7, `${t.toFixed(2)} s: ponto em x = ${((p.x - X(0)) / (X(1) - X(0))).toFixed(2)}`);
    }
    // antes de o lápis chegar ao meio, já estão no lugar os pontos de um quarto em um quarto da metade direita
    const Q = q(H, a + (b - a) * 0.45); for (let x = 3.25; x <= 6; x += 0.25) expect(Q.pontos.some((p) => Math.abs(p.x - X(x)) < 0.2 && Math.abs(p.y - Y(g(x))) < 0.6), `ponto em x = ${x}`).toBe(true);
  });
  it('as cores: na construção nada é azul nem terracota; depois, azul só na curva e nas raízes, terracota só no vértice', () => {
    for (const t of cada(10)) {
      const Q = q(H, t), s = `${t.toFixed(2)} s`;
      if (t < M[3].ini) { expect(Q.pontos.filter((p) => p.c !== 'f-A'), s).toEqual([]); expect(Q.tracos.filter((r) => /f-(arco|sen|cos)/.test(r.c)), s).toEqual([]); expect(Q.nomes.filter((n) => n.c.some((c) => /^t-(p|sen|cos|f)$/.test(c))), s).toEqual([]); }
      for (const p of Q.pontos) { if (p.c === 'f-P') { px(p.y, Y(0), 0.1, s); expect([1, 5].some((r) => Math.abs(p.x - X(r)) < 0.2), s).toBe(true); } if (p.c === 'f-b2') { px(p.x, X(3), 0.1, s); px(p.y, Y(-4), 0.2, s); } }
      for (const r of Q.tracos) if (r.c === 'f-sen') { px(r.y1, Y(0), 0.1, s); expect(r.x1 >= X(1) - 0.1 && r.x1 <= X(5) + 0.1 && r.x2 >= X(1) - 0.1 && r.x2 <= X(5) + 0.1, s).toBe(true); }
      for (const n of Q.nomes) if (n.c.includes('t-cos')) expect(n.s).toBe('vértice (3, −4)');
    }
  });
  it('do meio das raízes sai o eixo de simetria: os dois lados andam igual e se encontram no 3', () => {
    const { a, b } = trilha(5, 'meio'); for (const t of cada(20, a + 0.1, b)) { const s = q(H, t).tracos.filter((r) => r.c === 'f-sen'); expect(s.length).toBe(2); px(s[0].x2 - X(1), X(5) - s[1].x2, 0.2, `${t.toFixed(2)} s`); }
    const s = q(H, b).tracos.filter((r) => r.c === 'f-sen'); px(s[0].x2, X(3), 0.1, 'encontro'); for (const r of leQuadro(C.desenho(H)).tracos) if (r.c === 'f-pj') { px(r.x1, X(3), 0.1, 'eixo de simetria'); px(r.x2, X(3), 0.1, 'eixo de simetria'); }
  });
});
it('a cor não chega de uma vez: as raízes e o vértice acendem aos poucos', () => {
  let ant = [0, 0];
  for (const t of cada(60, M[4].ini)) { const P = q(C.alturas[0], t).pontos, ag = ['f-P', 'f-b2'].map((c) => Math.max(0, ...P.filter((p) => p.c === c).map((p) => p.op))); ag.forEach((v, i) => expect(Math.abs(v - ant[i]), `${t.toFixed(2)} s`).toBeLessThan(0.3)); ant = ag; }
  expect(ant).toEqual([1, 1]);
});
it('dá para ler a conta: a linha inteira, com o resultado, fica pelo menos 0,6 s na tela, e a altura só cresce depois do resultado', () => {
  const H = C.alturas[0], { X } = palco(H);
  for (const x of [0, 1, 2, 3]) {
    let tela = 0, res = 0; for (const t of cada(60, 0, M[2].ini)) {
      const Q = q(H, t); if (linhasDe(Q.nomes.filter((n) => n.op > 0.9)).includes(conta(x))) tela += 1 / 60;
      if (x) { const r = Q.nomes.find((n) => n.c.includes('f-mao') && n.s === num(g(x)) && n.x0 > X(5) + 10); if (linhasDe(Q.nomes.filter((n) => n.op > 0.04)).includes(conta(x))) res = Math.max(res, r?.op || 0); if (Q.pontos.some((p) => p.op > 0.04 && Math.abs(p.x - X(x)) < 0.2)) expect(res, `${t.toFixed(2)} s: a altura do ${x} cresce antes da conta`).toBeGreaterThan(0.7); }
    }
    expect(tela, `segundos da conta do ${x}`).toBeGreaterThanOrEqual(0.6);
  }
});
it('a frase diz o que as alturas fazem: até o 3 cai, depois sobe igual', () => {
  const H = C.alturas[0], { X, Y } = palco(H), alto = (t: number) => XS.map((x) => { const p = q(H, t).pontos.find((v) => v.c === 'f-A' && v.op > 0.9 && Math.abs(v.x - X(x)) < 0.2); return p ? (Y(0) - p.y) / (Y(0) - Y(1)) : NaN; }), tem = (t: number) => alto(t).flatMap((v, x) => (Number.isNaN(v) ? [] : [x]));
  expect(tem(M[1].ini)).toEqual([0]); expect(tem(M[2].ini)).toEqual([0, 1, 2, 3]); expect(tem(M[2].fim - 1e-6)).toEqual(XS);
  const A = alto(M[2].fim - 1e-6), menor = A.indexOf(Math.min(...A)); for (let x = 1; x <= 6; x++) expect(x <= 3 ? A[x] < A[x - 1] : A[x] > A[x - 1], `de ${x - 1} a ${x}`).toBe(true); for (const d of [1, 2, 3]) expect(A[3 + d]).toBeCloseTo(A[3 - d], 1);
  const [f1, f2, f3] = M.map((m) => m.fala), u = /por (\d)\. A altura dá (−?\d)\./.exec(f1)!; expect(num(g(+u[1])), f1).toBe(u[2]);
  expect(f2).toMatch(new RegExp(`^Até o ${menor}, a altura cai\\.$`)); expect(f3).toMatch(/^Depois.* sobe igual\.$/); expect(f2 + f3).not.toMatch(/sobe.*cai|desce/);
});
it('nunca há conta errada na tela, nem enquanto os números trocam (120 vezes por segundo)', () => {
  let contas = 0; for (const t of cada(120, 0, M[3].ini + 0.3)) for (const s of linhasDe(q(C.alturas[0], t).nomes.filter((n) => n.op > 0.02))) for (const [conta, escrito, certo] of igualdades(s)) { contas++; expect(escrito, `${t.toFixed(3)} s: ${conta}`).toBe(certo); }
  expect(contas).toBeGreaterThan(500);
});
it('o 0 sai do eixo e chega na última janela da conta, sempre para a frente', () => {
  for (const H of C.alturas) {
    const { X, Y } = palco(H), { a, b } = trilha(0, 'voa'); let ant = -1e9;
    for (const t of cada(60, a + 0.12, b - 0.02)) { const z = q(H, t).nomes.filter((n) => n.s === '0' && n.c.includes('f-mao')).sort((u, v) => v.x0 - u.x0)[0]; if (!z) continue; if (ant < -1e8) expect(Math.hypot((z.x0 + z.x1) / 2 - X(0) + 14, z.y - Y(0) - 28)).toBeLessThan(45); expect(z.x1).toBeGreaterThanOrEqual(ant - 0.2); ant = z.x1; }
    const f = linhasDe(q(H, b).nomes).find((s) => s.startsWith('f( '))!; expect(f).toBe('f( 0 ) = 0² − 6 · 0 + 5');
  }
});

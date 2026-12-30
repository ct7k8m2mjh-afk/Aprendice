/**
 * O gráfico que nasce da conta (M05.2, página 1). Aqui se confere a matemática de cada quadro por outro caminho: a função vem
 * da forma fatorada, (x − 1)(x − 5), e tudo é lido do desenho, em pixels. O que vale para toda cena está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { batem, corta, igualdades, leQuadro, linhasDe, viagens as viagensDe, voa, type Nome, type Quadro } from './quadro';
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
/** os momentos: o expoente · reta ou parábola · o 0 · o 1 · o 3 · os outros e a curva · as raízes · o vértice */
const [EXPO, TIPO, ZERO, UM, TRES, CURVA, RAIZ, MEIO] = [0, 1, 2, 3, 4, 5, 6, 7], CONTAS: [number, number][] = [[0, ZERO], [1, UM], [3, TRES]];
const conta = (x: number) => `f( ${x} ) = ${x} ² − 6 · ${x} + 5`, passagem = (x: number) => `= ${x * x} − ${6 * x} + 5 = ${num(g(x))}`;
const meio = (n: Nome) => (n.x0 + n.x1) / 2;
const linhas = (Q: Quadro, op: number) => linhasDe(Q.nomes.filter((n) => n.op > op && n.c.includes('f-mao') && !voa(n)));
const viagens = (H: number) => viagensDe((t) => q(H, t), L.dur);
/** o número escrito (que não viaja) mais perto de um lugar, num instante: { s = o nome inteiro, d = distância até a tinta dele } */
const escrito = (H: number, t: number, [x, y]: [number, number], s: string) => q(H, t).nomes.filter((n) => !voa(n) && n.op > 0.9 && n.s.includes(s)).map((n) => ({ n, d: Math.hypot(Math.max(n.x0 - x, 0, x - n.x1), y - n.y) })).sort((a, b) => a.d - b.d)[0];

it('os números da página: raízes 1 e 5, vértice (3, −4) e c = 5', () => {
  const N = C.numeros(); expect(N.raizes).toEqual([1, 5]); expect([N.xv, N.yv]).toEqual([3, -4]); expect(N.c).toBe(5); expect(N.alturas).toEqual(XS.map((x) => g(x) + 0)); expect(M[EXPO].fala).toContain('2');
});

describe.each(process.env.SABOTA ? [C.alturas[0], C.alturas.at(-1)!] : C.alturas)('altura %i', (H) => {
  const { X, Y } = palco(H);
  it('a figura pronta: a curva inteira em cima da função, o vértice no lugar e a mesma escala nos dois lados', () => {
    const Q = leQuadro(C.desenho(H)), c = curva(Q); expect(c.length).toBeGreaterThan(100);
    for (const s of c) for (const [x, y] of [[s.x1, s.y1], [s.x2, s.y2]]) px(y, Y(g((x - X(0)) / (X(1) - X(0)))), 0.6, `curva em x = ${x}`);
    px(c[0].x1 + c.at(-1)!.x2, 2 * X(3), 0.2, 'a curva é igual dos dois lados do 3'); expect(c[0].x1).toBeLessThan(X(0)); expect(c.at(-1)!.x2).toBeGreaterThan(X(6));
    const v = Q.pontos.find((p) => p.c === 'f-b2')!, e = Q.pontos.find((p) => p.c === 'f-A')!; px(v.x, X(3), 0.1, 'x do vértice'); px(e.x, X(0), 0.1, 'x do corte'); px(e.y, Y(5), 0.2, 'c = 5');
    expect(Q.nomes.map((n) => n.s)).toEqual(expect.arrayContaining(['f(x) = x² − 6x +', 'c =', '5', 'vértice (3, −4)', 'eixo de simetria', 'parábola']));
    expect(Q.areas.filter((a) => a.c.startsWith('f-vez') || a.c === 'f-tri'), 'nenhuma luz fica acesa na figura pronta').toEqual([]);
  });
  it('o nome "parábola" fica ao lado da curva, sem encostar nela, entra quando o lápis passa e não sai mais', () => {
    const { a, b } = trilha(CURVA, 'lapis'), nome = (t: number) => q(H, t).nomes.find((n) => n.s === 'parábola'); expect(nome(a + 0.5 * (b - a))).toBeFalsy(); for (const t of cada(10, b)) expect(nome(t)?.op, `${t.toFixed(2)} s`).toBe(1);
    const n = nome(L.dur)!, d = Math.min(...curva(leQuadro(C.desenho(H))).map((r) => Math.hypot(Math.max(n.x0 - r.x2, 0, r.x2 - n.x1), Math.max(n.y0 - r.y2, 0, r.y2 - n.y1)))); expect(d).toBeGreaterThan(8); expect(d).toBeLessThan(30);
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
      const Q = q(H, t), eixo = Q.nomes.filter((n) => /^\d$/.test(n.s) && n.c.includes('f-t') && !n.c.includes('t-m') && !voa(n) && n.y > Y(0) + 20 && n.y < Y(0) + 34); const faltam = XS.filter((x) => !eixo.some((n) => +n.s === x)), saindo = new Set(Q.nomes.filter(voa).map((n) => +n.s)); expect(new Set(eixo.map((n) => n.s)).size, `${t.toFixed(2)} s`).toBe(eixo.length); for (const x of faltam) expect(saindo.has(x), `${t.toFixed(2)} s: o ${x} sumiu do eixo sem estar viajando`).toBe(true);
      for (const n of eixo) { if (+n.s) px((n.x0 + n.x1) / 2, X(+n.s), 1, `${t.toFixed(2)} s: número ${n.s}`); for (const r of Q.tracos) if (r.c !== 'f-ax' || Math.abs(r.x1 - X(0)) > 1) expect(corta(n, r), `${t.toFixed(2)} s: um traço ${r.c} por cima do ${n.s}`).toBe(false); }
    }
  });
  it('TODO NÚMERO DA CONTA SAI DO DESENHO (dono, 30/12): cada viagem sai de um número igual já escrito e chega onde ele fica escrito', () => {
    const V = viagens(H), eixo = (x: number): [number, number] => [x ? X(x) : X(0) - 14, Y(0) + 29], y1 = leQuadro(C.desenho(H)).nomes.find((n) => n.s.startsWith('f(x)'))!.y;
    // o que se espera: três lugares por conta, as duas raízes e o 3. O y não viaja: aparece no gráfico e na conta na mesma hora
    const quer = [...CONTAS.flatMap(([x]) => [String(x), String(x), String(x)]), '1', '5', '3']; expect(V.map((v) => v.s).sort()).toEqual(quer.sort());
    for (const v of V) {
      const a = escrito(H, v.t0 - 0.05, v.de, v.s), b = escrito(H, Math.min(L.dur, v.t1 + 0.1), v.ate, v.s), d = `o ${v.s} que sai aos ${v.t0.toFixed(2)} s`;
      expect(a?.d ?? 99, `${d} não sai de um ${v.s} escrito`).toBeLessThan(6); expect(b?.d ?? 99, `${d} não chega a um ${v.s} escrito`).toBeLessThan(6);
      const len = v.len; expect(len, `${d}: caminho curto demais para se ver`).toBeGreaterThan(60); expect(v.t1 - v.t0, `${d}: depressa demais`).toBeGreaterThan(0.75);
    }
    for (const [x, k] of CONTAS) {
      const ida = V.filter((v) => v.s === String(x) && v.t0 >= M[k].ini && v.t0 < M[k].ini + M[k].trilhas.find((y) => y.nome === 'v' + x)!.b).sort((a, b) => a.t0 - b.t0); expect(ida.length, `x = ${x}: três lugares`).toBe(3);
      for (const v of ida) { expect(Math.hypot(v.de[0] - eixo(x)[0], v.de[1] - eixo(x)[1]), `x = ${x}: sai do número do eixo`).toBeLessThan(6); expect(Math.abs(v.ate[1] - (y1 + 30)), `x = ${x}: chega na linha da conta`).toBeLessThan(6); }
      expect(ida[0].ate[0]).toBeLessThan(ida[1].ate[0]); expect(ida[1].ate[0]).toBeLessThan(ida[2].ate[0]);
    }
    // as duas raízes saem do eixo e o 3 também: do meio delas, no eixo, para o fim da fração
    const F = V.filter((v) => v.t0 > M[MEIO].ini); expect(F.map((v) => v.s)).toEqual(['1', '5', '3']); [1, 5, 3].forEach((r, i) => expect(Math.hypot(F[i].de[0] - X(r), F[i].de[1] - eixo(r)[1])).toBeLessThan(7)); expect(Math.abs(F[2].ate[1] - F[0].ate[1])).toBeLessThan(24); expect(F[2].ate[1]).toBeLessThan(Y(0) - 20);
    const meia = trilha(MEIO, 'meia'), Q = q(H, meia.b), linhaDe = Q.tracos.filter((r) => r.c === 'f-r' && r.op > 0.9 && Math.abs(r.y1 - Y(0)) < 0.2 && Math.abs(r.y2 - Y(0)) < 0.2).map((r) => [Math.min(r.x1, r.x2), Math.max(r.x1, r.x2)]).sort((m, n) => m[0] - n[0]); expect(linhaDe.length, 'da raiz ao meio, dos dois lados').toBe(2); [X(1), X(3), X(3), X(5)].forEach((x, i) => px(linhaDe.flat()[i], x, 0.2, 'as duas metades são iguais')); expect(F[2].t0).toBeGreaterThanOrEqual(meia.b);
  });
  it('O NÚMERO NUNCA APARECE PRIMEIRO NA CONTA (dono, 30/12: "primeiro no grafico e depois na equacao ou ao mesmo tempo")', () => {
    const y1 = leQuadro(C.desenho(H)).nomes.find((n) => n.s.startsWith('f(x)'))!.y, op = (N: Nome[]) => Math.max(0, ...N.map((n) => n.op));
    for (const t of cada(60, M[ZERO].ini)) {
      const Q = q(H, t), mao = Q.nomes.filter((n) => n.c.includes('f-mao') && !voa(n) && n.y > y1 + 10), fig = Q.nomes.filter((n) => !n.c.includes('f-mao')), d = `${t.toFixed(2)} s`;
      for (const [x, k] of CONTAS) { if (t < M[k].ini || t > M[k].fim) continue; // o x: a linha da conta só existe com ele já aceso no eixo; o y: junto, com a mesma força
        if (k === ZERO && mao.length) expect(op(fig.filter((n) => +n.s === x || (voa(n) && n.s === String(x)))), `${d}: a conta antes do ${x} no eixo`).toBeGreaterThan(0.45);
        const conta = op(mao.filter((n) => n.s === num(g(x)) && n.x0 > 455 && Math.abs(n.y - y1 - 60) < 1)), graf = op(fig.filter((n) => n.s === num(g(x)) && n.c.includes('t-m') && Math.hypot(meio(n) - X(x), (n.y0 + n.y1) / 2 - Y(g(x))) < 34));
        if (t >= M[k].ini + 0.7 && t < trilha(k, 'y' + x).b) expect(graf, `${d}: o ${num(g(x))} na conta antes de estar no gráfico`).toBeGreaterThanOrEqual(conta - 0.001); }
      if (t > M[MEIO].ini && mao.some((n) => n.s === '3')) expect(t).toBeGreaterThan(trilha(MEIO, 'meia').b);
    }
    // o c: o 5 da função e o "c =" acendem no mesmo instante
    const c = trilha(ZERO, 'c5'), aceso = (t: number) => { const Q = q(H, t); return [op(Q.nomes.filter((n) => n.s === 'c =')), Math.max(0, ...Q.areas.filter((z) => z.c === 'f-vez' && z.pts[0][0] > 385 && z.pts[0][0] < 400 && z.pts[2][1] > y1 && z.pts[0][1] < y1).map((z) => z.op))]; }; expect(aceso(c.a)).toEqual([0, 0]); for (const t of cada(60, c.a, c.b)) { const [m, n] = aceso(t); expect(Math.abs(m - n), `${t.toFixed(2)} s`).toBeLessThan(0.02); } expect(aceso(c.b)).toEqual([1, 1]);
  });
  it('cada x da conta: o número nos três lugares, a passagem refeita embaixo, a haste até o y certo, o ponto e o valor ao lado', () => {
    for (const [x, k] of CONTAS) {
      const Q = q(H, trilha(k, 'y' + x).b + 0.02), v = g(x), S = linhas(Q, 0.9); expect(S.filter((s) => !s.startsWith('f(x)')), `x = ${x}`).toEqual([conta(x), passagem(x)]);
      expect(x * x - 6 * x + 5).toBeCloseTo(v, 9);
      expect(Q.pontos.some((p) => p.op > 0.9 && Math.abs(p.x - X(x)) < 0.2 && Math.abs(p.y - Y(v)) < 0.6), `x = ${x}: o ponto em (${x}, ${v})`).toBe(true);
      const ys = Q.tracos.filter((r) => r.c === 'f-r' && r.op > 0.9 && Math.abs(r.x1 - X(x)) < 0.2).flatMap((r) => [r.y1, r.y2]); if (v) { px(v > 0 ? Math.max(...ys) : Math.min(...ys), Y(0), 0.2, `x = ${x}: a haste sai do eixo`); px(v > 0 ? Math.min(...ys) : Math.max(...ys), Y(v), 0.6, `x = ${x}: a haste chega na altura`); } else expect(ys).toEqual([]);
      expect(Q.nomes.some((n) => n.s === num(v) && n.c.includes('t-m') && n.op > 0.9 && Math.hypot(meio(n) - X(x), (n.y0 + n.y1) / 2 - Y(v)) < 34), `x = ${x}: o valor ao lado do ponto`).toBe(true);
    }
  });
  it('nunca há um x com a conta de outro: enquanto um número chega, os lugares ou estão vazios ou têm o mesmo x (60 por segundo)', () => {
    const y1 = leQuadro(C.desenho(H)).nomes.find((n) => n.s.startsWith('f(x)'))!.y;
    for (const t of cada(60, M[ZERO].ini, M[CURVA].ini)) {
      const Q = q(H, t), d = `${t.toFixed(2)} s`, lug = Q.nomes.filter((n) => !voa(n) && n.op > 0.1 && Math.abs(n.y - y1 - 30) < 1 && /^\d$/.test(n.s)), xs = new Set(lug.map((n) => n.s)); expect(xs.size, d).toBeLessThanOrEqual(1);
      const baixo = linhas(Q, 0.5).filter((s) => s.startsWith('= ')); if (baixo.length && lug.length) expect(passagem(+[...xs][0]).startsWith(baixo[0].slice(0, 3)) || baixo[0].length < 4, `${d}: "${baixo[0]}" com ${[...xs]}`).toBe(true);
    }
  });
  it('a caixinha azul fica no meio da letra que ela marca, nos três lugares da função e nos três da conta', () => {
    const y1 = leQuadro(C.desenho(H)).nomes.find((n) => n.s.startsWith('f(x)'))!.y;
    for (const [x, k] of CONTAS) {
      const Q = q(H, trilha(k, 'c' + x).b), em = (y: number) => Q.areas.filter((a) => a.c === 'f-vez' && a.op > 0.9 && a.pts[0][1] < y - 5 && a.pts[2][1] > y - 5 && a.pts[1][0] - a.pts[0][0] < 24).map((a) => (a.pts[0][0] + a.pts[1][0]) / 2).sort((a, b) => a - b);
      const f1 = em(y1).slice(0, 3), f2 = em(y1 + 30); expect(f1.length, `x = ${x}`).toBe(3); expect(f2.length, `x = ${x}`).toBe(3); const lug = Q.nomes.filter((n) => !voa(n) && n.s === String(x) && Math.abs(n.y - y1 - 30) < 1).sort((a, b) => a.x0 - b.x0); expect(lug.length).toBe(3); lug.forEach((n, i) => px(f2[i], meio(n) + 2.9, 1, `x = ${x}, lugar ${i + 1}`));
    }
  });
  it('os outros x nascem todos no y certo, sem número inventado ao lado, e a parábola passa por eles', () => {
    const Q = q(H, trilha(CURVA, 'outros').b); for (const x of XS) expect(Q.pontos.some((p) => p.op > 0.9 && Math.abs(p.x - X(x)) < 0.2 && Math.abs(p.y - Y(g(x))) < 0.6), `x = ${x}`).toBe(true);
    expect(Q.nomes.filter((n) => n.c.includes('t-m') && n.op > 0.1).map((n) => n.s).sort()).toEqual(['0', '5', 'c =', '−4'].sort());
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
    for (const t of cada(10, M[ZERO].ini + 0.25)) {
      const Q = q(H, t), s = `${t.toFixed(2)} s`;
      if (t < M[CURVA].ini) { expect(Q.pontos.filter((p) => p.c !== 'f-A'), s).toEqual([]); expect(Q.tracos.filter((r) => /f-(arco|sen|cos)/.test(r.c)), s).toEqual([]); expect(Q.nomes.filter((n) => n.c.some((c) => /^t-(p|sen|cos|f)$/.test(c))), s).toEqual([]); }
      for (const p of Q.pontos) { if (p.c === 'f-P') { px(p.y, Y(0), 0.1, s); expect([1, 5].some((r) => Math.abs(p.x - X(r)) < 0.2), s).toBe(true); } if (p.c === 'f-b2') { px(p.x, X(3), 0.1, s); px(p.y, Y(-4), 0.2, s); } }
      for (const n of Q.nomes) { if (n.c.includes('t-cos')) expect(['vértice (3, −4)', '3'], 'terracota só no vértice e no x dele').toContain(n.s); if (n.c.includes('f-mao') && n.c.includes('t-sen')) expect(['1', '5'], 'azul na conta só nas raízes').toContain(n.s); }
    }
  });
  it('o meio das raízes tem conta: 1 mais 5, sobre 2, que dá 3, em fração empilhada, longe do eixo e da curva; e o eixo de simetria sai no 3', () => {
    const Q = leQuadro(C.desenho(H)), yf = Q.nomes.find((n) => n.s.startsWith('f(x)'))!.y, N = Q.nomes.filter((n) => n.c.includes('f-mao') && n.y > yf + 10), um = (s: string) => { const x = N.filter((n) => n.s === s); expect(x.length, s).toBe(1); return x[0]; }, [a, mais, b, dois, igual, tres] = ['1', '+', '5', '2', '=', '3'].map(um); expect((1 + 5) / 2).toBe(3);
    const barra = Q.tracos.filter((r) => r.c === 'f-r' && r.y1 === r.y2 && r.x1 < a.x0 && r.x2 > b.x1); expect(barra.length).toBe(1); const y = barra[0].y1, m = (barra[0].x1 + barra[0].x2) / 2;
    expect(a.x1).toBeLessThan(mais.x0); expect(mais.x1).toBeLessThan(b.x0); expect(Math.max(a.y1, b.y1)).toBeLessThan(y - 1); expect(dois.y0).toBeGreaterThan(y + 1); px(meio(dois), m, 0.5, 'o 2 no meio da barra'); px((a.x0 + b.x1) / 2, m, 1, 'a soma no meio da barra');
    expect(igual.x0).toBeGreaterThan(barra[0].x2 + 4); expect(tres.x0).toBeGreaterThan(igual.x1); expect(tres.x1).toBeLessThan(X(3) - 5);
    for (const n of [a, mais, b, dois, igual, tres]) { const cx = { ...n, x0: n.x0 - 5, x1: n.x1 + 5, y0: n.y0 - 4, y1: n.y1 + 4 }; for (const r of Q.tracos) if (r !== barra[0]) expect(corta(cx, r), `"${n.s}" perto de ${r.c}`).toBe(false); }
    for (const r of Q.tracos) if (r.c === 'f-pj') { px(r.x1, X(3), 0.1, 'eixo de simetria'); px(r.x2, X(3), 0.1, 'eixo de simetria'); }
    expect(Q.pontos.length && trilha(MEIO, 'eixo').a, 'o eixo sobe só depois de o 3 chegar').toBeGreaterThanOrEqual(trilha(MEIO, 'tres').b);
    const r = Q.nomes.filter((n) => n.s === 'raiz'); expect(r.length).toBe(2); expect(X(1) - r[0].x1).toBeGreaterThan(8); expect(r[1].x0 - X(5)).toBeGreaterThan(8); for (const n of r) expect(Q.nomes.some((v) => v !== n && batem(n, v))).toBe(false);
  });
  it('nada do desenho desce até a frase', () => {
    for (const t of cada(12)) { const Q = q(H, t), fundo = Math.max(0, ...Q.nomes.map((n) => n.y1), ...Q.tracos.flatMap((r) => [r.y1 + r.e, r.y2 + r.e]), ...Q.pontos.map((p) => p.y + p.r), ...Q.areas.map((a) => a.pts[2][1])); expect(fundo, `${t.toFixed(2)} s: desce até ${fundo.toFixed(1)}`).toBeLessThanOrEqual(H - 3); }
  });
});
it('dá para acompanhar: um termo por vez, os três termos ficam na tela antes do resultado, e a conta pronta fica 2 s', () => {
  const H = C.alturas[0];
  for (const [x, k] of CONTAS) {
    const c = trilha(k, 'c' + x), y = trilha(k, 'y' + x); expect(y.a - c.b, `x = ${x}: tempo de ler os termos`).toBeGreaterThanOrEqual(0.65); expect(M[k].fim - y.b, `x = ${x}: a conta pronta na tela`).toBeGreaterThanOrEqual(x === 0 ? 2.5 : 2);
    const quando = [String(x * x), '−', '+ 5', passagem(x)].map((_, i) => { for (const t of cada(120, c.a, y.b)) { const s = linhas(q(H, t), 0.9).find((v) => v.startsWith('= ')) ?? ''; if (i < 3 ? s.split(' ').length >= [2, 4, 6][i] : s === passagem(x)) return t; } return y.b; });
    for (let i = 1; i < 4; i++) expect(quando[i] - quando[i - 1], `x = ${x}: termo ${i + 1}`).toBeGreaterThanOrEqual(0.35);
  }
  for (const [x] of CONTAS) expect(igualdades(passagem(x).slice(2)).every(([, a, b]) => a === b)).toBe(true);
});
it('a cor não chega de uma vez: as raízes e o vértice acendem aos poucos', () => {
  let ant = [0, 0];
  for (const t of cada(60, M[RAIZ].ini)) { const P = q(C.alturas[0], t).pontos, ag = ['f-P', 'f-b2'].map((c) => Math.max(0, ...P.filter((p) => p.c === c).map((p) => p.op))); ag.forEach((v, i) => expect(Math.abs(v - ant[i]), `${t.toFixed(2)} s`).toBeLessThan(0.3)); ant = ag; }
  expect(ant).toEqual([1, 1]);
});

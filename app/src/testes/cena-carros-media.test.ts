/**
 * Os dois carros (M04.5 p. 3) e a média com livros (M14.1 p. 1): a matemática de cada quadro, lida do desenho em pixels e refeita aqui
 * por outro caminho, e a frase à mão ao lado do que muda. O que vale para toda cena está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { batem, leQuadro, viagens, type Area, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as carrosMjs from '../ui/revisao-livro/folha/vivas/M04.5-3.mjs';
// @ts-expect-error cena em .mjs
import * as mediaMjs from '../ui/revisao-livro/folha/vivas/M14.1.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

type Valores = Record<string, number>;
interface Est { k: number; fala: string; pedacos: { t: string; op: number }[]; E: Valores }
interface Cena { alturas: number[]; linha: { fim: Valores; M: { ini: number; fim: number; fala: string }[]; dur: number }; numeros: () => Record<string, number>; desenho: (H: number, E?: Valores) => string; nota: (H: number, e: Est, s?: string, t?: { z: number; extra: number }) => string }
const est = (tempoMjs as { estado: (L: unknown, t: number) => Est }).estado;
const ferra = (C: Cena) => ({ q: (H: number, t: number): Quadro => leQuadro(C.desenho(H, est(C.linha, t).E)), E: (t: number) => est(C.linha, t).E, cada: (n = 10) => Array.from({ length: Math.floor(C.linha.dur * n) + 1 }, (_, i) => i / n) });
const xs = (a: Area) => a.pts.map((p) => p[0]), larg = (a: Area) => Math.max(...xs(a)) - Math.min(...xs(a));
const quem = (C: Cena, H: number) => viagens((t) => ferra(C).q(H, t), C.linha.dur).map((v) => v.s);
const peca = (Q: Quadro, n: string) => Q.imagens.filter((i) => i.src.includes(n));

describe('os dois carros', () => {
  const anda = (carrosMjs as { anda: (p: number) => number }).anda, hora = (e: Valores) => anda(e.t1) + anda(e.t2);
  const C = carrosMjs as Cena, { q, E, cada } = ferra(C);
  it('300 km a 60 e 90 km/h: 150 km por hora, 2 horas, 120 e 180 km', () => { const N = C.numeros(); expect([N.junto, N.h, N.d1, N.d2]).toEqual([150, 2, 120, 180]); expect(N.d1 + N.d2).toBe(N.D); });
  it.each(C.alturas)('altura %i: em todo instante a frente de cada carro está no km dele, a faixa vai até lá e a roda rola sem escorregar', (H) => {
    let ant: { x: number; g: number } | null = null;
    for (const t of cada()) {
      const Q = q(H, t), h = hora(E(t)), faixa = Q.areas.find((a) => a.c === 'f-b0')!, x0 = Math.min(...xs(faixa)), k = larg(faixa) / 300, A = peca(Q, '/azul-2')[0], B = peca(Q, '/laranja')[0];
      expect(A.eixo[0], `${t} s`).toBeCloseTo(x0 + 60 * h * k, 0); expect(B.eixo[0], `${t} s`).toBeCloseTo(x0 + (300 - 90 * h) * k, 0);
      if (h > 0.02) { expect(larg(Q.areas.find((a) => a.c === 'f-b1')!)).toBeCloseTo(60 * h * k, 0); expect(larg(Q.areas.find((a) => a.c === 'f-b2')!)).toBeCloseTo(90 * h * k, 0); }
      expect(peca(Q, '/roda')).toHaveLength(4);
      const g = +/translate\([^)]*\) rotate\((-?[\d.]+)\)[^>]*><image[^>]*roda/.exec(C.desenho(H, E(t)).split('/laranja-2').pop()!.split('/azul-2').pop()!)?.[1]! || 0; if (ant && A.eixo[0] > ant.x) expect((g - ant.g) * Math.PI / 180 * 7.2).toBeCloseTo(A.eixo[0] - ant.x, 0); ant = { x: A.eixo[0], g };
    }
  });
  it('na estrada: arranca devagar, acelera, mantém e freia; nunca volta para trás, e na freada a frente baixa e a luz acende', () => {
    const v = Array.from({ length: 100 }, (_, i) => anda((i + 1) / 100) - anda(i / 100)), pico = Math.max(...v); expect(Math.min(...v)).toBeGreaterThanOrEqual(-1e-12);
    for (let i = 1; i < 30; i++) expect(v[i]).toBeGreaterThanOrEqual(v[i - 1] - 1e-9); for (let i = 31; i < 57; i++) expect(v[i]).toBeCloseTo(pico, 6); for (let i = 59; i < 100; i++) expect(v[i]).toBeLessThanOrEqual(v[i - 1] + 1e-9);
    expect(v[1]).toBeLessThan(pico / 10); expect(v[86]).toBeLessThan(pico / 10); expect([anda(0), anda(1)]).toEqual([0, 1]);
    const gira = (t1: number) => +(/translate\([^)]*\)(?: rotate\((-?[\d.]+)\))?(?: scale\([^)]*\))?"[^>]*>\s*<image[^>]*azul-2/.exec(C.desenho(330, { ...C.linha.fim, t1, t2: 0 }))![1] ?? 0), luz = (t1: number) => (C.desenho(330, { ...C.linha.fim, t1, t2: 0 }).match(/#FF3B2F/g) || []).length;
    expect(gira(0.15)).toBeLessThan(-1.5); expect(gira(0.45)).toBe(0); expect(gira(0.73)).toBeGreaterThan(3); expect(gira(1)).toBe(0); expect([0.15, 0.45, 0.73, 1].map(luz)).toEqual([0, 0, 2, 0]);
  });
  it('o relógio dá uma volta por hora, e os carros param em 1 h e em 2 h', () => {
    expect(C.linha.M.map((m) => E(m.fim - 0.01).t1 + E(m.fim - 0.01).t2)).toEqual([0, 1, 1, 2, 2, 2, 2, 2]);
    for (const t of cada()) { const h = hora(E(t)), p = [...C.desenho(330, E(t)).matchAll(/f-pt"[^>]*x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => Math.atan2(+m[3] - +m[1], +m[2] - +m[4]) / Math.PI / 2), d = (a: number, b: number) => Math.abs(((a - b) % 1 + 1.5) % 1 - 0.5); expect(d(p[0], h / 12)).toBeLessThan(0.01); expect(d(p[1], h)).toBeLessThan(0.01); }
  });
  it('o camaleão leva os números nesta ordem (o 90 passa pela boca dele); na divisão, o 300 e o 150 vão de uma linha da conta para a outra', () => { expect(quem(C, C.alturas[0])).toEqual(['300', '60', '90', '300', '150']); });
  it.each(C.alturas)('altura %i: a equação fica inteira na tela no fim, com os iguais um embaixo do outro (dono, 30/12, 17h40)', (H) => {
    const N = q(H, C.linha.dur).nomes.filter((n) => n.c.includes('f-mao') && n.op > 0.99), t = N.map((n) => n.s).join(' '); for (const s of ['60', '90', '150', '300', 't', '+', '2', 'horas']) expect(t).toContain(s);
    const ig = N.filter((n) => n.s === '=').sort((a, b) => a.y - b.y || a.x0 - b.x0); expect(ig).toHaveLength(4); expect(new Set(ig.filter((n) => n.x0 < 200).map((n) => Math.round(n.x0))).size).toBe(1);
  });
});

describe('a média com livros', () => {
  const C = mediaMjs as Cena, { q, E, cada } = ferra(C), H = C.alturas[0], livros = (Q: Quadro) => peca(Q, '/livro-').filter((i) => i.op > 0.99);
  const pilhas = (Q: Quadro) => { const c: Record<number, number> = {}; for (const b of livros(Q)) { const x = Math.round(b.eixo[0]); c[x] = (c[x] || 0) + 1; } return Object.keys(c).map(Number).sort((a, b) => a - b).map((x) => c[x]); };
  it('moda 2, mediana 3, soma 20 e média 4', () => { const N = C.numeros(); expect([N.moda, N.mediana, N.s, N.n, N.media]).toEqual([2, 3, 20, 5, 4]); });
  it('começa como a página diz, 7, 2, 6, 2 e 3 livros; fica em ordem; nunca perde nem ganha um livro; termina com 4 em cada pilha', () => {
    const d = JSON.parse(readFileSync(join(resolve(__dirname, '../../..'), 'docs/revisao/mat/folhas/M14.1.json'), 'utf8')) as { folhas: { exemplo: { p: string } }[] };
    expect(pilhas(q(H, 0))).toEqual(d.folhas[0].exemplo.p.match(/\d+/g)!.map(Number)); expect(pilhas(q(H, C.linha.M[0].fim))).toEqual([2, 2, 3, 6, 7]); expect(pilhas(q(H, C.linha.dur))).toEqual([4, 4, 4, 4, 4]);
    for (const t of cada()) { const e = E(t); if ([e.c2, e.c3, e.v20].every((v) => v <= 0 || v >= 1)) expect(livros(q(H, t)).length, `${t} s`).toBe(20); }
  });
  it('o número embaixo de cada pilha é o de livros que estão nela, em todo instante parado; no fim, cinco vezes o 4, sem moda nem mediana', () => {
    const y0 = H - 76, em = (Q: Quadro) => Q.nomes.filter((n) => /^\d$/.test(n.s) && n.op > 0.9 && n.x1 < 440 && n.y0 > y0 + 36 && n.y1 < y0 + 64).sort((a, b) => a.x0 - b.x0).map((n) => +n.s);
    for (const t of cada()) { const e = E(t); if (e.ordem < 1 || (e.s0 > 0 && e.soma < 1) || Object.entries(e).some(([k, v]) => /^(b\d|c2|c3|v20)$/.test(k) && v > 0 && v < 1)) continue; const Q = q(H, t); if (e.s0 <= 0 || e.v20 >= 1) expect(em(Q), `${t} s`).toEqual(pilhas(Q)); }
    const fim = q(H, C.linha.dur); expect(em(fim)).toEqual([4, 4, 4, 4, 4]); expect(fim.nomes.filter((n) => n.op > 0 && /mod|media/.test(n.s))).toEqual([]);
  });
  it('um livro por vez, e no fim nenhum fica no lugar de outro', () => {
    for (const t of cada(30)) expect(Object.entries(E(t)).filter(([k, v]) => /^b\d$/.test(k) && v > 0 && v < 1).length).toBeLessThanOrEqual(1);
    expect(new Set(livros(q(H, C.linha.dur)).map((b) => b.eixo.map(Math.round).join())).size).toBe(20);
  });
  it('nada se mexe sozinho: todo livro no ar tem uma mão encostada nele, e cada pilha anda junto com o dono', () => {
    const mao = (svg: string) => [...svg.matchAll(/<ellipse class="f-est"[^>]*cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)"/g)].map((m) => [+m[1], +m[2]]);
    for (const h of C.alturas) { let antes = ''; for (const t of cada(30)) { const e = E(t), j = [0, 1, 2, 3, 4].find((i) => e['b' + i] > 0.02 && e['b' + i] < 0.98); if (j === undefined) { antes = ''; continue; }
      const svg = C.desenho(h, e), Q = leQuadro(svg), no = livros(Q).at(-1)!, onde = no.eixo.map((v) => v.toFixed(1)).join(), parado = onde === antes || !antes; antes = onde; if (parado) continue; const w = Math.abs(no.pts[1][0] - no.pts[0][0]), perto = mao(svg).filter(([x, y]) => Math.abs(x - no.eixo[0]) < w / 2 + 9 && Math.abs(y - no.eixo[1] + 7) < 16); expect(perto.length, `altura ${h}, ${t} s`).toBeGreaterThan(0); } }
    for (const t of cada(20)) { const Q = q(H, t), c = peca(Q, '/tronco').map((i) => i.eixo[0]); expect(c).toHaveLength(5); if (E(t).ordem < 1) for (const b of livros(Q)) expect(Math.min(...c.map((x) => Math.abs(x - b.eixo[0]))), `${t} s`).toBeLessThan(1); }
  });
  it('a régua deita no alto do 4.º livro das cinco pilhas, e o 4 só entra na conta depois disso', () => {
    const Q = q(H, C.linha.dur), y = [...new Set(livros(Q).map((b) => Math.round(b.eixo[1] * 10) / 10))].sort((a, b) => a - b), passo = y[1] - y[0], R = peca(Q, '/regua')[0]; expect(R.eixo[1]).toBeCloseTo(y[0] - passo, 0);
    const rx = R.pts.map((p) => p[0]), bx = livros(Q).flatMap((b) => b.pts.map((p) => p[0])); expect(Math.min(...rx)).toBeLessThan(Math.min(...bx)); expect(Math.max(...rx)).toBeGreaterThan(Math.max(...bx));
    for (const t of cada(20)) if (E(t).res > 0) expect(E(t).desce).toBe(1);
  });
  it('os números saem do desenho nesta ordem; só o 20, que nasce na soma, vai da conta para a conta', () => { expect(quem(C, H)).toEqual(['2', '2', '3', '6', '7', '20', '5']); });
});

describe.each([['carros', carrosMjs as Cena], ['média', mediaMjs as Cena]])('a frase à mão: %s', (qual, C) => {
  // a cena dos carros recebe a escala como o motor manda (3.º lugar); a da média ainda espera um lugar a mais
  const nota = (H: number, e: Est, z: number) => (qual === 'carros' ? (C.nota as unknown as (H: number, e: Est, t: { z: number }) => string)(H, e, { z }) : C.nota(H, e, 'lado', { z, extra: 0 }));
  it('até 6 palavras; na tela, o resultado é a maior letra, depois a conta, depois a nota (18 e 21 px), e o nome é o menor (dono, 30/12: o que importa é maior)', () => {
    for (const m of C.linha.M) expect(m.fala.replace(/[.:]/g, '').split(/\s+/).length, m.fala).toBeLessThanOrEqual(6);
    const px = (svg: string, c: string) => [...svg.matchAll(new RegExp(`<text class="${c}[^>]*font-size:([\\d.]+)px`, 'g'))].map((m) => +m[1]);
    for (const z of [1, 0.87, 0.776]) for (const m of C.linha.M) for (const v of px(nota(330, est(C.linha, m.fim - 0.01), z), 'f-mao')) expect(Math.min(Math.abs(v * z - 18), Math.abs(v * z - 21)), `${v * z}`).toBeLessThan(0.2);
    for (const [H, z] of [[C.alturas[0], 1.007], [C.alturas[0], 0.888], [C.alturas.at(-1)!, 0.785]]) { const Q = C.desenho(H), nome = px(Q, 'f-t').map((v) => v * z), mao = px(Q, 'f-mao').map((v) => v * z), maior = Math.max(...mao), conta = mao.filter((v) => v < maior), resultado = [...Q.matchAll(/<text class="f-mao t-f[^>]*>([^<]+)</g)].map((m) => m[1]).join(' ');
      expect(resultado).toMatch(/^(2 horas|4 livros)$/); expect(mao.filter((v) => v === maior)).toHaveLength(2); expect(maior / Math.max(...conta)).toBeGreaterThan(1.5); expect(Math.min(...conta)).toBeGreaterThanOrEqual(21.5); expect(Math.min(...conta) / Math.max(...nome)).toBeGreaterThan(1.5); expect(Math.min(...nome)).toBeGreaterThanOrEqual(12.4); }
  });
  it.each(C.alturas)('altura %i: a frase não sai da folha nem encosta em nome ou conta', (H) => {
    const ruins = new Set<string>();
    for (const z of [1, 0.84]) for (let t = 0; t < C.linha.dur; t += 0.1) { const e = est(C.linha, t), F = leQuadro(nota(H, e, z)).nomes, N = leQuadro(C.desenho(H, e.E)).nomes;
      for (const f of F) { if (f.x0 < 30 || f.x1 > 640 || f.y0 < -4 || f.y1 > H + 10) ruins.add(`${z}: "${f.s}" sai (${f.x0.toFixed(0)}–${f.x1.toFixed(0)}, ${f.y0.toFixed(0)}–${f.y1.toFixed(0)})`); for (const n of N) if (n.op > 0.3 && f.op > 0.3 && batem(f, n, 2)) ruins.add(`${z}: "${f.s}" em cima de "${n.s}"`); } }
    expect([...ruins]).toEqual([]);
  });
});

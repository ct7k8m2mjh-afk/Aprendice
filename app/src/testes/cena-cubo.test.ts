/**
 * O CUBO QUE SE ABRE (docs/revisao/mat/folhas/figuras/M11.1-2.mjs): a conta do sólido, quadro a quadro. O que vale para todas as
 * cenas (frase na hora certa, nada pula, nada se encosta) está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dentro, leQuadro, mede, raio, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as C from '../ui/revisao-livro/folha/vivas/M11.1-2.mjs';
// @ts-expect-error motor em .mjs
import { estado } from '../ui/revisao-livro/folha/vivas/tempo.mjs';
// @ts-expect-error motor em .mjs
import * as S from '../ui/revisao-livro/folha/vivas/solido.mjs';

type P3 = [number, number, number]; type Face = P3[]; type E = Record<string, number>;
const L = C.linha as { dur: number; M: { ini: number; fim: number; espera: number; fala: string; trilhas: { nome: string; a: number; b: number }[] }[] }, A = 3, [BASE, FRENTE, FUNDO, ESQ, DIR, TAMPA] = [0, 1, 2, 3, 4, 5];
const quando = (q: number, a = 0, b = L.dur) => Array.from({ length: Math.floor((b - a) * q) + 1 }, (_, i) => a + i / q), em = (t: number) => estado(L, t).E as E, faces = (e: E) => C.faces(e) as Face[];
const dist = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]));
/** área de um polígono plano no espaço, por outra conta (dois triângulos pela fórmula de Heron) */
const heron = (a: P3, b: P3, c: P3) => { const [x, y, z] = [dist(a, b), dist(b, c), dist(c, a)], s = (x + y + z) / 2; return Math.sqrt(Math.max(0, s * (s - x) * (s - y) * (s - z))); };
const area = (f: Face) => heron(f[0], f[1], f[2]) + heron(f[0], f[2], f[3]);
const meio = (f: Face) => [0, 1, 2].map((k) => f.reduce((s, p) => s + p[k], 0) / 4) as P3;
const fechado = faces({ lados: 0, ultimo: 0, tampa: 0 }), aberto = faces({ lados: 90, ultimo: 90, tampa: 90 });
/** as faces da vez num quadro, pelo lugar delas na tela */
const acesas = (H: number, t: number) => { const e = em(t), { P } = C.palco(H, e), F = faces(e).map((f) => f.map((p) => P(p) as [number, number])); return (leQuadro(C.desenho(H, e)) as Quadro).areas.filter((x) => x.c === 'f-vez' && x.op > 0.9).map((a) => F.findIndex((f) => a.pts.every((p) => f.some((q) => dist(p, q) < 0.2)))).sort(); };
const nomesDe = (k: number[]) => k.map((i) => C.NOMES[i] as string).sort();
/** quando a trilha `nome` do momento k chega à parte `p` do caminho */
const hora = (k: number, nome: string, p = 1) => { const x = L.M[k].trilhas.find((y) => y.nome === nome)!; return L.M[k].ini + x.a + (x.b - x.a) * p; };
const EXTENSO: Record<string, number> = { dois: 2, duas: 2, três: 3, quatro: 4, cinco: 5, seis: 6 };
let semente = 7; const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

describe('o cubo que se abre', () => {
  it('em todo quadro são seis quadrados de lado 3, e as áreas somam 54', () => {
    for (const t of quando(60)) {
      const F = faces(em(t)); expect(F).toHaveLength(6);
      for (const f of F) { for (let i = 0; i < 4; i++) expect(dist(f[i], f[(i + 1) % 4])).toBeCloseTo(A, 9); for (const k of [0, 1]) expect(dist(f[k], f[k + 2])).toBeCloseTo(A * Math.SQRT2, 9); expect(area(f)).toBeCloseTo(A * A, 6); }
      expect(F.reduce((s, f) => s + area(f), 0)).toBeCloseTo(6 * A * A, 6);
    }
    expect(C.numeros()).toEqual({ aresta: 3, faces: 6, lados: 4, uma: 1, face: 9, total: 54 });
  });
  it('as cinco dobradiças nunca se soltam, e a base não sai do chão', () => {
    const junta = (a: Face, b: Face) => a.filter((p) => b.some((q) => dist(p, q) < 1e-9)).length;
    for (const t of quando(60)) { const F = faces(em(t)); for (const [i, j] of [[BASE, FRENTE], [BASE, FUNDO], [BASE, ESQ], [BASE, DIR], [DIR, TAMPA]]) expect(junta(F[i], F[j]), `${t.toFixed(2)} s: ${i} e ${j}`).toBe(2); expect(F[BASE]).toEqual(fechado[BASE]); for (const f of F) for (const p of f) expect(p[2], 'nada passa por baixo do chão').toBeGreaterThan(-1e-9); }
  });
  it('fechado é um cubo (8 cantos, 12 arestas); aberto é a cruz deitada, quatro por três, com cada face na sua casa', () => {
    const cantos = (F: Face[]) => new Set(F.flat().map((p) => p.map((x) => Math.round(x * 1e6) / 1e6 + 0).join())).size;
    expect(cantos(fechado)).toBe(8); expect(S.arestas(fechado)).toHaveLength(12); expect(S.arestas(aberto)).toHaveLength(19);
    const casa = aberto.map((f) => { for (const p of f) expect(p[2]).toBeCloseTo(0, 9); return meio(f).slice(0, 2).map((x) => Math.round((x - A / 2) / A) + 0); });
    expect(casa).toEqual([[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [2, 0]]);
    expect(C.NOMES).toEqual(['base', 'lado', 'lado', 'lado', 'lado', 'tampa']);
  });
  it('a história: a tampa abre, depois três lados, depois o último com a tampa; a câmera só sobe com tudo no chão', () => {
    const antes = (a: string, b: string) => { for (const t of quando(60)) { const e = em(t), i = em(0); if (Math.abs(e[b] - i[b]) > 1e-9) expect(e[a], `${b} anda antes de ${a} acabar (${t.toFixed(2)} s)`).toBeCloseTo(90, 6); } };
    antes('tampa', 'lados'); antes('lados', 'ultimo'); antes('ultimo', 'el');
    for (const t of quando(60)) { const e = em(t); if (e.tampa > 0 && e.ultimo < 90) expect(e.az).toBe(em(L.M[1].ini).az); if (e.lados + e.ultimo + e.tampa > 0 && e.el === em(0).el) expect(e.el).toBe(em(0).el); }
    expect(em(L.dur)).toMatchObject({ az: 0, el: 90, lados: 90, ultimo: 90, tampa: 90 });
    expect(Math.abs(em(0).az - em(L.M[1].ini).az), 'o cubo entra girando uns 40 graus').toBeGreaterThan(35);
  });
  it('nenhuma face atravessa outra no caminho', () => {
    for (const t of quando(12, L.M[1].ini, L.M[4].ini)) { const F = faces(em(t)); F.forEach((f, i) => F.forEach((g, j) => { if (i !== j) for (let k = 0; k < 4; k++) { const a = f[k], b = f[(k + 1) % 4], d = b.map((x, n) => x - a[n]); for (const T of [[g[0], g[1], g[2]], [g[0], g[2], g[3]]]) { const r = raio(a, d, T); expect(!r || r.l < 1e-6 || r.l > 1 - 1e-6 || r.borda < 1e-6, `${t.toFixed(2)} s: ${i} fura ${j}`).toBe(true); } } })); }
  });
  it('linha cheia é a que se vê: confere com um raio lançado de cada ponto até o olho, no caminho todo e em 60 vistas sorteadas', () => {
    const tri = (f: Face) => [[f[0], f[1], f[2]], [f[0], f[2], f[3]], [f[1], f[2], f[3]], [f[1], f[3], f[0]]]; let n = 0;
    const olha = (F: Face[], c: { d: number[] }, onde: string) => { for (const { a, b } of S.arestas(F)) for (const x of S.trechos(a, b, F, c)) for (const u of [0.14, 0.5, 0.83]) { const p = x.a.map((v: number, k: number) => v + (x.b[k] - v) * u), H = F.flatMap((f) => tri(f).map((T) => raio(p, c.d, T))).filter((r) => r && r.l > 1e-5); if (H.length && !H.some((r) => r!.borda > 1e-4)) continue; n++; expect(H.some((r) => r!.borda > 1e-4), onde).toBe(!x.ve); } };
    for (const t of quando(20)) { const e = em(t); if ([e.lados, e.ultimo, e.tampa].some((g) => g > 0 && g < 0.1)) continue; olha(faces(e), S.camera(e.az, e.el), t.toFixed(2) + ' s'); }
    for (let i = 0; i < 60; i++) olha(faces({ lados: sorte() * 90, ultimo: sorte() * 90, tampa: sorte() * 90 }), S.camera(sorte() * 360, 5 + sorte() * 80), 'sorteada ' + i);
    expect(n).toBeGreaterThan(8000);
  });
  it('a face pintada por cima é a que está mais perto do olho', () => {
    let n = 0;
    for (let i = 0; i < 12000; i++) {
      const F = faces({ lados: sorte() * 90, ultimo: sorte() * 90, tampa: sorte() * 90 }), c = S.camera(sorte() * 360, 5 + sorte() * 80), O = S.ordem(F, c) as number[], x = sorte() * 12 - 4, y = sorte() * 10 - 4, p = [0, 1, 2].map((k) => c.u[k] * x + c.v[k] * y);
      const H = F.map((f, k) => { const r = [[f[0], f[1], f[2]], [f[0], f[2], f[3]]].map((T) => raio(p, c.d, T)).find((q) => q && q.borda > 1e-5); return r ? [k, r.l] : null; }).filter(Boolean) as number[][];
      if (H.length < 2) continue; H.sort((a, b) => b[1] - a[1]); if (H[0][1] - H[1][1] < 1e-5) continue; n++;
      expect(H[0][0]).toBe(H.map((q) => q[0]).sort((a, b) => O.indexOf(b) - O.indexOf(a))[0]);
    }
    expect(n).toBeGreaterThan(200);
  });
  it.each(C.alturas as number[])('altura %i: o centímetro tem o mesmo tamanho do começo ao fim, o cubo fica no meio e nada encosta na frase', (H) => {
    const s = C.palco(H, em(0)).s; expect(s * A * 3).toBeGreaterThan(H * 0.9);
    let chao: number[] | null = null;
    for (const t of quando(30)) {
      const e = em(t), { P, s: agora } = C.palco(H, e), y = faces(e).flat().map((p) => P(p)[1]); expect(agora).toBe(s);
      expect(Math.max(...y), `${t.toFixed(2)} s: em cima da frase`).toBeLessThanOrEqual(H - 6); expect(Math.min(...y), `${t.toFixed(2)} s: sai por cima`).toBeGreaterThanOrEqual(-2);
      if (t < L.M[4].ini) { const c = P([A / 2, A / 2, 0]); expect(c[0], 'o cubo no meio do palco').toBeCloseTo(320, 6); if (chao) expect(dist(c, chao), 'o chão não sai do lugar').toBeLessThan(1e-6); chao = c; }
    }
    const x = faces(em(L.dur)).flat().map((p) => C.palco(H, em(L.dur)).P(p)[0]); expect((Math.min(...x) + Math.max(...x)) / 2).toBeCloseTo(320, 6);
  });
  it.each(C.alturas as number[])('altura %i: cada nome fica dentro da face dele, e a da vez é a face certa', (H) => {
    for (const t of quando(15)) {
      const e = em(t), { P } = C.palco(H, e), F = faces(e).map((f) => f.map((p) => P(p) as [number, number])), Q = leQuadro(C.desenho(H, e)) as Quadro;
      const onde = (s: string) => Q.nomes.filter((n) => n.s === s && n.op > 0.3).map((n) => { const k = F.findIndex((pts) => [[n.x0, n.y0], [n.x1, n.y0], [n.x0, n.y1], [n.x1, n.y1]].every(([x, y]) => dentro({ pts, c: '', op: 1 }, x, y))); expect(k, `${t.toFixed(2)} s: "${s}" fora da face`).toBeGreaterThanOrEqual(0); return k; });
      for (const s of ['tampa', 'base', 'lado']) for (const k of onde(s)) if (s !== 'tampa' || e.tampa >= 90) expect(C.NOMES[k], `${t.toFixed(2)} s`).toBe(s);
      expect(new Set(onde('9 cm²')).size).toBe(onde('9 cm²').length);
      const m = L.M.findIndex((x) => t >= x.ini + 0.3 && t < x.fim), vez = acesas(H, t);
      if (m >= 0 && m < 4) expect(vez, `${t.toFixed(2)} s: peças acesas`).toEqual([[], [TAMPA], [FRENTE, FUNDO, ESQ], [DIR, TAMPA]][m]);
      if (m === 4) expect(nomesDe(vez), `${t.toFixed(2)} s: acendem na ordem da frase`).toEqual(['lado', 'lado', 'lado', 'lado', 'tampa', 'base'].slice(0, vez.length).sort());
    }
  });
  it.each(C.alturas as number[])('altura %i: contadas de cima, as faces acesas são as que a frase acabou de dizer', (H) => {
    expect(nomesDe(acesas(H, hora(4, 'conta4')))).toEqual(['lado', 'lado', 'lado', 'lado']);
    expect(nomesDe(acesas(H, hora(4, 'conta2', 0.5)))).toEqual(['lado', 'lado', 'lado', 'lado', 'tampa']);
    expect(nomesDe(acesas(H, hora(4, 'conta2')))).toEqual(['base', 'lado', 'lado', 'lado', 'lado', 'tampa']);
    expect(acesas(H, hora(5, 'nove', 0)), 'a primeira face medida é a que tem os dois 3 nos lados').toEqual([ESQ]);
  });
  it('a quantidade por extenso é a do desenho: cai o que a frase diz, e só isso', () => {
    const anda = (k: number) => { const a = faces(em(L.M[k].ini)), b = faces(em(L.M[k].fim - 0.01)); return a.flatMap((f, i) => (f.some((p, j) => dist(p, b[i][j]) > 1e-6) ? [i] : [])); };
    const porExtenso = (k: number) => (L.M[k].fala.toLowerCase().match(/[a-zà-ú]+/g) || []).filter((p) => p in EXTENSO).map((p) => EXTENSO[p]);
    expect(nomesDe(anda(1))).toEqual(['tampa']); expect(nomesDe(anda(2))).toEqual(['lado', 'lado', 'lado']); expect(nomesDe(anda(3))).toEqual(['lado', 'tampa']);
    expect(porExtenso(2), `"${L.M[2].fala}"`).toEqual([anda(2).length]); expect(acesas(300, L.M[2].ini + 0.3)).toHaveLength(anda(2).length);
    for (const k of [0, 1, 3, 4, 5]) expect(porExtenso(k), `"${L.M[k].fala}"`).toEqual([]);
    expect(faces(em(L.M[3].ini)).filter((f, i) => C.NOMES[i] === 'lado' && f.some((p) => p[2] > 1e-6)), '"o último": só um lado de pé').toHaveLength(1);
  });
  it.each(C.alturas as number[])('altura %i: cada medida fica no meio da aresta dela, e nenhum nome encosta no tracejado', (H) => {
    const { P } = C.palco(H, em(L.dur)), f = aberto[ESQ].map((p) => P(p) as number[]), x = f.map((p) => p[0]), y = f.map((p) => p[1]), tres = (leQuadro(C.desenho(H)) as Quadro).nomes.filter((n) => n.s === '3'); expect(tres).toHaveLength(2);
    const [lado, baixo] = [...tres].sort((a, b) => a.x0 - b.x0), meioDe = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
    expect(Math.abs((baixo.x0 + baixo.x1) / 2 - meioDe(x)), 'o 3 de baixo').toBeLessThanOrEqual(1); expect(baixo.y0 - Math.max(...y)).toBeGreaterThan(3); expect(baixo.y0 - Math.max(...y)).toBeLessThan(14);
    expect(Math.abs((lado.y0 + lado.y1) / 2 - meioDe(y)), 'o 3 do lado').toBeLessThanOrEqual(1); expect(Math.min(...x) - lado.x1).toBeGreaterThan(3); expect(Math.min(...x) - lado.x1).toBeLessThan(14);
    // no cubo fechado: as duas de baixo no meio da aresta, a de pé ao lado dela e solta dentro da face
    const t1 = L.M[1].ini - 0.1, q = C.palco(H, em(t1)), O = q.P([0, 0, 0]) as number[], N = (leQuadro(C.desenho(H, em(t1))) as Quadro).nomes;
    for (const [s, p] of [['3 cm', [A, 0, 0]], ['3', [0, A, 0]]] as [string, P3][]) { const v = q.P(p) as number[], m = [(O[0] + v[0]) / 2, (O[1] + v[1]) / 2], n = N.filter((k) => k.s === s && !k.c.includes('t-semh'))[0], d = dist(v, O); expect(Math.abs(((n.x0 + n.x1) / 2 - m[0]) * (v[0] - O[0]) + ((n.y0 + n.y1) / 2 - m[1]) * (v[1] - O[1])) / d, `"${s}" no meio da aresta`).toBeLessThanOrEqual(1.5); }
    const pe = N.find((n) => n.c.includes('t-semh'))!, topo = (q.P([0, 0, A]) as number[])[1]; expect(pe.x0 - O[0]).toBeGreaterThan(5); expect(pe.x0 - O[0]).toBeLessThan(14); expect(pe.y0).toBeGreaterThan(topo + 4); expect(pe.y1).toBeLessThan(O[1] - 4);
    for (const t of quando(30)) { const Q = leQuadro(C.desenho(H, em(t))) as Quadro; for (const n of Q.nomes) if (n.op >= 0.3) for (const r of Q.tracos) if (r.c === 'f-pj') for (let k = 0; k <= 40; k++) { const X = r.x1 + (r.x2 - r.x1) * k / 40, Y = r.y1 + (r.y2 - r.y1) * k / 40, d = Math.hypot(Math.max(n.x0 - X, 0, X - n.x1), Math.max(n.y0 - Y, 0, Y - n.y1)); if (d < 8) throw new Error(`${t.toFixed(2)} s: "${n.s}" a ${d.toFixed(1)} px do tracejado`); } }
  });
  it('uma cor, um sentido: só o resultado é colorido, no desenho e na regra da página; e toda área tem a unidade na frase', () => {
    for (const t of quando(10)) for (const n of (leQuadro(C.desenho(300, em(t))) as Quadro).nomes) expect(n.c.filter((c) => /^t-(sen|cos|p|f)$/.test(c)), `${t.toFixed(2)} s: "${n.s}"`).toEqual(n.s === '54 cm²' ? ['t-f'] : []);
    const regra = JSON.stringify(JSON.parse(readFileSync(resolve(__dirname, '../../../docs/revisao/mat/folhas/M11.1.json'), 'utf-8')).folhas[1].regra); expect(regra).toContain('S = 6$a^{2}$'); expect(regra).not.toMatch(/\[(sen|cos):/);
    for (const { fala } of L.M) expect(fala, 'área sem cm²').not.toMatch(/(?<![\d,])(?:9|54)(?! cm²)/); expect(L.M[5].fala).toMatch(/9 cm².*54 cm²/);
  });
  it('as três arestas de 3 cm saem do mesmo canto; no fim, as seis faces têm 9 cm² e a conta está inteira', () => {
    const q = leQuadro(C.desenho(300, em(L.M[1].ini - 0.1))) as Quadro, az = q.tracos.filter((x) => x.c === 'f-arco'), O = C.palco(300, em(L.M[1].ini - 0.1)).P([0, 0, 0]);
    expect(az).toHaveLength(3); for (const x of az) expect(Math.min(dist([x.x1, x.y1], O), dist([x.x2, x.y2], O))).toBeLessThan(0.1);
    expect(q.nomes.filter((n) => n.op === 1).map((n) => n.s).sort()).toEqual(['3', '3', '3 cm']);
    const f = leQuadro(C.desenho(300)) as Quadro, s = f.nomes.map((n) => n.s); expect(s.filter((x) => x === '9 cm²')).toHaveLength(6);
    const linhas = [...new Set(f.nomes.filter((n) => n.c.includes('f-mao')).map((n) => n.y))].map((y) => f.nomes.filter((n) => n.y === y && n.c.includes('f-mao')).sort((a, b) => a.x0 - b.x0).map((n) => n.s).join(' ')); expect(linhas).toEqual(['S = 6 · a²', 'S = 6 · 9 = 54 cm²']);
  });
  it('a conta à mão: os pedaços da linha ficam com o espaço de uma palavra e em cima da pauta', () => {
    const sp = mede(' ', 'c', 28).w;
    for (const H of C.alturas as number[]) for (const t of [L.M[5].ini - 0.1, L.dur]) { const N = (leQuadro(C.desenho(H, em(t))) as Quadro).nomes.filter((n) => n.c.includes('f-mao')); for (const y of new Set(N.map((n) => n.y))) { expect((y - 23) % 30, 'na pauta').toBeCloseTo(0, 6); const l = N.filter((n) => n.y === y).sort((a, b) => a.x0 - b.x0); l.forEach((n, i) => { if (i) expect(Math.abs(n.x0 - l[i - 1].x1 - sp), `"${l[i - 1].s}" e "${n.s}"`).toBeLessThan(1.5); }); } }
  });
});

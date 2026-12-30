/**
 * O CUBO QUE SE ABRE (docs/revisao/mat/folhas/figuras/M11.1-2.mjs): a conta do sólido, quadro a quadro. O que vale para todas as
 * cenas (frase na hora certa, nada pula, nada se encosta) está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dentro, leQuadro, mede, raio, type Nome, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as C from '../ui/revisao-livro/folha/vivas/M11.1-2.mjs';
// @ts-expect-error motor em .mjs
import { estado, limpa } from '../ui/revisao-livro/folha/vivas/tempo.mjs';
// @ts-expect-error motor em .mjs
import * as S from '../ui/revisao-livro/folha/vivas/solido.mjs';

type P3 = [number, number, number]; type Face = P3[]; type E = Record<string, number>;
const L = C.linha as { dur: number; M: { ini: number; fim: number; espera: number; fala: string; partes: { t: string; com?: string }[]; trilhas: { nome: string; a: number; b: number }[] }[] }, A = 3, [BASE, FRENTE, FUNDO, ESQ, DIR, TAMPA] = [0, 1, 2, 3, 4, 5];
const quando = (q: number, a = 0, b = L.dur) => Array.from({ length: Math.floor((b - a) * q) + 1 }, (_, i) => a + i / q), em = (t: number) => estado(L, t).E as E, faces = (e: E) => C.faces(e) as Face[];
const dist = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]));
/** área de um polígono plano no espaço, por outra conta (dois triângulos pela fórmula de Heron) */
const heron = (a: P3, b: P3, c: P3) => { const [x, y, z] = [dist(a, b), dist(b, c), dist(c, a)], s = (x + y + z) / 2; return Math.sqrt(Math.max(0, s * (s - x) * (s - y) * (s - z))); };
const area = (f: Face) => heron(f[0], f[1], f[2]) + heron(f[0], f[2], f[3]);
const meio = (f: Face) => [0, 1, 2].map((k) => f.reduce((s, p) => s + p[k], 0) / 4) as P3;
const fechado = faces({ lados: 0, ultimo: 0, tampa: 0 }), aberto = faces({ lados: 90, ultimo: 90, tampa: 90 });
/** o quadro do instante t (guarda o último: várias perguntas sobre o mesmo quadro custam uma leitura) */
let guarda: [string, Quadro] = ['', null!]; const le = (H: number, t: number) => { const k = H + '|' + t; if (guarda[0] !== k) guarda = [k, leQuadro(C.desenho(H, em(t))) as Quadro]; return guarda[1]; };
/** a luz de cada face num quadro, pelo lugar dela na tela */
const luzes = (H: number, t: number) => { const e = em(t), { P } = C.palco(H, e), F = faces(e).map((f) => f.map((p) => P(p) as [number, number])), o = F.map(() => 0); for (const a of le(H, t).areas) if (a.c === 'f-vez') o[F.findIndex((f) => a.pts.every((p) => f.some((q) => dist(p, q) < 0.2)))] = a.op; return o; };
/** as faces da vez */
const acesas = (H: number, t: number) => luzes(H, t).flatMap((l, i) => (l > 0.9 ? [i] : []));
/** a conta à mão num quadro, linha por linha */
const aMao = (H: number, t: number) => { const N = le(H, t).nomes.filter((n) => n.c.includes('f-mao')); return [...new Set(N.map((n) => n.y))].sort((a, b) => a - b).map((y) => N.filter((n) => n.y === y).sort((a, b) => a.x0 - b.x0)); };
const escreve = (l: Nome[]) => l.map((n) => n.s).join(' ');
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
    expect(C.NOMES).toEqual(['base', 'lateral', 'lateral', 'lateral', 'lateral', 'tampa']);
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
      expect(Math.min(...y), `${t.toFixed(2)} s: sai por cima`).toBeGreaterThanOrEqual(2.5);
      if (t < L.M[4].ini) { const c = P([A / 2, A / 2, 0]); expect(c[0], 'o cubo no meio do palco').toBeCloseTo(320, 6); if (chao) expect(dist(c, chao), 'o chão não sai do lugar').toBeLessThan(1e-6); chao = c; }
    }
    const x = faces(em(L.dur)).flat().map((p) => C.palco(H, em(L.dur)).P(p)[0]); expect((Math.min(...x) + Math.max(...x)) / 2).toBeCloseTo(320, 6);
  });
  it.each(C.alturas as number[])('altura %i: cada nome fica dentro da face dele, e a da vez é a face certa', (H) => {
    for (const t of quando(15)) {
      const e = em(t), { P } = C.palco(H, e), F = faces(e).map((f) => f.map((p) => P(p) as [number, number])), Q = leQuadro(C.desenho(H, e)) as Quadro;
      const onde = (s: string) => Q.nomes.filter((n) => n.s === s && n.op > 0.3).map((n) => { const k = F.findIndex((pts) => [[n.x0, n.y0], [n.x1, n.y0], [n.x0, n.y1], [n.x1, n.y1]].every(([x, y]) => dentro({ pts, c: '', op: 1 }, x, y))); expect(k, `${t.toFixed(2)} s: "${s}" fora da face`).toBeGreaterThanOrEqual(0); return k; });
      for (const s of ['tampa', 'base', 'lateral']) for (const k of onde(s)) if (s !== 'tampa' || e.tampa >= 90) expect(C.NOMES[k], `${t.toFixed(2)} s`).toBe(s);
      expect(new Set(onde('9 cm²')).size).toBe(onde('9 cm²').length);
      const m = L.M.findIndex((x) => t >= x.ini + 0.3 && t < x.fim), vez = acesas(H, t);
      if (m >= 0 && m < 4) expect(vez, `${t.toFixed(2)} s: peças acesas`).toEqual([[], [TAMPA], [FRENTE, FUNDO, ESQ], [DIR, TAMPA]][m]);
      if (m === 4) expect(nomesDe(vez), `${t.toFixed(2)} s: acendem na ordem da frase`).toEqual(['lateral', 'lateral', 'lateral', 'lateral', 'tampa', 'base'].slice(0, vez.length).sort());
    }
  });
  it.each(C.alturas as number[])('altura %i: contadas de cima, as faces acesas são as que a frase acabou de dizer', (H) => {
    expect(nomesDe(acesas(H, hora(4, 'conta4')))).toEqual(['lateral', 'lateral', 'lateral', 'lateral']);
    expect(nomesDe(acesas(H, hora(4, 'cTampa')))).toEqual(['lateral', 'lateral', 'lateral', 'lateral', 'tampa']);
    expect(nomesDe(acesas(H, hora(4, 'cBase')))).toEqual(['base', 'lateral', 'lateral', 'lateral', 'lateral', 'tampa']);
    expect(acesas(H, hora(5, 'nove', 0)), 'a primeira face medida é a que tem os dois 3 nos lados').toEqual([ESQ]);
  });
  it('a quantidade por extenso é a do desenho: cai o que a frase diz, e só isso, e quem deita se chama lateral, nunca "lado" (que é também a medida do quadrado)', () => {
    const anda = (k: number) => { const a = faces(em(L.M[k].ini)), b = faces(em(L.M[k].fim - 0.01)); return a.flatMap((f, i) => (f.some((p, j) => dist(p, b[i][j]) > 1e-6) ? [i] : [])); };
    const porExtenso = (k: number) => (L.M[k].fala.toLowerCase().match(/[a-zà-ú]+/g) || []).filter((p) => p in EXTENSO).map((p) => EXTENSO[p]);
    expect(nomesDe(anda(1))).toEqual(['tampa']); expect(nomesDe(anda(2))).toEqual(['lateral', 'lateral', 'lateral']); expect(nomesDe(anda(3))).toEqual(['lateral', 'tampa']);
    expect(L.M[2].fala).toBe('Abaixe três laterais.'); expect(L.M[3].fala).toMatch(/^A última leva a tampa/); expect(L.M[4].fala, 'a câmera ainda vai subir: só diz de onde se olha').toMatch(/^De cima, são 4 laterais/);
    expect(porExtenso(2), `"${L.M[2].fala}"`).toEqual([anda(2).length]); expect(acesas(300, L.M[2].ini + 0.3)).toHaveLength(anda(2).length);
    for (const k of [0, 1, 3, 4, 5, 6]) expect(porExtenso(k), `"${L.M[k].fala}"`).toEqual([]);
    expect(faces(em(L.M[3].ini)).filter((f, i) => C.NOMES[i] === 'lateral' && f.some((p) => p[2] > 1e-6)), '"a última": só um lado de pé').toHaveLength(1);
  });
  it.each(C.alturas as number[])('altura %i: cada medida fica no meio da aresta dela, e nenhum nome encosta no tracejado', (H) => {
    const { P } = C.palco(H, em(L.dur)), f = aberto[ESQ].map((p) => P(p) as number[]), x = f.map((p) => p[0]), y = f.map((p) => p[1]), Q = leQuadro(C.desenho(H)) as Quadro, lado = Q.nomes.filter((n) => n.s === '3'), baixo = Q.nomes.filter((n) => /^a = 3( cm)?$/.test(n.s)), meioDe = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
    expect(lado).toHaveLength(1); expect(baixo).toHaveLength(1); const [l, b] = [lado[0], baixo[0]];
    expect(Math.abs((b.x0 + b.x1) / 2 - meioDe(x)), 'o nome de baixo').toBeLessThanOrEqual(5); expect(Math.max(...x) - b.x1, 'longe da face vizinha').toBeGreaterThanOrEqual(9); expect(b.y0 - Math.max(...y)).toBeGreaterThan(3); expect(b.y0 - Math.max(...y)).toBeLessThan(14);
    expect(Math.abs((l.y0 + l.y1) / 2 - meioDe(y)), 'o 3 do lado').toBeLessThanOrEqual(1); expect(Math.min(...x) - l.x1).toBeGreaterThan(3); expect(Math.min(...x) - l.x1).toBeLessThan(14);
    // no cubo fechado, o nome acompanha a aresta azul enquanto o cubo gira: no meio dela e a mesma distância do traço
    for (const t of quando(30, 0.3, L.M[1].ini - 0.01)) { const q = C.palco(H, em(t)), O = q.P([0, 0, 0]) as number[], v = q.P([A, 0, 0]) as number[], n = le(H, t).nomes.find((k) => k.s === 'a = 3 cm')!, d = dist(v, O); expect(Math.abs(((n.x0 + n.x1) / 2 - (O[0] + v[0]) / 2) * (v[0] - O[0]) + ((n.y0 + n.y1) / 2 - (O[1] + v[1]) / 2) * (v[1] - O[1])) / d, `${t.toFixed(2)} s: "a = 3 cm" no meio da aresta`).toBeLessThanOrEqual(1.5); }
    for (const t of quando(30)) { const Q = leQuadro(C.desenho(H, em(t))) as Quadro; for (const n of Q.nomes) if (n.op >= 0.3) for (const r of Q.tracos) if (r.c === 'f-pj') for (let k = 0; k <= 40; k++) { const X = r.x1 + (r.x2 - r.x1) * k / 40, Y = r.y1 + (r.y2 - r.y1) * k / 40, d = Math.hypot(Math.max(n.x0 - X, 0, X - n.x1), Math.max(n.y0 - Y, 0, Y - n.y1)); if (d < 8) throw new Error(`${t.toFixed(2)} s: "${n.s}" a ${d.toFixed(1)} px do tracejado`); } }
  });
  it('uma cor, um sentido: só o resultado é colorido, no desenho e na regra da página; e toda área tem a unidade na frase', () => {
    for (const t of quando(10)) for (const n of (leQuadro(C.desenho(300, em(t))) as Quadro).nomes) expect(n.c.filter((c) => /^t-(sen|cos|p|f)$/.test(c)), `${t.toFixed(2)} s: "${n.s}"`).toEqual(n.s === '54 cm²' ? ['t-f'] : []);
    const regra = JSON.stringify(JSON.parse(readFileSync(resolve(__dirname, '../../../docs/revisao/mat/folhas/M11.1.json'), 'utf-8')).folhas[1].regra); expect(regra).toContain('S = 6$a^{2}$'); expect(regra).not.toMatch(/\[(sen|cos):/);
    for (const { fala } of L.M) expect(fala, 'área sem cm²').not.toMatch(/(?<![\d,])(?:9|54)(?! cm²| = )/); expect(L.M[5].fala).toMatch(/= 9 cm²\.$/); expect(L.M[6].fala).toMatch(/= 54 cm²\.$/);
  });
  it('no começo, uma aresta só, azul e com o nome dela; no fim, as seis faces têm 9 cm² e a conta está inteira', () => {
    const q = leQuadro(C.desenho(300, em(L.M[1].ini - 0.1))) as Quadro, az = q.tracos.filter((x) => x.c === 'f-arco'), O = C.palco(300, em(L.M[1].ini - 0.1)).P([0, 0, 0]);
    expect(az).toHaveLength(1); expect(Math.min(dist([az[0].x1, az[0].y1], O), dist([az[0].x2, az[0].y2], O))).toBeLessThan(0.1);
    expect(q.nomes.map((n) => n.s)).toEqual(['a = 3 cm']);
    const f = leQuadro(C.desenho(300)) as Quadro, s = f.nomes.map((n) => n.s); expect(s.filter((x) => x === '9 cm²')).toHaveLength(6); expect(aMao(300, L.dur).map(escreve)).toEqual(['S = 6 · a²', 'S = 6 · 3² = 6 · 9 = 54 cm²']);
  });
  it.each(C.alturas as number[])('altura %i: a frase não adianta o desenho: cada pedaço só acende junto (ou depois) da peça e do número dele', (H) => {
    const op = (t: number, s: string) => le(H, t).nomes.filter((n) => n.s === s).map((n) => n.op).sort((a, b) => b - a), lados = [1, 2, 3, 4].map((i) => (C.NOMES[i] === 'lateral' ? i : NaN));
    // o que cada pedaço diz, e a parte menos acesa daquilo no desenho
    const DIZ: Record<string, (t: number) => number> = {
      ' são 4 laterais,': (t) => Math.min(...lados.map((i) => luzes(H, t)[i]), op(t, 'lateral')[3] ?? 0, op(t, '4')[0] ?? 0),
      ' tampa': (t) => Math.min(luzes(H, t)[TAMPA], op(t, 'tampa')[0] ?? 0, op(t, '+ 1')[0] ?? 0),
      ' e base.': (t) => Math.min(luzes(H, t)[BASE], op(t, 'base')[0] ?? 0, op(t, '+ 1')[1] ?? 0),
      ' = 9 cm².': (t) => Math.min(op(t, '9 cm²')[0] ?? 0, op(t, 'a = 3 cm').concat(op(t, 'a = 3'))[0] ?? 0, op(t, '3')[0] ?? 0),
      ': 6 · 9': (t) => Math.min(...luzes(H, t), op(t, '9 cm²')[5] ?? 0, op(t, 'S = 6 ·')[1] ?? 0, op(t, '3²')[0] ?? 0, op(t, '= 6 · 9')[0] ?? 0),
      ' = 54 cm².': (t) => Math.min(op(t, '= 6 · 9')[0] ?? 0, op(t, '54 cm²')[0] ?? 0),
    };
    const vistos = new Set<string>();
    for (const t of quando(40, L.M[4].ini)) for (const p of estado(L, t).pedacos as { t: string; op: number }[]) { const s = limpa(p.t) as string; if (!DIZ[s] || p.op <= 0) continue; vistos.add(s); expect(DIZ[s](t), `${t.toFixed(2)} s: "${s}" a ${p.op.toFixed(2)}`).toBeGreaterThanOrEqual(p.op - 0.03); }
    expect([...vistos]).toEqual(Object.keys(DIZ)); // todo pedaço que entra depois está na lista, e na ordem
    expect(L.M.slice(4).flatMap((m) => m.partes.filter((p) => p.com).map((p) => limpa(p.t)))).toEqual(Object.keys(DIZ));
  });
  it('a conta de cima vai junto com as faces: o que está escrito é quanto já acendeu', () => {
    for (const t of quando(60, L.M[4].ini, L.M[5].ini - 0.01)) {
      const n = luzes(300, t).filter((l) => l >= 0.5).length, l = aMao(300, t).flat().filter((x) => x.op >= 0.5).map((x) => x.s), soma = l.filter((x) => !x.startsWith('=')).reduce((a, x) => a + Number(x.replace('+ ', '')), 0);
      expect(soma, `${t.toFixed(2)} s: ${n} acesas e "${l.join(' ')}"`).toBe(n < 4 ? 0 : n); if (l.includes('= 6 faces')) expect(n).toBe(6);
    }
  });
  it.each(C.alturas as number[])('altura %i: a conta passa por cada passagem, na ordem, e o 3 entra no lugar do a', (H) => {
    const passos: string[] = []; let y = -Infinity, ultimo: Nome | undefined;
    for (const t of quando(40)) {
      if (em(t).el < 90) continue; // a conta só existe com a cruz vista de cima
      const M = aMao(H, t); if (M.flat().every((n) => n.op > 0.98)) { const s = M.map(escreve).join(' / '); if (s && s !== passos[passos.length - 1]) passos.push(s); }
      const tres = M.flat().find((n) => n.s === '3²'), regra = M.flat().find((n) => n.s === 'a²'), total = M.flat().find((n) => n.s === '54 cm²');
      if (tres) { expect(regra?.op, 'a regra fica à vista').toBe(1); expect(Math.abs(tres.x0 - regra!.x0), 'o 3 embaixo do a').toBeLessThan(0.1); expect(tres.y, 'só desce').toBeGreaterThanOrEqual(y); expect(tres.y).toBeGreaterThan(regra!.y); y = tres.y; }
      const nove = M.flat().find((n) => n.s === '= 6 · 9'); if (nove) expect(tres?.op, 'o 6 · 9 só vem depois do 3²').toBe(1);
      if (total) { expect(nove?.op, 'o resultado só vem depois do 6 · 9').toBe(1); expect(tres!.y - regra!.y).toBeCloseTo(30, 6); if (ultimo) expect(total.op).toBeGreaterThanOrEqual(ultimo.op); ultimo = total; }
    }
    // com "S = 6 ·" escrito, o 3 já vem caindo: as passagens com tudo aceso e parado
    expect(passos.filter((p) => !/· \/|·$/.test(p))).toEqual(['4', '4 + 1', '4 + 1 + 1', '4 + 1 + 1 = 6 faces', 'S = 6 · a²', 'S = 6 · a² / S = 6 · 3²', 'S = 6 · a² / S = 6 · 3² = 6 · 9', 'S = 6 · a² / S = 6 · 3² = 6 · 9 = 54 cm²']);
    expect([A ** 2, 6 * A ** 2]).toEqual([9, 54]);
  });
  it('a aresta se chama a do começo ao fim: a = 3 cm na aresta azul do cubo e na figura pronta, e a regra da página usa o mesmo a', () => {
    expect(L.M[0].fala).toBe('Este cubo tem aresta de 3 cm.'); expect(C.desc).toMatch(/aresta a igual a 3 centímetros.*6 vezes a², ou seja, 6 vezes 3 ao quadrado: 6 vezes 9, que dá 54/);
    expect(JSON.parse(readFileSync(resolve(__dirname, '../../../docs/revisao/mat/folhas/M11.1.json'), 'utf-8')).folhas[1].regra.tabela.cab, 'o a da regra').toContain('cubo de aresta a');
    for (const t of [L.M[0].ini + 0.26, L.M[1].ini - 0.1]) expect((leQuadro(C.desenho(300, em(t))) as Quadro).nomes.filter((n) => n.s === 'a = 3 cm' && n.op === 1)).toHaveLength(1);
    for (const H of C.alturas as number[]) {
      const Q = leQuadro(C.desenho(H)) as Quadro, { P } = C.palco(H, em(L.dur)), f = aberto[ESQ].map((p) => P(p) as number[]), az = Q.tracos.filter((r) => r.c === 'f-arco');
      expect(Q.nomes.map((n) => n.s)).toContain(H >= 300 ? 'a = 3 cm' : 'a = 3'); // as alturas das seis janelas do livro são 300 ou mais
      expect(az, 'os dois lados com medida').toHaveLength(2);
      const X = Math.min(...f.map((p) => p[0])), X2 = Math.max(...f.map((p) => p[0])), Y = Math.max(...f.map((p) => p[1])), Y0 = Math.min(...f.map((p) => p[1])), igual = (r: typeof az[0], q: number[]) => [Math.min(r.x1, r.x2), Math.min(r.y1, r.y2), Math.max(r.x1, r.x2), Math.max(r.y1, r.y2)].every((v, i) => Math.abs(v - q[i]) < 0.2);
      expect(az.some((r) => igual(r, [X, Y, X2, Y])), 'o de baixo, com o nome a').toBe(true); expect(az.some((r) => igual(r, [X, Y0, X, Y])), 'o da esquerda, com o 3').toBe(true);
    }
  });
  it('dá para contar: os quatro lados acendem um depois do outro e ficam acesos; a tampa e a base vêm cada uma na sua vez', () => {
    const I = quando(60, L.M[4].ini + 0.3, L.M[4].fim - 0.02).map((t): [number, number[]] => [t, luzes(300, t)]), v = faces(em(0)).map((_, i) => I.find(([, l]) => l[i] >= 0.5)![0]).sort((a, b) => a - b), passo = v.slice(1).map((x, i) => x - v[i]);
    for (const d of passo.slice(0, 3)) expect(d).toBeGreaterThan(0.15); for (const d of passo.slice(3)) expect(d).toBeGreaterThan(0.4);
    for (let i = 1; i < I.length; i++) I[i][1].forEach((l, f) => expect(l, `${I[i][0].toFixed(2)} s: a face ${f} apaga no meio da conta`).toBeGreaterThanOrEqual(I[i - 1][1][f]));
  });
  it('a face que continua na vez não pisca: a da esquerda fica acesa da contagem até o fim, também nas trocas de momento', () => {
    for (const t of quando(60, hora(4, 'conta4'))) expect(luzes(300, t)[ESQ], `${t.toFixed(2)} s`).toBeGreaterThan(0.99);
  });
  it('o 9 cm² aparece na face medida, fica 1 s sozinho e logo vai para as outras cinco, da esquerda para a direita', () => {
    const { P } = C.palco(300, em(L.dur)), T = quando(60, L.M[5].ini, L.M[5].fim), tem = (t: number, i: number) => { const [x, y] = P(meio(aberto[i])) as number[]; return le(300, t).nomes.find((n) => n.s === '9 cm²' && Math.abs(n.x - x) < 1 && Math.abs(n.y - y) < 20)?.op ?? 0; };
    const v = [ESQ, FUNDO, BASE, FRENTE, DIR, TAMPA].map((i) => T.find((t) => tem(t, i) >= 0.99)!); expect(v).toEqual([...v].sort((a, b) => a - b));
    expect(T.find((t) => tem(t, FUNDO) > 0)! - v[0], 'tempo de ler 3 · 3 = 9').toBeGreaterThanOrEqual(0.95); expect(v[5] - v[0]).toBeLessThan(1.9);
    for (const t of T) if (t > L.M[5].ini + 0.3) expect(acesas(300, t), 'só a face medida fica acesa').toEqual([ESQ]);
  });
  it('a conta anda devagar: "S = 6 · a²", "6 · 3²", "6 · 9" e "54 cm²" ficam pelo menos 1,5 s na tela, prontos e parados, com as seis faces acesas', () => {
    const tem = (t: number, s: string) => aMao(300, t).flat().find((n) => n.s === s)?.op ?? 0, T = quando(60, L.M[6].ini + 0.3), nomes = ['a²', '3²', '= 6 · 9', '54 cm²'], trilhas = ['regra', 'tres', 'seis9', 'total'], entra = trilhas.map((n) => hora(6, n, 0)), inteiro = nomes.map((s, i) => T.find((t) => t >= hora(6, trilhas[i]) && tem(t, s) === 1)!);
    inteiro.forEach((t, i) => { const ate = i < 3 ? entra[i + 1] : L.dur; expect(ate - t, `"${nomes[i]}"`).toBeGreaterThanOrEqual(1.5); expect(C.desenho(300, em(t + 0.02))).toBe(C.desenho(300, em(ate - 0.05))); });
    for (const t of T) expect(acesas(300, t), `${t.toFixed(2)} s`).toHaveLength(6);
  });
  it('abrir o cubo é rápido: de 0,5 a 0,8 s por movimento; só a volta da câmera, que arrasta a cruz inteira, passa disso', () => {
    for (const [k, n] of [[0, 'az'], [1, 'tampa'], [2, 'lados'], [3, 'ultimo'], [4, 'conta4']] as [number, string][]) { const d = hora(k, n) - hora(k, n, 0); expect(d, n).toBeGreaterThan(0.499); expect(d, n).toBeLessThan(0.801); }
    expect(hora(4, 'el') - hora(4, 'el', 0)).toBeLessThan(1.11); expect(L.dur).toBeLessThan(30);
  });
  it.each(C.alturas as number[])('altura %i: entre o desenho e a frase há 16 px livres na tela, mesmo na janela mais baixa, em todo quadro', (H) => {
    // na janela mais baixa (1366x657) a folha encolhe para 0,775; as letras da frase começam 4 px abaixo do pé do desenho
    const livre = (y: number) => (H - y + 4) * 0.775;
    for (const t of quando(15)) { const Q = le(H, t); for (const r of Q.tracos) expect(livre(Math.max(r.y1, r.y2) + r.e), `${t.toFixed(2)} s: traço ${r.c}`).toBeGreaterThanOrEqual(16); for (const n of Q.nomes) expect(livre(n.y1), `${t.toFixed(2)} s: "${n.s}"`).toBeGreaterThanOrEqual(16); }
  });
  it('a conta à mão: os pedaços da linha ficam com o espaço de uma palavra e em cima da pauta', () => {
    const sp = mede(' ', 'c', 28).w;
    for (const H of C.alturas as number[]) for (const t of [L.M[5].ini - 0.1, L.dur]) { const N = (leQuadro(C.desenho(H, em(t))) as Quadro).nomes.filter((n) => n.c.includes('f-mao')); for (const y of new Set(N.map((n) => n.y))) { expect((y - 23) % 30, 'na pauta').toBeCloseTo(0, 6); const l = N.filter((n) => n.y === y).sort((a, b) => a.x0 - b.x0); l.forEach((n, i) => { if (i) expect(Math.abs(n.x0 - l[i - 1].x1 - sp), `"${l[i - 1].s}" e "${n.s}"`).toBeLessThan(1.5); }); } }
  });
});

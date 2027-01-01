/**
 * O camaleão explica os carros (M04.5 p. 3, Rodada 7): o que ele faz e o que a conta mostra têm de bater com os carros, com a régua e com a
 * hora. Lido do desenho de cada quadro. O que vale para toda cena está em cenasLivro.test.ts.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { batem, leQuadro, viagens, type Area, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M04.5-3.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';
// @ts-expect-error motor em .mjs
import * as conversaMjs from '../ui/revisao-livro/folha/vivas/conversa.mjs';

type E = Record<string, number>;
interface Est { k: number; pedacos: { t: string; op: number }[]; E: E }
interface Pose { x: number; y: number; c: number; ciclo: number; pele: string; nova?: string; meio?: number; tinge?: number; boca: number; riso: number; forma: Record<string, number>; vira: number; olhar: number[]; longe: number[]; cabeca: number; fecha: number; alto: number }
interface Fala { dur: number; silabas: number; sons: { f: string; a: number; b: number; w: number }[] }
const C = cenaMjs as { alturas: number[]; linha: { fim: E; dur: number; M: { ini: number; fim: number; fala: string }[] }; numeros: () => Record<string, number>; anda: (p: number) => number; palco: (H: number, extra?: number) => { X: (km: number) => number; KM: number; BAR: number; R: number }; pose: (H: number, e: E, extra?: number) => Pose; desenho: (H: number, e?: E, extra?: number) => string; semBicho: (H: number, e: E) => string; nota: (H: number, e: Est, t?: { z: number; extra: number }) => string };
const V = conversaMjs as { fala: (s: string) => Fala; CONTENTE: Record<string, number> };
const est = (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Est }).estado(C.linha, t), cada = (n: number) => Array.from({ length: Math.floor(C.linha.dur * n) + 1 }, (_, i) => i / n), H0 = C.alturas[0];
const peca = (Q: Quadro, n: string) => Q.imagens.filter((i) => i.src.includes(n)), hora = (e: E) => C.anda(e.t1) + C.anda(e.t2), aberto = (e: E) => Math.ceil(e.voz) % 2 === 1 || e.voz % 1 > 0, x = (a: Area) => a.pts.map((p) => p[0]);
const LINGUA = /<path d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)" style="fill:none;stroke:#EE8F93;stroke-width:3;/;
/** [altura, escala, largura a mais] em 1440x900, 1280x800, 1440x789, 1366x768 e 1366x657 */
const FOLHAS = [[360, 1.007, 0], [360, 0.888, 0], [360, 0.874, 101], [330, 0.847, 82], [300, 0.776, 151]];

describe('os carros e a régua', () => {
  it('300 km a 60 e 90 km/h: 150 km por hora, 2 horas, 120 e 180 km', () => { const N = C.numeros(); expect([N.junto, N.h, N.d1, N.d2]).toEqual([150, 2, 120, 180]); expect(N.d1 + N.d2).toBe(N.D); });
  it.each(FOLHAS)('altura %i, escala %f, mais %i px: a frente de cada carro está no km dele e a régua se pinta até lá', (H, _, extra) => {
    const { X } = C.palco(H, extra);
    for (const t of cada(8)) {
      const e = est(t).E, h = hora(e), Q = leQuadro(C.desenho(H, e, extra)); expect(peca(Q, '/roda')).toHaveLength(4);
      expect(peca(Q, '/azul-3')[0].eixo[0], `${t} s`).toBeCloseTo(X(60 * h), 0); expect(peca(Q, '/laranja-3')[0].eixo[0], `${t} s`).toBeCloseTo(X(300 - 90 * h), 0);
      if (h > 0.02) { const T = Q.areas.filter((a) => a.c === 'f-est'), y0 = C.palco(H, extra).BAR, faixa = (a: number, b: number) => T.some((q) => Math.abs(Math.min(...x(q)) - a) < 0.6 && Math.abs(Math.max(...x(q)) - b) < 0.6 && Math.abs(Math.min(...q.pts.map((p) => p[1])) - y0) < 0.1); expect(faixa(X(0), X(60 * h)) && faixa(X(300 - 90 * h), X(300)), `${t} s`).toBe(true); }
    }
  });
  it('o ponteiro grande dá uma volta por hora; os carros param em 1 h, e só andam a 2.ª hora depois da resposta', () => {
    for (const t of cada(8)) { const e = est(t).E, h = hora(e), p = [...C.desenho(H0, e).matchAll(/f-pt"[^>]*x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => Math.atan2(+m[3] - +m[1], +m[2] - +m[4]) / Math.PI / 2), d = (a: number, b: number) => Math.abs(((a - b) % 1 + 1.5) % 1 - 0.5); expect(d(p[0], h / 12)).toBeLessThan(0.02); expect(d(p[1], h)).toBeLessThan(0.02); if (e.t2 > 0) expect(e.res).toBe(1); }
  });
  it('na estrada: arranca devagar, mantém e freia, e nunca volta para trás', () => { const v = Array.from({ length: 100 }, (_, i) => C.anda((i + 1) / 100) - C.anda(i / 100)); expect(Math.min(...v)).toBeGreaterThanOrEqual(-1e-12); expect(v[1]).toBeLessThan(Math.max(...v) / 10); expect([C.anda(0), C.anda(1)]).toEqual([0, 1]); });
  it('a roda gira na medida do que o carro anda; ao arrancar a frente sobe, ao frear ela baixa e a luz acende', () => {
    const q = (t1: number) => C.desenho(H0, { ...C.linha.fim, t1, t2: 0 }), roda = (t1: number) => +(/rotate\((-?[\d.]+)\)[^>]*>\s*<image[^>]*roda/.exec(q(t1).split('/azul-3')[1])?.[1] ?? 0); let ant: { x: number; g: number } | null = null;
    for (let i = 0; i <= 40; i++) { const x = peca(leQuadro(q(i / 40)), '/azul-3')[0].eixo[0], g = roda(i / 40); if (ant && x > ant.x) expect(((g - ant.g + 720) % 360) * Math.PI / 180 * 7.2).toBeCloseTo(x - ant.x, 0); ant = { x, g }; }
    const gira = (t1: number) => +(/translate\([^)]*\)(?: rotate\((-?[\d.]+)\))?(?: scale\([^)]*\))?"[^>]*>\s*<image[^>]*azul-3/.exec(q(t1))![1] ?? 0), luz = (t1: number) => (q(t1).match(/#FF3B2F/g) || []).length;
    expect(gira(0.15)).toBeLessThan(-1.5); expect(gira(0.45)).toBe(0); expect(gira(0.73)).toBeGreaterThan(3); expect(gira(1)).toBe(0); expect([0.15, 0.45, 0.73, 1].map(luz)).toEqual([0, 0, 2, 0]);
  });
});

describe('a resposta não chega antes da hora', () => {
  it('antes de a conta terminar, nada na tela diz 2 horas, 120 nem 180', () => {
    for (const t of cada(10)) { const s = est(t); if (s.E.res > 0) break; const tudo = [...leQuadro(C.desenho(H0, s.E)).nomes, ...leQuadro(C.nota(H0, s)).nomes].filter((n) => n.op > 0).map((n) => n.s).join(' '); expect(tudo, `${t} s`).not.toMatch(/\b2\b|120|180|\d horas/); }
  });
  it('depois da pergunta, a conta e a estrada ficam paradas pelo menos 1,4 s para o aluno pensar', () => {
    const k = C.linha.M.findIndex((m) => m.fala.startsWith('Quantos')), m = C.linha.M[k]; let u = m.ini, ant = ''; for (let t = m.ini; t < m.fim; t += 1 / 30) { const s = est(t), q = C.semBicho(H0, s.E) + C.nota(H0, s); if (q !== ant) u = t; ant = q; } expect(m.fim - u).toBeGreaterThan(1.4);
  });
  it('a equação fica inteira na tela no fim: 60t + 90t = 300, 150t = 300, t = 300 sobre 150 = 2 horas, e a resposta é a maior letra', () => {
    const N = leQuadro(C.desenho(H0)).nomes.filter((n) => n.op > 0.99), t = N.map((n) => n.s).join(' '); for (const s of ['60', '90', '150', '300', 't', '+', '2', 'horas', '60 · 2 = 120 km', '90 · 2 = 180 km', '2 h']) expect(t).toContain(s);
    const mao = N.filter((n) => n.c.includes('f-mao')), alto = (n: (typeof N)[0]) => n.y - n.y0; const ig = mao.filter((n) => n.s === '='); expect(ig).toHaveLength(4); expect(new Set(ig.map((n) => Math.round(n.x0))).size, 'os iguais das duas linhas, um embaixo do outro').toBe(3); const dois = mao.find((n) => n.s === '2')!; expect(alto(dois)).toBeGreaterThan(1.15 * Math.max(...mao.filter((n) => /^\d+$/.test(n.s) && n !== dois).map(alto)));
  });
  it.each(FOLHAS)('altura %i, escala %f, mais %i px: "150t = 300" e "t = ?" não se leem como uma conta só (vão de 1,5 letra, e o dobro do espaço em volta do igual)', (H, _, extra) => {
    const { C: letra } = C.palco(H, extra) as unknown as { C: number };
    for (const t of cada(4)) {
      const N = leQuadro(C.desenho(H, est(t).E, extra)).nomes.filter((n) => n.op > 0.3 && n.c.includes('f-mao') && !n.c.includes('t-viaja')), y = Math.max(...N.filter((n) => n.s === '=').map((n) => n.y));
      const linha2 = N.filter((n) => Math.abs(n.y - y) < 3).sort((a, b) => a.x0 - b.x0), i = linha2.findIndex((n, k) => n.s === '300' && linha2[k + 1]?.s === 't'); if (i < 0) continue;
      const vao = linha2[i + 1].x0 - linha2[i].x1, dentro = linha2[i].x0 - linha2[i - 1].x1; expect(vao, `${t} s`).toBeGreaterThanOrEqual(1.45 * letra); expect(vao, `${t} s`).toBeGreaterThan(2 * dentro);
    }
    const F = leQuadro(C.desenho(H, C.linha.fim, extra)).nomes, tres = F.filter((n) => n.s === '300' && n.c.includes('f-mao')); expect(tres.length).toBeGreaterThanOrEqual(3); expect(F.some((n) => n.s === 't' && n.x0 > Math.min(...tres.map((q) => q.x1)) + letra)).toBe(true);
  });
});

/** medido na tela: escala da figura, px a mais de folha e a letra do título novo (58 encolhido pela folha) em 1440×900, 1366×657 e 1280×720 */
it.each([[0.973, 0, 47], [0.704, 166, 41], [0.823, 41, 41]])('escala %f, mais %i px: "2 horas" não passa de 40 px na tela e fica abaixo do título da página, de %i (dono, 31/12)', (escala, extra, titulo) => {
  const { TM, C: letra } = C.palco(H0, extra) as unknown as { TM: number; C: number }; expect(TM * escala).toBeLessThanOrEqual(40); expect(TM * escala).toBeLessThan(titulo); expect(TM).toBeGreaterThan(1.2 * letra);
});

describe('o camaleão', () => {
  it('o focinho está sempre no km de que ele fala (0, 60 e 120), e na 2.ª hora ele anda com o carro azul', () => {
    const { X } = C.palco(H0); for (const t of cada(10)) { const e = est(t).E, p = C.pose(H0, e).x; if (e.anda <= 0) expect(p).toBeCloseTo(X(0), 3); else if (e.anda >= 1) expect(p, `${t} s`).toBeCloseTo(X(60 * hora(e)), 0); }
  });
  it('nunca anda para trás nem escorrega: a distância andada é sempre o número de passos', () => { let a: Pose | null = null; for (const t of cada(30)) { const p = C.pose(H0, est(t).E); if (a) { expect(p.x).toBeGreaterThanOrEqual(a.x - 1e-9); expect(p.x - a.x).toBeCloseTo((p.c - a.c) * p.ciclo, 2); } a = p; } });
  it('a cor diz de quem ele fala: azul, laranja, metade de cada nos "dois juntos", e verde', () => {
    const cor = C.linha.M.map((m) => { const p = C.pose(H0, est(m.fim - 0.01).E); return p.meio === 1 ? 'os dois' : p.pele; }); expect(cor).toEqual(['verde', 'azul', 'verde', 'azul', 'laranja', 'os dois', 'verde', 'verde', 'verde', 'verde']);
  });
  it('a boca fala cada palavra: uma forma por som, no mínimo uma por sílaba, e fecha entre as palavras; ele termina contente', () => {
    for (const m of C.linha.M) { const F = V.fala(m.fala), formas = F.sons.filter((q) => q.f !== 'fecha'); expect(formas.length, m.fala).toBeGreaterThanOrEqual(F.silabas); expect(F.sons.filter((q) => q.f === 'fecha' && q.w < 0), m.fala).toHaveLength(m.fala.split(/\s+/).length - 1); expect(F.silabas / F.dur, `${m.fala}: sílabas por segundo`).toBeLessThan(8); }
    // na tela: quase nunca a mesma boca por mais de 0,2 s enquanto fala
    let a = '', d = 0, pior = 0; for (const t of cada(60)) { const e = est(t).E, v = e.voz % 2, b = JSON.stringify(C.pose(H0, e).forma); if (v > 0 && v < 1 && b === a) { d++; pior = Math.max(pior, d); } else d = 0; a = b; } expect(pior / 60).toBeLessThan(0.2);
    expect(C.pose(H0, C.linha.fim).forma).toEqual(V.CONTENTE);
  });
  it('quem fala olha para o aluno: cabeça virada e os dois olhos nele em mais de 90% da fala; e a cabeça se mexe em toda fala', () => {
    let fala = 0, olha = 0; for (const t of cada(30)) { const e = est(t).E, v = e.voz % 2, p = C.pose(H0, e); if (v > 0 && v < 1) { fala++; if (p.vira >= 0.5 && Math.hypot(...p.olhar) < 0.3 && Math.hypot(...p.longe) < 0.3) olha++; } } expect(olha / fala).toBeGreaterThan(0.9);
    for (const m of C.linha.M) { const g: number[] = []; for (let t = m.ini; t < m.fim; t += 1 / 30) { const v = est(t).E.voz % 2; if (v > 0 && v < 1) g.push(C.pose(H0, est(t).E).cabeca); } expect(Math.max(...g) - Math.min(...g), m.fala).toBeGreaterThan(4); }
  });
  it('enquanto a língua traz o número e enquanto a conta se escreve, ele olha para lá', () => { for (const t of cada(10)) { const e = est(t).E; for (const n of ['p60', 'p90', 'p300']) if (e[n] > 0.05 && e[n] < 0.9) expect(C.pose(H0, e).vira, `${t} s`).toBe(0); if (e.soma > 0.15 && e.soma < 1) expect(C.pose(H0, e).vira, `${t} s`).toBe(0); } });
  it('nunca fica parado; e nos quadros parados (cada momento pronto, para quem pede menos movimento) os olhos estão abertos e ele está no chão', () => {
    let a = ''; for (const t of cada(10)) { const b = JSON.stringify(C.pose(H0, est(t).E)); expect(b === a, `${t} s`).toBe(false); a = b; }
    for (const m of C.linha.M) { const p = C.pose(H0, est(m.fim - 1e-6).E); expect(p.fecha, m.fala).toBeLessThan(0.05); expect(p.alto, m.fala).toBeLessThan(0.5); } expect(C.pose(H0, C.linha.fim).fecha).toBe(0);
  });
  it.each(FOLHAS)('altura %i, escala %f, mais %i px: a língua sai reta e para a frente, com o balão fechado, e não risca nome nenhum', (H, _, extra) => {
    const ruins = new Set<string>(); let vezes = 0;
    for (const t of cada(30)) { const s = est(t), svg = C.desenho(H, s.E, extra), m = LINGUA.exec(svg); if (!m) continue; vezes++; if (aberto(s.E)) ruins.add(`${t} s: balão aberto`); const [x1, y1, x2, y2] = m.slice(1).map(Number); if (x2 < x1) ruins.add(`${t} s: a língua vai para trás`);
      for (const n of leQuadro(svg).nomes) if (n.op > 0.3 && !n.c.includes('t-viaja')) for (let j = 0; j < 20; j++) { const u = x1 + (x2 - x1) * j / 20, v = y1 + (y2 - y1) * j / 20; if (u > n.x0 + 1 && u < n.x1 - 1 && v > n.y0 + 1 && v < n.y1 - 1) ruins.add(`"${n.s}" aos ${t.toFixed(1)} s`); } }
    expect(vezes).toBeGreaterThan(60); expect([...ruins]).toEqual([]);
  });
  it('a língua leva o 60, o 90 e o 300, nesta ordem; na divisão, o 300 e o 150 andam sozinhos dentro da conta', () => { expect(viagens((t) => leQuadro(C.desenho(H0, est(t).E)), C.linha.dur).map((v) => v.s)).toEqual(['60', '90', '300', '300', '150']); });
});

describe('a fala', () => {
  it.each(FOLHAS)('altura %i, escala %f, mais %i px: o balão fica no barranco, com 19 px ou mais na tela, e não toca em nome nem no camaleão', (H, z, extra) => {
    const ruins = new Set<string>(), { R, BAR } = C.palco(H, extra);
    for (const t of cada(6)) { const s = est(t), svg = C.nota(H, s, { z, extra }); if (!svg) continue; const F = leQuadro(svg), N = leQuadro(C.desenho(H, s.E, extra)).nomes, B = F.areas[0], y = B.pts.map((p) => p[1]);
      if (Math.min(...y) < R + 2 || Math.max(...y) > BAR - 1) ruins.add(`balão fora do barranco: ${Math.min(...y).toFixed(0)} a ${Math.max(...y).toFixed(0)}`); if (Math.min(...x(B)) < C.pose(H, s.E, extra).x) ruins.add('balão em cima dele'); if (Math.max(...x(B)) > 640 + extra / 2) ruins.add('balão sai da folha');
      for (const m of svg.matchAll(/font-size:([\d.]+)px/g)) if (+m[1] * z < 19) ruins.add(`letra de ${(+m[1] * z).toFixed(1)} px`);
      for (const f of F.nomes) { if (f.x1 > Math.max(...x(B)) - 6) ruins.add(`"${f.s}" sai do balão`); for (const n of N) if (n.op > 0.3 && batem(f, n, 1)) ruins.add(`"${f.s}" e "${n.s}"`); } }
    expect([...ruins]).toEqual([]);
  });
});

describe('a atuação em dados (o corpo 3D usa esta lista)', () => {
  interface Momento { momento: number; ini: number; fim: number; aluno: number[][]; fala: { texto: string; silabas: number; ini: number; fim: number; palavras: { t: string; ini: number; fim: number }[]; sons: { som: string; ini: number; fim: number }[]; acenos: { em: number }[] }; gestos: { que: string; ini: number; fim: number }[]; anda: { ini: number; fim: number }[]; lingua: { numero: number; ini: number; gruda: number; naBoca: number; solta: number; fim: number }[] }
  const A = (cenaMjs as { atuacao: Momento[] }).atuacao, V2 = conversaMjs as { SONS: string[] };
  it('não depende do desenho: atuacao.mjs não importa nada, e a lista é só número e texto', () => { expect(readFileSync(join(__dirname, '../ui/revisao-livro/folha/vivas/atuacao.mjs'), 'utf8')).not.toMatch(/^import|\bfrom '\.\//m); expect(JSON.parse(JSON.stringify(A))).toEqual(A); });
  it('tem um momento por fala, em ordem, com todas as palavras e um som por sílaba ou mais', () => {
    expect(A.map((m) => m.fala.texto)).toEqual(C.linha.M.map((m) => m.fala));
    for (const m of A) {
      expect(m.fala.palavras.map((p) => p.t).join(' ')).toBe(m.fala.texto); expect(m.fala.sons.filter((q) => q.som !== 'fecha').length).toBeGreaterThanOrEqual(m.fala.silabas); expect(m.fala.sons.every((q) => V2.SONS.includes(q.som))).toBe(true); expect(m.fala.acenos.length).toBeGreaterThan(0);
      for (const L of [m.fala.palavras, m.fala.sons]) L.forEach((q, i) => { expect(q.fim).toBeGreaterThan(q.ini); expect(q.ini).toBeGreaterThanOrEqual(i ? L[i - 1].fim : m.ini); expect(q.fim).toBeLessThanOrEqual(m.fim); });
      for (const g of m.gestos) { expect(g.ini).toBeGreaterThanOrEqual(m.ini); expect(g.fim).toBeLessThanOrEqual(m.fim); }
    }
  });
  it('bate com a cena: ele olha para o aluno nos trechos da lista, e o número chega à conta quando a língua o solta', () => {
    for (const m of A) for (const [a, b] of m.aluno) for (const t of [a + 2, (a + b) / 2, b - 2]) { const p = C.pose(H0, est(t / 1000).E); expect(p.vira, `${t} ms`).toBeGreaterThan(0.95); expect(Math.hypot(...p.olhar, ...p.longe), `${t} ms`).toBeLessThan(0.05); }
    const L = A.flatMap((m) => m.lingua); expect(L.map((q) => q.numero)).toEqual([60, 90, 300]);
    const naConta = (t: number, n: number) => leQuadro(C.desenho(H0, est(t / 1000).E)).nomes.filter((q) => q.s === String(n) && q.c.includes('f-mao') && !q.c.includes('t-viaja')).length;
    for (const q of L) { expect(naConta(q.solta - 5, q.numero)).toBe(0); expect(naConta(q.solta + 5, q.numero)).toBe(1); expect(LINGUA.test(C.desenho(H0, est((q.gruda + 5) / 1000).E))).toBe(true); }
  });
});

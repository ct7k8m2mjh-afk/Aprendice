/**
 * O CONE QUE NASCE DO GIRO E SE ABRE (docs/revisao/mat/folhas/figuras/M11.3-2.mjs): as contas que só valem para esta cena.
 * O que vale para todas (frase, tempo, nomes, nada pula) está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { leQuadro, raio, type Traco } from './quadro';
type P3 = number[];
interface Casca { v: P3; a: P3; e1: P3; e2: P3; al: number; de: number; ate: number }
type Valores = Record<string, number>;
interface Trilha { nome: string; de: number; para: number; a: number; b: number; luz?: boolean }
interface Cena {
  linha: { M: { ini: number; fim: number; fala: string; partes: { t: string; a: number; com?: string }[]; trilhas: Trilha[] }[]; dur: number }; alturas: number[]; desenho: (H: number, E?: Valores) => string; numeros: () => Valores;
  R: number; HC: number; G: number; EL: number; PSI: number; V: P3; CAM: { d: P3; tela: (p: P3) => [number, number] };
  naCasca: (S: Casca, ro: number, th: number) => P3; varrida: (f: number) => Casca; lateral: (E: Valores) => Casca; contorno: (S: Casca) => number[]; deFora: (S: Casca, th: number) => boolean; tapado: (S: Casca, ro: number, th: number) => boolean;
  palco: (H: number, E: Valores) => { s: number; X: number; Y: number; C: [number, number]; P: (p: P3) => [number, number] };
}
const F = import.meta.glob('../../../docs/revisao/mat/folhas/figuras/{M11.3-2,M11.1,tempo}.mjs'), abre = (f: string) => F[`../../../docs/revisao/mat/folhas/figuras/${f}.mjs`]();
const C = await abre('M11.3-2') as Cena, M111 = await abre('M11.1') as { EL: number }, T = await abre('tempo') as { estado: (L: Cena['linha'], t: number) => { k: number; E: Valores } };
const L = C.linha, E = (t: number) => T.estado(L, t).E, PI = Math.PI, dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], dist = (a: P3, b: P3) => Math.hypot(...a.map((x, i) => x - b[i]));
const todos = (q: number, k?: number) => { const a = k === undefined ? 0 : L.M[k].ini, z = k === undefined ? L.dur : L.M[k].fim; return Array.from({ length: Math.floor((z - a) * q) + 1 }, (_, i) => Math.min(z - 1e-6, a + i / q)); };
const abrindo = todos(60, 3), meio = (a: number, b: number, p: number) => a + (b - a) * p;
/** a superfície em triângulos estreitos: outra conta, para conferir a do desenho */
const malha = (S: Casca, n = 720) => Array.from({ length: n }, (_, i) => [S.v, C.naCasca(S, C.G, meio(S.de, S.ate, i / n)), C.naCasca(S, C.G, meio(S.de, S.ate, (i + 1) / n))]);
/** a distância de um ponto a um risco */
const distR = (p: { x: number; y: number }, g: Traco) => { const dx = g.x2 - g.x1, dy = g.y2 - g.y1, l = dx * dx + dy * dy, k = l ? Math.max(0, Math.min(1, ((p.x - g.x1) * dx + (p.y - g.y1) * dy) / l)) : 0; return Math.hypot(p.x - g.x1 - k * dx, p.y - g.y1 - k * dy); };
let semente = 7; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

describe('o giro', () => {
  it('raio 3, altura 4, geratriz 5 e a mesma abertura de elipse do livro', () => {
    expect([C.R, C.HC, C.G]).toEqual([3, 4, 5]); expect(C.EL).toBe(M111.EL);
    expect(C.numeros()).toEqual({ raio: 3, altura: 4, soma: 25, geratriz: 5, angulo: 216, dois: 2 });
  });
  it('a ponta do triângulo risca a base: sempre na elipse de raio 3, uma volta inteira em ritmo constante', () => {
    for (const H of C.alturas) for (const t of todos(30, 0)) {
      const e = E(t); if (e.ponta < 0.9) continue; const { s, X, Y } = C.palco(H, e), p = leQuadro(C.desenho(H, e)).pontos.filter((x) => x.c === 'f-A' && x.op > 0.5); expect(p.length).toBe(1);
      expect(Math.hypot((p[0].x - X) / (3 * s), (p[0].y - Y) / (3 * s * C.EL))).toBeCloseTo(1, 1);
      expect(p[0].x).toBeCloseTo(X + 3 * s * Math.cos(e.ang * PI / 180), 0);
    }
    const x = L.M[0].trilhas.find((y) => y.nome === 'ang')!, v = todos(60, 0).map((t) => E(t).ang).filter((a) => a > 0 && a < 360); expect([x.de, x.para]).toEqual([0, 360]); expect(x.b - x.a).toBeGreaterThanOrEqual(3.2); expect(x.b - x.a).toBeLessThanOrEqual(3.6);
    for (let i = 2; i < v.length; i++) expect(v[i] - v[i - 1]).toBeCloseTo(v[1] - v[0], 6);
  });
  it('a parede varrida é a superfície do cone: todo ponto da borda a 5 do vértice e a 3 do eixo, no chão', () => {
    for (let f = 5; f <= 360; f += 5) { const S = C.varrida(f); for (let i = 0; i <= 20; i++) { const p = C.naCasca(S, 5, meio(S.de, S.ate, i / 20)); expect(dist(p, C.V)).toBeCloseTo(5, 9); expect(Math.hypot(p[0], p[1])).toBeCloseTo(3, 9); expect(p[2]).toBeCloseTo(0, 9); } expect(S.de).toBeLessThanOrEqual(C.PSI); }
    expect(C.varrida(360).de).toBe(0);
  });
  /** os riscos terracota juntados pelas pontas (até 6 px de vão a ponta redonda fecha): um pedaço para cada linha que se vê separada */
  const linhas = (T: Traco[]) => {
    const o: Traco[][] = []; const pontas = (g: Traco) => [[g.x1, g.y1], [g.x2, g.y2]], toca = (a: Traco, b: Traco) => pontas(a).some(([x, y]) => pontas(b).some(([u, v]) => Math.hypot(x - u, y - v) <= 6));
    for (const g of T) { const j = o.filter((l) => l.some((x) => toca(x, g))); for (const l of j) o.splice(o.indexOf(l), 1); o.push([...j.flat(), g]); } return o;
  };
  const cheias = (Q: ReturnType<typeof leQuadro>) => Q.tracos.filter((g) => g.c === 'f-cos' && g.op > 0.04), comp = (l: Traco[]) => l.reduce((x, g) => x + Math.hypot(g.x1 - g.x2, g.y1 - g.y2), 0);
  it('a borda sai inteira de onde o ponto saiu: nunca se parte, não sobra toco solto e o chão nunca fica sem contorno', () => {
    for (const H of C.alturas) for (const t of todos(60, 0)) {
      const e = E(t); if (e.ang < 2 || e.ang >= 360) continue; const { s, X, Y, P } = C.palco(H, e), Q = leQuadro(C.desenho(H, e)), G = cheias(Q), l = linhas(G), onde = `${H}, ${t.toFixed(2)} s`, a = P([3, 0, 0]), pt = Q.pontos.find((x) => x.c === 'f-A')!;
      expect(l.length, `${onde}: pedaços da borda`).toBeLessThanOrEqual(2);
      // toco: menos de 6 px e longe do ponto que risca
      for (const x of l) expect(comp(x) >= 6 || x.some((g) => Math.hypot(g.x1 - pt.x, g.y1 - pt.y) < 12), `${onde}: toco de ${comp(x).toFixed(1)} px`).toBe(true);
      expect(Math.min(...G.flatMap((g) => [Math.hypot(g.x1 - a[0], g.y1 - a[1]), Math.hypot(g.x2 - a[0], g.y2 - a[1])])), `${onde}: a borda não começa em (3, 0)`).toBeLessThan(1);
      // o chão que passa do lado do cone (até 22° de cada ponta da elipse) tem a borda em cima dele, com a mesma força
      for (const x of Q.areas.filter((y) => y.c === 'f-tc')) for (const [u, v] of x.pts) { const g = Math.atan2((Y - v) / (3 * s * C.EL), (u - X) / (3 * s)) * 180 / PI; if (Math.hypot(u - X, v - Y) > 5 && ((g > 0.5 && g < 22) || (g > 158 && g < 179.5))) expect(Math.max(0, ...G.filter((r) => distR({ x: u, y: v }, r) < 1).map((r) => r.op)), `${onde}: chão sem contorno a ${g.toFixed(0)}°`).toBeGreaterThanOrEqual(x.op - 0.05); }
    }
  });
  it('quando a parede da frente chega, a borda dos dois lados se apaga aos poucos, nunca de uma vez', () => {
    for (const H of [360, 270]) for (const g of [6, 12, 168, 174]) {
      let antes = 0; for (const t of todos(60).filter((x) => x < L.M[1].ini + 0.1)) { const e = E(t), [x, y] = C.palco(H, e).P([3 * Math.cos(g * PI / 180), 3 * Math.sin(g * PI / 180), 0]), op = Math.max(0, ...cheias(leQuadro(C.desenho(H, e))).filter((r) => distR({ x, y }, r) < 1).map((r) => r.op)); expect(antes - op, `${H}, ${t.toFixed(2)} s, ${g}°`).toBeLessThanOrEqual(0.35); antes = op; }
      expect(antes, `${H}, ${g}°: no cone pronto não há borda do lado de fora`).toBe(0);
    }
  });
});

describe('a frase e o desenho dizem a mesma coisa', () => {
  const depois = (s: string, antes: string) => { const m = new RegExp(antes + '\\s*(\\d+)').exec(s); expect(m, `"${s}" não diz o número de "${antes.trim()}"`).not.toBeNull(); return m![1]; };
  const rotulo = (k: number, letra: string) => { const n = leQuadro(C.desenho(360, E(L.M[k].fim - 0.05))).nomes.filter((x) => x.op > 0.95 && new RegExp(`^${letra} = \\d+$`).test(x.s)); expect(n.length, `rótulo ${letra} =`).toBe(1); return depois(n[0].s, '= '); };
  it('raio é o r do desenho, altura é o h, e g é o da conta', () => {
    expect(depois(L.M[1].fala, 'raio ')).toBe(rotulo(1, 'r')); expect(depois(L.M[1].fala, 'altura ')).toBe(rotulo(1, 'h')); expect(depois(L.M[2].fala, 'g = ')).toBe(rotulo(2, 'g'));
    expect([rotulo(1, 'r'), rotulo(1, 'h'), rotulo(2, 'g')].map(Number)).toEqual([C.R, C.HC, C.G]);
  });
  it('"corte" e "abra" só entram no quadro em que o corte se abre', () => {
    const m = L.M[3], abre = m.trilhas.find((x) => x.nome === 'abre')!, fala = m.partes.filter((p) => /cort|abr/i.test(p.t)); expect(fala.length).toBe(1); expect(fala[0].a).toBe(abre.a);
    expect(E(m.ini + abre.a).abre).toBe(0); expect(E(m.ini + abre.a + 0.25).abre).toBeGreaterThan(0);
  });
  it('a conta à mão senta na pauta da folha, uma linha embaixo da outra', () => {
    for (const H of C.alturas) { const y = new Set(todos(10, 2).flatMap((t) => leQuadro(C.desenho(H, E(t))).nomes.filter((n) => n.c.includes('f-mao')).map((n) => n.y))); expect(y.size, `${H}`).toBe(2); for (const v of y) expect((v - 23) % 30, `${H}: base em ${v}`).toBe(0); expect(Math.abs([...y][0] - [...y][1])).toBe(30); }
  });
});

describe('a lateral se abre sem esticar', () => {
  it('em todo quadro: vértice a 5 da borda, borda de 6π e área de 15π', () => {
    for (const t of abrindo) {
      const S = C.lateral(E(t)), N = 720; let borda = 0, area = 0, ant = C.naCasca(S, 5, S.de);
      for (let i = 1; i <= N; i++) { const p = C.naCasca(S, 5, meio(S.de, S.ate, i / N)), b = dist(p, ant); borda += b; area += b * Math.sqrt(25 - b * b / 4) / 2; ant = p; if (i % 90 === 0) expect(dist(p, S.v)).toBeCloseTo(5, 9); }
      expect(borda, `${t.toFixed(2)} s`).toBeCloseTo(6 * PI, 3); expect(area).toBeCloseTo(15 * PI, 3);
      expect(S.ate - S.de).toBeCloseTo(2 * PI * C.R / (C.G * Math.sin(S.al)), 9);
      for (const [a, b] of [[S.a, S.e1], [S.a, S.e2], [S.e1, S.e2]]) expect(dot(a, b)).toBeCloseTo(0, 9); for (const a of [S.a, S.e1, S.e2]) expect(Math.hypot(...a)).toBeCloseTo(1, 9);
    }
  });
  it('é isométrica: dois pontos vizinhos quaisquer ficam à mesma distância que têm na folha plana', () => {
    for (const t of abrindo.filter((_, i) => i % 6 === 0)) { const S = C.lateral(E(t)), k = Math.sin(S.al), h = 1e-4;
      for (let i = 0; i < 40; i++) { const ro = 0.5 + 4.4 * rnd(), g = (rnd() - 0.5) * 3.7, dr = (rnd() - 0.5) * h, dg = (rnd() - 0.5) * h; const plano = Math.hypot(dr, 2 * Math.sqrt(ro * (ro + dr)) * Math.sin(dg / 2)); expect(dist(C.naCasca(S, ro, g / k), C.naCasca(S, ro + dr, (g + dg) / k)) / plano).toBeCloseTo(1, 4); } }
  });
  it('sai do cone (as duas pontas juntas, em cima de g) e chega plana, de frente, com 216°', () => {
    const A = C.lateral({ sai: 0, abre: 0 }), Z = C.lateral({ sai: 1, abre: 1 });
    for (const th of [A.de, A.ate]) C.naCasca(A, 5, th).forEach((x, i) => expect(x).toBeCloseTo([3, 0, 0][i], 9));
    expect((Z.ate - Z.de) * 180 / PI).toBeCloseTo(216, 9);
    for (let i = 0; i <= 30; i++) { const p = C.naCasca(Z, 5, meio(Z.de, Z.ate, i / 30)), g = (Math.atan2(p[2] - C.HC, p[0]) * 180 / PI + 360) % 360; expect(p[1]).toBeCloseTo(0, 9); expect(g > 161.99 || g < 18.01).toBe(true); }
  });
  it('a abertura só cresce, e a câmera e a peça não andam juntas', () => {
    let al = 0, w = 0; for (const t of abrindo) { const S = C.lateral(E(t)); expect(S.al).toBeGreaterThanOrEqual(al - 1e-12); expect(S.a[1] * -1).toBeGreaterThanOrEqual(w - 1e-12); al = S.al; w = -S.a[1]; }
    const x = (n: string) => L.M[3].trilhas.filter((y) => y.nome === n && !y.luz)[0]; expect(x('longe').b).toBeLessThanOrEqual(x('sai').a + 1e-9);
    for (let k = 0; k < L.M.length; k++) if (k !== 3) expect(L.M[k].trilhas.some((y) => y.nome === 'longe')).toBe(false);
  });
});

describe('linha escondida e ordem de pintura', () => {
  const vistas: [string, Casca][] = [...Array.from({ length: 48 }, (_, i): [string, Casca] => [`giro ${7.3 * i + 8}°`, C.varrida(7.3 * i + 8)]), ...abrindo.filter((t, i) => i % 3 === 0 && E(t).longe === 1).map((t): [string, Casca] => [`${t.toFixed(2)} s`, C.lateral(E(t))])];
  it('a borda e o corte estão tapados onde o raio lançado contra 720 triângulos diz que estão', () => {
    let n = 0; const ruins: string[] = [];
    for (const [onde, S] of vistas) {
      const m = malha(S), K = [S.de, S.ate, ...C.contorno(S)];
      const confere = (ro: number, th: number) => { const p = C.naCasca(S, ro, th), H = m.map((q) => raio(p, C.CAM.d, q)).filter((r) => r && r.l > 0.02); n++; if (H.length > 0 !== C.tapado(S, ro, th)) ruins.push(`${onde}: ${ro.toFixed(2)}, ${(th * 180 / PI).toFixed(1)}°`); };
      for (let i = 0; i < 24; i++) { const th = meio(S.de, S.ate, (i + 0.5) / 24); if (K.every((k) => Math.abs(th - k) > 0.04) && !naBeira(S, 5, th)) confere(5, th); }
      for (const th of [S.de, S.ate]) for (const ro of [1.3, 2.6, 4.1]) if (C.contorno(S).every((k) => Math.abs(th - k) > 0.04) && !naBeira(S, ro, th)) confere(ro, th);
    }
    expect(n).toBeGreaterThan(1200); expect(ruins).toEqual([]);
  });
  /** perto da troca (à vista ou tapado), a malha de triângulos não tem precisão para dizer */
  function naBeira(S: Casca, ro: number, th: number) { const x = C.tapado(S, ro, th); return [-0.03, 0.03].some((d) => C.tapado(S, ro, Math.max(S.de, Math.min(S.ate, th + d))) !== x) || C.tapado(S, Math.min(5, ro * 1.02), th) !== C.tapado(S, ro * 0.98, th); }
  it('onde duas partes se cobrem, a que fica por cima (o lado de fora) é a que está mais perto do olho', () => {
    let n = 0; for (const [onde, S] of vistas) { const N = 360, m = malha(S, N);
      for (let i = 0; i < 40; i++) { const p = C.naCasca(S, 5 * Math.sqrt(rnd()), meio(S.de, S.ate, rnd())), o = p.map((x, j) => x - 40 * C.CAM.d[j]), H = m.map((q, j) => ({ r: raio(o, C.CAM.d, q), j })).filter((x) => x.r && x.r.borda > 1e-3).sort((a, b) => b.r!.l - a.r!.l); if (H.length < 2 || H[0].r!.l - H[1].r!.l < 0.05) continue; n++; expect(H.length, onde).toBe(2); expect([0, 1].map((k) => C.deFora(S, meio(S.de, S.ate, (H[k].j + 0.5) / N))), onde).toEqual([true, false]); } }
    expect(n).toBeGreaterThan(300);
  });
  /** os riscos da lateral aberta, no desenho: os que ficam depois da última área */
  const daLateral = (H: number, e: Valores) => { const s = C.desenho(H, e), sem = C.desenho(H, { ...e, pele: 0 }), a = leQuadro(s).tracos, b = new Set(leQuadro(sem).tracos.map((x) => JSON.stringify(x))); return a.filter((x) => !b.has(JSON.stringify(x))); };
  it('no desenho, a borda cheia está à vista e a tracejada está tapada, em todo quadro da abertura', () => {
    for (const H of [360, 270]) for (const t of abrindo.filter((x, i) => i % 4 === 0 && E(x).sai > 0.25)) {
      const e = E(t), S = C.lateral(e), { s, X, Y, C: alvo, P } = C.palco(H, e), dx = (alvo[0] - X) * e.sai, dy = (alvo[1] - Y + 4 * s) * e.sai, pts = Array.from({ length: 721 }, (_, i) => { const th = meio(S.de, S.ate, i / 720), [x, y] = P(C.naCasca(S, 5, th)); return { x: x + dx, y: y + dy, tapa: C.tapado(S, 5, th) }; });
      const perto = (q: { x: number; y: number }, tapa: boolean) => Math.min(...pts.filter((p) => p.tapa === tapa).map((p) => Math.hypot(p.x - q.x, p.y - q.y)), Infinity), G = daLateral(H, e);
      for (const g of G) { const m = { x: (g.x1 + g.x2) / 2, y: (g.y1 + g.y2) / 2 }; if (g.c === 'f-cos') expect(perto(m, false), `${H}, ${t.toFixed(2)} s`).toBeLessThan(2.2); if (g.c === 'f-pj') expect(perto(m, true), `${H}, ${t.toFixed(2)} s`).toBeLessThan(2.2); }
      // e nada falta: todo ponto à vista da borda tem risco cheio por perto (a folga é a ponta redonda)
      for (const p of pts.filter((q, i) => !q.tapa && i % 12 === 0)) expect(Math.min(...G.filter((g) => g.c === 'f-cos' || g.c === 'f-sen').map((g) => seg(p, g))), `${H}, ${t.toFixed(2)} s`).toBeLessThan(5);
    }
  });
  const seg = distR;
  it('quando a lateral acende, ela está exatamente em cima do cone: nada se desloca', () => {
    for (const H of C.alturas) for (const t of [L.M[3].ini + 0.25, L.M[3].ini + 1, L.M[3].ini + 1.59]) { const e = E(t), base = leQuadro(C.desenho(H, { ...e, pele: 0 })).tracos; for (const g of daLateral(H, e)) for (const p of [{ x: g.x1, y: g.y1 }, { x: g.x2, y: g.y2 }]) expect(Math.min(...base.map((b) => seg(p, b))), `${H}, ${t}: ${g.c} (${p.x}, ${p.y})`).toBeLessThan(1); }
  });
});

describe('a borda é a volta da base', () => {
  it('os dois pontos andam o mesmo tanto ao mesmo tempo, cada um em cima da linha terracota, e acabam juntos', () => {
    const ts = todos(60, 4).filter((t) => { const e = E(t); return e.corre > 0 && e.corre < 1; }); let ant: Valores | null = null;
    for (const t of ts) {
      const e = E(t), S = C.lateral(e), na = (x: number) => C.naCasca(S, 5, meio(S.de, S.ate, x)), base = 3 * 2 * PI * e.corre, borda = 5 * 2 * Math.asin(dist(na(0), na(e.corre / 2)) / 10) * 2; expect(borda).toBeCloseTo(base, 6);
      if (ant) expect(e.corre - ant.corre).toBeCloseTo((1 / 60) / (L.M[4].trilhas.find((x) => x.nome === 'corre')!.b - L.M[4].trilhas.find((x) => x.nome === 'corre')!.a), 6); ant = e;
    }
    for (const H of C.alturas) for (const x of [0, 0.2, 0.5, 0.8, 1]) { const e = { ...E(L.dur), corre: x, pontos: 1 }, { s, X, Y, C: c } = C.palco(H, e), p = leQuadro(C.desenho(H, e)).pontos.filter((y) => y.c === 'f-A'); expect(p.length).toBe(2); // o mesmo pedaço das duas linhas: na base, x da volta a partir de g, pela frente; na borda, x dos 216° a partir da ponta da esquerda
      const b = 2 * PI * x, a = (162 + 216 * x) * PI / 180; expect(Math.hypot(p[0].x - X - 3 * s * Math.cos(b), p[0].y - Y - 3 * s * C.EL * Math.sin(b)), `base, ${H}, ${x}`).toBeLessThan(0.3); expect(Math.hypot(p[1].x - c[0] - 5 * s * Math.cos(a), p[1].y - c[1] + 5 * s * Math.sin(a)), `borda, ${H}, ${x}`).toBeLessThan(0.3); }
  });
  it('a figura pronta é a da página: cone à esquerda, setor de raio g de 162° a 378°, mesma escala, vértices na mesma altura', () => {
    for (const H of C.alturas) {
      const { s, X, Y, C: c } = C.palco(H, E(L.dur)), Q = leQuadro(C.desenho(H)), g = 5 * s, arco = Q.tracos.filter((t) => t.c === 'f-cos' && t.x1 > c[0] - g - 1 && t.x2 > c[0] - g - 1 && Math.abs(Math.hypot(t.x1 - c[0], t.y1 - c[1]) - g) < 0.2);
      expect(arco.length).toBeGreaterThan(50); expect(c[1]).toBeCloseTo(Y - 4 * s, 6);
      const a = arco.flatMap((t) => [[t.x1, t.y1], [t.x2, t.y2]]).map(([x, y]) => (Math.atan2(c[1] - y, x - c[0]) * 180 / PI + 360 - 90 + 360) % 360).map((v) => v + 90); expect(Math.min(...a)).toBeCloseTo(162, 0); expect(Math.max(...a)).toBeCloseTo(378, 0);
      const azul = Q.tracos.filter((t) => t.c === 'f-sen'); expect(azul.length).toBe(3); for (const t of azul) expect(Math.hypot(t.x1 - t.x2, t.y1 - t.y2) / s).toBeCloseTo(5, 1);
      expect(X - 3 * s).toBeCloseTo(46, 6); expect(Q.pontos.length).toBe(0); expect(Q.nomes.map((n) => n.s).sort()).toEqual(['216°', 'borda 2πr', 'g', 'g', 'g = 5', 'h = 4', 'lateral aberta', 'r = 3']);
    }
  });
});

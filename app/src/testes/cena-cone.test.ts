/**
 * O CONE QUE NASCE DO GIRO E SE ABRE (docs/revisao/mat/folhas/figuras/M11.3-2.mjs): as contas que só valem para esta cena.
 * O que vale para todas (frase, tempo, nomes, nada pula) está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { corta, dentro, igualdades, leQuadro, linhasDe, mede, raio, type Nome, type Traco } from './quadro';
type P3 = number[];
interface Casca { v: P3; a: P3; e1: P3; e2: P3; al: number; de: number; ate: number }
type Valores = Record<string, number>;
interface Trilha { nome: string; de: number; para: number; a: number; b: number; luz?: boolean; conta?: number }
interface Cena {
  linha: { M: { espera: number; ini: number; fim: number; fala: string; partes: { t: string; a: number; com?: string }[]; trilhas: Trilha[] }[]; dur: number }; alturas: number[]; desenho: (H: number, E?: Valores, semLateral?: boolean) => string; numeros: () => Record<string, number | number[]>; ANGULO: number; FATIAS: number;
  R: number; HC: number; G: number; EL: number; PSI: number; V: P3; CAM: { d: P3; tela: (p: P3) => [number, number] };
  naCasca: (S: Casca, ro: number, th: number) => P3; varrida: (f: number) => Casca; lateral: (E: Valores) => Casca; contorno: (S: Casca) => number[]; deFora: (S: Casca, th: number) => boolean; tapado: (S: Casca, ro: number, th: number) => boolean;
  palco: (H: number, E: Valores) => { s: number; X: number; Y: number; C: [number, number]; D: [number, number]; P: (p: P3) => [number, number] };
}
const F = import.meta.glob('../../../docs/revisao/mat/folhas/figuras/{M11.3-2,M11.1,tempo}.mjs'), abre = (f: string) => F[`../../../docs/revisao/mat/folhas/figuras/${f}.mjs`]();
const C = await abre('M11.3-2') as Cena, M111 = await abre('M11.1') as { EL: number }, T = await abre('tempo') as { estado: (L: Cena['linha'], t: number) => { k: number; E: Valores } };
const L = C.linha, E = (t: number) => T.estado(L, t).E, PI = Math.PI, dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], dist = (a: P3, b: P3) => Math.hypot(...a.map((x, i) => x - b[i]));
const todos = (q: number, k?: number) => { const a = k === undefined ? 0 : L.M[k].ini, z = k === undefined ? L.dur : L.M[k].fim; return Array.from({ length: Math.floor((z - a) * q) + 1 }, (_, i) => Math.min(z - 1e-6, a + i / q)); };
const abrindo = todos(60, 2), meio = (a: number, b: number, p: number) => a + (b - a) * p;
/** a superfície em triângulos estreitos: outra conta, para conferir a do desenho */
const malha = (S: Casca, n = 720) => Array.from({ length: n }, (_, i) => [S.v, C.naCasca(S, C.G, meio(S.de, S.ate, i / n)), C.naCasca(S, C.G, meio(S.de, S.ate, (i + 1) / n))]);
/** a distância de um ponto a um risco */
const distR = (p: { x: number; y: number }, g: Traco) => { const dx = g.x2 - g.x1, dy = g.y2 - g.y1, l = dx * dx + dy * dy, k = l ? Math.max(0, Math.min(1, ((p.x - g.x1) * dx + (p.y - g.y1) * dy) / l)) : 0; return Math.hypot(p.x - g.x1 - k * dx, p.y - g.y1 - k * dy); };
let semente = 7; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

describe('o giro', () => {
  it('raio 3, altura 4, geratriz 5 e a mesma abertura de elipse do livro', () => {
    expect([C.R, C.HC, C.G]).toEqual([3, 4, 5]); expect(C.EL).toBe(M111.EL);
    expect(C.numeros()).toEqual({ raio: 3, altura: 4, quadrados: [9, 16], soma: 25, geratriz: 5, dois: 2 }); expect(C.ANGULO).toBeCloseTo(216, 9); expect(C.FATIAS % 2, 'uma fatia no meio').toBe(1);
  });
  it('a ponta do triângulo risca a base: sempre na elipse de raio 3, uma volta inteira em ritmo constante', () => {
    for (const H of C.alturas) for (const t of todos(30, 0)) {
      const e = E(t); if (e.ponta < 0.9) continue; const { s, X, Y } = C.palco(H, e), p = leQuadro(C.desenho(H, e)).pontos.filter((x) => x.c === 'f-A' && x.op > 0.5); expect(p.length).toBe(1);
      expect(Math.hypot((p[0].x - X) / (3 * s), (p[0].y - Y) / (3 * s * C.EL))).toBeCloseTo(1, 1);
      expect(p[0].x).toBeCloseTo(X + 3 * s * Math.cos(e.ang * PI / 180), 0);
    }
    const x = L.M[0].trilhas.find((y) => y.nome === 'ang')!, v = todos(60, 0).map((t) => E(t).ang).filter((a) => a > 0 && a < 360); expect([x.de, x.para]).toEqual([0, 360]); expect(x.b - x.a, 'o que só se move é rápido').toBeLessThanOrEqual(1.8 + 1e-9);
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
  const rotulo = (k: number, letra: string) => { const n = linhasDe(leQuadro(C.desenho(360, E(L.M[k].fim - 0.05))).nomes.filter((x) => x.op > 0.95 && !x.c.includes('f-mao'))).filter((x) => new RegExp(`^${letra} = \\d+$`).test(x)); expect(n.length, `rótulo ${letra} =`).toBe(1); return depois(n[0], '= '); };
  it('g da frase é o da conta e o do desenho; r e h são os do triângulo', () => {
    expect(depois(L.M[1].fala, 'g = ')).toBe(rotulo(2, 'g')); expect([rotulo(1, 'r'), rotulo(1, 'h'), rotulo(2, 'g')].map(Number)).toEqual([C.R, C.HC, C.G]);
  });
  /** a trilha do momento k que se move (não a luz) */
  const tri = (k: number, nome: string) => L.M[k].trilhas.find((x) => x.nome === nome && !x.luz)!, pedaco = (k: number, re: RegExp) => { const p = L.M[k].partes.filter((x) => re.test(x.t)); expect(p.length, `${re} em um pedaço só`).toBe(1); return p[0]; };
  const op = (t: number, s: string, H = 360) => Math.max(0, ...leQuadro(C.desenho(H, E(t))).nomes.filter((n) => n.s === s).map((n) => n.op));
  it('a parede acende com "tire a lateral"; "corte" e "abra" entram com o movimento deles, um depois do outro, e o corte fica à vista antes de abrir', () => {
    const m = L.M[2], sai = tri(2, 'sai'), corte = tri(2, 'corte'), abre = tri(2, 'abre'); expect(m.partes.length).toBe(3); expect(m.partes[0].t).toBe('Tire a lateral,'); expect(E(m.ini + 0.25).aPele, 'a parede acende com a frase').toBe(1); expect(sai.a - m.espera, 'e sai assim que a espera acaba').toBeCloseTo(0, 6);
    expect(pedaco(2, /cort/i).a).toBe(corte.a); expect(pedaco(2, /abr/i).a).toBe(abre.a);
    expect(corte.a).toBeGreaterThanOrEqual(sai.b); expect(abre.a - corte.b).toBeGreaterThanOrEqual(0.34); expect(abre.b - abre.a).toBeLessThanOrEqual(1.8 + 1e-9); expect(sai.b - sai.a).toBeLessThanOrEqual(0.8 + 1e-9);
    for (const t of todos(60, 2)) { const e = E(t), s = t - m.ini; if (s <= sai.a) expect(e.sai).toBe(0); if (s <= corte.a) expect(e.corte).toBe(0); if (s <= abre.a) expect(e.abre).toBe(0); }
  });
  it('o corte é um risco azul de tamanho g que sobe da borda ao vértice, no meio da lateral, atrás, visto pela parede de vidro', () => {
    for (const H of C.alturas) for (const x of [0, 0.25, 0.5, 0.75, 1]) {
      const e: Valores = { ...E(L.M[2].ini + tri(2, 'corte').a), corte: x }, { s, C: c, P } = C.palco(H, e), Q = leQuadro(C.desenho(H, e)), azul = Q.tracos.filter((g) => g.c === 'f-sen' && Math.min(g.x1, g.x2) > c[0] - 50); expect(e.sai).toBe(1);
      if (!x) { expect(azul.length).toBe(0); continue; } if (x === 1) expect(azul.length, 'fechado, o corte é uma linha só').toBe(1);
      const pe = c[1] + P([0, 3, 0])[1] - P([0, 0, 4])[1]; for (const g of azul) { expect(g.op, 'atrás da parede').toBeGreaterThanOrEqual(0.5); expect(g.op).toBeLessThan(0.75); for (const v of [g.x1, g.x2]) expect(Math.abs(v - c[0]), `${H}, ${x}`).toBeLessThan(0.2); }
      const y = azul.flatMap((g) => [g.y1, g.y2]); expect(Math.max(...y)).toBeCloseTo(pe, 0); expect(Math.min(...y), `${H}, ${x}, s = ${s}`).toBeCloseTo(pe + (c[1] - pe) * x, 0);
    }
  });
  it('em toda frase, o pedaço que diz o resultado entra com a peça que o mostra, e a peça já se vê quando ele acaba de acender', () => {
    const casos: [number, RegExp, string, string][] = [[1, /Pitágoras/, 'c1', 'g² = 3² + 4²'], [1, /g = /, 'c5', '= 5'], [2, /corte atrás/, 'corte', 'g'], [3, /2πr/, 'borda', 'borda 2πr'], [5, /base vezes g/, 'vezes', 'base'], [5, /sobre 2/, 'metade', '2'], [6, /2πr/, 'troca', '2πr'], [7, /πrg/, 'area', '= πrg']];
    for (const [k, re, com, nome] of casos) { const p = pedaco(k, re), x = tri(k, com), t = L.M[k].ini + p.a; expect(p.com, `${re}`).toBe(com); expect(p.a).toBe(x.a); if (k !== 2 && nome !== 'base') expect(op(t, nome), `${nome} antes da hora`).toBe(0); if (com !== 'troca') expect(op(t + 0.25, nome), `${nome} atrasado`).toBeGreaterThanOrEqual(0.495); }
    // "a geratriz" acende a linha azul com a frase; "ele forma um cone" só fica inteira com a volta fechada
    expect(E(L.M[1].ini + 0.25).g).toBe(1); const cone = pedaco(0, /forma um cone/); expect(E(cone.a).ang, 'o cone quase fechado').toBeGreaterThan(325); expect(E(cone.a + 0.25).ang).toBe(360);
    // "mede a volta" entra quando os dois pontos começam a andar; o 2πr, só com a volta fechada
    expect(pedaco(3, /mede a volta da base/).a).toBe(tri(3, 'corre').a); expect(E(L.M[3].ini + pedaco(3, /2πr/).a).corre).toBe(1);
    // "dão a borda" entra quando as bases começam a crescer; o 2πr, com a borda inteira
    expect(pedaco(6, /dão a borda/).a).toBe(tri(6, 'junta').a); expect(E(L.M[6].ini + pedaco(6, /2πr/).a).junta).toBe(1);
    // e nenhum resultado escapa para o pedaço que entra no segundo 0
    expect(L.M.map((m) => m.partes[0].t)).toEqual(['Gire o triângulo:', 'A geratriz', 'Tire a lateral,', 'A borda', 'Cada fatia', 'A área dela é', 'Juntas, as bases', 'Corte os dois 2:']);
  });
  it('a conta é devagar: cada linha pronta fica parada ao menos 1,6 s antes de a seguinte entrar, e cada passagem no meio da linha, 1 s', () => {
    const c = ['c1', 'c2', 'c3', 'c4', 'c5'].map((n) => tri(1, n)), vao = c.slice(1).map((x, i) => x.a - c[i].b); vao.forEach((v, i) => expect(v, `depois de c${i + 1}`).toBeGreaterThanOrEqual([1.6, 1, 1.6, 1][i] - 1e-3));
    expect(tri(5, 'metade').a - tri(5, 'vezes').b).toBeGreaterThanOrEqual(1 - 1e-3); expect(tri(7, 'area').a - tri(7, 'corta').b).toBeGreaterThanOrEqual(1.6 - 1e-3);
    for (const [k, n] of [[1, 'c5'], [5, 'metade'], [6, 'troca'], [7, 'area']] as [number, string][]) expect(L.M[k].fim - L.M[k].ini - tri(k, n).b, `${n} no fim do momento`).toBeGreaterThanOrEqual(2.19);
  });
  it('a conta à mão senta na pauta da folha, uma linha embaixo da outra', () => {
    for (const H of C.alturas) { const y = [...new Set(todos(10, 1).flatMap((t) => leQuadro(C.desenho(H, E(t))).nomes.filter((n) => n.c.includes('f-mao')).map((n) => n.y)))].sort((a, b) => a - b); expect(y.length, `${H}`).toBe(3); y.forEach((v, i) => { expect((v - 23) % 30, `${H}: base em ${v}`).toBe(0); expect(v - y[0]).toBe(30 * i); }); }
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
  it('a abertura só cresce, e só começa com o cone parado', () => {
    let al = 0, w = 0; for (const t of abrindo) { const e = E(t), S = C.lateral(e); expect(S.al).toBeGreaterThanOrEqual(al - 1e-12); expect(S.a[1]).toBeGreaterThanOrEqual(w - 1e-12); al = S.al; w = S.a[1]; if (e.abre > 0) expect(e.sai).toBe(1); }
  });
  it('o cone e a lateral partem do mesmo lugar ao mesmo tempo, um para cada lado, com os vértices sempre na mesma altura', () => {
    for (const H of C.alturas) { let x0 = 320, x1 = 320; for (const t of abrindo) { const { s, X, Y, D, C: c } = C.palco(H, E(t)); expect(X).toBeLessThanOrEqual(x0 + 1e-9); expect(D[0]).toBeGreaterThanOrEqual(x1 - 1e-9); expect(D[1]).toBeCloseTo(Y - 4 * s, 9); x0 = X; x1 = D[0]; if (E(t).sai === 0) expect([X, D[0]]).toEqual([320, 320]); if (E(t).sai === 1) expect(D[0]).toBeCloseTo(c[0], 9); } }
  });
  it('dá para seguir a peça: a frente da borda fica no lugar, a volta nunca vira uma linha, e as duas beiras do corte só sobem', () => {
    const tela = (S: Casca, th: number) => { const p = C.CAM.tela(C.naCasca(S, 5, th)), v = C.CAM.tela(S.v); return [p[0] - v[0], p[1] - v[1]]; }; let sobe = -1e9, larga = 0;
    const T = abrindo.filter((t) => E(t).sai === 1), y0 = tela(C.lateral(E(T[0])), 0)[1];
    for (const t of T) {
      const S = C.lateral(E(t)), onde = `${t.toFixed(2)} s`, [x, y] = tela(S, 0); expect(x, onde).toBeCloseTo(0, 9); expect(Math.abs(y - y0), `${onde}: a frente da borda saiu do lugar`).toBeLessThan(0.45);
      const F = Array.from({ length: 41 }, (_, i) => tela(S, meio(-1.2, 1.2, i / 40))), fundo = Math.max(...F.map((p) => p[1])) - Math.min(...F.map((p) => p[1])); expect(fundo, `${onde}: a borda da frente ficou reta`).toBeGreaterThan(0.45);
      const b = tela(S, S.ate), a = Math.atan2(b[1], Math.abs(b[0])); expect(a, `${onde}: a beira do corte voltou`).toBeGreaterThanOrEqual(sobe - 0.004); sobe = a; const w = Math.abs(b[0]); if (a < 0) { expect(w).toBeGreaterThanOrEqual(larga - 1e-9); larga = w; }
      expect(tela(S, S.de)[0], 'os dois lados abrem igual').toBeCloseTo(-b[0], 9);
    }
    expect(sobe * 180 / PI).toBeCloseTo(18, 6);
  });
  it('o azul das beiras não muda de uma vez quando elas saem de trás da parede', () => {
    for (const H of [360, 270]) { let ant: number | null = null; for (const t of abrindo.filter((x) => E(x).corte === 1)) { const e = E(t), { C: c } = C.palco(H, e), o = Math.min(...leQuadro(C.desenho(H, e)).tracos.filter((g) => g.c === 'f-sen' && Math.min(g.x1, g.x2) > c[0] - 175).map((g) => g.op)); if (ant !== null) expect(Math.abs(o - ant), `${H}, ${t.toFixed(2)} s`).toBeLessThan(0.12); ant = o; } expect(ant).toBe(1); }
  });
});

describe('linha escondida e ordem de pintura', () => {
  const vistas: [string, Casca][] = [...Array.from({ length: 48 }, (_, i): [string, Casca] => [`giro ${7.3 * i + 8}°`, C.varrida(7.3 * i + 8)]), ...abrindo.filter((t, i) => i % 3 === 0 && E(t).sai === 1).map((t): [string, Casca] => [`${t.toFixed(2)} s`, C.lateral(E(t))])];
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
  const daLateral = (H: number, e: Valores) => { const s = C.desenho(H, e), sem = C.desenho(H, e, true), a = leQuadro(s).tracos, b = new Set(leQuadro(sem).tracos.map((x) => JSON.stringify(x))); return a.filter((x) => !b.has(JSON.stringify(x))); };
  it('no desenho, a borda cheia está à vista e a tracejada está tapada, em todo quadro da abertura', () => {
    for (const H of [360, 270]) for (const t of abrindo.filter((x, i) => i % 4 === 0 && E(x).sai > 0.25)) {
      const e = E(t), S = C.lateral(e), { X, D, P } = C.palco(H, e), dx = D[0] - X, dy = 0, pts = Array.from({ length: 721 }, (_, i) => { const th = meio(S.de, S.ate, i / 720), [x, y] = P(C.naCasca(S, 5, th)); return { x: x + dx, y: y + dy, tapa: C.tapado(S, 5, th) }; });
      const perto = (q: { x: number; y: number }, tapa: boolean) => Math.min(...pts.filter((p) => p.tapa === tapa).map((p) => Math.hypot(p.x - q.x, p.y - q.y)), Infinity), G = daLateral(H, e);
      for (const g of G) { const m = { x: (g.x1 + g.x2) / 2, y: (g.y1 + g.y2) / 2 }; if (g.c === 'f-cos') expect(perto(m, false), `${H}, ${t.toFixed(2)} s`).toBeLessThan(2.2); if (g.c === 'f-pj') expect(perto(m, true), `${H}, ${t.toFixed(2)} s`).toBeLessThan(2.2); }
      // e nada falta: todo ponto à vista da borda tem risco cheio por perto (a folga é a ponta redonda)
      for (const p of pts.filter((q, i) => !q.tapa && i % 12 === 0)) expect(Math.min(...G.filter((g) => g.c === 'f-cos' || g.c === 'f-sen').map((g) => seg(p, g))), `${H}, ${t.toFixed(2)} s`).toBeLessThan(5);
    }
  });
  const seg = distR;
  it('quando a lateral acende, ela está exatamente em cima do cone: nada se desloca', () => {
    const ts = abrindo.filter((t) => E(t).aPele > 0.02 && E(t).sai === 0); expect(ts.length).toBeGreaterThan(8);
    for (const H of C.alturas) for (const t of ts.filter((_, i) => i % 3 === 0 || i === ts.length - 1)) { const e = E(t), base = leQuadro(C.desenho(H, e, true)).tracos; for (const g of daLateral(H, e)) for (const p of [{ x: g.x1, y: g.y1 }, { x: g.x2, y: g.y2 }]) expect(Math.min(...base.map((b) => seg(p, b))), `${H}, ${t}: ${g.c} (${p.x}, ${p.y})`).toBeLessThan(1); }
  });
});

describe('a borda é a volta da base', () => {
  it('os dois pontos andam o mesmo tanto ao mesmo tempo, cada um em cima da linha terracota, e acabam juntos', () => {
    const ts = todos(60, 3).filter((t) => { const e = E(t); return e.corre > 0 && e.corre < 1; }); let ant: Valores | null = null;
    for (const t of ts) {
      const e = E(t), S = C.lateral(e), na = (x: number) => C.naCasca(S, 5, meio(S.de, S.ate, x)), base = 3 * 2 * PI * e.corre, borda = 5 * 2 * Math.asin(dist(na(0), na(e.corre / 2)) / 10) * 2; expect(borda).toBeCloseTo(base, 6);
      if (ant) expect(e.corre - ant.corre).toBeCloseTo((1 / 60) / (L.M[3].trilhas.find((x) => x.nome === 'corre')!.b - L.M[3].trilhas.find((x) => x.nome === 'corre')!.a), 6); ant = e;
    }
    for (const H of C.alturas) for (const x of [0, 0.2, 0.5, 0.8, 1]) { const e = { ...E(L.dur), corre: x, pontos: 1 }, { s, X, Y, C: c } = C.palco(H, e), p = leQuadro(C.desenho(H, e)).pontos.filter((y) => y.c === 'f-A'); expect(p.length).toBe(2); // o mesmo pedaço das duas linhas: na base, x da volta a partir de g, pela frente; na borda, x dos 216° a partir da ponta da direita: os dois saem da direita e passam pela frente
      const b = 2 * PI * x, a = (378 - 216 * x) * PI / 180; expect(Math.hypot(p[0].x - X - 3 * s * Math.cos(b), p[0].y - Y - 3 * s * C.EL * Math.sin(b)), `base, ${H}, ${x}`).toBeLessThan(0.3); expect(Math.hypot(p[1].x - c[0] - 5 * s * Math.cos(a), p[1].y - c[1] + 5 * s * Math.sin(a)), `borda, ${H}, ${x}`).toBeLessThan(0.3); }
  });
  it('a volta da base se vê inteira: a parte de trás também fica terracota, e o ponto não some atrás da parede', () => {
    for (const H of [360, 270]) for (const t of todos(30, 3)) {
      const e = E(t), { s, X, Y, C: c } = C.palco(H, e), svg = C.desenho(H, e), Q = leQuadro(svg); if (e.pontos < 1) continue;
      const p = Q.pontos.filter((y) => y.c === 'f-A'); expect(p.length).toBe(2); for (const y of p) expect(y.op, `${H}, ${t.toFixed(2)} s`).toBeGreaterThanOrEqual(0.65);
      expect(svg).toMatch(/class="f-pj"[^>]*stroke:var\(--lv-cos\)/); const tras = Q.tracos.filter((g) => g.c === 'f-pj' && 2 * g.e === 4 && g.x1 < c[0] - 175), x = tras.flatMap((g) => [g.x1, g.x2]); expect(Math.min(...x)).toBeLessThan(X - 2.5 * s); expect(Math.max(...x)).toBeGreaterThan(X + 2.5 * s); for (const g of tras) expect(g.y1).toBeLessThan(Y + 1);
    }
    expect(C.desenho(360), 'na figura pronta, atrás volta a ser cinza').not.toMatch(/class="f-pj"[^>]*stroke:var\(--lv-cos\)[^>]*d="M(?:[4-9]\d|1\d\d|2[0-3]\d)[ .]/);
  });
  it('a figura pronta é a da página: cone à esquerda, setor de raio g de 162° a 378°, mesma escala, vértices na mesma altura', () => {
    for (const H of C.alturas) {
      const { s, X, Y, C: c } = C.palco(H, E(L.dur)), Q = leQuadro(C.desenho(H)), g = 5 * s, arco = Q.tracos.filter((t) => t.c === 'f-cos' && t.x1 > c[0] - g - 1 && t.x2 > c[0] - g - 1 && Math.abs(Math.hypot(t.x1 - c[0], t.y1 - c[1]) - g) < 0.2);
      expect(arco.length).toBeGreaterThan(50); expect(c[1]).toBeCloseTo(Y - 4 * s, 6);
      const a = arco.flatMap((t) => [[t.x1, t.y1], [t.x2, t.y2]]).map(([x, y]) => (Math.atan2(c[1] - y, x - c[0]) * 180 / PI + 360 - 90 + 360) % 360).map((v) => v + 90); expect(Math.min(...a)).toBeCloseTo(162, 0); expect(Math.max(...a)).toBeCloseTo(378, 0);
      const azul = Q.tracos.filter((t) => t.c === 'f-sen'); expect(azul.length).toBe(3); for (const t of azul) expect(Math.hypot(t.x1 - t.x2, t.y1 - t.y2) / s).toBeCloseTo(5, 1);
      expect(X - 3 * s).toBeCloseTo(46, 6); expect(Q.pontos.length).toBe(0); expect(Q.nomes.map((n) => n.s).sort()).toEqual(['2', '2πr', '= 5', '= πrg', 'borda 2πr', 'g', 'g', 'g', 'g', 'g', 'h = 4', 'lateral aberta', 'r = 3', '·']);
    }
  });
});

describe('as medidas do cone', () => {
  const H2 = [360, 270], medida = (Q: ReturnType<typeof leQuadro>, X: number) => ({ r: Q.nomes.find((n) => n.s === 'r = 3'), h: Q.nomes.find((n) => n.s === 'h = 4'), g: Q.nomes.find((n) => n.s === '= 5'), X });
  it('r = 3 fica embaixo do raio, no mesmo lugar a cena toda, longe do quadradinho, e nenhuma linha passa por ele', () => {
    for (const H of C.alturas) {
      const lugar: number[] = []; let n = 0;
      for (const t of todos(20)) {
        const e = E(t), { s, X, Y } = C.palco(H, e), Q = leQuadro(C.desenho(H, e)), r = medida(Q, X).r; if (!r || r.op < 0.04) continue; n++; const onde = `${H}, ${t.toFixed(2)} s`, meio = (r.x0 + r.x1) / 2;
        lugar.push((meio - X) / (3 * s)); expect(r.x0, onde).toBeGreaterThan(X + 3); expect(r.x1, onde).toBeLessThan(X + 3 * s);
        expect(r.y0 - Y - 1.2, `${onde}: folga até o raio`).toBeGreaterThanOrEqual(3); expect(r.y0 - Y, `${onde}: longe do raio`).toBeLessThan(10);
        const borda = Math.min(...[r.x0, r.x1].map((x) => Y + 3 * s * C.EL * Math.sqrt(1 - ((x - X) / (3 * s)) ** 2) - 3)); expect(borda - r.y1, `${onde}: folga até a borda`).toBeGreaterThanOrEqual(3);
        for (const g of Q.tracos) if (g.op > 0.04) expect(corta({ ...r, x0: r.x0 - 1.5, x1: r.x1 + 1.5, y0: r.y0 - 1.5, y1: r.y1 + 1.5 }, g), `${onde}: ${g.c} passa pelo r = 3`).toBe(false);
      }
      expect(n).toBeGreaterThan(200); expect(Math.max(...lugar) - Math.min(...lugar)).toBeLessThan(0.01);
    }
  });
  it('as medidas saem quando a parede acende e voltam todas juntas, para ficar, assim que o cone para (fora da tela até 1,3 s)', () => {
    const m = L.M[2], sai = m.trilhas.find((x) => x.nome === 'sai')!;
    for (const H of H2) for (const q of ['r', 'h', 'g'] as const) {
      const v = todos(60, 2).concat(...[3, 4, 5, 6, 7].map((k) => todos(30, k))).map((t) => { const x = medida(leQuadro(C.desenho(H, E(t))), 0)[q]; return [t - m.ini, x ? x.op : 0]; }), falta = v.filter(([, o]) => o < 0.6);
      for (const [s, o] of v) if (s >= sai.b) expect(o, `${H}, ${q}, ${s.toFixed(2)} s`).toBe(1);
      expect(falta.length / 60, `${H}: ${q} fora da tela`).toBeLessThanOrEqual(1.31);
    }
    for (const t of todos(60, 2).filter((x) => x > m.ini + 0.26)) { const x = medida(leQuadro(C.desenho(360, E(t))), 0), o = [x.r, x.h, x.g].map((n) => n?.op ?? 0); expect(Math.max(...o) - Math.min(...o), `${t.toFixed(2)} s: ${o}`).toBeLessThan(0.02); }
  });
  it('a lateral sai pela frente: o g do cone fica atrás dela até ela passar', () => {
    for (const H of H2) for (const t of todos(60, 2)) { const e = E(t), { P } = C.palco(H, e), [a, b] = [P([0, 0, 4]), P([3, 0, 0])], svg = C.desenho(H, e), k = [...svg.matchAll(/<line class="f-sen"[^>]*>/g)].filter((m) => { const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((n) => +new RegExp(`${n}="([-\\d.]+)"`).exec(m[0])![1]); return Math.hypot(x1 - a[0], y1 - a[1], x2 - b[0], y2 - b[1]) < 0.3; }); expect(k.length, `${H}, ${t.toFixed(2)} s`).toBeGreaterThan(0); if (e.sai >= 0.12) { expect(k.length, `${H}, ${t.toFixed(2)} s: g por cima da lateral`).toBe(1); expect(svg.lastIndexOf('<polygon class="f-tri"')).toBeGreaterThan(k[0].index!); } }
  });
  it('enquanto fechada, a lateral é uma parede só: nenhuma emenda no meio dela', () => {
    for (const H of H2) for (const t of abrindo.filter((x, i) => i % 3 === 0 && E(x).sai > 0 && E(x).corte < 1)) {
      const e = E(t), { D: v } = C.palco(H, e), Q = leQuadro(C.desenho(H, e)), sem = new Set(leQuadro(C.desenho(H, e, true)).areas.map((a) => JSON.stringify(a))), A = Q.areas.filter((a) => !sem.has(JSON.stringify(a))), lados = Q.tracos.filter((g) => g.c === 'f-r');
      expect(A.length).toBeGreaterThan(0); for (const a of A) { expect(Math.hypot(a.pts[0][0] - v[0], a.pts[0][1] - v[1])).toBeLessThan(0.2); for (const p of [a.pts[1], a.pts.at(-1)!]) expect(Math.min(...lados.map((g) => Math.hypot(g.x2 - p[0], g.y2 - p[1]))), `${H}, ${t.toFixed(2)} s: emenda até (${p[0]}, ${p[1]})`).toBeLessThan(1); }
    }
  });
});

const tri3 = (nome: string) => L.M[2].trilhas.find((x) => x.nome === nome && !x.luz)!;
describe('as contas à mão', () => {
  const mao = (Q: ReturnType<typeof leQuadro>) => Q.nomes.filter((n) => n.c.includes('f-mao')), um = (N: Nome[], s: string) => { const x = N.filter((n) => n.s === s); expect(x.length, s).toBe(1); return x[0]; };
  /** as peças de uma conta entram na ordem: a de depois só começa com a de antes inteira */
  const ordem = (k: number, nomes: string[]) => { for (const t of todos(60, k)) { const N = mao(leQuadro(C.desenho(360, E(t)))), o = nomes.map((s) => N.find((n) => n.s === s)?.op || 0); for (let i = 1; i < o.length; i++) if (o[i] > 0) expect(o[i - 1], `${t.toFixed(2)} s: ${nomes[i]} antes de ${nomes[i - 1]}`).toBe(1); } };
  it('Pitágoras sem pular passagem: 3² + 4², = 9 + 16, = 25, g = √25, = 5', () => {
    ordem(1, ['g² = 3² + 4²', '= 9 + 16', '= 25', 'g =', '= 5']); expect([3 ** 2, 4 ** 2, 9 + 16, Math.sqrt(25)]).toEqual([9, 16, 25, 5]);
    for (const H of C.alturas) {
      const Q = leQuadro(C.desenho(H, E(L.M[1].fim - 0.05))), N = mao(Q), l = linhasDe(N); expect(l).toEqual(['g² = 3² + 4²', '= 9 + 16 = 25', 'g =', '25 = 5']); expect(igualdades(l[1])).toEqual([['9 + 16 = 25', 25, 25]]);
      // o sinal de raiz é desenhado: a barra cobre o 25 inteiro e a perna fica entre o "=" e ele
      const n = um(N, '25'), barra = Q.tracos.filter((g) => g.c === 'f-r' && g.y1 === g.y2 && 2 * g.e < 2 && g.x1 < n.x0 && g.x2 > n.x1 && g.y1 < n.y0 && g.y1 > n.y0 - 8); expect(barra.length, `${H}: a barra da raiz`).toBe(1);
      const perna = Q.tracos.filter((g) => Math.hypot(g.x2 - barra[0].x1, g.y2 - barra[0].y1) < 0.2); expect(perna.length).toBe(1); expect(perna[0].y1, 'a perna desce até a base').toBeGreaterThan(n.y - 2); const eq = um(N, 'g ='); expect(perna[0].x1).toBeGreaterThan(eq.x1 + 3);
      const iguais = [um(N, '= 9 + 16').x0, eq.x1 - mede('=', 'c', 28).w, um(N, 'g² = 3² + 4²').x0 + mede('g² ', 'c', 28).w]; expect(Math.max(...iguais) - Math.min(...iguais), 'os sinais de igual um embaixo do outro').toBeLessThan(1);
    }
  });
  const setor = (H: number) => { const e = E(L.dur), { s, C: c } = C.palco(H, e); return { s, c }; };
  it('de onde vem o 2: a fatia é quase um triângulo, todas são iguais, e a soma das contas delas é a área do setor desenhado', () => {
    const n = C.FATIAS, cada = 216 / n, base = 2 * PI * C.R / n; expect(1 - Math.cos(cada / 2 * PI / 180), 'a base quase reta').toBeLessThan(0.02);
    expect(n * (base * C.G / 2)).toBeCloseTo(2 * PI * C.R * C.G / 2, 9); expect(2 * PI * C.R * C.G / 2).toBeCloseTo(PI * C.R * C.G, 9); expect(PI * C.R * C.G).toBeCloseTo(15 * PI, 9);
    for (const H of C.alturas) {
      const { s, c } = setor(H), Q = leQuadro(C.desenho(H)), raios = Q.tracos.filter((g) => g.c === 'f-ax' && Math.hypot(g.x1 - c[0], g.y1 - c[1]) < 0.2), ang = (g: Traco) => { const x = (Math.atan2(c[1] - g.y2, g.x2 - c[0]) * 180 / PI + 360) % 360; return x < 90 ? x + 360 : x; }, a = raios.map(ang).sort((x, y) => x - y); expect(a.length).toBe(n - 1);
      a.forEach((v, i) => expect(v, `${H}: fatia ${i}`).toBeCloseTo(162 + cada * (i + 1), 0)); for (const g of raios) expect(Math.hypot(g.x2 - c[0], g.y2 - c[1])).toBeGreaterThan(5 * s - 6);
      const lados = Q.tracos.filter((g) => g.c === 'f-arco').map(ang).sort((x, y) => x - y); expect(lados.length, 'os dois lados da fatia da vez').toBe(2); expect(lados[0]).toBeCloseTo(270 - cada / 2, 0); expect(lados[1]).toBeCloseTo(270 + cada / 2, 0);
      const luz = (t: number) => leQuadro(C.desenho(H, E(t))).areas.filter((x) => x.c === 'f-vez' && x.op === 1), uma = luz(L.M[5].fim - 0.1); expect(luz(L.dur).length, 'na figura pronta, nenhuma fatia mais acesa que as outras').toBe(0); expect(uma.length, 'na conta de uma fatia, só ela no máximo').toBe(1); for (const [u, v] of uma[0].pts) { expect(Math.abs(u - c[0]) * 2).toBeLessThan(5 * s * 2 * Math.sin(cada / 2 * PI / 180) + 1); expect(v).toBeGreaterThanOrEqual(c[1] - 0.1); }
      const A = Q.areas.filter((x) => x.c === 'f-tri' && Math.hypot(x.pts[0][0] - c[0], x.pts[0][1] - c[1]) < 0.2).reduce((x, b) => x + Math.abs(b.pts.reduce((k, [u, v], i) => { const [w, z] = b.pts[(i + 1) % b.pts.length]; return k + u * z - w * v; }, 0)) / 2, 0); expect(A / s ** 2 / (15 * PI), `${H}`).toBeCloseTo(1, 2);
      for (const t of todos(10, 4).concat(todos(10, 5), todos(10, 6), todos(10, 7))) { const q = leQuadro(C.desenho(H, E(t))), r = q.tracos.filter((g) => g.c === 'f-ax'); for (const m of q.nomes) for (const g of r) expect(corta(m, g), `${H}: uma fatia passa por "${m.s}"`).toBe(false); }
    }
  });
  it('a conta: base vezes g, sobre 2; depois a base vira 2πr no mesmo lugar, e só então = πrg', () => {
    ordem(5, ['base', '·', 'g', '2']); ordem(7, ['2πr', '= πrg']); for (const t of todos(10).filter((x) => x < L.M[6].ini)) expect(mao(leQuadro(C.desenho(360, E(t)))).some((n) => /π/.test(n.s)), '2πr só com "juntas"').toBe(false);
    for (const t of todos(60, 5).concat(todos(60, 6), todos(60, 7))) { const Q = leQuadro(C.desenho(360, E(t))), N = mao(Q), o = (s: string) => N.find((n) => n.s === s)?.op ?? 0, barra = Q.tracos.filter((g) => g.c === 'f-r' && g.y1 === g.y2 && Math.abs(g.x2 - g.x1) === 82); expect(barra.length ? barra[0].op : 0, 'a barra entra com o 2').toBe(o('2')); expect(Math.min(o('base'), o('2πr')), `${t.toFixed(2)} s: um em cima do outro`).toBe(0); if (o('2πr')) expect(o('g')).toBe(1); }
    const a = um(mao(leQuadro(C.desenho(360, E(L.M[5].fim - 0.1)))), 'base'), b = um(mao(leQuadro(C.desenho(360))), '2πr'); expect(b.y).toBe(a.y); expect(Math.abs(b.x0 + b.x1 - a.x0 - a.x1) / 2, '2πr no lugar da base').toBeLessThan(1);
    for (const n of [a, b]) expect(n.c, 'a base é um pedaço da borda: a mesma cor').toContain('t-cos'); expect(um(mao(leQuadro(C.desenho(360))), 'g').c).toContain('t-sen');
  });
  it('os dois 2 são riscados, só eles, antes de sair o πrg; e a base da fatia tem o nome embaixo dela só enquanto a conta é a da fatia', () => {
    const area = L.M[7].ini + L.M[7].trilhas.find((x) => x.nome === 'area')!.a, junta = L.M[6].ini + L.M[6].trilhas.find((x) => x.nome === 'junta')!.b;
    for (const H of C.alturas) for (const t of todos(20)) {
      const Q = leQuadro(C.desenho(H, E(t))), r = Q.tracos.filter((g) => /f-risca/.test(g.c)), b = Q.nomes.filter((n) => n.s === 'base' && !n.c.includes('f-mao')), onde = `${H}, ${t.toFixed(2)} s`;
      if (t < L.M[7].ini) expect(r.length, `${onde}: riscou cedo`).toBe(0); if (t >= area) expect(r.length, onde).toBe(2);
      if (r.length === 2 && t >= area) { const N = mao(Q), pi = um(N, '2πr'), d = um(N, '2'), dois = mede('2', 'c', 28).w; for (const [g, x0, x1, y] of [[r[0], pi.x0, pi.x0 + dois, pi.y], [r[1], d.x0, d.x1, d.y]] as [Traco, number, number, number][]) { expect((g.x1 + g.x2) / 2, `${onde}: o risco passa no 2`).toBeGreaterThan(x0); expect((g.x1 + g.x2) / 2).toBeLessThan(x1); expect(g.x2, 'e não chega ao π').toBeLessThan(x1 + 5); expect(Math.max(g.y1, g.y2)).toBeGreaterThan(y); expect(Math.min(g.y1, g.y2)).toBeLessThan(y - 16); } }
      if (H < 270 || t < L.M[4].ini || t > junta) expect(b.length, onde).toBe(0); else if (t > L.M[5].ini && t < L.M[6].ini) expect(b.length, onde).toBe(1);
      for (const n of b) { const { s, C: c } = C.palco(H, E(t)); expect((n.x0 + n.x1) / 2, 'no meio da fatia').toBeCloseTo(c[0], 0); expect(n.y0 - (c[1] + 5 * s), 'fora da borda').toBeGreaterThan(3); expect(n.c).toContain('t-cos'); }
    }
    expect(leQuadro(C.desenho(360, E(L.M[5].fim - 0.1))).nomes.filter((n) => n.s === 'base').length, 'na conta e embaixo da fatia').toBe(2);
  });
  it('enquanto está atrás da parede, o corte é tracejado, como toda linha escondida; aberto, é cheio', () => {
    const tr = (t: number) => (C.desenho(360, E(t)).match(/stroke-dasharray:9 [\d.]+/g) ?? []).map((x) => +x.split(' ')[1]), m = L.M[2], corte = m.ini + tri3('corte').b;
    expect(tr(corte)).toEqual([7]); expect(tr(m.ini + tri3('abre').b)).toEqual([]); expect(tr(L.dur)).toEqual([]);
    let ant = 7; for (const t of todos(60, 2).filter((x) => x > corte)) for (const v of tr(t)) { expect(v, `${t.toFixed(2)} s: o vão só fecha`).toBeLessThanOrEqual(ant); ant = v; }
  });
  it('a fração é empilhada: numerador em cima, barra no meio, 2 embaixo, no mesmo eixo; nunca na mesma linha', () => {
    for (const H of C.alturas) for (const [t, palavra] of [[L.M[5].fim - 0.1, 'base'], [L.dur, '2πr']] as [number, string][]) {
      const Q = leQuadro(C.desenho(H, E(t))), N = mao(Q), n = um(N, palavra), g = um(N, 'g'), d = um(N, '2'), b = Q.tracos.filter((r) => r.c === 'f-r' && r.y1 === r.y2 && Math.abs(r.x2 - r.x1) === 82); expect(b.length).toBe(1); const y = b[0].y1, eixo = (b[0].x1 + b[0].x2) / 2;
      expect(Math.max(n.y1, g.y1)).toBeLessThan(y - 1); expect(d.y0).toBeGreaterThan(y + 1); expect(Math.abs((n.x0 + g.x1) / 2 - eixo)).toBeLessThan(1.5); expect((d.x0 + d.x1) / 2).toBeCloseTo(eixo, 1); expect(b[0].x1).toBeLessThan(n.x0); expect(b[0].x2).toBeGreaterThan(g.x1);
      if (t < L.dur) continue; const z = um(N, '= πrg'), igual = mede('=', 'cf', 28); expect(z.x0 - b[0].x2).toBeGreaterThan(5); expect(Math.abs(z.y - (igual.sobe - igual.desce) / 2 - y), 'a barra na altura do sinal de igual').toBeLessThan(1.5); expect((z.y - 23) % 30, 'o resultado senta na pauta').toBe(0);
    }
    for (const t of todos(10)) for (const n of leQuadro(C.desenho(360, E(t))).nomes) expect(n.s).not.toMatch(/[/÷]/);
  });
  it('a conta da área tem folga de todos os lados, em todas as alturas', () => {
    for (const H of C.alturas) for (const t of todos(10, 5).concat(todos(10, 6), todos(10, 7))) {
      const Q = leQuadro(C.desenho(H, E(t))), N = mao(Q), F = H === 240 ? 5.5 : 8; for (const n of N) { // (nenhuma janela usa a de 240)
        expect(n.y0, `${H}: "${n.s}" em cima`).toBeGreaterThanOrEqual(6); expect(n.x0).toBeGreaterThanOrEqual(44); const c = { ...n, x0: n.x0 - F, x1: n.x1 + F, y0: n.y0 - F, y1: n.y1 + F };
        for (const g of Q.tracos) if (!(g.c === 'f-r' && g.y1 === g.y2 && Math.abs(g.x2 - g.x1) === 82) && !/f-risca/.test(g.c)) expect(corta(c, g), `${H}: "${n.s}" a menos de ${F} px de ${g.c}`).toBe(false);
        for (const o of Q.nomes) if (!o.c.includes('f-mao')) expect(o.x0 < c.x1 && o.x1 > c.x0 && o.y0 < c.y1 && o.y1 > c.y0, `${H}: "${n.s}" perto de "${o.s}"`).toBe(false);
      }
    }
  });
  it('a fatia acende com a frase dela, mais forte com "a área dela"; com "juntas", todas acendem por igual, e ficam assim', () => {
    const luz = (t: number, dx: number, dy: number) => { const e = E(t), { s, C: c } = C.palco(360, e); return Math.max(0, ...leQuadro(C.desenho(360, e)).areas.filter((a) => a.c === 'f-vez' && dentro(a, c[0] + dx * s, c[1] + dy * s)).map((a) => a.op)); }, fatia = (t: number) => luz(t, 0, 3), resto = (t: number) => luz(t, -2, 1.5);
    const p = L.M[4].ini + L.M[4].partes[1].a; expect(fatia(p)).toBe(0); expect(fatia(L.M[4].fim - 0.1)).toBe(0.5); expect(fatia(L.M[5].ini + 0.25)).toBe(1);
    for (const t of todos(30, 4).concat(todos(30, 5))) expect(resto(t), `${t.toFixed(2)} s: só uma fatia de cada vez`).toBe(0);
    for (const t of todos(30, 6).concat(todos(30, 7), L.dur)) if (t > L.M[6].ini + 0.25) { expect(resto(t), `${t.toFixed(2)} s`).toBe(0.6); expect(fatia(t), `${t.toFixed(2)} s: iguais`).toBe(0.6); }
  });
  it('"juntas": a base da fatia cresce, igual para os dois lados e sem sair da borda, até ser a borda inteira', () => {
    for (const H of C.alturas) { let antes = 0; for (const t of todos(30, 6)) { const e = E(t), { s, C: c } = C.palco(H, e), G = leQuadro(C.desenho(H, e)).tracos.filter((g) => g.c === 'f-cos' && g.e === 5); expect(G.length).toBeGreaterThan(0); const a = G.flatMap((g) => [[g.x1, g.y1], [g.x2, g.y2]]).map(([x, y]) => { expect(Math.abs(Math.hypot(x - c[0], y - c[1]) - 5 * s)).toBeLessThan(0.2); return (Math.atan2(c[1] - y, x - c[0]) * 180 / PI + 630) % 360 - 180; }), abre = Math.max(...a) - Math.min(...a); expect(Math.max(...a) + Math.min(...a)).toBeCloseTo(0, 0); expect(abre).toBeGreaterThanOrEqual(antes - 0.1); antes = abre; } expect(antes).toBeCloseTo(216, 0); }
  });
  it('a conta de Pitágoras sai inteira, de uma vez: nenhum termo some antes dos outros', () => {
    for (const t of todos(60, 2)) { const N = mao(leQuadro(C.desenho(360, E(t)))); if (t > L.M[2].ini + 0.25) expect(N.length, `${t.toFixed(2)} s`).toBe(0); else if (N.length) { expect(N.map((n) => n.s)).toEqual(expect.arrayContaining(['g² = 3² + 4²', '= 9 + 16', '= 25'])); expect(new Set(N.map((n) => n.op.toFixed(2))).size, `${t.toFixed(2)} s`).toBe(1); } }
  });
  it('nada na tela sem frase que explique: o ângulo da lateral fica só na folha da direita', () => { for (const t of todos(10)) expect(C.desenho(360, E(t))).not.toMatch(/°/); });
  it('sobra folga entre o desenho e a linha da frase, em toda altura e em todo quadro', () => {
    for (const H of C.alturas) for (const t of todos(10)) { const Q = leQuadro(C.desenho(H, E(t))), onde = `${H}, ${t.toFixed(2)} s`;
      expect(Math.max(...Q.tracos.filter((g) => g.op > 0.04).map((g) => Math.max(g.y1, g.y2) + (g.c === 'f-ax' ? 0 : g.e)), ...Q.pontos.map((p) => p.y + p.r)), `${onde}: traço`).toBeLessThanOrEqual(H - 5); expect(Math.max(0, ...Q.nomes.map((n) => n.y1)), `${onde}: nome`).toBeLessThanOrEqual(H - 15); }
  });
});

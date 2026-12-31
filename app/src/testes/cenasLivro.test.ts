/**
 * TODAS AS CENAS DO LIVRO ("a matemática que acontece"): percorre docs/revisao/mat/folhas/figuras e, em cada arquivo que
 * exporta `cena`, confere o que vale para todas: a frase na hora certa, o tempo de ler, nada parado demais, nada que pula,
 * nenhum nome em cima de outro, todo número saído da conta e o último quadro igual à figura pronta da página.
 * O que é só de uma cena fica em cena-<nome>.test.ts (ou em `provas`, no arquivo dela). As peças de leitura: quadro.ts.
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { batem, CHEIOS, corta, dentro, igualdades, leQuadro, linhasDe, mede, numerosDe, queixasDeImagem, salto, tapa, viagens, voa, atePar, type Nome, type Quadro } from './quadro';

const FIG = join(resolve(__dirname, '../../..'), 'docs/revisao/mat/folhas/figuras');
type Valores = Record<string, number>;
interface Trilha { nome: string; de: number; para: number; a: number; b: number; luz?: boolean; conta?: number }
interface Momento { k: number; fala: string; partes: { t: string; a: number; com?: string }[]; espera: number; dur: number; ini: number; fim: number; trilhas: Trilha[]; antes: Valores; depois: Valores }
interface Linha { M: Momento[]; dur: number; fim: Valores }
interface CenaLivro { cena: string; desc: string; alturas: number[]; linha: Linha; numeros: () => Record<string, number | string | number[]>; /** nomes de numeros() que a frase dá de saída (não são resultado) */ dados?: string[]; desenho: (H: number, E?: Valores) => string; /** as imagens que ela usa (ilustra.mjs) */ pecas?: string[]; rapido?: number; provas?: Record<string, () => void> }

const FIGURAS = import.meta.glob('../../../docs/revisao/mat/folhas/figuras/*.mjs'), abre = (f: string) => FIGURAS['../../../docs/revisao/mat/folhas/figuras/' + f]();
const T = await abre('tempo.mjs') as { LETRAS: number; CENA: number; GIRO: number; RESPIRO: number; RESPIRO_FIM: number; MOMENTOS: number[]; ACENDE: number; PARADA: number; TELA: number; estado: (L: Linha, t: number) => { k: number; fala: string; pedacos: { t: string; op: number }[]; E: Valores }; limpa: (s: string) => string };
const so = process.env.CENA; // CENA=M11.1-2 npx vitest run src/testes/cenasLivro.test.ts: só uma
const arqs = readdirSync(FIG).filter((f) => f.endsWith('.mjs') && (!so || f === so + '.mjs') && /^export const cena\b/m.test(readFileSync(join(FIG, f), 'utf-8')));
const CENAS: [string, CenaLivro][] = await Promise.all(arqs.map(async (f): Promise<[string, CenaLivro]> => [f.slice(0, -4), await abre(f) as CenaLivro]));

/** o número que viaja (viaja, de ferramentas.mjs) anda por cima dos traços, no quadradinho cheio dele, e sai de cima (e chega em cima) do mesmo número escrito */
const mesmo = (a: Nome, b: Nome) => (voa(a) && b.s.includes(a.s)) || (voa(b) && a.s.includes(b.s));
/** vizinhança de um número escrito: os dois jeitos de ler "− 6" */
const vale = (ok: Set<number>, vs: number[]) => vs.some((v) => ok.has(+v.toFixed(6)));
const quadros = (L: Linha, q: number) => Array.from({ length: Math.ceil(L.dur * q) + 1 }, (_, i) => Math.min(L.dur, i / q));
const s2 = (t: number) => t.toFixed(2) + ' s';
/** guarda só as primeiras reclamações, uma por assunto */
class Queixas { private m = new Map<string, string>(); diz(chave: string, frase: string) { if (!this.m.has(chave)) this.m.set(chave, frase); } get lista() { return [...this.m.values()].slice(0, 12); } }

it('existe ao menos uma cena, e o nome dela é o do arquivo', () => {
  expect(CENAS.length).toBeGreaterThan(0);
  for (const [n, C] of CENAS) expect(C.cena, n).toBe(n);
});

describe.each(CENAS)('%s', (_, C) => {
  const L = C.linha, est = (t: number) => T.estado(L, t), svg = (H: number, t: number) => C.desenho(H, est(t).E), H0 = Math.max(...C.alturas);
  /** o desenho sem o camaleão */ const camaleao = (C as unknown as { camaleao?: boolean }).camaleao, soCena = (t: number) => (C as unknown as { semBicho: (H: number, E: unknown) => string }).semBicho(H0, est(t).E);
  const sinal = (x: number[] | string | number) => (Array.isArray(x) ? x : typeof x === 'number' ? [x] : numerosDe(x).map((v) => v[0]));
  const lidos = new Map<string, Quadro>(), le = (H: number, t: number) => { const s = svg(H, t); let q = lidos.get(s); if (!q) { if (lidos.size > 400) lidos.clear(); q = leQuadro(s); lidos.set(s, q); } return q; };

  it('tamanho: de 4 a 8 momentos, até 50 s, frase de uma linha com até 38 letras; com o camaleão novo, até 10 momentos, 60 s e 10 palavras em duas linhas (Rodada 7)', () => {
    const conversa = (C as unknown as { camaleao?: boolean }).camaleao;
    expect(L.M.length).toBeGreaterThanOrEqual(T.MOMENTOS[0]); expect(L.M.length).toBeLessThanOrEqual(conversa ? 10 : T.MOMENTOS[1]);
    expect(L.dur).toBeLessThanOrEqual(conversa ? 60 : T.CENA);
    if (conversa) { for (const m of L.M) { const linhas = m.partes.map((p) => T.limpa(p.t).trim()).filter(Boolean); expect(linhas, m.fala).toHaveLength(2); expect(m.fala.split(/\s+/).length, `"${m.fala}"`).toBeLessThanOrEqual(10); for (const s of linhas) expect(s.length, `"${s}"`).toBeLessThanOrEqual(24); expect(m.fala).toMatch(/[.?!]$/); expect(m.fala, 'sem dois-pontos').not.toContain(':'); } return; }
    for (const m of L.M) {
      expect(m.fala.length, `"${m.fala}"`).toBeLessThanOrEqual(T.LETRAS);
      expect(m.fala, 'a frase termina com ponto').toMatch(/[.?!]$/);
      expect(mede(m.fala, m.partes.some((p) => p.t.includes('**') || p.t.includes('[')) ? 'fn' : 'f', 18).w, `"${m.fala}" não cabe na linha`).toBeLessThanOrEqual(430);
    }
  });
  it('os momentos se encostam: um começa onde o outro termina, no tempo e nos valores', () => {
    expect(L.M[0].ini).toBe(0); expect(L.M.at(-1)!.fim).toBe(L.dur);
    L.M.forEach((m, k) => { if (k) { expect(m.ini).toBe(L.M[k - 1].fim); expect(m.antes).toEqual(L.M[k - 1].depois); } expect(m.fim - m.ini).toBeCloseTo(m.dur, 6); expect(est(m.ini).E).toEqual(m.antes); });
    expect(est(L.dur).E).toEqual(L.fim);
  });
  it('a frase só existe no momento dela (240 vezes por segundo), e cada pedaço entra na hora da peça', () => {
    const q = new Queixas();
    for (const t of quadros(L, 240)) {
      const donos = L.M.filter((m, k) => t >= m.ini && (t < m.fim || k === L.M.length - 1)), e = est(t), m = donos[0];
      if (donos.length !== 1 || e.fala !== m.fala || L.M[e.k] !== m) q.diz('dono', `${s2(t)}: "${e.fala}"`);
      e.pedacos.forEach((p, i) => { const s = t - m.ini - m.partes[i].a; if ((p.op > 0) !== (s > 0) || (s >= T.ACENDE + 1e-9 && p.op !== 1)) q.diz('pedaço', `${s2(t)}: "${p.t}" com opacidade ${p.op}`); });
    }
    expect(q.lista).toEqual([]);
  });
  it('dá tempo de ler (13 letras por segundo), o movimento espera a leitura e o fim do momento fica parado 0,8 s', () => {
    for (const m of L.M) {
      expect(m.fala.length / m.dur, `"${m.fala}"`).toBeLessThanOrEqual(T.TELA + 1e-6);
      for (const x of m.trilhas) { if (camaleao && /^(vida|ox|oy|lx|ly|osso|cabeca|baixa|vira|recuo|pulo)$/.test(x.nome)) continue; /* o corpo do camaleão se mexe até o fim do momento; a conta, não */ if (!x.luz) expect(x.a, `${x.nome} sai antes da espera`).toBeGreaterThanOrEqual(m.espera - 1e-9); expect(x.b, `${x.nome} não deixa a parada`).toBeLessThanOrEqual(m.dur - T.PARADA + 1e-6); }
      // o camaleão nunca fica parado (dono, 31/12/2026: "Quero ele mais animado"): com ele, quem para é a conta e o desenho em volta
      const quieto = (t: number) => (camaleao ? soCena(t) : svg(H0, t)), parado = quieto(m.fim - T.PARADA + 0.005); for (const d of [0.6, 0.3, 0.01]) expect(quieto(m.fim - d) === parado, `"${m.fala}": mexe na parada`).toBe(true);
    }
  });
  it('ritmo (dono, 29/12): o que só se move é rápido, e a conta pronta fica parada na tela antes de outra coisa acontecer', () => {
    for (const m of L.M) for (const x of m.trilhas) if (!x.luz) {
      const comFrase = m.partes.some((p) => p.com === x.nome);
      if (!x.conta && !comFrase) expect(x.b - x.a, `"${m.fala}": ${x.nome} só se move`).toBeLessThanOrEqual(T.GIRO + 1e-6);
      if ((x.conta ?? 0) >= T.RESPIRO) { for (const y of m.trilhas) if (!y.luz && y.a > x.a + 1e-9) expect(y.a, `"${m.fala}": ${y.nome} anda antes de dar tempo de ler ${x.nome}`).toBeGreaterThanOrEqual(x.b + T.RESPIRO - 0.05); expect(m.dur - x.b, `"${m.fala}": ${x.nome} sai da tela sem dar tempo`).toBeGreaterThanOrEqual(T.RESPIRO_FIM - 0.01); }
    }
  });
  it('algo acende ou anda até 0,3 s de cada frase, e, fora o tempo de ler a conta, o desenho fica parado no máximo metade do tempo', () => {
    for (const m of L.M) expect(svg(H0, m.ini + 0.3) !== svg(H0, m.ini), `"${m.fala}": nada muda até 0,3 s`).toBe(true);
    const ts = quadros(L, 30); let parados = 0, total = 0; const lendo = (t: number) => L.M.some((m) => m.trilhas.some((x) => x.conta && t > m.ini + x.b && t <= m.ini + x.b + x.conta));
    for (let i = 1; i < ts.length; i++) if (!camaleao && !lendo(ts[i])) { total++; if (svg(H0, ts[i]) === svg(H0, ts[i - 1])) parados++; }
    expect(parados / Math.max(1, total), 'parte do tempo com o desenho parado').toBeLessThanOrEqual(0.5);
  });
  it('a frase dentro do desenho cresce quando a folha encolhe a figura: `nota(H, e, { z, extra })`, como a página chama (FiguraCena)', () => {
    const nota = (C as unknown as { nota?: (H: number, e: unknown, t: { z: number; extra: number }) => string }).nota; if (!nota) return;
    const maior = (z: number) => Math.max(...[...nota(Math.min(...C.alturas), T.estado(L, L.M[0].fim - 0.01), { z, extra: 0 }).matchAll(/<text[^>]*font-size:([\d.]+)px/g)].map((m) => +m[1]));
    expect(maior(0.776)).toBeGreaterThan(maior(1) * 1.1);
  });
  it('o último quadro é a figura pronta, em todas as alturas, e o mesmo instante dá sempre o mesmo desenho', () => {
    for (const H of C.alturas) { expect(H % 30).toBe(0); expect(svg(H, L.dur) === C.desenho(H), `altura ${H}`).toBe(true); const t = L.dur * 0.37, a = svg(H, t); svg(H, L.dur * 0.8); expect(svg(H, t) === a).toBe(true); }
  });
  it.each(C.alturas)('altura %i: nenhum nome encosta em outro, em traço cheio ou em ponto, nem sai do palco, em todos os quadros', (H) => {
    const q = new Queixas();
    for (const t of quadros(L, 30)) {
      const Q = le(H, t), N = Q.nomes.filter((n) => n.op > 0.04), G = Q.tracos.filter((x) => x.op >= 0.3 && CHEIOS.has(x.c)), B = Q.pontos.filter((p) => p.op >= 0.3);
      N.forEach((n, i) => {
        if (n.x0 < 40 || n.x1 > 632 || n.y0 < -2 || n.y1 > H + 2) q.diz('fora ' + n.s, `${s2(t)}: "${n.s}" sai do palco (${n.x0.toFixed(0)} a ${n.x1.toFixed(0)}, ${n.y0.toFixed(0)} a ${n.y1.toFixed(0)})`);
        for (const b of N.slice(i + 1)) if (batem(n, b) && !mesmo(n, b)) q.diz('nome ' + n.s + b.s, `${s2(t)}: "${n.s}" em cima de "${b.s}"`);
        if (n.op < 0.3) return;
        if (/ t-(?:cos|sen|p|l|f)\b/.test(' ' + n.c.join(' ')) && Q.areas.some((a) => a.op >= 0.5 && a.c.startsWith('f-vez') && dentro(a, (n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2))) q.diz('cor ' + n.s, `${s2(t)}: "${n.s}" colorido em cima da peça acesa não tem contraste (use a cor da tinta)`);
        const g = voa(n) ? undefined : G.find((x) => corta(n, x)); if (g) q.diz('traço ' + n.s, `${s2(t)}: um traço ${g.c} corta "${n.s}" em (${n.x.toFixed(0)}, ${n.y.toFixed(0)})`);
        if (B.some((p) => tapa(n, p))) q.diz('ponto ' + n.s, `${s2(t)}: "${n.s}" encosta em um ponto`);
      });
      for (const x of Q.tracos) if (x.op >= 0.3 && Math.min(x.x1, x.x2) < 24 || Math.max(x.x1, x.x2) > 640 || Math.min(x.y1, x.y2) < -2 || Math.max(x.y1, x.y2) > H + 2) q.diz('risco', `${s2(t)}: um traço ${x.c} sai do palco (${x.x1.toFixed(0)}, ${x.y1.toFixed(0)}) a (${x.x2.toFixed(0)}, ${x.y2.toFixed(0)})`);
    }
    expect(q.lista).toEqual([]);
  });
  it('nada pula: nome anda até 12 px por quadro (30 por segundo), peça até 9 (60 por segundo), e nada aparece ou some de uma vez', () => {
    const q = new Queixas();
    for (const H of [...new Set([H0, Math.min(...C.alturas)])]) {
      let a: Quadro | null = null, s0 = '';
      for (const t of quadros(L, 60)) {
        const s = svg(H, t); if (s === s0) continue; s0 = s; const b = le(H, t);
        if (a) for (const [x, y, que] of [[a, b, 'pula ou aparece de uma vez'], [b, a, 'some de uma vez']] as [Quadro, Quadro, string][]) { const r = salto(x, y); if (r.d > (C.rapido ?? 9)) q.diz(que + r.onde.split(' ')[0], `${H}, ${s2(t)}: ${r.onde} ${que} (${r.d === Infinity ? 'do nada' : r.d.toFixed(0) + ' px'})`); }
        a = b;
      }
      let ant: Nome[] | null = null;
      for (const t of quadros(L, 30)) {
        const N = le(H, t).nomes;
        if (ant) {
          const perto = (n: Nome, X: Nome[]) => X.filter((v) => v.s === n.s).sort((u, v) => Math.hypot(u.x - n.x, u.y - n.y) - Math.hypot(v.x - n.x, v.y - n.y) || Math.abs(u.op - n.op) - Math.abs(v.op - n.op))[0];
          for (const n of N) { if (voa(n) && atePar({ nomes: ant } as Quadro, [n.x, n.y], n.s) < 12) continue; if (voa(n) && ant.some((v) => v.s.includes(n.s) && Math.abs(v.y - n.y) < 12 && n.x > v.x0 - 2 && n.x < v.x1 + 2)) continue; /* saiu de dentro de um nome escrito ali */ if (ant.some((v) => v.s === n.s && Math.hypot(v.x - n.x, v.y - n.y) <= 12 && n.op - v.op <= 0.5)) continue; const v = perto(n, ant); if (!v) { if (n.op > 0.5) q.diz('surge ' + n.s, `${H}, ${s2(t)}: "${n.s}" aparece de uma vez`); } else if (n.op > 0.5 && (Math.hypot(v.x - n.x, v.y - n.y) > 12 || n.op - v.op > 0.5)) q.diz('pula ' + n.s, `${H}, ${s2(t)}: "${n.s}" pula ${Math.hypot(v.x - n.x, v.y - n.y).toFixed(0)} px ou acende de uma vez`); }
          for (const v of ant) if (v.op > 0.5 && !perto(v, N)) q.diz('some ' + v.s, `${H}, ${s2(t)}: "${v.s}" some de uma vez`);
        }
        ant = N;
      }
    }
    expect(q.lista).toEqual([]);
  });
  it('todo número escrito sai de numeros(), toda conta foi refeita, e o resultado aparece no desenho antes de aparecer na frase', () => {
    const N = C.numeros(), ok = new Set(Object.values(N).flatMap(sinal).map((v) => +v.toFixed(6))), dados = new Set((C.dados || []).flatMap((n) => { expect(N, `dados: ${n}`).toHaveProperty(n); return sinal(N[n]).map((v) => +v.toFixed(6)); }));
    const q = new Queixas(), textos = new Map<string, number>(); L.M.forEach((m) => textos.set(m.fala, m.ini));
    const noDesenho = (H: number, t: number) => new Set(le(H, t).nomes.filter((n) => n.op >= 0.495).flatMap((n) => numerosDe(n.s)).flat().map((v) => +v.toFixed(6)));
    for (const t of quadros(L, 30)) for (const s of linhasDe(le(H0, t).nomes.filter((n) => n.op > 0.04))) if (!textos.has(s)) textos.set(s, t);
    for (const [s, t] of textos) {
      const res = new Set<number>(); for (const [conta, escrito, certo] of igualdades(s)) { if (Math.abs(escrito - certo) > 1e-9) q.diz(conta, `${s2(t)}: ${conta}, e a conta dá ${certo}`); res.add(certo); }
      for (const v of numerosDe(s)) if (!vale(ok, v) && !vale(res, v)) q.diz(s, `${s2(t)}: o ${v[0]} de "${s}" não sai de numeros()`);
    }
    for (const m of L.M) for (const p of m.partes) for (const v of numerosDe(T.limpa(p.t))) {
      if (!vale(dados, v) && !vale(noDesenho(H0, m.ini + p.a + T.ACENDE), v)) q.diz(m.fala + v, `"${m.fala}": a frase diz ${v[0]} aos ${s2(m.ini + p.a)} e o desenho ainda não mostra`);
      if (!quadros(L, 10).some((t) => t >= m.ini && t <= m.fim && vale(noDesenho(H0, t), v))) q.diz('falta ' + m.fala + v, `"${m.fala}": o ${v[0]} não aparece no desenho neste momento`);
    }
    expect(q.lista).toEqual([]);
  });
  it.each([...new Set([H0, Math.min(...C.alturas)])])('altura %i: todo número que viaja sai de um número igual já escrito e chega onde ele fica escrito, sem pressa (dono, 30/12)', (H) => {
    const q = new Queixas();
    for (const v of viagens((t) => le(H, t), L.dur)) {
      const d = `o ${v.s} que sai aos ${s2(v.t0)}`; if (atePar(le(H, Math.max(0, v.t0 - 0.05)), v.de, v.s) > 6) q.diz('de' + d, `${d} não sai de um ${v.s} escrito`); if (atePar(le(H, Math.min(L.dur, v.t1 + 0.1)), v.ate, v.s) > 6) q.diz('ate' + d, `${d} não chega a um ${v.s} escrito`);
      const maoEm = (t: number, [x, y]: [number, number]) => le(H, t).nomes.some((n) => !voa(n) && n.c.includes('f-mao') && n.s.includes(v.s) && x > n.x0 - 6 && x < n.x1 + 6 && Math.abs(n.y - y) < 6);
      /* o resultado volta da conta para o número do eixo, que já estava lá (dono, 30/12, Rodada 3) */ if (maoEm(Math.max(0, v.t0 - 0.05), v.de) && !maoEm(Math.min(L.dur, v.t1 + 0.1), v.ate) && atePar(le(H, Math.max(0, v.t0 - 0.05)), v.ate, v.s) > 6) q.diz('ordem' + d, `${d} vai da conta para o desenho: o número tem de aparecer primeiro no desenho (dono, 30/12)`);
      if (v.t1 - v.t0 < 0.7) q.diz('pressa' + d, `${d} anda em ${(v.t1 - v.t0).toFixed(2)} s: ninguém acompanha`);
    }
    expect(q.lista).toEqual([]);
  });
  it('as imagens da cena: todas na lista `pecas`, com o arquivo no site e leves; nenhuma cobre nome, sai do palco, pula ou aparece de uma vez', () => {
    const usadas = new Set<string>(), PUB = join(resolve(__dirname, '../..'), 'public');
    for (const H of [...new Set([H0, Math.min(...C.alturas)])]) { const Qs = quadros(L, 60).map((t) => ({ t, Q: le(H, t) })); Qs.forEach(({ Q }) => Q.imagens.forEach((i) => usadas.add(i.src))); expect(queixasDeImagem(Qs, H, C.rapido), `altura ${H}`).toEqual([]); }
    expect([...usadas].sort()).toEqual((C.pecas || []).map((p) => `ilustracoes/cenas/${p}.webp`).sort());
    let soma = 0; for (const u of usadas) { const f = join(PUB, u); expect(existsSync(f), `falta o arquivo ${u}`).toBe(true); const k = statSync(f).size / 1024; soma += k; expect(k, `${u}: KB`).toBeLessThanOrEqual(150); } expect(soma, 'KB de imagem na cena').toBeLessThanOrEqual(700);
  });
  it('os quadros são leves (até 40 mil letras de SVG e poucos milésimos de segundo)', () => {
    const ts = quadros(L, 5), tempos = ts.map((t) => { const a = performance.now(), s = svg(H0, t); expect(s.length).toBeLessThan(40000); return performance.now() - a; }).sort((x, y) => x - y);
    expect(tempos[tempos.length >> 1], 'milésimos por quadro (mediana)').toBeLessThan(6);
  });
  for (const [nome, prova] of Object.entries(C.provas || {})) it(nome, prova);
});

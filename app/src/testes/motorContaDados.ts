// O que os testes do motor da resolução animada têm em comum: a leitura de todas as resoluções do site e a conferência
// "a linha é o texto dos dados". A conferência resolução por resolução é pesada (milhares de desenhos), por isso roda em
// partes iguais, uma por arquivo (`motorContaTodas1..4.test.ts`), que o vitest executa ao mesmo tempo. Cada resolução é
// conferida uma vez, em uma só parte (a de índice i fica na parte i % PARTES).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { junta, montaRoteiro, parecida, quadroEquivale, quadroNaConta, type Roteiro } from '../logica/motorConta';
import { ResolucaoAnimada, textoVisivel } from '../ui/ResolucaoAnimada';
import type { Resolucao } from '../dados/tipos';

/** em quantas partes a conferência de todas as resoluções é dividida (um arquivo de teste por parte) */
export const PARTES = 4;

// desenho no servidor (renderToStaticMarkup): o aviso do React sobre useLayoutEffect não interessa aqui
export function calaAvisoDoReact() {
  beforeAll(() => {
    const orig = console.error;
    vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => { if (!String(a[0]).includes('useLayoutEffect')) orig(...a); });
  });
}
export const DEST = join(__dirname, '..', '..', 'public', 'conteudo');
export const tem = existsSync(join(DEST, 'mat', 'res'));
export const ler = (p: string) => JSON.parse(readFileSync(p, 'utf-8'));

export type Item = { id: string; m: string; r: Resolucao };
export function todas(): Item[] {
  const out: Item[] = [];
  for (const m of ['mat', 'qui', 'bio', 'por', 'fis', 'his', 'geo', 'ing', 'fs']) {
    const dir = join(DEST, m, 'res');
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) for (const [id, r] of Object.entries<Resolucao>(ler(join(dir, f)))) out.push({ id, m, r });
  }
  const pv = join(DEST, 'provas');
  if (existsSync(pv)) for (const d of readdirSync(pv)) {
    const f = join(pv, d, 'prova.json');
    if (!existsSync(f)) continue;
    for (const q of ler(f).questoes || []) if (q.res) out.push({ id: `${d}#${q.n}`, m: q.materia, r: q.res });
  }
  return out;
}
/** sem espaço e sem o separador de itens (" | ", ";"), para comparar o texto dos dados com as linhas desenhadas */
const sem = (s: string) => s.replace(/[\s|;,]+/g, '');
/**
 * As linhas do roteiro são o texto dos dados (revisão 19/11, itens 6 e 8b): a conta de cada passo, quebrada só nos
 * separadores de itens, nada a mais nem a menos, na ordem; e as linhas do quadro: as que já estão na conta do passo
 * deixam lá a nota, as outras entram como linha, inteiras. Devolve o erro, ou null.
 */
export function confereLinhas(r: Resolucao, rt: Roteiro): string | null {
  const ps = r.passos || [];
  const q = (r.quadro || []).filter((x) => x.linha);
  const comConta = ps.some((p) => (p.conta || '').trim());
  // (passada 6 Y5) a linha do quadro com " | " sai um item por linha, como a conta dos passos
  // (passada 7 Z1) só quando todos os itens são relações; a lista de valores fica numa linha, com "; " no lugar do "|"
  const pedacos = (x: string) => {
    if (!/\s\|\s/.test(x)) return [x];
    // (passada 8 A3) os pedaços crus: `itensDaConta` já junta a lista de valores da conta
    const it = x.split(/\s+\|\s+/).map((y) => y.trim()).filter(Boolean);
    return it.every((y) => /[=≈≠→⇒<>≤≥∝↔⇔∈]|:\s/.test(y)) ? it : [it.join('; ')];
  };
  if (!comConta) {
    const esp = q.flatMap((x) => pedacos(x.linha));
    return JSON.stringify(rt.linhas.map((l) => l.texto)) === JSON.stringify(esp) ? null : 'quadro sem conta: linhas diferentes';
  }
  const qs = new Set(q.flatMap((x) => [x.linha, ...pedacos(x.linha)]));
  if (rt.passos.length !== ps.length) return 'número de passos';
  for (let k = 0; k < ps.length; k++) {
    const ls = rt.passos[k].linhas.map((l) => rt.linhas[l]);
    if (ls.some((L) => L.doQuadro && !qs.has(L.texto))) return `passo ${k + 1}: linha do quadro inventada`;
    const daConta = ls.filter((L) => !L.doQuadro);
    if (sem(daConta.map((L) => L.texto).join('')) !== sem(ps[k].conta || '')) return `passo ${k + 1}: a conta não bate`;
  }
  const textos = rt.linhas.map((l) => l.texto), notas = rt.linhas.map((l) => l.nota || '').join(' ');
  for (const x of q) {
    if (textos.includes(x.linha) || pedacos(x.linha).every((y) => textos.includes(y))) continue;
    // (passada 7 Z1) a lista de valores que já são resultados das contas não entra repetida: cada valor está numa linha
    const valores = x.linha.split(/\s+\|\s+/).map((y) => y.trim()).map((y, i) => (i ? y : y.replace(/^[^:]{1,30}:\s+/, '')).replace(/\s?(?:%|[A-Za-zµ]{1,5}(?:\/[A-Za-z]{1,5})?)$/, ''));
    const sao = /\s\|\s/.test(x.linha) && valores.every((v) => textos.some((t) => new RegExp(`(?<![\\d,])${v.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}(?![\\d]|,\\d)`).test(t)));
    // (passada 8 A1) a linha cujos pedaços crus já estão, cada um, numa linha da conta também não entra repetida
    const crus = x.linha.split(/\s+\|\s+/);
    const naConta = (ys: string[]) => ys.every((y) => textos.some((t) => quadroNaConta(t, y) || quadroEquivale(t, y)));
    // (passada 9 B2) a linha que diz o mesmo que uma a três linhas seguidas da conta, com outras palavras (passada 10 C1:
    // com a nota, "840/7 = 120 «média»" e "… → média 120")
    const parecidaEm = textos.some((_, i) => [1, 2, 3].some((g) => i + g <= textos.length && (parecida(textos.slice(i, i + g), x.linha, 0, false, x.nota || '') || parecida(textos.slice(i, i + g), x.linha, 2, true))));
    if (!sao && !naConta(pedacos(x.linha)) && !naConta(crus) && !parecidaEm
      && !textos.some((t) => quadroNaConta(t, x.linha) || quadroEquivale(t, x.linha))) return `quadro "${x.linha}" sumiu`;
    if (x.nota && !x.nota.split(/\s+\|\s+/).every((n) => notas.includes(n))) return `nota "${x.nota}" sumiu`;
  }
  return null;
}
/** registra a conferência das resoluções da parte `parte` (0 a `de` − 1) */
export function testaParte(parte: number, de = PARTES) {
  calaAvisoDoReact();
  describe.skipIf(!tem)(`todas as resoluções do site (parte ${parte + 1} de ${de})`, () => {
    const itens = todas().filter((_, i) => i % de === parte);
    it('o motor nunca produz uma linha diferente da linha final dos dados', () => {
      expect(itens.length).toBeGreaterThan(1000 / de);
      for (const { id, m, r } of itens) {
        const rt = montaRoteiro(r, m);
        expect(confereLinhas(r, rt), id).toBeNull();
        for (const L of rt.linhas) expect(junta(L.toks), id).toBe(L.texto);
        // cada termo que se move vem de um pedaço que existe e já foi escrito (linha de antes, ou antes na mesma linha)
        rt.linhas.forEach((L, l) => {
          for (const p of L.planos) {
            for (const [k, e] of Object.entries(p.entradas)) {
              const [i, pp] = k.split(':');
              expect(+i >= p.ini && +i < p.fim, id).toBe(true);
              expect(L.toks[+i], id).toBeTruthy();
              if (pp) expect(L.toks[+i].k, id).toBe('frac');
              for (const d of e.de) {
                expect(d.l < l || (d.l === l && d.i < p.ini), id).toBe(true);
                expect(rt.linhas[d.l].toks[d.i], id).toBeTruthy();
                if (d.p) expect(rt.linhas[d.l].toks[d.i].k, id).toBe('frac');
              }
            }
            for (const x of p.riscos) expect(x.l < l || (x.l === l && x.i < p.ini), id).toBe(true);
          }
        });
      }
    });
    it('desenhada, cada linha mostra exatamente o texto dos dados (estado final)', () => {
      const dp = new DOMParser();
      for (const { id, m, r } of itens) {
        const rt = montaRoteiro(r, m);
        if (!rt.passos.length) continue;
        const html = renderToStaticMarkup(createElement(ResolucaoAnimada, { r, materia: m }));
        const doc = dp.parseFromString(`<div>${html}</div>`, 'text/html');
        const ls = [...doc.querySelectorAll<HTMLElement>('[data-l]')];
        expect(ls.length, id).toBe(rt.linhas.length);
        // o que se lê (sem os desenhos aria-hidden: sinal à mão, número pequeno) é o texto dos dados
        ls.forEach((el) => {
          const c = el.cloneNode(true) as HTMLElement;
          c.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
          // (texto e processo saem com aspas curvas e ordinal certo, do mesmo tamanho; a conta à mão sai como nos dados)
          expect(c.textContent, id).toBe(textoVisivel(rt.linhas[Number(el.dataset.l)]));
        });
      }
    });
  });
}

/**
 * Busca do topo (revisão de 19/11/2026, casca 27 e 28): singular e plural casam ("função" acha "Funções afim e
 * quadrática") e a ordem é por relevância, com os conteúdos e temas antes dos flashcards.
 *
 * 30/12/2026: erro de grafia não zera mais a busca (logica/parecidas.ts), as palavrinhas do meio não travam ("área do
 * círculo" acha "área de círculo"), "segundo grau" acha "2º grau", e cada item pode ter outros nomes (`nomes`: "Era Vargas",
 * "MRU"), que só valem quando nenhum título responde. O índice é preparado uma vez (indiceDe): cada tecla só compara.
 */
import { norm } from './correcao';
import { existeNoVocabulario, montaVocabulario, parecidas, type Tolera, type Vocabulario } from './parecidas';

/** Raiz de uma palavra já normalizada. */
function raizDe(w: string): string {
  if (w.length <= 3) return w;
  if (/(oes|aes)$/.test(w)) return w.slice(0, -3) + 'ao';
  if (/ais$/.test(w)) return w.slice(0, -3) + 'al';
  if (/eis$/.test(w)) return w.slice(0, -3) + 'el';
  if (/[rz]es$/.test(w)) return w.slice(0, -2);
  if (/s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
  return w;
}
/** Raiz simples do português para casar singular e plural: funções → funcao, células → celula, animais → animal. */
export function raiz(palavra: string): string { return raizDe(norm(palavra)); }

const palavras = (t: string) => norm(t).split(' ').filter(Boolean);
const raizes = (t: string) => palavras(t).map(raizDe);

/** Ordem fixa dos tipos quando a relevância empata; os flashcards vêm sempre depois de matérias, temas e conteúdos. */
const PESO: Record<string, number> = { 'Páginas': 0, 'Matérias': 0, 'Temas': 1, 'Conteúdos': 2, 'Simulados': 3, 'Provas e faculdades': 4, 'Flashcards': 5 };

export interface ItemBusca { grupo: string; titulo: string; det: string; /** outros nomes pelos quais o item é achado; não aparecem na tela */ nomes?: readonly string[] }

interface Linha<T> { x: T; tit: string[]; det: string[]; nomes: string[][]; cartao: boolean; peso: number }
interface Indice<T> { linhas: Linha<T>[]; vocab: Vocabulario }

/** Separa os nomes numa normalização só (são milhares; uma chamada de `norm` por nome custava caro). */
const SEP = 'qqseparaqq';
const indices = new WeakMap<object, Indice<ItemBusca>>();
/** O índice pronto para comparar, feito uma vez por lista. */
export function indiceDe<T extends ItemBusca>(itens: readonly T[]): Indice<T> {
  const ja = indices.get(itens);
  if (ja) return ja as unknown as Indice<T>;
  const voc = new Set<string>();
  const linhas = itens.map((x): Linha<T> => {
    const nomes: string[][] = [];
    if (x.nomes?.length) {
      let atual: string[] = [];
      for (const w of palavras(x.nomes.join(` ${SEP} `))) { if (w === SEP) { if (atual.length) nomes.push(atual); atual = []; } else atual.push(raizDe(w)); }
      if (atual.length) nomes.push(atual);
    }
    const l = { x, tit: raizes(x.titulo), det: raizes(x.det), nomes, cartao: x.grupo === 'Flashcards', peso: PESO[x.grupo] ?? 6 };
    for (const ws of [l.tit, l.det, ...nomes]) for (const w of ws) voc.add(w);
    return l;
  });
  const ix = { linhas, vocab: montaVocabulario(voc) };
  indices.set(itens, ix as unknown as Indice<ItemBusca>);
  return ix;
}

/** palavrinhas que não decidem a busca; a última digitada fica (pode ser o começo de outra palavra) */
const LIGACAO = new Set(['a', 'o', 'e', 'as', 'os', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas', 'ao', 'aos', 'um', 'uma', 'com', 'por', 'para']);
const ORDEM: [RegExp, string][] = [[/^primeir[oa]$/, '1'], [/^segund[oa]$/, '2'], [/^terceir[oa]$/, '3']];

/** Uma palavra da busca: o começo a achar, outra escrita que vale o mesmo ("segundo" = "2") ou as palavras certas dela. */
interface Termo { p: string; outra?: (w: string) => boolean; so?: Set<string>; letras: number }
function termosDe(consulta: string): Termo[] {
  const ws = palavras(consulta);
  const uteis = ws.filter((w, i) => i === ws.length - 1 || !LIGACAO.has(w));
  return uteis.map((w) => {
    const t: Termo = { p: raizDe(w), letras: w.length };
    const o = ORDEM.find(([r]) => r.test(w));
    if (o) t.outra = (x) => x === o[1] || x === o[1] + 'a' || x === o[1] + 'o';
    const n = w.match(/^([123])[ao]?$/);
    if (n) { const r = ORDEM[Number(n[1]) - 1][0]; t.outra = (x) => r.test(x); }
    return t;
  });
}
const casa = (l: string[], t: Termo) => l.some((w) => (t.so ? t.so.has(w) : w.startsWith(t.p) || !!t.outra?.(w)));

/** Nota de uma linha (null: não casa; menor é melhor). `comNomes`: valem também os outros nomes, depois de tudo. */
function notaDe<T>(l: Linha<T>, ts: Termo[], comNomes: boolean): number | null {
  const fora = ts.filter((t) => !casa(l.tit, t));
  let s: number;
  if (!fora.length || fora.every((t) => casa(l.det, t))) {
    s = l.tit.length && casa([l.tit[0]], ts[0]) ? 0 : fora.length ? 20 : 10;
    // a palavra como foi escrita vem antes da equivalente: "primeiro" acha "Primeiro Reinado" e só depois "1ª lei de Mendel"
    if (ts.some((t) => t.outra && !casa(l.tit, { ...t, outra: undefined }) && !casa(l.det, { ...t, outra: undefined }))) s += 5;
  }
  else {
    if (!comNomes) return null;
    // as palavras têm de estar no mesmo nome (o resto pode vir do título): "era vargas" acha "Era Vargas"
    // melhor o nome igual ao que foi escrito; depois, o que ainda tem uma das palavras no título; depois, os primeiros da lista
    let melhor = Infinity;
    l.nomes.forEach((n, k) => {
      if (!fora.every((t) => casa(n, t) || casa(l.det, t))) return;
      const igual = n.length === ts.length && n.every((w, i) => (ts[i].so ? ts[i].so!.has(w) : w === ts[i].p));
      melhor = Math.min(melhor, (igual ? 40 : 50) + Math.min(k, 5) / 10);
    });
    if (melhor === Infinity) return null;
    s = melhor - (fora.length < ts.length ? 10 : 0);
  }
  return (l.cartao ? 100 : 0) + s + l.peso;
}

function acha<T>(ix: Indice<T>, ts: Termo[]): { x: T; n: number }[] {
  const passa = (comNomes: boolean) => {
    const out: { x: T; n: number }[] = [];
    for (const l of ix.linhas) { const n = notaDe(l, ts, comNomes); if (n !== null) out.push({ x: l.x, n }); }
    return out;
  };
  const r = passa(false);
  // os outros nomes entram só quando nenhum título (fora dos cartões) responde: o resultado direto não ganha companhia
  return r.some((y) => y.n < 100) ? r : passa(true);
}

/** As palavras da consulta que não existem no índice viram as mais parecidas que existem; null se alguma não tem nenhuma.
 *  `todas`: além das mais próximas, todas as que cabem na tolerância. */
function corrige<T>(ix: Indice<T>, ts: Termo[], todas: boolean, tolera?: Tolera): Termo[] | null {
  const out: Termo[] = [];
  for (const t of ts) {
    if (existeNoVocabulario(ix.vocab, t.p) || (t.outra && ix.vocab.ord.some(t.outra))) { out.push(t); continue; }
    const ps = parecidas(ix.vocab, t.p, t.letras).filter((x) => !tolera || tolera(t.p, x.w));
    if (!ps.length) return null;
    out.push({ ...t, so: new Set(ps.filter((x) => todas || x.custo === ps[0].custo).map((x) => x.w)) });
  }
  return out;
}

/** Resultados em ordem: cada grupo uma vez, na ordem do seu melhor resultado. */
export function ordenaBusca<T extends ItemBusca>(itens: readonly T[], consulta: string, { max = 40, tolera }: { max?: number; tolera?: Tolera } = {}): T[] {
  const ts = termosDe(consulta);
  if (!ts.length) return [];
  const ix = indiceDe(itens);
  let r = acha(ix, ts);
  // só sem nenhum resultado exato a grafia errada é tolerada
  if (!r.length) for (const todas of [false, true]) {
    const c = corrige(ix, ts, todas, tolera);
    if (!c?.some((t) => t.so)) break;
    r = acha(ix, c);
    if (r.length) break;
  }
  const ok = r.sort((a, b) => a.n - b.n).slice(0, max).map((y) => y.x);
  const grupos = new Map<string, T[]>();
  for (const x of ok) { const g = grupos.get(x.grupo); if (g) g.push(x); else grupos.set(x.grupo, [x]); }
  return [...grupos.values()].flat();
}

/** A palavra existe no índice (inteira ou como começo de outra)? A busca do livro de revisão pergunta antes de corrigir. */
export function existeNaBusca(itens: readonly ItemBusca[], palavra: string): boolean {
  return existeNoVocabulario(indiceDe(itens).vocab, raiz(palavra));
}

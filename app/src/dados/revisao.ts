/**
 * Revisão em slides (comandos 24 e 26 do dono): o conteúdo de docs/revisao/<m>/<TEMA>.json, levado para
 * public/conteudo/<m>/revisao/ por scripts/revisao.py (chamado pelo converte.py). Formato: docs/revisao/FORMATO.md.
 * Um tema novo ou uma matéria nova entram sem mudar o código: só o JSON novo.
 */
import { useEffect, useState } from 'react';
import type { CartaoTeoria, MateriaId } from './tipos';
import { MATERIAS_COM_CONTEUDO } from './conteudo';
import type { RevisaoGeral, TopicoGeral } from '../logica/revisaoGeral';
import type { FolhasTopico } from '../logica/folha';
import type { Licao } from '../logica/revisaoLivro';

const PREVIA = import.meta.env.VITE_PREVIA === '1';
const BASE = import.meta.env.BASE_URL + 'conteudo/';

export type TipoSlide = 'abertura' | 'conceito' | 'formula' | 'grafico' | 'exemplo' | 'pegadinha' | 'na_prova' | 'fixe';

export interface FotoSlide { url: string; arquivo: string; autor: string; licenca: string; por_que?: string; img?: string }

export interface VisualSlide {
  tipo: 'animacao' | 'esquema' | 'grafico' | 'foto';
  descricao?: string;
  movimento?: string[];
  foto?: FotoSlide;
  alt?: string;
}

export interface PassoSlide { faz: string; conta: string; mov?: string }

export interface Slide {
  tipo: TipoSlide;
  titulo: string;
  texto?: string;
  destaque?: string;
  formula?: string;
  legenda?: string[];
  passos?: PassoSlide[];
  visual?: VisualSlide;
  fonte?: string;
}

/** Revisão essencial (comando 33, docs/revisao/FORMATO-ESSENCIAL.md): termômetro → mapa → telas → questão → conexão. */
export interface TelaEssencial { sub: string; titulo: string; pontos: string[]; formula?: string; pegadinha?: string; visual?: VisualSlide }
export interface Essencial {
  termometro?: { sub: string; peso: 'alta' | 'media' | 'baixa'; provas?: string; como_cai?: string }[];
  mapa?: { centro: string; ramos: { sub: string; titulo: string; chave?: string; liga?: string[] }[] };
  telas: TelaEssencial[];
  questao_resolvida?: { enunciado: string; alternativas: string[]; gabarito: string; passos?: PassoSlide[]; por_que_erram?: string };
  conexao?: { materia: string; frase: string }[];
}

export interface TemaRevisao {
  essencial?: Essencial;
  id: string;
  nome: string;
  resumo?: string;
  formulas?: string[];
  erro?: string;
  cartoes?: CartaoTeoria[];
  slides: Record<string, Slide[]>;
  fontes?: { chave: string; paginas: string }[];
  pendencias?: string[];
  /** obra de onde vêm as fichas (as chaves "L1-F1-C02" são livro, frente e capítulo dela) */
  obra?: string;
}

/** Decisão do dono (09/11/2026): só Biologia, Química, Matemática e Física têm resolução e visual animados; as outras
 *  matérias ficam com texto (e imagem com crédito quando ajudar), como na correção da questão (ui/Resolucao.tsx). */
export const MATERIAS_ANIMADAS = new Set(['bio', 'qui', 'mat', 'fis']);

/** Resumo curto de um subtema (comando 35, docs/revisao/<m>/resumos.json): pontos, pegadinha e a imagem (ou a caixa
 *  tracejada com a descrição do que será ilustrado, até o dono enviar docs/imagens/<m>/<sub>.png). */
export interface ResumoSubtema { sub: string; titulo: string; pontos: string[]; pegadinha?: string; formula?: string; imagem?: { descricao?: string; img?: string } }

export interface IndiceRevisao { materia: MateriaId; obra?: string; temas: Record<string, { nome: string; subs: Record<string, number>; essencial?: number }>;
  /** conteúdos com resolução comentada publicada (res/<conteúdo>.json) */ res?: string[];
  /** há resumos por subtema (revisao/resumos.json) */ resumos?: boolean;
  /** revisão geral da matéria (comando 37, revisao/geral.json): número de tópicos, imagens do dono já convertidas e,
   *  em Filosofia e Sociologia, quantos tópicos em cada parte */
  geral?: { n: number; imagens?: number; partes?: Record<string, number> };
  /** revisão em livro: ids dos tópicos da revisão geral que já têm a lição completa (revisao/licoes/<id>.json) */
  licoes?: string[];
  /** revisão em livro: ids dos tópicos que têm a folha organizada (revisao/folhas/<id>.json) */
  folhas?: string[] }

const VAZIO: IndiceRevisao = { materia: 'fis', temas: {} };
const cacheIndice = new Map<MateriaId, Promise<IndiceRevisao>>();
const prontoIndice = new Map<MateriaId, IndiceRevisao>();
const cacheTema = new Map<string, Promise<TemaRevisao | null>>();

/** Índice das revisões da matéria (temas e conteúdos com slides). Matéria sem revisão: índice vazio. */
export function carregaIndiceRevisao(m: MateriaId): Promise<IndiceRevisao> {
  let p = cacheIndice.get(m);
  if (!p) {
    p = PREVIA
      ? Promise.resolve({ ...VAZIO, materia: m })
      : fetch(BASE + m + '/revisao/indice.json')
        .then((r) => (r.ok ? r.json() : { ...VAZIO, materia: m }))
        .catch(() => ({ ...VAZIO, materia: m }));
    p = p.then((x: IndiceRevisao) => { prontoIndice.set(m, x); return x; });
    cacheIndice.set(m, p);
  }
  return p;
}

export function carregaTemaRevisao(m: MateriaId, tema: string): Promise<TemaRevisao | null> {
  const k = m + '/' + tema;
  let p = cacheTema.get(k);
  if (!p) {
    p = PREVIA ? Promise.resolve(null) : fetch(BASE + m + '/revisao/' + tema + '.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
    cacheTema.set(k, p);
  }
  return p;
}

export function useIndiceRevisao(m: MateriaId | null | undefined): IndiceRevisao | null {
  const [x, setX] = useState<IndiceRevisao | null>(m ? prontoIndice.get(m) || null : null);
  useEffect(() => {
    if (!m) return;
    let vivo = true;
    carregaIndiceRevisao(m).then((i) => { if (vivo) setX(i); });
    return () => { vivo = false; };
  }, [m]);
  return x;
}

/** undefined = carregando; null = não existe */
export function useTemaRevisao(m: MateriaId, tema: string | undefined): TemaRevisao | null | undefined {
  const [x, setX] = useState<TemaRevisao | null | undefined>(undefined);
  useEffect(() => {
    setX(undefined);
    if (!tema) { setX(null); return; }
    let vivo = true;
    carregaTemaRevisao(m, tema).then((t) => { if (vivo) setX(t); });
    return () => { vivo = false; };
  }, [m, tema]);
  return x;
}

export function urlRevisao(m: MateriaId, caminho: string): string { return BASE + m + '/' + caminho; }

/** obras com prefixo na chave (Filosofia e Sociologia: "FIL-L1-F1-C01", "SOC-L1-F1-C03") */
const OBRA_PREFIXO: Record<string, string> = { FIL: 'PV Filosofia (Poliedro)', SOC: 'PV Sociologia (Poliedro)', ING: 'PV Língua Inglesa (Poliedro)', GEO: 'PV Geografia (Poliedro)', HIS: 'PV História (Poliedro)' };

const cacheResumos = new Map<MateriaId, Promise<Record<string, ResumoSubtema[]>>>();
/** Resumos da matéria, por subtema (só busca quando o índice diz que existem: nada de 404). */
export function carregaResumos(m: MateriaId): Promise<Record<string, ResumoSubtema[]>> {
  let p = cacheResumos.get(m);
  if (!p) {
    p = carregaIndiceRevisao(m).then((ind) => (ind.resumos && !PREVIA
      ? fetch(BASE + m + '/revisao/resumos.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
      : {}));
    cacheResumos.set(m, p);
  }
  return p;
}
export function useResumos(m: MateriaId | null | undefined): Record<string, ResumoSubtema[]> | null {
  const [x, setX] = useState<Record<string, ResumoSubtema[]> | null>(null);
  useEffect(() => {
    if (!m) return;
    let vivo = true;
    carregaResumos(m).then((r) => { if (vivo) setX(r); });
    return () => { vivo = false; };
  }, [m]);
  return x;
}

/**
 * "O que as provas cobram" e "Avisos e pegadinhas" são seções das nossas fichas de leitura, não do livro: o aluno não as encontra lá. Saem da
 * fonte à vista, com o "(data conferida)"; o livro, a página e a prova citada ficam (31/12/2026).
 */
const SECAO = '(?:O que as provas cobram|Avisos(?: e pegadinhas)?)';
const TIRA_SECAO: [RegExp, string][] = [
  [new RegExp(`\\(${SECAO}(?:\\s*(?:[:;,]|\\be)\\s*${SECAO})*(?: sobre [^()]*)?\\)`, 'gi'), ''],
  [new RegExp(`\\(${SECAO}\\s*(?:[:;,]|\\be)\\s*`, 'gi'), '('],
  [new RegExp(`\\s*(?:[;,]|\\be)\\s*${SECAO}(?=\\))`, 'gi'), ''],
  [new RegExp(`\\s*(?:,|\\be)?\\s+${SECAO}(?=\\s*(?:\\(|;|$))`, 'gi'), ''],
  [/\((?:datas?(?: e nomes)? )?conferid[oa]s?\)/gi, ''],
  [/\s+(?=;|$)/g, ''],
];
const semSecaoDaFicha = (fonte: string) => TIRA_SECAO.reduce((t, [r, por]) => t.replace(r, por), fonte);

/**
 * As fontes do slide, uma por item: separa no ";" que está fora de parênteses e de colchetes, e tira o que é anotação de quem produziu ("fonte externa:",
 * "fora do livro, conferido na lente A:", "sem base nas fichas", "o livro diz 38%"), que não é fonte.
 */
export function partesFonte(bruta: string): string[] {
  const fonte = semSecaoDaFicha(bruta);
  const partes: string[] = [];
  let nivel = 0, atual = '';
  for (const c of fonte) {
    if (c === '(' || c === '[') nivel++; else if (c === ')' || c === ']') nivel = Math.max(0, nivel - 1);
    if (c === ';' && !nivel) { partes.push(atual); atual = ''; } else atual += c;
  }
  // parêntese que ninguém fechou: vale o corte simples, para não juntar tudo numa fonte só
  const l = nivel ? fonte.split(';') : [...partes, atual];
  const NOTA = /^(?:fontes? externas?|externa|(?:conferid[oa]s? )?fora dos? livros?(?:,? conferid[oa]s?(?: na lente \w)?)?(?: \([^)]*\))?)\s*:\s*|^conferid[oa]s?(?: em|:)\s+/i;
  return l.map((x) => { const t = x.trim(), f = t.replace(NOTA, ''); return f === t ? t : f.charAt(0).toUpperCase() + f.slice(1); }).filter((x) => x && !/^(?:sem base n[ao]s .*|fontes? externas?|fora dos? livros?(?: \(ver pendências\))?|o (?:quadro do )?livro (?:diz|dá|fala|traz|imprime) .*|[^()]{0,40}\bconferid[oa]s? \(o livro [^)]*\)|'recursos' saiu .*)$/i.test(x));
}

/** "L1-F1-C02 p. 24" → "PV Física (Poliedro), livro 1, frente 1, cap. 2, p. 24"; "FIL-L1-F1-C01 p. 11" → "PV Filosofia
 *  (Poliedro), livro 1, ..." (chaves desconhecidas ficam como estão). A obra só entra na parte que tem a chave do livro: antes, "PV Filosofia
 *  (Poliedro)" saía na frente de Heidegger e do IBGE (31/12/2026). */
export function fonteLegivel(fonte: string, obra?: string): string {
  let usouPrefixo = false, temLivro = false;
  const t = fonte.replace(/\b(?:(FIL|SOC|ING|GEO|HIS)-)?L(\d+)-F(\d+)-C(\d+)\b/g, (_, pre, l, f, c) => {
    const base = `livro ${+l}, frente ${+f}, cap. ${+c}`;
    temLivro = true;
    if (pre && OBRA_PREFIXO[pre]) { usouPrefixo = true; return `${OBRA_PREFIXO[pre]}, ${base}`; }
    return base;
  }).replace(/(cap\. \d+) (p\.)/g, '$1, $2');
  return obra && temLivro && !usouPrefixo ? `${obra}, ${t}` : t;
}

/** Tira do texto do roteiro o código de cor ("laranja #F27700" → "laranja"): o aluno vê a cor, não o código. */
export function limpaRoteiro(t: string): string {
  return t.replace(/\s*\(?#[0-9A-Fa-f]{6}\)?/g, '').replace(/^\d+\.\s*/, '').replace(/\s+([,.;:])/g, '$1').trim();
}

const cacheGeral = new Map<MateriaId, Promise<RevisaoGeral | null>>();
/** Revisão geral da matéria (comando 37): só busca quando o índice diz que existe (nada de 404). */
export function carregaGeral(m: MateriaId): Promise<RevisaoGeral | null> {
  let p = cacheGeral.get(m);
  if (!p) {
    p = carregaIndiceRevisao(m).then((ind) => (ind.geral?.n && !PREVIA
      ? fetch(BASE + m + '/revisao/geral.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : null));
    cacheGeral.set(m, p);
  }
  return p;
}
/** undefined = carregando; null = a matéria ainda não tem revisão geral */
export function useGeral(m: MateriaId | null | undefined): RevisaoGeral | null | undefined {
  const [x, setX] = useState<RevisaoGeral | null | undefined>(undefined);
  useEffect(() => {
    setX(undefined);
    if (!m) { setX(null); return; }
    let vivo = true;
    carregaGeral(m).then((r) => { if (vivo) setX(r); });
    return () => { vivo = false; };
  }, [m]);
  return x;
}

/** Os tópicos da revisão geral de todas as matérias, para os termos de busca deles (telas/Busca.tsx). Só começa a baixar com
 *  `ativo`, e chega de uma vez (o índice da busca é refeito uma vez só). */
export function useTopicosGerais(ativo: boolean): Partial<Record<MateriaId, TopicoGeral[]>> | undefined {
  const [x, setX] = useState<Partial<Record<MateriaId, TopicoGeral[]>> | undefined>(undefined);
  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    Promise.all(MATERIAS_COM_CONTEUDO.map((m) => carregaGeral(m).then((g) => [m, g?.topicos || []] as const, () => [m, []] as const)))
      .then((l) => { if (vivo) setX(Object.fromEntries(l) as Partial<Record<MateriaId, TopicoGeral[]>>); });
    return () => { vivo = false; };
  }, [ativo]);
  return x;
}

const cacheLicao = new Map<string, Promise<Licao | null>>();
/** Lição completa de um tópico da revisão em livro (docs/revisao/FORMATO-LICAO.md): só busca quando o índice diz que
 *  existe (nada de 404). null = o tópico ainda não tem lição (o livro mostra o resumo da revisão geral). */
export function carregaLicao(m: MateriaId, id: string): Promise<Licao | null> {
  const k = m + '/' + id;
  let p = cacheLicao.get(k);
  if (!p) {
    p = carregaIndiceRevisao(m).then((ind) => (ind.licoes?.includes(id) && !PREVIA
      ? fetch(BASE + m + '/revisao/licoes/' + encodeURIComponent(id) + '.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : null));
    cacheLicao.set(k, p);
  }
  return p;
}
/** undefined = carregando; null = o tópico não tem lição */
export function useLicao(m: MateriaId | null | undefined, id: string | null | undefined): Licao | null | undefined {
  const [x, setX] = useState<{ k: string; l: Licao | null } | undefined>(undefined);
  const k = m && id ? m + '/' + id : '';
  useEffect(() => {
    if (!m || !id) return;
    let vivo = true;
    carregaLicao(m, id).then((l) => { if (vivo) setX({ k: m + '/' + id, l }); });
    return () => { vivo = false; };
  }, [m, id]);
  if (!k) return null;
  return x && x.k === k ? x.l : undefined;
}

const cacheFolhas = new Map<string, Promise<FolhasTopico | null>>();
/** As folhas de um tópico da revisão geral (docs/revisao/<m>/folhas/<id>.json; logica/folha.ts): só busca quando o índice
 *  diz que existem. null = o tópico ainda não tem folha. */
export function carregaFolhas(m: MateriaId, id: string): Promise<FolhasTopico | null> {
  const k = m + '/' + id;
  let p = cacheFolhas.get(k);
  if (!p) {
    p = carregaIndiceRevisao(m).then((ind) => (ind.folhas?.includes(id) && !PREVIA
      ? fetch(BASE + m + '/revisao/folhas/' + encodeURIComponent(id) + '.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : null));
    // sem internet na hora: não guarda a falha, para a próxima tentativa buscar de novo
    p.then((f) => { if (!f) cacheFolhas.delete(k); });
    cacheFolhas.set(k, p);
  }
  return p;
}
/** undefined = carregando; null = o tópico não tem folha */
export function useFolhas(m: MateriaId | null | undefined, id: string | null | undefined): FolhasTopico | null | undefined {
  const [x, setX] = useState<{ k: string; f: FolhasTopico | null } | undefined>(undefined);
  const k = m && id ? m + '/' + id : '';
  useEffect(() => {
    if (!m || !id) return;
    let vivo = true;
    carregaFolhas(m, id).then((f) => { if (vivo) setX({ k: m + '/' + id, f }); });
    return () => { vivo = false; };
  }, [m, id]);
  if (!k) return null;
  return x && x.k === k ? x.f : undefined;
}

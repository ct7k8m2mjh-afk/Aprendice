/**
 * "A MATÉRIA INTEIRA" (tabuleiro) da revisão em livro de Matemática: desenho aprovado pelo dono em 13/12/2026
 * (página de aprovação, `rev-mapa-materia`, escolha "Tabuleiro"; protótipo em
 * docs/revisao-site/atelie/revisao-livro/prototipo-tabuleiro/). Regras puras aqui (testadas em materiaInteira.test.ts):
 * - os capítulos do índice da revisão (os mesmos do sumário do livro, `agrupaPorCapitulo` de geral.json) entram nas
 *   6 áreas do tabuleiro, cada um exatamente uma vez; as áreas são só rótulo de interface, não conteúdo novo;
 * - o índice está na ordem de estudo e na mesma sequência das áreas e casas daqui (22/12/2026): o sumário, o "Próximo" do
 *   livro e o tabuleiro contam a mesma história; capítulos de nome quase igual podem virar uma casa só com `une`;
 * - o progresso vem do estado do aluno, sem campo novo: um tópico está estudado quando foi marcado como lido no resumo
 *   (EstadoMateria.geral) ou, se tem lição em passos, quando todas as paradas estão lidas (EstadoMateria.livro);
 * - "Você está aqui" = o capítulo do último tópico aberto no livro (ProgressoLivro.ult); sem histórico, o primeiro;
 * - a busca acha capítulos e tópicos sem diferenciar acento, por palavra inteira ou começo de palavra.
 */
import type { MateriaId } from '../dados/tipos';
import type { CaiuNasProvas, Capitulo, ProgressoGeral, RevisaoGeral, TopicoGeral } from './revisaoGeral';
import { estDaLicao, nrm, pontuaTopico, temTok, tokens, tokensCertos, vocabularioDosCapitulos, type ProgressoLivro } from './revisaoLivro';
import type { Tolera, Vocabulario } from './parecidas';

/* ============================================================ áreas (dado de interface) */

/** Uma casa do tabuleiro: o nome que aparece e, se for o caso, os outros nomes do índice que entram nela. */
export interface CasaDef { nome: string; une?: string[] }
export interface AreaDef { nome: string; casas: CasaDef[] }

/**
 * As 6 áreas de Matemática, na ordem do tabuleiro (no sentido do relógio a partir do canto de cima, à esquerda):
 * duas no lado de cima, uma à direita, duas embaixo e uma à esquerda. Os nomes são os do índice (docs/revisao/mat/geral.json).
 */
export const AREAS_MAT: readonly AreaDef[] = [
  { nome: 'Números e álgebra', casas: [{ nome: 'Conjuntos numéricos' }, { nome: 'Radiciação' }, { nome: 'Teoria dos conjuntos' }, { nome: 'Razão e proporção' }, { nome: 'Matemática financeira' }, { nome: 'Lógica e sistemas de numeração' }] },
  { nome: 'Funções', casas: [{ nome: 'Introdução às funções' }, { nome: 'Equações e sistemas' }, { nome: 'Funções' }, { nome: 'Exponenciais e logaritmos' }, { nome: 'Sequências numéricas' }] },
  { nome: 'Geometria plana e trigonometria', casas: [{ nome: 'Ângulos, Pitágoras e semelhança' }, { nome: 'Triângulos' }, { nome: 'Áreas e polígonos' }, { nome: 'Trigonometria' }, { nome: 'Razão de divisão de segmento' }, { nome: 'Isometrias' }] },
  { nome: 'Geometria espacial e analítica', casas: [{ nome: 'Geometria espacial' }, { nome: 'Geometria posicional e poliedros' }, { nome: 'Pirâmide regular e inscrições' }, { nome: 'Geometria analítica' }, { nome: 'Cônicas' }] },
  { nome: 'Contagem e estatística', casas: [{ nome: 'Análise combinatória' }, { nome: 'Fatorial e binômio de Newton' }, { nome: 'Probabilidade' }, { nome: 'Estatística' }] },
  { nome: 'Álgebra avançada', casas: [{ nome: 'Álgebra linear' }, { nome: 'Polinômios' }, { nome: 'Equações polinomiais' }, { nome: 'Números complexos' }] },
];

/** Matérias que têm "a matéria inteira" no livro, com as áreas de cada uma. */
export const AREAS_POR_MATERIA: Partial<Record<MateriaId, readonly AreaDef[]>> = { mat: AREAS_MAT };
export function areasDe(m: string | null | undefined): readonly AreaDef[] | null { return (m && AREAS_POR_MATERIA[m as MateriaId]) || null; }

export interface GrupoCasa { nome: string; capitulos: Capitulo[] }
export interface GrupoArea { nome: string; casas: GrupoCasa[] }
export interface Agrupamento {
  areas: GrupoArea[];
  /** capítulos do índice que a tabela de áreas não cita: entram na área do capítulo que vem antes deles no índice */
  semArea: string[];
  /** nomes da tabela de áreas que não estão no índice (casa vazia: não aparece) */
  foraDoIndice: string[];
}

/** Põe cada capítulo do índice na sua casa e na sua área (cada capítulo exatamente uma vez). */
export function agrupaEmAreas(caps: Capitulo[], defs: readonly AreaDef[]): Agrupamento {
  const porNome = new Map(caps.map((c) => [c.capitulo, c]));
  const usados = new Set<string>();
  const foraDoIndice: string[] = [];
  const areas: GrupoArea[] = defs.map((a) => ({
    nome: a.nome,
    casas: a.casas.map((d) => {
      const capitulos: Capitulo[] = [];
      for (const nm of [d.nome, ...(d.une || [])]) {
        const c = porNome.get(nm);
        if (!c) { foraDoIndice.push(nm); continue; }
        if (usados.has(nm)) continue;
        usados.add(nm); capitulos.push(c);
      }
      return { nome: d.nome, capitulos };
    }).filter((x) => x.capitulos.length > 0),
  }));
  // capítulo novo no índice, ainda sem área na tabela: fica numa casa própria, na área do capítulo anterior a ele
  const semArea: string[] = [];
  caps.forEach((c, i) => {
    if (usados.has(c.capitulo)) return;
    semArea.push(c.capitulo); usados.add(c.capitulo);
    let ai = areas.length - 1;
    for (let j = i - 1; j >= 0; j--) {
      const k = areas.findIndex((a) => a.casas.some((x) => x.capitulos.some((y) => y.capitulo === caps[j].capitulo)));
      if (k >= 0) { ai = k; break; }
    }
    if (ai >= 0) areas[ai].casas.push({ nome: c.capitulo, capitulos: [c] });
  });
  return { areas, semArea, foraDoIndice };
}

/* ============================================================ pouco tempo: o caminho curto */

/** quantas casas ficam acesas em "Tenho pouco tempo" */
export const CASAS_CURTAS = 10;
/**
 * Os capítulos que mais caem nas provas-alvo do aluno ("Tenho pouco tempo", Aprovo do dono de 28/12/2026). Cada prova pesa o
 * mesmo: soma a fatia do capítulo em cada uma. Sem prova-alvo com questões no banco, vale o Enem. Nulo = não há o que contar.
 * Os números nunca aparecem na tela.
 */
export function capitulosCurtos(caiu: CaiuNasProvas | undefined, provasAlvo: readonly string[], n = CASAS_CURTAS): Set<string> | null {
  if (!caiu) return null;
  const tem = provasAlvo.filter((p) => caiu.provas[p]), provas = tem.length ? tem : ['enem'].filter((p) => caiu.provas[p]);
  if (!provas.length) return null;
  const peso = caiu.caps.map((_, i) => provas.reduce((s, p) => s + caiu.provas[p][i] / caiu.provas[p].reduce((a, x) => a + x, 0), 0));
  // empate: o que vem antes na ordem de estudo
  return new Set(caiu.caps.map((c, i) => ({ c, i })).filter(({ i }) => peso[i] > 0).sort((a, b) => peso[b.i] - peso[a.i] || a.i - b.i).slice(0, n).map((x) => x.c));
}
/** Os capítulos do caminho curto, se o aluno o ligou nesta matéria (nulo = o livro inteiro). */
export function caminhoCurto(geral: Pick<RevisaoGeral, 'caiu'> | null | undefined, livro: ProgressoLivro | undefined, provasAlvo: readonly string[]): Set<string> | null {
  return livro?.curto?.on ? capitulosCurtos(geral?.caiu, provasAlvo) : null;
}

/* ============================================================ progresso */

export type EstadoCasa = 'novo' | 'meio' | 'ok';

export interface TopicoCasa { t: TopicoGeral; feito: boolean; comecado: boolean; aqui: boolean }
export interface CasaMateria {
  /** número da casa (1 a N, no sentido do relógio) */
  n: number; nome: string; area: AreaMateria; capitulos: string[];
  topicos: TopicoCasa[]; feitos: number; total: number; estado: EstadoCasa; atual: boolean;
}
export interface AreaMateria { n: number; nome: string; casas: CasaMateria[] }
export interface MateriaInteira {
  areas: AreaMateria[]; casas: CasaMateria[]; atual: CasaMateria | null;
  total: { casas: number; topicos: number; feitos: number; completos: number };
}

/** O que o aluno já fez em um tópico: estudado (lido, ou lição com todas as paradas lidas) e começado. Parada lida = a
 *  que tem estado salvo: 'ok' ou, do tempo em que o livro perguntava, 'dep' (R9, dono, 21/12/2026). */
export function progressoTopico(id: string, geral: ProgressoGeral | undefined, livro: ProgressoLivro | undefined, paradas?: readonly string[]): { feito: boolean; comecado: boolean } {
  const lido = !!geral?.[id]?.lido;
  const pl = livro?.t?.[id];
  let lidas = 0;
  if (paradas && paradas.length && pl?.est) {
    const zerado = pl.zerado || 0, est = estDaLicao(id, pl);
    for (const p of paradas) { const e = est[p]; if (e && (e.e === 'ok' || e.e === 'dep') && e.ts > zerado) lidas++; }
  }
  const licaoCompleta = !!paradas && paradas.length > 0 && lidas === paradas.length;
  const feito = lido || licaoCompleta;
  return { feito, comecado: feito || lidas > 0 };
}

export function estadoCasa(topicos: readonly { feito: boolean; comecado: boolean }[]): EstadoCasa {
  if (topicos.length && topicos.every((t) => t.feito)) return 'ok';
  return topicos.some((t) => t.comecado) ? 'meio' : 'novo';
}

export interface DadosAluno {
  geral?: ProgressoGeral;
  livro?: ProgressoLivro;
  /** ids das paradas de cada tópico com lição em passos */
  paradas?: Record<string, readonly string[]>;
  /** "Tenho pouco tempo": só estes capítulos (nulo = todos) */
  curto?: ReadonlySet<string> | null;
}

/** Monta o tabuleiro: casas numeradas, progresso de cada tópico e de cada casa, a casa atual e os totais. */
export function montaMateria(ag: Agrupamento, aluno: DadosAluno): MateriaInteira {
  const ult = aluno.livro?.ult?.id;
  const casas: CasaMateria[] = [];
  const areas: AreaMateria[] = ag.areas.map((a, ai) => {
    const area: AreaMateria = { n: ai + 1, nome: a.nome, casas: [] };
    for (const g of a.casas) {
      const topicos: TopicoCasa[] = g.capitulos.flatMap((c) => c.topicos).map((t) => ({ t, aqui: false, ...progressoTopico(t.id, aluno.geral, aluno.livro, aluno.paradas?.[t.id]) }));
      const feitos = topicos.filter((t) => t.feito).length;
      const casa: CasaMateria = { n: casas.length + 1, nome: g.nome, area, capitulos: g.capitulos.map((c) => c.capitulo), topicos, feitos, total: topicos.length, estado: estadoCasa(topicos), atual: false };
      area.casas.push(casa); casas.push(casa);
    }
    return area;
  });
  // sem livro aberto (só marcou "lido" no resumo, antes de o livro existir): a casa começada; senão a primeira por completar
  // com "Tenho pouco tempo", o caminho são só as casas acesas: se o aluno estava em outra, o peão vai até a primeira que falta
  const cam = aluno.curto ? casas.filter((c) => aluno.curto!.has(c.nome)) : casas;
  const atual = (ult && cam.find((c) => c.topicos.some((t) => t.t.id === ult))) || cam.find((c) => c.estado === 'meio') || cam.find((c) => c.estado !== 'ok') || cam[0] || casas[0] || null;
  if (atual) {
    atual.atual = true;
    for (const t of atual.topicos) t.aqui = t.t.id === ult;
  }
  return {
    areas, casas, atual,
    total: { casas: casas.length, topicos: casas.reduce((s, c) => s + c.total, 0), feitos: casas.reduce((s, c) => s + c.feitos, 0), completos: casas.filter((c) => c.estado === 'ok').length },
  };
}

/** Tópico que "Abrir capítulo" abre: o primeiro ainda não estudado (com todos estudados, o primeiro). */
export function topicoParaAbrir(c: CasaMateria): TopicoGeral | null {
  return (c.topicos.find((t) => !t.feito) || c.topicos[0])?.t || null;
}

/** Tópico que "Continuar" abre: o último aberto, se ainda não foi estudado; senão, o primeiro por estudar da casa atual em
 *  diante (e, no fim do caminho, desde o começo). */
export function topicoParaContinuar(mi: MateriaInteira, curto?: ReadonlySet<string> | null): TopicoGeral | null {
  const a = mi.atual;
  if (!a) return null;
  const aqui = a.topicos.find((t) => t.aqui);
  if (aqui && !aqui.feito) return aqui.t;
  // da casa atual em diante e, se for o caso, de volta ao começo
  const fila = [...mi.casas.slice(a.n - 1), ...mi.casas.slice(0, a.n - 1)].filter((c) => !curto || curto.has(c.nome)).flatMap((c) => c.topicos);
  return (fila.find((t) => !t.feito) || aqui || a.topicos[0])?.t || null;
}

/* ============================================================ o anel de casas */

export type LadoAnel = 'cima' | 'dir' | 'baixo' | 'esq';
export interface VagaAnel { col: number; lin: number; lado: LadoAnel }
export interface AnelTabuleiro { cols: number; lins: number; vagas: VagaAnel[] }

/**
 * O anel de casas do tabuleiro: todas as casas do mesmo tamanho, numa grade de `cols` x `lins`, contornando o centro no
 * sentido do relógio a partir do canto de cima, à esquerda. O anel tem 2 x (cols + lins) - 4 vagas: o menor que cabe
 * `n` casas, com cerca de 11 colunas para cada 6 linhas (a proporção da janela). Com 30 casas, 11 x 6, e nenhuma vaga
 * sobra. As vagas que sobrarem ficam no fim do caminho, sem casa.
 */
export function anelTabuleiro(n: number): AnelTabuleiro {
  const soma = Math.max(7, Math.ceil((Math.max(n, 1) + 4) / 2));
  const cols = Math.max(4, Math.min(soma - 3, Math.round(soma * 0.64))), lins = soma - cols;
  const vagas: VagaAnel[] = [];
  for (let c = 1; c <= cols; c++) vagas.push({ col: c, lin: 1, lado: 'cima' });
  for (let l = 2; l < lins; l++) vagas.push({ col: cols, lin: l, lado: 'dir' });
  for (let c = cols; c >= 1; c--) vagas.push({ col: c, lin: lins, lado: 'baixo' });
  for (let l = lins - 1; l >= 2; l--) vagas.push({ col: 1, lin: l, lado: 'esq' });
  return { cols, lins, vagas };
}

/** Casa de uma área para onde o foco vai quando o aluno escolhe a área: a atual, se estiver nela; senão a primeira
 *  ainda não completa; com tudo completo, a primeira. */
export function casaDaArea(a: AreaMateria): CasaMateria | null {
  return a.casas.find((c) => c.atual) || a.casas.find((c) => c.estado !== 'ok') || a.casas[0] || null;
}

/* ============================================================ textos */

const nTopicos = (n: number) => (n === 1 ? '1 tópico' : `${n} tópicos`);

/** A linha de estado de uma casa (carta do capítulo em foco e nome da casa para o leitor de tela). */
export function linhaEstado(c: CasaMateria): string {
  if (c.atual) return `Você está aqui. ${c.feitos} de ${nTopicos(c.total)} ${c.total === 1 ? 'estudado' : 'estudados'}.`;
  if (c.estado === 'ok') return `Completo: ${nTopicos(c.total)}.`;
  if (c.estado === 'meio') return `Começado: ${c.feitos} de ${nTopicos(c.total)}.`;
  return `Por fazer: ${nTopicos(c.total)}.`;
}

/* ============================================================ busca */

/** `pag` = página dupla achada (0 = abre do começo) */
export interface AchadoTopicoMateria { casa: CasaMateria; top: TopicoCasa; termo: string | null; peso: number; pag: number }
/** `ativa` = a consulta tem letras bastantes para filtrar o tabuleiro (mesmo sem nenhum achado) */
/** `toks` = as palavras buscadas, já com a grafia certa ("bascara" vira "bhaskara"), para marcar nos resultados */
export interface BuscaMateria { q: string; toks: string[]; ativa: boolean; casas: CasaMateria[]; topicos: AchadoTopicoMateria[]; conj: Set<number> }

/** As palavras do tabuleiro (casas, tópicos, páginas e termos de busca), uma vez por tabuleiro montado. */
const vocabularios = new WeakMap<MateriaInteira, Vocabulario>();
function vocabularioDe(mi: MateriaInteira): Vocabulario {
  let v = vocabularios.get(mi);
  if (!v) { v = vocabularioDosCapitulos(mi.casas.map((c) => ({ capitulo: c.nome, topicos: c.topicos.map((x) => x.t) }))); vocabularios.set(mi, v); }
  return v;
}

/** Mínimo de letras para buscar (uma letra só acenderia o tabuleiro inteiro). */
export const BUSCA_MIN = 2;

/**
 * Busca no tabuleiro: casas cujo nome tem todas as palavras e tópicos com todas as palavras no título ou nos termos de
 * busca do índice ou no título de uma página do tópico (que abre nela); sem acento e sem maiúscula, por palavra inteira ou começo de palavra ("seno" não acha "cosseno").
 * Palavra escrita errada vale pela mais parecida do livro (tokensCertos, 30/12/2026; `tolera`: a que está escrita certo, não).
 * Os tópicos achados pelo título vêm antes dos achados por um termo de busca. `conj` = casas a manter acesas.
 */
export function buscaMateria(mi: MateriaInteira, consulta: string, tolera?: Tolera): BuscaMateria {
  const q = consulta.trim();
  const out: BuscaMateria = { q, toks: [], ativa: false, casas: [], topicos: [], conj: new Set() };
  const toks = tokensCertos(tokens(q), [vocabularioDe(mi)], tolera);
  out.toks = toks;
  if (nrm(q).replace(/\s+/g, '').length < BUSCA_MIN || !toks.length) return out;
  out.ativa = true;
  const pontos = new Map<string, number>();
  for (const c of mi.casas) {
    const nm = nrm(c.nome);
    if (toks.every((k) => temTok(nm, k))) { out.casas.push(c); out.conj.add(c.n); }
    for (const top of c.topicos) {
      const x = pontuaTopico(top.t, toks);
      if (!x) continue;
      out.topicos.push({ casa: c, top, termo: x.vias[0] ?? null, peso: x.soTitulo ? 0 : 1, pag: x.pag });
      pontos.set(top.t.id, x.peso);
      out.conj.add(c.n);
    }
  }
  // pelo título vem antes; depois, quem combina melhor (a palavra inteira antes do começo de palavra)
  out.topicos.sort((a, b) => a.peso - b.peso || pontos.get(b.top.t.id)! - pontos.get(a.top.t.id)!);
  return out;
}

/** Endereço da matéria inteira no livro. */
export const rotaMateria = (m: MateriaId): string => `/m/${m}/geral/materia`;

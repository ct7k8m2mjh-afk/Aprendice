import { materiaDaArea, type ProvaCompleta, type QuestaoProva } from '../dados/provasCompletas';
import { materiaAtual, type MateriaId, type Questao } from '../dados/tipos';
import { nomeMateria } from '../dados/materias';
import { provaPorId } from '../dados/provas';
import type { ItemSimulado, SimuladoFeito } from '../estado/tipos';

export interface PlanoSimulado {
  sid: string;
  titulo: string;
  descricao: string;
  itens: ItemSimulado[];
  segPorQuestao: number;
  /** tempo total fixo (ENEM por dia: o tempo oficial do dia); sem ele, itens x segPorQuestao */
  limiteSeg?: number;
  /** de onde vem o tempo fixo, para a frase do cronômetro (ex.: "o tempo oficial do 1º dia") */
  tempoOficial?: string;
  /** título da página de configuração quando a parte escolhida muda o título do simulado (ex.: "ENEM 2024") */
  tituloBase?: string;
}

/** Tempo por questão: o da prova oficial (duração / número de questões); senão o do catálogo; senão 3 min. */
export function tempoPorQuestao(p: Pick<ProvaCompleta, 'duracao_horas' | 'total_oficial' | 'catalogoId'>): number {
  if (p.duracao_horas && p.total_oficial) return Math.round((p.duracao_horas * 3600) / p.total_oficial);
  const c = provaPorId(p.catalogoId);
  const h = c?.formato?.duracao_horas, n = c?.formato?.questoes_objetivas;
  if (typeof h === 'number' && n) return Math.round((h * 3600) / n);
  return 180;
}

/**
 * Tempo total do simulado de uma prova inteira (fora do ENEM, que tem o tempo oficial de cada dia). Com todas as questões
 * oficiais no ar, é a duração oficial da prova, inteira (antes, o arredondamento do tempo por questão tirava ou somava
 * alguns segundos: 70 questões em 5 h davam 4:59:50; revisão de 03/12/2026). Faltando questão (anulada, fora do ar), é o
 * número de questões no ar x o tempo oficial por questão.
 */
export function tempoTotalDaProva(p: Pick<ProvaCompleta, 'duracao_horas' | 'total_oficial' | 'catalogoId'>, nQuestoes: number): { seg: number; oficial: boolean } {
  if (p.duracao_horas && p.total_oficial && nQuestoes === p.total_oficial) return { seg: Math.round(p.duracao_horas * 3600), oficial: true };
  return { seg: nQuestoes * tempoPorQuestao(p), oficial: false };
}

/**
 * ENEM por dia (proposta 3, aprovada pelo dono em 02/12/2026): o simulado do ENEM pode ser o 1º dia (Linguagens e
 * Ciências Humanas), o 2º dia (Ciências da Natureza e Matemática) ou a prova inteira, cada um com o tempo oficial.
 * O 1º dia tem 5 h 30 (com a redação, que fica fora do simulado) e o 2º, 5 h.
 */
export type ParteEnem = 'd1' | 'd2' | 'inteira';
export const PARTES_ENEM: Record<ParteEnem, { dia: string; nome: string; seg: number; tempo: string; descricao: string; tempoOficial: string }> = {
  d1: { dia: '1º dia', nome: 'Linguagens e Humanas', seg: 5.5 * 3600, tempo: '5 h 30', tempoOficial: 'o tempo oficial do 1º dia',
    descricao: '1º dia do ENEM, na ordem original: Linguagens e Ciências Humanas.' },
  d2: { dia: '2º dia', nome: 'Natureza e Matemática', seg: 5 * 3600, tempo: '5 h', tempoOficial: 'o tempo oficial do 2º dia',
    descricao: '2º dia do ENEM, na ordem original: Ciências da Natureza e Matemática.' },
  inteira: { dia: 'Os dois dias', nome: 'Prova inteira', seg: 10.5 * 3600, tempo: '10 h 30', tempoOficial: 'o tempo oficial dos dois dias',
    descricao: 'Prova completa, na ordem original, com todas as matérias.' },
};
export const ORDEM_PARTES: ParteEnem[] = ['d1', 'd2', 'inteira'];
export function ehParteEnem(x: string | null | undefined): x is ParteEnem { return x === 'd1' || x === 'd2' || x === 'inteira'; }

/** A prova é dividida em dias (por enquanto só o ENEM). */
export function temPartes(p: Pick<ProvaCompleta, 'catalogoId'>): boolean { return p.catalogoId === 'enem'; }

const AREA_DIA: Record<string, 'd1' | 'd2'> = { 'Linguagens': 'd1', 'Ciências Humanas': 'd1', 'Ciências da Natureza': 'd2', 'Matemática': 'd2' };
const MATERIA_DIA: Partial<Record<MateriaId, 'd1' | 'd2'>> = { por: 'd1', ing: 'd1', his: 'd1', geo: 'd1', fs: 'd1', bio: 'd2', qui: 'd2', fis: 'd2', mat: 'd2' };
/** Dia da questão no ENEM: pela área impressa na prova (a do caderno: uma questão de Geografia em Ciências da Natureza
 *  é do 2º dia); sem área conhecida, pela matéria (Português, com literatura e artes, Inglês, História, Geografia,
 *  Filosofia e Sociologia no 1º; Biologia, Química, Física e Matemática no 2º); por fim, pelo caderno. */
export function diaDaQuestao(q: Pick<QuestaoProva, 'area' | 'materia' | 'caderno'>): 'd1' | 'd2' | null {
  const a = AREA_DIA[q.area];
  if (a) return a;
  const m = materiaAtual(q.materia) || materiaDaArea(q.area);
  if (m && MATERIA_DIA[m]) return MATERIA_DIA[m]!;
  const c = /^(d[12])-/.exec(q.caderno || '');
  return c ? (c[1] as 'd1' | 'd2') : null;
}

/** Simulado = a prova inteira, na ordem original, com todas as matérias. No ENEM, também um dia só (parte).
 *  A prova inteira mantém o sid de sempre ("prova:<id>"): simulados começados antes continuam; o dia leva ":d1"/":d2". */
export function planoDaProva(p: ProvaCompleta, parte: ParteEnem = 'inteira'): PlanoSimulado {
  const partes = temPartes(p);
  const pt = partes ? parte : 'inteira';
  const daParte = pt === 'inteira' ? p.questoes : p.questoes.filter((q) => diaDaQuestao(q) === pt);
  // questão sem gabarito (anulada) não entra: não tem como ser corrigida (revisão funcional de 15/12/2026); o tempo
  // continua o da prova inteira, com ela
  const qs = daParte.filter((q) => !!q.gab);
  const info = PARTES_ENEM[pt];
  const t = tempoTotalDaProva(p, daParte.length);
  const total = t.oficial ? t : { seg: qs.length * tempoPorQuestao(p), oficial: false };
  return {
    sid: 'prova:' + p.id + (pt === 'inteira' ? '' : ':' + pt),
    titulo: pt === 'inteira' ? p.titulo : `${p.titulo} · ${info.dia}`,
    descricao: info.descricao,
    itens: qs.map((q) => ({ id: q.id, p: p.id, a: q.area, m: materiaAtual(q.materia) || materiaDaArea(q.area) })),
    segPorQuestao: tempoPorQuestao(p),
    ...(partes ? { limiteSeg: info.seg, tempoOficial: info.tempoOficial, tituloBase: p.titulo } : total.oficial ? { limiteSeg: total.seg, tempoOficial: 'o tempo oficial da prova' } : {}),
  };
}

/** Quantidades oferecidas no simulado por conteúdo. */
export const QTDS_CONTEUDO = [10, 20, 30, 45] as const;

/**
 * Simulado por conteúdo (pedido do dono, 11/11/2026): só questões reais de prova dos conteúdos escolhidos, de uma
 * matéria. Divide a quantidade entre os conteúdos (rodízio), sorteia dentro de cada um, prefere as que o aluno ainda
 * não respondeu e põe em ordem do nível mais fácil ao mais difícil. Questões fora do ar (pendente), de outra matéria
 * fora das 9 (outraMateria; dono, 13/11/2026) e com gabarito do Aprendice (19/11/2026) não entram.
 */
/** Questão que entra no simulado por conteúdo: no ar, desta matéria, respondível e com gabarito OFICIAL (ou de resolução
 *  publicada). As de gabarito do Aprendice ficam fora, para o simulado dizer "gabarito oficial" sem mentir (princípio 2;
 *  revisão de 19/11/2026, casca 17). Usada no plano e na contagem da tela de escolha. */
export function entraNoSimuladoConteudo(q: Pick<Questao, 'pendente' | 'outraMateria' | 'anuladaAprendice' | 'indisponivel' | 'gabFonte'>): boolean {
  return !q.pendente && !q.outraMateria && !q.anuladaAprendice && !q.indisponivel && q.gabFonte !== 'aprendice';
}

export function planoDoConteudo(m: MateriaId, banco: Questao[], subs: string[], n: number, nomes: Record<string, string>,
  opc: { respondidas?: Set<string>; rnd?: () => number } = {}): PlanoSimulado {
  const rnd = opc.rnd || Math.random;
  const feitas = opc.respondidas || new Set<string>();
  const embaralha = <T,>(l: T[]) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ordem = [...new Set(subs)].sort();
  const filas = ordem.map((s) => {
    const l = banco.filter((q) => q.sub === s && entraNoSimuladoConteudo(q));
    // novas primeiro, cada grupo embaralhado
    return [...embaralha(l.filter((q) => !feitas.has(q.id))), ...embaralha(l.filter((q) => feitas.has(q.id)))];
  });
  const escolhidas: Questao[] = [];
  for (let k = 0; escolhidas.length < n && filas.some((f) => k < f.length); k++) {
    for (const f of filas) if (k < f.length && escolhidas.length < n) escolhidas.push(f[k]);
  }
  escolhidas.sort((a, b) => a.dif - b.dif);
  const nome = (s: string) => nomes[s] || s;
  return {
    // a quantidade entra no sid: outra quantidade dos mesmos conteúdos é outro simulado (revisão funcional de 15/12/2026;
    // os começados antes, sem ela, continuam: sidConteudoSemQtd)
    sid: `conteudo:${m}:${ordem.join(',')}:${n}`,
    titulo: ordem.length === 1 ? `Simulado de ${nome(ordem[0])}` : `Simulado de ${nomeMateria(m)}: ${ordem.length} conteúdos`,
    descricao: `Questões reais de prova ${ordem.length === 1 ? 'deste conteúdo' : 'dos conteúdos escolhidos'}, da mais fácil à mais difícil. Só questões com gabarito publicado (oficial ou de resolução reconhecida).`,
    // a = nome do conteúdo: o resultado separa os acertos por conteúdo
    itens: escolhidas.map((q) => ({ m, id: q.id, a: nome(q.sub) })),
    segPorQuestao: 180,
  };
}

/** sid de um simulado por conteúdo começado antes de 15/12/2026 (sem a quantidade no fim); null nos outros */
export function sidConteudoSemQtd(sid: string): string | null {
  return sid.startsWith('conteudo:') && /:\d+$/.test(sid) ? sid.replace(/:\d+$/, '') : null;
}

/** Classe de cor do simulado: o por conteúdo leva a cor da matéria (montar e resultado, dono 23/11/2026);
 *  o de prova inteira, várias matérias, fica neutro (''). */
export function classeCorSimulado(sid: string): string {
  const m = /^conteudo:([a-z]+)/.exec(sid);
  return m ? ` m-${m[1]}` : '';
}

/** Marca do sid de um simulado "Refazer erradas": `<sid de origem>|refazer:<ts do resultado>`. */
export const REFAZER = '|refazer:';
export const PREFIXO_REFAZER = 'Refazer erradas · ';

/** Título na barra da prova (proposta "simulados-2-titulo-barra", Sim do dono em 07/12/2026): o simulado de um conteúdo
 *  só leva "Simulado de " + o nome inteiro do conteúdo (até ~100 letras), que não cabia em 2 linhas e saía cortado; na
 *  barra ele vira "Simulado de <matéria>: 1 conteúdo", no formato do de vários conteúdos. O nome completo continua no
 *  topo de cada questão, na configuração, no resultado e no histórico. Os outros simulados ficam com o título de sempre. */
export function tituloDaBarra(s: { sid: string; titulo: string }): string {
  const base = s.sid.split(REFAZER)[0];
  if (!base.startsWith('conteudo:')) return s.titulo;
  const [, m, subs] = base.split(':');
  if (!m || !subs || subs.split(',').length !== 1) return s.titulo;
  const curto = `Simulado de ${nomeMateria(m as MateriaId)}: 1 conteúdo`;
  return s.titulo.startsWith(PREFIXO_REFAZER) ? PREFIXO_REFAZER + curto : curto;
}

/**
 * "Refazer erradas" (proposta 2 aprovada pelo dono, 02/12/2026): um simulado novo só com as questões que o aluno errou ou
 * deixou em branco num simulado entregue, na mesma ordem. O sid guarda o de origem (a cor da matéria e o "Por conteúdo"
 * do resultado continuam valendo) mais o momento do resultado, para não se confundir com o simulado original nem com a
 * prova inteira já feita. Refazer de um refazer volta ao sid e ao título de origem, sem acumular.
 */
export function planoRefazer(f: Pick<SimuladoFeito, 'sid' | 'titulo' | 'ts' | 'itens'>, segPorQuestao: number): PlanoSimulado {
  const itens: ItemSimulado[] = f.itens.filter((x) => !x.ok).map(({ m, id, p, a }) => ({ ...(m ? { m } : {}), id, ...(p ? { p } : {}), ...(a ? { a } : {}) }));
  const base = f.titulo.startsWith(PREFIXO_REFAZER) ? f.titulo.slice(PREFIXO_REFAZER.length) : f.titulo;
  return {
    sid: f.sid.split(REFAZER)[0] + REFAZER + f.ts,
    titulo: PREFIXO_REFAZER + base,
    descricao: itens.length === 1
      ? 'A questão que você errou ou deixou em branco neste simulado.'
      : `As ${itens.length} questões que você errou ou deixou em branco neste simulado, na mesma ordem.`,
    itens,
    segPorQuestao,
  };
}

/** Casa da folha de respostas e do gabarito do simulado da prova inteira (dono, 16/12/2026: "o usuário não irá abrir
 *  [as anuladas], apenas irá aparecer no gabarito ou no número de questões que será feita durante os simulados como
 *  questão anulada, representada por um pequeno texto no lugar do número da questão: Anulada"). `pos` é o número que a
 *  casa mostra: na prova (inteira ou um dia do ENEM), o oficial (campo n do prova.json), que é o do caderno e o do print
 *  (o 2º dia do ENEM vai de 91 a 180; 30/12/2026); nos outros simulados, a ordem (1, 2, …). `i` é o índice do item. */
export type CasaFolha = { anulada: true; pos: number } | { anulada: false; pos: number; i: number };

/** Números na prova das questões anuladas (pela banca: sem gabarito ou em fora.anuladas; pelo Aprendice: em
 *  fora.anuladas_aprendice). Nunca entram no simulado; só ocupam o lugar delas na folha. */
export function anuladasDaProva(p: Pick<ProvaCompleta, 'questoes' | 'fora'>): number[] {
  const ns = new Set<number>(p.questoes.filter((q) => !q.gab).map((q) => q.n));
  for (const n of [...(p.fora?.anuladas || []), ...(p.fora?.anuladas_aprendice || [])]) ns.add(n);
  return [...ns].sort((a, b) => a - b);
}

/** Folha com as anuladas no lugar delas, pela ordem da prova. Simulado por conteúdo (sem prova) ou item sem número na
 *  prova: a folha fica como antes, só com os itens. Num dia do ENEM (sid com ":d1"/":d2") só entram as anuladas entre a
 *  primeira e a última questão do dia. */
export function casasDaFolha(itens: { id: string }[], p: Pick<ProvaCompleta, 'questoes' | 'fora'> | null | undefined, sid = ''): CasaFolha[] {
  // "Refazer erradas" é um simulado curto à parte: conta de 1 até o número de questões dele, sem as anuladas da prova
  // (30/12/2026: seis questões apareciam como "1 de 7")
  if (sid.includes(REFAZER)) return itens.map((_, i) => ({ anulada: false, pos: i + 1, i }));
  const nDe = new Map((p?.questoes || []).map((q) => [q.id, q.n]));
  const ns = itens.map((x) => nDe.get(x.id));
  if (!p || ns.some((n) => n === undefined)) return itens.map((_, i) => ({ anulada: false, pos: i + 1, i }));
  let anul = anuladasDaProva(p);
  if (/:d[12]$/.test(sid) && ns.length) {
    const lo = Math.min(...(ns as number[])), hi = Math.max(...(ns as number[]));
    anul = anul.filter((n) => n > lo && n < hi);
  }
  const out: CasaFolha[] = [];
  let k = 0;
  ns.forEach((n, i) => {
    while (k < anul.length && anul[k] < (n as number)) out.push({ anulada: true, pos: anul[k++] });
    out.push({ anulada: false, pos: n as number, i });
  });
  while (k < anul.length) out.push({ anulada: true, pos: anul[k++] });
  return out;
}

/** O "de N" do contador: o último número da folha ("Questão 91 de 180" no 2º dia do ENEM). */
export function ultimoDaFolha(casas: CasaFolha[]): number { return casas.length ? casas[casas.length - 1].pos : 0; }

/** Quanto do simulado o item i representa na barra (0 a 1): o lugar dele na folha, não o número oficial. */
export function andamentoNaFolha(casas: CasaFolha[], i: number): number {
  const k = casas.findIndex((x) => !x.anulada && x.i === i);
  return casas.length ? (k + 1) / casas.length : 0;
}

/** Número que o item i mostra no simulado (cabeçalho, folha, gabarito). */
export function posDoItem(casas: CasaFolha[], i: number): number {
  const c = casas.find((x) => !x.anulada && x.i === i);
  return c ? c.pos : i + 1;
}

/**
 * Provas: o catálogo nacional (pesquisa com fonte, app/conteudo-fonte/catalogo-vestibulares.json)
 * cruzado com as questões que já existem no banco.
 */
import catalogoBruto from '../../conteudo-fonte/catalogo-vestibulares.json';
import type { MateriaId, Questao } from './tipos';
import type { MateriaCarregada } from './conteudo';

export interface ProvaCatalogo {
  id: string;
  instituicao: string;
  sigla: string | null;
  prova: string;
  banca: string | null;
  uf: string | null;
  cidade: string | null;
  regiao: string;
  rede: 'publica' | 'privada' | null;
  ingresso: string[];
  formato: {
    fases?: number | null; questoes_objetivas?: number | null; discursivas?: string | number | null;
    duracao_horas?: number | string | null; dias?: number | null; materias?: string[] | null; observacao?: string | null;
  } | null;
  site: string | null;
  provas_anteriores: string | null;
  fontes: string[];
  verificado: boolean;
  a_verificar: string[];
}

/** O ENEM tem um nome só no site inteiro, "ENEM" (banca e sigla "Inep", como nas questões e nos simulados; revisão de 20/11/2026, casca N13; 21/11, casca N6)
 *  (revisão de 19/11/2026, casca 13). */
/** Duração escrita como o aluno lê: 5 → "5 h", 4.5 → "4 h 30", "5,5 (1º dia) / 5 (2º dia)" → "5 h 30 (1º dia) e 5 h (2º dia)". */
export function duracaoEscrita(v: number | string | null | undefined): string | null {
  if (!v) return null;
  const horas = (x: number) => { const m = Math.round(x * 60); return m % 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m / 60} h`; };
  if (typeof v === 'number') return horas(v);
  return v.split(' / ').map((x) => x.replace(/^(\d+(?:[.,]\d+)?)(?=\s|$)/, (n) => horas(Number(n.replace(',', '.'))))).join(' e ');
}

export const CATALOGO: ProvaCatalogo[] = (catalogoBruto as { provas: ProvaCatalogo[] }).provas
  .map((p) => (p.id === 'enem' ? { ...p, prova: 'ENEM', sigla: 'Inep', banca: 'Inep' } : p));
/** Regiões de prática (pedido do dono, 09/11/2026): São Paulo separado do Sudeste. Ids e regras em logica/regiao.ts. */
export { REGIOES_PRATICA as REGIOES } from '../logica/regiao';

/** Nome da escola no banco -> id do catálogo. */
const ESCOLA_PARA_ID: Record<string, string> = {
  'Fuvest': 'fuvest', 'Unesp': 'unesp', 'Santa Casa (FCMSCSP)': 'santacasa', 'Albert Einstein': 'einstein',
  'São Camilo': 'saocamilo', 'Famema': 'famema', 'FMJ (Jundiaí)': 'fmj', 'ENEM': 'enem', 'Enem': 'enem',
};

export function idDaEscola(escola: string): string | null { return ESCOLA_PARA_ID[escola] || null; }

export function provaPorId(id: string): ProvaCatalogo | undefined { return CATALOGO.find((p) => p.id === id); }
/** Nome curto da prova, para título e frase: "ENEM", "Fuvest". */
export function nomeProva(id: string | null | undefined): string {
  if (id === 'enem') return 'ENEM';
  const p = CATALOGO.find((x) => x.id === id);
  if (!p) return id || '';
  const curto = p.prova.replace(/^Vestibular /, '');
  return curto.length <= 30 || !p.sigla ? curto : p.sigla;
}

/** Escolas que são listas públicas de exercícios (não são provas). */
export const LISTAS = new Set(['Brasil Escola', 'Mundo Educação']);

/** Uma edição de prova presente no banco (instituição + ano + fase), com as questões de todas as matérias. */
export interface Edicao {
  chave: string;
  escola: string;
  catalogoId: string | null;
  ano: string;
  fase: string;
  itens: { m: MateriaId; q: Questao }[];
  porMateria: Partial<Record<MateriaId, number>>;
  /** número de questões objetivas da prova oficial (catálogo), quando conhecido */
  oficiais: number | null;
  /** prova inteira no banco: todas as questões oficiais, de todas as matérias (só essas viram simulado) */
  completa: boolean;
}

export function edicoes(materias: MateriaCarregada[]): Edicao[] {
  const mapa = new Map<string, Edicao>();
  for (const mc of materias) {
    for (const q of mc.banco) {
      if (q.origem !== 'prova' || LISTAS.has(q.escola)) continue;
      const fase = q.fase || '';
      const chave = [q.escola, q.ano, fase].join('|');
      let e = mapa.get(chave);
      if (!e) { e = { chave, escola: q.escola, catalogoId: idDaEscola(q.escola), ano: q.ano, fase, itens: [], porMateria: {}, oficiais: null, completa: false }; mapa.set(chave, e); }
      e.itens.push({ m: mc.id, q });
      e.porMateria[mc.id] = (e.porMateria[mc.id] || 0) + 1;
    }
  }
  for (const e of mapa.values()) {
    e.itens.sort((a, b) => (parseInt(a.q.n, 10) || 999) - (parseInt(b.q.n, 10) || 999));
    e.oficiais = (e.catalogoId && provaPorId(e.catalogoId)?.formato?.questoes_objetivas) || null;
    e.completa = !!e.oficiais && new Set(e.itens.map((x) => x.q.n)).size >= e.oficiais;
  }
  return [...mapa.values()].sort((a, b) => b.ano.localeCompare(a.ano) || b.itens.length - a.itens.length);
}

export function nomeEdicao(e: Pick<Edicao, 'escola' | 'ano' | 'fase'>): string {
  return [e.escola, e.ano, e.fase].filter(Boolean).join(' · ');
}

/**
 * Provas completas já baixadas da fonte oficial (caderno + gabarito), em recorte e conferência.
 * Viram simulado quando todas as questões entram no banco. Fonte: fabrica_saida/ingestao/<prova>/manifesto.json.
 * O motivo é o texto que o aluno lê (revisão de 19/11/2026, casca 16; aprovado pelo dono em 20/11): frase com
 * inicial maiúscula, sem termo de produção ("caderno a baixar", "formato Cebraspe").
 */
export const PROVAS_EM_PREPARO: { catalogoId: string; titulo: string; motivo: string }[] = [
  { catalogoId: 'unb', titulo: 'UnB PAS 3 2020 a 2026', motivo: 'Formato de certo ou errado: o simulado está sendo adaptado para esse tipo de item.' },
  { catalogoId: 'uem', titulo: 'UEM 2020 a 2026', motivo: 'Questões de somatória: o simulado está sendo adaptado para esse tipo de resposta.' },
  // Santa Casa e Einstein saíram daqui: de 2020 a 2026 já são todos simulados prontos (revisão funcional, 02/12/2026)
  { catalogoId: 'saocamilo', titulo: 'São Camilo 2020 (2º semestre), 2021 (1º semestre) e 2024 (1º semestre)', motivo: 'As provas estão sendo conferidas questão por questão.' },
];

/** Escolas do banco que têm catálogo de vestibular (podem ser provas-alvo com questões). */
export function escolasComQuestoes(materias: MateriaCarregada[]): Map<string, number> {
  const n = new Map<string, number>();
  for (const mc of materias) for (const q of mc.banco) {
    const id = idDaEscola(q.escola) || catalogoDaProva(q.prova || (q as { provaOficial?: string }).provaOficial);
    if (id) n.set(id, (n.get(id) || 0) + 1);
  }
  return n;
}

/** Id do catálogo de uma prova completa ("ufpr-2024" -> "ufpr", "upe-ssa3-2025" -> "upe"): o id mais longo que é prefixo. */
export function catalogoDaProva(prova: string | undefined): string | null {
  if (!prova) return null;
  let melhor: string | null = null;
  for (const p of CATALOGO) if ((prova === p.id || prova.startsWith(p.id + '-')) && (!melhor || p.id.length > melhor.length)) melhor = p.id;
  return melhor;
}

/** Nomes de escola do banco que não batem com a sigla do catálogo (só para saber de que prova é a questão). */
const ESCOLA_EXTRA: Record<string, string> = { 'Santa Casa': 'santacasa', 'Einstein': 'einstein', 'Sírio-Libanês': 'siriolibanes' };
let porSigla: Map<string, string> | null = null;

/**
 * Prova do catálogo de onde veio a questão (Hoje e Escudo TRI: peso de cada conteúdo nas provas-alvo do aluno).
 * Ordem: nome da escola conhecido, id da prova completa ("ufpr-2024" -> "ufpr"), sigla ou id do catálogo igual ao nome
 * da escola. null: questão sem prova do catálogo (listas antigas).
 */
export function catalogoDaQuestao(q: Pick<Questao, 'escola' | 'prova'>): string | null {
  const direto = idDaEscola(q.escola) || catalogoDaProva(q.prova);
  if (direto) return direto;
  if (!porSigla) {
    porSigla = new Map();
    for (const p of CATALOGO) {
      if (p.sigla && !porSigla.has(p.sigla.toLowerCase())) porSigla.set(p.sigla.toLowerCase(), p.id);
      if (!porSigla.has(p.id)) porSigla.set(p.id, p.id);
    }
  }
  const extra = ESCOLA_EXTRA[q.escola];
  if (extra && CATALOGO.some((p) => p.id === extra)) return extra;
  return porSigla.get((q.escola || '').toLowerCase()) || null;
}

/** Traduz os nomes de campo da pesquisa ("formato.materias") para português de gente. */
export function campoLegivel(t: string): string {
  return t
    .replace(/formato\.materias/g, 'matérias da prova')
    .replace(/formato\.questoes_objetivas/g, 'número de questões objetivas')
    .replace(/formato\.discursivas/g, 'questões discursivas')
    .replace(/formato\.duracao_horas/g, 'duração')
    .replace(/formato\.dias/g, 'dias de prova')
    .replace(/formato\.fases/g, 'número de fases')
    .replace(/formato/g, 'formato da prova')
    .replace(/provas_anteriores/g, 'página de provas anteriores')
    .replace(/duracao/g, 'duração')
    .replace(/\bbanca\b/g, 'banca')
    .replace(/\bcidade\b/g, 'cidade')
    .replace(/\brede\b/g, 'rede (pública ou privada)')
    .replace(/_/g, ' ');
}

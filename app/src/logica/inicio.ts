/** Números da aba Início (comando 32): desempenho por matéria num período, constância e destaque. Sem DOM. */
import { SEMANA_TODA } from './perfil';
import type { MateriaId } from '../dados/tipos';
import type { Estado } from '../estado/tipos';
import { DIA, iniDia } from './revisao';
import { feita, respondida, respostas, ultimaResposta } from './respostas';
import { momentosDeProva } from './tentativasSimulado';

export interface DesempenhoMateria { m: MateriaId; resolvidas: number; acertos: number }

/** Por matéria: questões respondidas no período (cada questão conta uma vez) e quantas a última resposta do período
 *  acertou. dias = null: desde o começo. ids válidos: só questões que existem no site (as retiradas continuam no
 *  histórico do aluno e também contam, como no desempenho do resto do site). */
export function desempenhoPeriodo(e: Estado, dias: number | null, agora = Date.now()): DesempenhoMateria[] {
  const ini = dias === null ? -Infinity : iniDia(agora) - (dias - 1) * DIA;
  const out: DesempenhoMateria[] = [];
  for (const [m, s] of Object.entries(e.materias)) {
    if (!s) continue;
    let resolvidas = 0, acertos = 0;
    for (const eq of Object.values(s.q)) {
      const t = respostas(eq).filter((x) => x.ts >= ini && x.ts <= agora);
      if (!t.length) continue;
      resolvidas++;
      if (t[t.length - 1].ok) acertos++;
    }
    if (resolvidas) out.push({ m: m as MateriaId, resolvidas, acertos });
  }
  return out;
}

/** Dias seguidos com pelo menos uma resposta (questão ou flashcard), contando até hoje (ou até ontem, se hoje ainda
 *  não houve estudo). Flashcards contam desde 21/11/2026 (docs/marketing/RETENCAO.md 2.5). */
export function diasDeConstancia(e: Estado, agora = Date.now()): number {
  const dias = new Set<number>();
  for (const s of Object.values(e.materias)) if (s) {
    for (const eq of Object.values(s.q)) for (const t of eq.tent) if (t.ts <= agora && respondida(t)) dias.add(iniDia(t.ts));
    for (const f of Object.values(s.flash)) for (const h of f.hist || []) if (h.ts <= agora) dias.add(iniDia(h.ts));
  }
  let d = iniDia(agora);
  if (!dias.has(d)) d = iniDia(d - DIA / 2);
  let n = 0;
  while (dias.has(d)) { n++; d = iniDia(d - DIA / 2); }
  return n;
}

/** Momento do último estudo: a resposta mais recente a uma questão ou a um flashcard (0 = nunca estudou). */
export function ultimoEstudo(e: Estado): number {
  let u = 0;
  for (const s of Object.values(e.materias)) if (s) {
    for (const eq of Object.values(s.q)) for (const t of eq.tent) u = Math.max(u, t.ts);
    for (const f of Object.values(s.flash)) for (const h of f.hist || []) u = Math.max(u, h.ts);
  }
  return u;
}

/** Matéria de maior acerto no período (com pelo menos `minimo` questões; se nenhuma chega lá, a de maior acerto). */
export function destaque(l: DesempenhoMateria[], minimo = 5): DesempenhoMateria | null {
  const pct = (x: DesempenhoMateria) => x.acertos / x.resolvidas;
  const base = l.some((x) => x.resolvidas >= minimo) ? l.filter((x) => x.resolvidas >= minimo) : l;
  return base.reduce<DesempenhoMateria | null>((a, x) => (!a || pct(x) > pct(a) || (pct(x) === pct(a) && x.resolvidas > a.resolvidas) ? x : a), null);
}

/* ============================================================ Início de 24/12/2026 (Aaron): cartões e botões ligados ao site */

/**
 * Para onde vai o clique num ano do cartão da prova (Aaron, 24/12/2026: "só clique no ano e leve já para o que tem que
 * fazer", sem abrir outra coisa embaixo). Um ano com UMA prova abre essa prova; com mais de uma (1ª e 2ª fase, dois
 * dias, verão e inverno), abre a aba Simulados já na prova e no ano. Um lugar só, para trocar fácil se o dono decidir.
 */
export function destinoDoAno(catalogoId: string, ano: string, edicoes: { id: string; ano: string }[]): string {
  const doAno = edicoes.filter((x) => x.ano === ano);
  if (doAno.length === 1) return `/simulados/prova/${doAno[0].id}`;
  return `/simulados?prova=${encodeURIComponent(catalogoId)}&ano=${encodeURIComponent(ano)}`;
}

type QuestaoLeve = { id: string; sub: string; modulo: string; escola: string; rg?: string; pendente?: string; retirada?: true };
interface MateriaLeve { id: MateriaId; banco: QuestaoLeve[]; porSub: Map<string, QuestaoLeve[]> }

/**
 * "Continue de onde parou" com o índice leve do Início: a última questão respondida que ainda existe no site, o conteúdo
 * dela (a escada, na região do aluno) e a próxima por fazer. `filtra` é o filtro de região (logica/regiao.ts, filtraRegiao).
 * A resposta dada num simulado de prova inteira não conta aqui: a prova passa por todas as matérias, e o lugar do aluno
 * continua sendo o conteúdo que ele estava treinando.
 */
export function ondeParouLeve(todas: MateriaLeve[], e: Estado, filtra: (l: QuestaoLeve[]) => QuestaoLeve[], naVisita: (id: string) => boolean = () => false): { m: MateriaId; sub: string; modulo: string; prox: string; posicao: number; total: number; refaz?: string[] } | null {
  const ult: { m: MateriaId; id: string; ts: number }[] = [];
  const daProva = momentosDeProva(e);
  for (const [m, s] of Object.entries(e.materias)) if (s) for (const [id, eq] of Object.entries(s.q)) {
    const t = ultimaResposta(daProva.size ? { tent: eq.tent.filter((x) => !daProva.has(x.ts)) } : eq);
    if (t) ult.push({ m: m as MateriaId, id, ts: t.ts });
  }
  ult.sort((a, b) => b.ts - a.ts);
  for (const u of ult.slice(0, 50)) {
    const mc = todas.find((x) => x.id === u.m);
    const q = mc?.banco.find((x) => x.id === u.id);
    if (!mc || !q) continue;
    const todasRegioes = mc.porSub.get(q.sub) || [];
    const f = filtra(todasRegioes);
    const escada = f.some((x) => x.id === q.id) ? f : todasRegioes;
    const s = e.materias[mc.id]!;
    // conteúdo todo feito: "Continuar" refaz, na ordem: a seguinte à última que ainda não foi respondida nesta visita. Quando todas já foram,
    // recomeça da primeira, e as respostas da visita saem para as questões abrirem em branco
    const i = escada.findIndex((x) => x.id === q.id), volta = [...escada.slice(i + 1), ...escada.slice(0, i + 1)];
    const porFazer = escada.find((x) => !feita(s.q[x.id])) || volta.find((x) => !naVisita(x.id)), prox = porFazer || escada[0];
    return { m: mc.id, sub: q.sub, modulo: q.modulo, prox: prox.id, posicao: escada.findIndex((x) => x.id === prox.id) + 1, total: escada.length, ...(porFazer ? {} : { refaz: escada.map((x) => x.id) }) };
  }
  return null;
}

/** um tema conta como treinado com pelo menos 5 questões respondidas e 60% de acerto (a última resposta de cada uma) */
export const TREINADO_MIN = 5;
export const TREINADO_ACERTO = 0.6;
/** de cada matéria entram os temas que mais caem na prova: os que juntam 80% das questões dela, até 12 temas */
export const TEMAS_POR_MATERIA = 12;
export const FATIA_QUE_MAIS_CAI = 0.8;
/** a prova escolhida só define os temas se tiver pelo menos isto de questões no banco; abaixo disso vale o banco inteiro */
export const MIN_QUESTOES_DA_PROVA = 20;

export interface PrepMateria {
  m: MateriaId;
  /** temas que mais caem na prova, nesta matéria */
  temas: number;
  /** quantos desses o aluno já treinou */
  treinados: number;
  /** questões da prova nesta matéria (o peso dela na prova) */
  peso: number;
  /** acerto do aluno nas questões desses temas (0 a 1); null sem resposta */
  acerto: number | null;
}

export interface Preparacao {
  materias: PrepMateria[];
  temas: number;
  treinados: number;
  /** o aluno já respondeu alguma questão */
  comProgresso: boolean;
  /** os temas vieram das questões da prova escolhida (false: banco inteiro, por falta de questões dela) */
  daProva: boolean;
  /** as 3 matérias para treinar: onde faltam mais temas; sem progresso, as de mais temas */
  faltas: PrepMateria[];
}

/**
 * Sua preparação para a prova: quantos dos temas que mais caem o aluno já treinou. Tema = módulo da matéria; "cai" = tem
 * questão daquela prova no banco (`daProva` diz de que prova é a questão). Matérias em ordem do menu.
 */
export function preparacao(todas: MateriaLeve[], e: Estado, daProva: ((q: QuestaoLeve) => boolean) | null, daRegiao: (l: QuestaoLeve[]) => QuestaoLeve[]): Preparacao {
  const noAr = (q: QuestaoLeve) => !q.pendente && !q.retirada;
  const usaProva = !!daProva && todas.reduce((n, mc) => n + mc.banco.filter((q) => noAr(q) && daProva(q)).length, 0) >= MIN_QUESTOES_DA_PROVA;
  const materias: PrepMateria[] = [];
  let comProgresso = false;
  for (const mc of todas) {
    const s = e.materias[mc.id];
    if (s && Object.values(s.q).some(feita)) comProgresso = true;
    const base = usaProva ? mc.banco.filter((q) => noAr(q) && daProva!(q)) : daRegiao(mc.banco.filter(noAr));
    const porTema = new Map<string, number>();
    for (const q of base) porTema.set(q.modulo, (porTema.get(q.modulo) || 0) + 1);
    // os temas que mais caem: do que tem mais questões para o que tem menos, até juntar 80% das questões da matéria
    const temas: string[] = [];
    let soma = 0;
    for (const [mod, n] of [...porTema.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) {
      if (temas.length >= TEMAS_POR_MATERIA || (temas.length && soma >= base.length * FATIA_QUE_MAIS_CAI)) break;
      temas.push(mod); soma += n;
    }
    if (!temas.length) continue;
    const conj = new Set(temas);
    // o treino do aluno conta em qualquer questão do tema, de qualquer prova
    const feitas = new Map<string, { n: number; ok: number }>();
    if (s) for (const q of mc.banco) {
      if (!conj.has(q.modulo)) continue;
      const t = ultimaResposta(s.q[q.id]);
      if (!t) continue;
      const x = feitas.get(q.modulo) || { n: 0, ok: 0 };
      x.n++; if (t.ok) x.ok++;
      feitas.set(q.modulo, x);
    }
    let n = 0, ok = 0, treinados = 0;
    for (const x of feitas.values()) { n += x.n; ok += x.ok; if (x.n >= TREINADO_MIN && x.ok / x.n >= TREINADO_ACERTO) treinados++; }
    materias.push({ m: mc.id, temas: temas.length, treinados, peso: base.length, acerto: n ? ok / n : null });
  }
  const falta = (x: PrepMateria) => x.temas - x.treinados;
  const faltas = comProgresso
    ? [...materias].filter((x) => falta(x) > 0).sort((a, b) => falta(b) - falta(a) || (a.acerto ?? 2) - (b.acerto ?? 2) || b.peso - a.peso).slice(0, 3)
    : [...materias].sort((a, b) => b.temas - a.temas || b.peso - a.peso).slice(0, 3);
  return { materias, temas: materias.reduce((t, x) => t + x.temas, 0), treinados: materias.reduce((t, x) => t + x.treinados, 0), comProgresso, daProva: usaProva, faltas };
}

export interface Bandeira { ts: number; nome: string; quando: string; n: number; melhor: boolean }

/**
 * Meus resultados: os últimos simulados entregues (do mais antigo ao mais novo) viram bandeiras na pista. `melhor` marca a
 * maior nota entre as mostradas (só com mais de uma). `dif`: quantos pontos a nota mais nova está acima (ou abaixo) do
 * primeiro simulado de todos.
 */
export function resultadosDaPista(feitos: { ts: number; titulo: string; acertos: number; total: number }[], max = 3): { bandeiras: Bandeira[]; dif: number; total: number } {
  const validos = feitos.filter((s) => s.total > 0).sort((a, b) => a.ts - b.ts);
  const pc = (s: { acertos: number; total: number }) => Math.round((s.acertos / s.total) * 100);
  const ult = validos.slice(-max);
  const maior = ult.length > 1 ? Math.max(...ult.map(pc)) : -1;
  const iMelhor = ult.findIndex((s) => pc(s) === maior);
  const dia = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
  const bandeiras = ult.map((s, i) => ({ ts: s.ts, nome: s.titulo, quando: dia.format(s.ts).replace(' de ', ' ').replace(/\.$/, ''), n: pc(s), melhor: i === iMelhor }));
  return { bandeiras, dif: validos.length > 1 ? pc(validos[validos.length - 1]) - pc(validos[0]) : 0, total: validos.length };
}

/** Meta da semana: o que falta e quanto dá em cada dia de estudo que resta (hoje conta). `dow`: 0 = segunda ... 6 = domingo. */
export function ritmoDaMeta(meta: number, feitas: number, dow: number, dias = SEMANA_TODA): { falta: number; porDia: number; diasRestantes: number } {
  const falta = Math.max(0, meta - feitas);
  const diasRestantes = dias.filter((d) => d >= Math.min(6, Math.max(0, dow))).length;
  return { falta, porDia: diasRestantes ? Math.ceil(falta / diasRestantes) : 0, diasRestantes };
}

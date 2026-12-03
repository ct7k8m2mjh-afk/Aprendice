/**
 * O convite da aba Simulados (aprovado pelo dono em 03/12/2026): em vez de um catálogo de anos com o mesmo peso, a aba
 * abre dizendo qual é a próxima prova do aluno, quanto ela custa (questões e tempo de cada parte) e o que ele já fez
 * (o caderno de provas, com a nota de cada uma). Aqui ficam as regras, sem tela: o que conta como prova feita, qual é a
 * próxima e o que dizer sobre ela. Só lê o que o aluno já tem salvo; nada muda nos dados dele.
 */
import type { IndiceProva } from '../dados/provasCompletas';
import type { SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import { PARTES_ENEM, temPartes, type ParteEnem } from './simulados';

/** texto sem acento e em minúsculas, para a busca e para ler a fase */
export const semAcento = (t: string) => t.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Ano com mais de uma prova (dono, 03/12/2026): no lugar do nome da fase, I, II, III... A ordem vem do número que a
 *  fase traz ("2026/1", "2º semestre"), de Verão (I) e Inverno (II), ou, sem isso, da ordem alfabética da fase. */
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
export function ordemFase(ed: Pick<IndiceProva, 'ano' | 'fase'>): number {
  const f = semAcento(ed.fase.replace(ed.ano, ''));
  const n = /(\d+)/.exec(f);
  return n ? Number(n[1]) : f.includes('verao') ? 1 : f.includes('inverno') ? 2 : 50;
}
/** provas de uma instituição: ano mais novo primeiro; no mesmo ano, I antes de II; devolve o romano de cada uma */
export function comRomanos(l: IndiceProva[]): { ed: IndiceProva; romano: string | null }[] {
  const ord = [...l].sort((a, b) => b.ano.localeCompare(a.ano) || ordemFase(a) - ordemFase(b) || a.fase.localeCompare(b.fase));
  return ord.map((ed) => { const doAno = ord.filter((x) => x.ano === ed.ano); return { ed, romano: doAno.length > 1 ? ROMANOS[doAno.indexOf(ed)] || String(doAno.indexOf(ed) + 1) : null }; });
}

type Feito = Pick<SimuladoFeito, 'sid' | 'ts' | 'acertos' | 'total'>;
type Andamento = Pick<SimuladoAndamento, 'sid' | 'resp' | 'itens'>;
type Dia = 'd1' | 'd2';

/** Quantas questões tem cada parte do ENEM, pelas áreas impressas na prova (índice): a mesma conta de planoDaProva,
 *  sem precisar baixar a prova inteira. 1º dia: Linguagens e Ciências Humanas; 2º: Ciências da Natureza e Matemática. */
const AREAS_DO_DIA: Record<Dia, string[]> = { d1: ['Linguagens', 'Ciências Humanas'], d2: ['Ciências da Natureza', 'Matemática'] };
export function questoesDaParte(ed: Pick<IndiceProva, 'questoes' | 'areas'>, pt: ParteEnem): number {
  if (pt === 'inteira') return ed.questoes;
  return AREAS_DO_DIA[pt].reduce((n, a) => n + (ed.areas?.[a] || 0), 0);
}

/** sid do simulado de uma prova: "prova:<id>" (inteira) ou "prova:<id>:d1" / ":d2" (um dia do ENEM) */
export function sidDaParte(ed: Pick<IndiceProva, 'id'>, pt: ParteEnem | null): string {
  return 'prova:' + ed.id + (pt && pt !== 'inteira' ? ':' + pt : '');
}

export interface SituacaoProva {
  /** feita: a prova inteira foi entregue (de uma vez ou nos dois dias do ENEM); parcial: só um dos dias; nova: nada */
  estado: 'feita' | 'parcial' | 'nova';
  /** dias do ENEM já entregues em separado */
  dias: Dia[];
  acertos: number;
  total: number;
  /** % de acertos do que foi entregue; null quando não há o que contar */
  pct: number | null;
}

/**
 * O que o aluno já fez de uma prova. Só conta simulado entregue da própria prova: "refazer erradas" tem outro sid
 * ("...|refazer:<ts>") e não entra. Se a mesma parte foi entregue mais de uma vez, vale a mais recente. No ENEM, os
 * dois dias entregues em separado valem a prova inteira (nota = soma dos dois); se também houver a inteira de uma vez,
 * vale o que foi entregue por último.
 */
export function situacaoDaProva(ed: Pick<IndiceProva, 'id' | 'catalogoId'>, feitos: Feito[]): SituacaoProva {
  const ultimo = (sid: string) => feitos.reduce<Feito | undefined>((m, f) => (f.sid === sid && (!m || f.ts > m.ts) ? f : m), undefined);
  const inteira = ultimo(sidDaParte(ed, 'inteira'));
  const d1 = temPartes(ed) ? ultimo(sidDaParte(ed, 'd1')) : undefined;
  const d2 = temPartes(ed) ? ultimo(sidDaParte(ed, 'd2')) : undefined;
  const dias: Dia[] = [...(d1 ? ['d1' as const] : []), ...(d2 ? ['d2' as const] : [])];
  const soma = d1 && d2 ? { ts: Math.max(d1.ts, d2.ts), acertos: d1.acertos + d2.acertos, total: d1.total + d2.total } : undefined;
  const completa = inteira && soma ? (inteira.ts >= soma.ts ? inteira : soma) : inteira || soma;
  const conta = completa || d1 || d2;
  if (!conta) return { estado: 'nova', dias, acertos: 0, total: 0, pct: null };
  return { estado: completa ? 'feita' : 'parcial', dias, acertos: conta.acertos, total: conta.total, pct: conta.total > 0 ? Math.round((conta.acertos / conta.total) * 100) : null };
}

/** O simulado em andamento desta prova (aberto ou pendente) e a parte dele; `andamentos` vem de emAndamento(e), já em
 *  ordem (o aberto primeiro). Fora do ENEM a parte é sempre a prova inteira. */
export function andamentoDaEdicao<T extends Andamento>(ed: Pick<IndiceProva, 'id' | 'catalogoId'>, andamentos: T[]): { s: T; parte: ParteEnem } | null {
  const partes: ParteEnem[] = temPartes(ed) ? ['inteira', 'd1', 'd2'] : ['inteira'];
  for (const s of andamentos) {
    const parte = partes.find((pt) => sidDaParte(ed, pt) === s.sid);
    if (parte) return { s, parte };
  }
  return null;
}

export interface LinhaCaderno { ed: IndiceProva; romano: string | null; sit: SituacaoProva; andamento: boolean }
export interface Convite {
  ed: IndiceProva;
  romano: string | null;
  /** por que esta prova: continuar a que ficou pela metade, fazer o dia que falta, a mais recente ainda não feita ou,
   *  com todas feitas, refazer a de menor nota */
  motivo: 'continuar' | 'falta-dia' | 'nova' | 'refazer';
  /** parte que já vem escolhida; null quando a prova não tem partes */
  parte: ParteEnem | null;
  sit: SituacaoProva;
  /** respondidas e total do simulado em andamento (só quando o motivo é continuar) */
  andamento: { parte: ParteEnem; respondidas: number; total: number } | null;
  /** todas as provas da instituição, da mais recente para a mais antiga */
  caderno: LinhaCaderno[];
  /** quantas estão feitas por inteiro */
  feitas: number;
}

/**
 * O convite de uma instituição: a prova mais recente que o aluno ainda não fez por inteiro. Se ele começou essa prova
 * e não entregou, o convite é continuar; se fez um dia do ENEM, é fazer o que falta. Com todas feitas, convida a
 * refazer a de menor nota. Um simulado antigo parado não toma o lugar do convite: continua na lista "Em andamento".
 */
export function montaConvite(eds: IndiceProva[], feitos: Feito[], andamentos: Andamento[]): Convite | null {
  if (!eds.length) return null;
  const caderno: LinhaCaderno[] = comRomanos(eds).map(({ ed, romano }) => ({ ed, romano, sit: situacaoDaProva(ed, feitos), andamento: !!andamentoDaEdicao(ed, andamentos) }));
  const aberta = caderno.find((l) => l.sit.estado !== 'feita');
  // todas feitas: a de menor nota (no empate, a mais recente)
  const pior = caderno.reduce((m, l) => ((l.sit.pct ?? 101) < (m.sit.pct ?? 101) ? l : m), caderno[0]);
  const linha = aberta || pior;
  const and = andamentoDaEdicao(linha.ed, andamentos);
  const partes = temPartes(linha.ed);
  const falta: Dia | null = linha.sit.estado === 'parcial' ? (linha.sit.dias.includes('d1') ? 'd2' : 'd1') : null;
  return {
    ed: linha.ed, romano: linha.romano, sit: linha.sit, caderno,
    motivo: and ? 'continuar' : falta ? 'falta-dia' : aberta ? 'nova' : 'refazer',
    parte: !partes ? null : and ? and.parte : falta || 'd1',
    andamento: and ? { parte: and.parte, respondidas: Object.keys(and.s.resp || {}).length, total: and.s.itens.length } : null,
    feitas: caderno.filter((l) => l.sit.estado === 'feita').length,
  };
}

/** O que o botão faz com a parte escolhida: continuar o que está em andamento, refazer o que já foi entregue ou começar. */
export function acaoDaParte(ed: Pick<IndiceProva, 'id'>, parte: ParteEnem | null, sit: SituacaoProva, andamentos: Pick<SimuladoAndamento, 'sid'>[]): 'continuar' | 'refazer' | 'comecar' {
  if (andamentos.some((s) => s.sid === sidDaParte(ed, parte))) return 'continuar';
  const dia = parte === 'd1' || parte === 'd2' ? parte : null;
  if (sit.estado === 'feita' || (dia && sit.dias.includes(dia))) return 'refazer';
  return 'comecar';
}

/** Texto do botão: "Começar o 1º dia", "Continuar a prova inteira", "Refazer a prova"... */
export function rotuloDoBotao(acao: 'continuar' | 'refazer' | 'comecar', parte: ParteEnem | null): string {
  const verbo = acao === 'continuar' ? 'Continuar' : acao === 'refazer' ? 'Refazer' : 'Começar';
  return `${verbo} ${parte === 'd1' || parte === 'd2' ? 'o ' + PARTES_ENEM[parte].dia : parte === 'inteira' ? 'a prova inteira' : 'a prova'}`;
}

/** A frase abaixo do nome da prova: por que é esta a próxima. */
export function fraseDoConvite(c: Convite): string {
  const nota = c.sit.pct === null ? '' : ` (${c.sit.pct}%)`;
  if (c.motivo === 'continuar' && c.andamento) {
    const a = c.andamento;
    const oque = !c.parte ? 'esta prova' : a.parte === 'inteira' ? 'a prova inteira' : 'o ' + PARTES_ENEM[a.parte].dia;
    return `Você começou ${oque} e não entregou: ${a.respondidas} de ${a.total} respondidas.`;
  }
  if (c.motivo === 'falta-dia') {
    const feito = c.sit.dias[0];
    return `Você já fez o ${PARTES_ENEM[feito].dia}${nota}. Falta o ${PARTES_ENEM[feito === 'd1' ? 'd2' : 'd1'].dia}.`;
  }
  if (c.motivo === 'refazer') {
    if (c.caderno.length === 1) return c.sit.pct === null ? 'Você já fez esta prova.' : `Você já fez esta prova. Sua nota: ${c.sit.pct}%.`;
    return c.sit.pct === null ? 'Você já fez todas.' : `Você já fez todas. Esta foi a sua menor nota: ${c.sit.pct}%.`;
  }
  return 'A prova mais recente que você ainda não fez.';
}

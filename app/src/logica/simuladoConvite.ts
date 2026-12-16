/**
 * O convite da aba Simulados (aprovado pelo dono em 03/12/2026): em vez de um catálogo de anos com o mesmo peso, a aba
 * abre dizendo qual é a próxima prova do aluno, quanto ela custa (questões e tempo de cada parte) e o que ele já fez
 * (o caderno de provas, com a nota de cada uma). Aqui ficam as regras, sem tela: o que conta como prova feita, qual é a
 * próxima e o que dizer sobre ela. Só lê o que o aluno já tem salvo; nada muda nos dados dele.
 */
import type { IndiceProva } from '../dados/provasCompletas';
import type { SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import { PARTES_ENEM, temPartes, tempoPorQuestao, tempoTotalDaProva, type ParteEnem } from './simulados';

/** texto sem acento e em minúsculas, para a busca e para ler a fase */
export const semAcento = (t: string) => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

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

/** "5 h 30", "4 h 56", "5 h", "45 min": horas e minutos inteiros (os segundos que sobram não aparecem) */
export function horasMinutos(seg: number): string {
  const min = Math.floor(seg / 60), h = Math.floor(min / 60), m = min % 60;
  return h ? (m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`) : `${m} min`;
}

/**
 * O tempo que o simulado da prova inteira vai dar, igual ao da tela que abre (SimuladoExec; a conta é a de
 * tempoTotalDaProva): com a prova completa no ar, a duração oficial; faltando questão (anulada, fora do ar), o número de
 * questões no ar x o tempo oficial por questão. `oficial` diz se o total é a duração oficial inteira ou só o ritmo dela.
 */
export function tempoDaProva(ed: Pick<IndiceProva, 'questoes' | 'duracao_horas' | 'total_oficial' | 'catalogoId' | 'sem_gabarito'>): { seg: number; oficial: 'prova' | 'questao' } {
  // o tempo oficial conta a prova inteira, com as anuladas; sem ele, o tempo é o das questões que o simulado tem
  const t = tempoTotalDaProva(ed, ed.questoes + (ed.sem_gabarito || 0));
  return t.oficial ? { seg: t.seg, oficial: 'prova' } : { seg: ed.questoes * tempoPorQuestao(ed), oficial: 'questao' };
}

/** A duração escrita ao lado da prova, a mesma no convite e no cartão da grade: no ENEM, a da prova inteira (os dois
 *  dias); nas outras, o tempo que o simulado dá (tempoDaProva). */
export function duracaoDaProva(ed: Pick<IndiceProva, 'questoes' | 'duracao_horas' | 'total_oficial' | 'catalogoId'>): string {
  return horasMinutos(temPartes(ed) ? PARTES_ENEM.inteira.seg : tempoDaProva(ed).seg);
}

/** O quadro passa sozinho de uma prova-alvo para a outra? Só com mais de uma prova, sem o mouse em cima, sem o foco
 *  dentro, enquanto o aluno não mexeu no quadro (clique ou tecla), e nunca em tela de toque nem com movimento reduzido. */
export function rodizioAtivo(x: { n: number; sobre: boolean; foco: boolean; mexeu: boolean; toque: boolean; menosMovimento: boolean }): boolean {
  return x.n > 1 && !x.sobre && !x.foco && !x.mexeu && !x.toque && !x.menosMovimento;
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
  const nota = c.sit.pct === null ? '' : ` (${c.sit.pct}% de acertos)`;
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
    if (c.caderno.length === 1) return c.sit.pct === null ? 'Você já fez esta prova.' : `Você já fez esta prova: ${c.sit.pct}% de acertos.`;
    if (c.sit.pct === null) return 'Você já fez todas.';
    // empate na menor porcentagem: a frase não diz que esta foi a pior
    const empate = c.caderno.some((l) => l.ed.id !== c.ed.id && l.sit.pct === c.sit.pct);
    return empate ? `Você já fez todas. Nesta você acertou ${c.sit.pct}%.` : `Você já fez todas. Foi nesta que você menos acertou: ${c.sit.pct}%.`;
  }
  // ano com mais de uma prova (I, II...): a convidada é a primeira delas ainda por fazer, não necessariamente a aplicada
  // por último; a frase vale com uma ou com várias provas do ano por fazer
  return c.romano ? `Você ainda não fez esta prova de ${c.ed.ano}.` : 'A prova mais recente que você ainda não fez.';
}

/** As duas linhas ao lado do botão: o que o aluno vai encontrar ao clicar. Continuar retoma o simulado como ele foi
 *  começado (com ou sem cronômetro), então não promete tempo. */
export function notaDoBotao(acao: 'continuar' | 'refazer' | 'comecar', ed: Pick<IndiceProva, 'questoes' | 'duracao_horas' | 'total_oficial' | 'catalogoId'>): [string, string] {
  if (acao === 'continuar') return ['Continua de onde você parou,', 'com as respostas que você já deu.'];
  const oficial = temPartes(ed) ? 'prova' : tempoDaProva(ed).oficial;
  return [oficial === 'prova' ? 'Com o tempo oficial da prova.' : 'Com o tempo oficial por questão.', 'Dá para pausar e continuar depois.'];
}

/** A marca de cada prova no caderno: nota, a próxima, começada, falta um dia ou a fazer. `fala` é o texto do leitor de tela. */
export function marcaDoCaderno(l: LinhaCaderno, c: Pick<Convite, 'ed' | 'motivo'>): { texto: string; certo: boolean; fala: string } {
  if (l.sit.estado === 'feita') return { texto: l.sit.pct === null ? 'feita' : `${l.sit.pct}%`, certo: true, fala: `feita, ${l.sit.acertos} de ${l.sit.total}` };
  if (l.ed.id === c.ed.id && c.motivo === 'nova') return { texto: 'a próxima', certo: false, fala: 'a próxima' };
  if (l.andamento) return { texto: 'começada', certo: false, fala: 'começada, ainda não entregue' };
  if (l.sit.estado === 'parcial') return { texto: 'falta 1 dia', certo: false, fala: 'um dia feito, falta o outro' };
  return { texto: 'a fazer', certo: false, fala: 'a fazer' };
}

/** Parte que uma prova do caderno abre: a que está em andamento; senão, no ENEM com um dia feito, o dia que falta.
 *  null = sem parte no endereço (a tela da prova escolhe: o 1º dia no ENEM, a prova inteira nas outras). */
export function parteDoCaderno(l: Pick<LinhaCaderno, 'ed' | 'sit'>, andamentos: Andamento[]): ParteEnem | null {
  if (!temPartes(l.ed)) return null;
  const and = andamentoDaEdicao(l.ed, andamentos);
  if (and) return and.parte;
  return l.sit.estado === 'parcial' ? (l.sit.dias.includes('d1') ? 'd2' : 'd1') : null;
}

/** Quantas casas o caderno mostra fechado: 2 linhas de 3, como na imagem aprovada (as 6 provas do ENEM). Com mais
 *  provas, a última casa vira o "ver todas"; assim o quadro tem a mesma altura para qualquer instituição. */
export const LIMITE_CADERNO = 6;
/**
 * As provas que o caderno mostra. Cabe tudo, ou o aluno abriu: todas. Caderno comprido: as 5 mais recentes e o
 * "ver todas"; se a prova do convite estiver mais para trás, a janela anda até ela (as 4 anteriores, que ele já fez, e
 * ela), para o convite nunca ficar escondido. `inicio` é a posição da primeira casa mostrada no caderno inteiro.
 */
export function linhasDoCaderno(c: Pick<Convite, 'ed' | 'caderno'>, aberto: boolean, limite = LIMITE_CADERNO): { linhas: LinhaCaderno[]; escondidas: number; inicio: number } {
  if (c.caderno.length <= limite || aberto) return { linhas: c.caderno, escondidas: 0, inicio: 0 };
  const k = c.caderno.findIndex((x) => x.ed.id === c.ed.id);
  const inicio = Math.max(0, k - (limite - 2));
  const linhas = c.caderno.slice(inicio, inicio + limite - 1);
  return { linhas, escondidas: c.caderno.length - linhas.length, inicio };
}

/** Título da grade de baixo: na busca vale para nenhuma, uma ou várias provas; sem busca, "Outras faculdades" (o texto
 *  aprovado), ou "Outras provas" quando a grade tem o ENEM, que não é faculdade. */
export function tituloDaGrade(comBusca: boolean, grade: [string, Pick<IndiceProva, 'catalogoId'>[]][]): string {
  if (comBusca) return 'Resultado da busca';
  return grade.some(([, l]) => l[0]?.catalogoId === 'enem') ? 'Outras provas' : 'Outras faculdades';
}

/** Quem recebe convite: as provas-alvo do aluno, na ordem dele; sem nenhuma, o ENEM (a prova de todo mundo, como no
 *  Início). `enemPadrao` avisa a tela para tirar o ENEM da grade de baixo e ele não aparecer duas vezes. */
export function gruposDoConvite(alvo: [string, IndiceProva[]][], eds: IndiceProva[]): { grupos: [string, IndiceProva[]][]; enemPadrao: boolean } {
  if (alvo.length) return { grupos: alvo, enemPadrao: false };
  const enem = eds.filter((x) => x.catalogoId === 'enem');
  return enem.length ? { grupos: [[enem[0].escola, enem]], enemPadrao: true } : { grupos: [], enemPadrao: false };
}


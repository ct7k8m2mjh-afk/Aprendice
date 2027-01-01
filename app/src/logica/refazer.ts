/**
 * "Comece pelas seis circuladas" (ideia da coordenação, 30/12/2026; proposta `ideia-seis-circuladas`): no resultado do
 * simulado, a caneta circula as seis questões mais fáceis que o aluno não acertou, e "Refazer erradas" abre seis por vez,
 * uma a uma, com a correção depois de cada resposta, em vez de um simulado com todas as erradas juntas.
 *
 * Nada novo é guardado: cada rodada é um simulado entregue com o sid "<sid de origem>|refazer:<ts do resultado>"
 * (logica/simulados.ts, planoRefazer), e é daí que sai o que já foi refeito.
 */
import type { ItemSimulado, SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import type { Letra } from '../dados/tipos';

/** quantas a caneta circula de cada vez */
export const POR_VEZ = 6;

export interface Refeita { letra: Letra; ok: boolean; ts: number }
/** O que se sabe da questão para escolher por onde começar. `nivel` 1 a 10; `trib`: dificuldade medida pelo Inep (tri.b). */
export interface PesoDaQuestao { nivel: number; trib?: number; semResolucao?: boolean }

/** O momento do resultado de onde veio um "refazer" (null: não é um refazer). */
export function origemDoRefazer(sid: string): number | null {
  const m = /\|refazer:(\d+)$/.exec(sid);
  return m ? Number(m[1]) : null;
}

/** As rodadas de "refazer" deste resultado, da mais antiga à mais nova, com as que saíram de outra rodada dele (antes de
 *  30/12/2026, refazer as erradas de um "refazer" abria um simulado ligado a ele, e não ao primeiro). */
export function rodadasDe(ts: number, feitos: SimuladoFeito[]): SimuladoFeito[] {
  const familia = new Set([ts]), out: SimuladoFeito[] = [];
  for (const x of [...feitos].sort((a, b) => a.ts - b.ts)) {
    const o = origemDoRefazer(x.sid);
    if (o !== null && familia.has(o)) { familia.add(x.ts); out.push(x); }
  }
  return out;
}

/** A última resposta de cada questão refeita. A que ficou em branco na rodada não conta como refeita. */
export function refeitasDe(rodadas: SimuladoFeito[]): Map<string, Refeita> {
  const r = new Map<string, Refeita>();
  for (const f of rodadas) for (const x of f.itens) if (x.letra) r.set(x.id, { letra: x.letra, ok: x.ok, ts: f.ts });
  return r;
}

/**
 * A fila de "refazer" de um resultado: as erradas e as em branco que ainda não foram acertadas. Primeiro as que o aluno
 * não refez, da mais fácil à mais difícil (nível; no empate, a dificuldade medida pelo Inep; depois, a ordem da prova),
 * com as que ainda não têm resolução por último. A que ele errou de novo vai para o fim da fila. A que saiu do ar (`peso`
 * não a conhece) fica fora, como a anulada: não há o que abrir.
 */
export function filaDeRefazer(itens: SimuladoFeito['itens'], refeitas: Map<string, Refeita>, peso: (id: string) => PesoDaQuestao | undefined): string[] {
  const l = itens.map((x, i) => ({ x, i, r: refeitas.get(x.id), p: peso(x.id) })).filter((o) => !!o.p && !o.x.ok && !o.r?.ok);
  const b = (o: (typeof l)[number]) => o.p?.trib ?? Infinity;
  return l.sort((a, c) => (a.r?.ts || 0) - (c.r?.ts || 0) || Number(!!a.p?.semResolucao) - Number(!!c.p?.semResolucao)
    || (a.p?.nivel || 99) - (c.p?.nivel || 99) || (b(a) === b(c) ? 0 : b(a) - b(c)) || a.i - c.i).map((o) => o.x.id);
}

/** As que o botão abre agora, na ordem da prova, e se a caneta as circula. Com seis ou menos não há o que escolher: o
 *  botão abre todas, sem círculo. */
export function proximaRodada(itens: SimuladoFeito['itens'], fila: string[]): { ids: string[]; circula: boolean } {
  const circula = fila.length > POR_VEZ, escolhidas = new Set(circula ? fila.slice(0, POR_VEZ) : fila);
  return { ids: itens.filter((x) => escolhidas.has(x.id)).map((x) => x.id), circula };
}

/** Rodada de "refazer" aberta direto na questão: sem relógio, sem folha de respostas e sem "Entregar". As começadas pela
 *  tela antiga de configuração (como prova, com tempo ou com todas as erradas juntas) continuam como simulado. */
export function ehRodadaDireta(s: Pick<SimuladoAndamento, 'sid' | 'modo' | 'limiteSeg' | 'itens'> | null | undefined): boolean {
  return !!s && s.modo === 'treino' && s.limiteSeg === null && s.itens.length <= POR_VEZ && origemDoRefazer(s.sid) !== null;
}

/** As respostas da rodada que ficou pela metade (o aluno saiu antes da última): no resultado elas já valem como refeitas, e só o que falta
 *  responder continua circulado (30/12/2026). Na rodada, a letra só é guardada depois de confirmada. */
export function respostasDaRodada(s: Pick<SimuladoAndamento, 'itens' | 'resp'>, gab: (id: string) => Letra | undefined): Map<string, Refeita> {
  const r = new Map<string, Refeita>();
  for (const { id } of s.itens) { const x = s.resp[id], g = gab(id); if (x && g) r.set(id, { letra: x.letra, ok: x.letra === g, ts: x.ts || 0 }); }
  return r;
}

/** A que ainda falta acertar: é o que "Só erros" conta e mostra, também depois de uma rodada (30/12/2026). */
export const faltaAcertar = (x: Pick<SimuladoFeito['itens'][number], 'id' | 'ok'>, refeitas: Map<string, Refeita>): boolean => !x.ok && !refeitas.get(x.id)?.ok;

/** Quantas erradas ou em branco ainda faltam acertar num resultado (sem olhar se saíram do ar: conta rápida das listas). */
export function faltamRefazer(f: SimuladoFeito, feitos: SimuladoFeito[]): number {
  const r = refeitasDe(rodadasDe(f.ts, feitos));
  return f.itens.filter((x) => faltaAcertar(x, r)).length;
}

/** A próxima questão sem resposta da rodada, a partir da atual e dando a volta; -1 quando todas têm resposta. A que saiu do
 *  ar no meio da rodada (`existe` diz que não) é pulada. */
export function proximaSemResposta(s: Pick<SimuladoAndamento, 'itens' | 'resp' | 'i'>, existe: (it: ItemSimulado) => boolean = () => true): number {
  const n = s.itens.length;
  for (let k = 1; k <= n; k++) { const j = (s.i + k) % n; if (!s.resp[s.itens[j].id] && existe(s.itens[j])) return j; }
  return -1;
}

/** A rodada `sid` ainda aberta e com todas as questões respondidas: por onde quer que o aluno saia dela, ela é entregue. */
export function rodadaAcabou(s: SimuladoAndamento | null | undefined, sid: string | undefined, existe?: (it: ItemSimulado) => boolean): s is SimuladoAndamento {
  return !!s && s.sid === sid && ehRodadaDireta(s) && proximaSemResposta(s, existe) < 0;
}

/** Há duas circuladas encostadas na grade (lado a lado ou uma embaixo da outra)? `lugares`: a posição de cada uma. */
export function circuladasVizinhas(lugares: number[], colunas = 18): boolean {
  const l = new Set(lugares);
  return lugares.some((i) => l.has(i + colunas) || (l.has(i + 1) && (i + 1) % colunas !== 0));
}

/** Os simulados que contam como nota: a rodada curta de "refazer" cujo resultado de origem está na lista fica de fora de
 *  "Meus resultados" e da pista do Início (ela aparece no próprio resultado, nas casas que ficaram verdes). O "refazer"
 *  antigo, com todas as erradas juntas, continua na lista. */
export function semRodadas<T extends Pick<SimuladoFeito, 'sid' | 'ts' | 'total'>>(feitos: T[]): T[] {
  const ts = new Set(feitos.map((f) => f.ts));
  return feitos.filter((f) => { const o = origemDoRefazer(f.sid); return o === null || !ts.has(o) || f.total > POR_VEZ; });
}

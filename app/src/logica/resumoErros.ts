import type { MateriaRevisao } from '../dados/conteudo';
import type { EstadoMateria } from '../estado/tipos';
import { questoesVencidas } from './estatisticas';
import { emNDias, iniDia, memoriaDe, SEM_AGENDA, type Agenda } from './revisao';

/** O que o botão "Revise seus erros" da matéria mostra: quantas questões erradas estão na revisão, quando voltam e em
 *  que conteúdos se concentram. Tudo refeito a partir das tentativas (nada guardado à parte). */
export interface ResumoErros {
  /** questões na revisão dos erros */
  emRevisao: number;
  /** voltam hoje (inclui as atrasadas); o mesmo número de `resumoMateria().vencidas` */
  hoje: number;
  /** hoje e os 6 dias seguintes: `d` = início do dia, `n` = questões que voltam nele (em hoje entram as atrasadas) */
  dias: { d: number; n: number }[];
  /** início do dia da próxima volta, quando nada volta hoje; null se a revisão está vazia */
  proxima: number | null;
  /** conteúdos com mais questões na revisão, do maior para o menor (empate: ordem do banco) */
  conteudos: { sub: string; n: number }[];
  /** questões que já saíram da revisão por acerto */
  superadas: number;
  /** a questão que volta hoje há mais tempo (por onde a revisão começa); null se nada volta hoje */
  primeira: string | null;
}

export function resumoErros(mc: MateriaRevisao, s: EstadoMateria, agora = Date.now(), ag: Agenda = SEM_AGENDA): ResumoErros {
  const hoje0 = iniDia(agora);
  const dias = [0, 1, 2, 3, 4, 5, 6].map((k) => ({ d: emNDias(hoje0, k), n: 0 }));
  const porSub = new Map<string, number>();
  let emRevisao = 0, superadas = 0, proxima: number | null = null;
  for (const q of mc.banco) {
    const m = memoriaDe(s.q[q.id], ag);
    if (!m) continue;
    if (!m.fila) { if (m.saiu) superadas++; continue; }
    emRevisao++;
    porSub.set(q.sub, (porSub.get(q.sub) || 0) + 1);
    if (m.vence <= agora) continue; // as de hoje vêm de questoesVencidas (conta também as que entram no lugar de retiradas)
    const dia = dias.find((x) => x.d === iniDia(m.vence));
    if (dia) dia.n++;
    if (proxima === null || m.vence < proxima) proxima = iniDia(m.vence);
  }
  const vencidas = questoesVencidas(mc, s, agora, ag);
  const hoje = vencidas.length;
  dias[0].n = hoje;
  const conteudos = [...porSub].map(([sub, n]) => ({ sub, n })).sort((a, b) => b.n - a.n);
  return { emRevisao: Math.max(emRevisao, hoje), hoje, dias, proxima: hoje ? hoje0 : proxima, conteudos, superadas, primeira: vencidas[0]?.id ?? null };
}

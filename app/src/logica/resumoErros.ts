import type { MateriaRevisao } from '../dados/conteudo';
import type { EstadoMateria } from '../estado/tipos';
import type { Letra } from '../dados/tipos';
import { questoesVencidas } from './estatisticas';
import { emNDias, fraca, iniDia, memoriaDe, SEM_AGENDA, type Agenda } from './revisao';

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
  /** as questões do próprio aluno que estão na revisão, para o bloco mostrar: primeiro as que voltam hoje (a que venceu
   *  há mais tempo primeiro), depois as próximas a voltar. Uma por questão da fila do banco (as que entram no lugar de
   *  retiradas ficam fora: o aluno ainda não as respondeu). */
  erros: ErroAluno[];
}

export interface ErroAluno {
  id: string;
  /** a letra marcada no último erro; null: deixada em branco no simulado; undefined: não há letra a mostrar (a questão
   *  está na revisão por um acerto com dica, ou a letra marcada é a certa pelo gabarito de hoje, porque o gabarito mudou) */
  letra: Letra | null | undefined;
  /** está na revisão só por ter acertado com a dica (nunca errou desde então) */
  dica: boolean;
  /** quando errou (ou acertou com a dica) */
  ts: number;
  hoje: boolean;
  vence: number;
  /** quantas vezes o aluno errou esta questão pelo gabarito de hoje (a deixada em branco conta como erro; a letra que o
   *  gabarito de hoje dá como certa, não: o gabarito do Aprendice pode ter sido trocado pelo oficial) */
  nErros: number;
  /** acertos espaçados desde o último erro (0 a SAIDA - 1): com SAIDA, a questão sai da revisão */
  acertos: number;
}

export function resumoErros(mc: MateriaRevisao, s: EstadoMateria, agora = Date.now(), ag: Agenda = SEM_AGENDA): ResumoErros {
  const hoje0 = iniDia(agora);
  const dias = [0, 1, 2, 3, 4, 5, 6].map((k) => ({ d: emNDias(hoje0, k), n: 0 }));
  const porSub = new Map<string, number>();
  let emRevisao = 0, superadas = 0, proxima: number | null = null;
  const erros: ErroAluno[] = [];
  for (const q of mc.banco) {
    const m = memoriaDe(s.q[q.id], ag);
    if (!m) continue;
    if (!m.fila) { if (m.saiu) superadas++; continue; }
    emRevisao++;
    porSub.set(q.sub, (porSub.get(q.sub) || 0) + 1);
    const tent = s.q[q.id]!.tent;
    // o motivo de estar na fila é a última tentativa fraca: um erro (com a letra marcada) ou um acerto com a dica
    const motivo = [...tent].reverse().find(fraca) ?? tent[tent.length - 1];
    const errou = !motivo.ok;
    // a letra marcada só aparece se ainda for errada pelo gabarito de hoje (o oficial pode ter substituído o do Aprendice)
    const letra = errou ? (motivo.letra !== null && motivo.letra === q.gab ? undefined : motivo.letra) : undefined;
    erros.push({ id: q.id, letra, dica: !errou, ts: motivo.ts, hoje: m.vence <= agora, vence: m.vence, nErros: tent.filter((t) => !t.ok && (t.letra === null || t.letra !== q.gab)).length, acertos: m.acertos });
    if (m.vence <= agora) continue; // as de hoje vêm de questoesVencidas (conta também as que entram no lugar de retiradas)
    const dia = dias.find((x) => x.d === iniDia(m.vence));
    if (dia) dia.n++;
    if (proxima === null || m.vence < proxima) proxima = iniDia(m.vence);
  }
  const vencidas = questoesVencidas(mc, s, agora, ag);
  const hoje = vencidas.length;
  dias[0].n = hoje;
  const conteudos = [...porSub].map(([sub, n]) => ({ sub, n })).sort((a, b) => b.n - a.n);
  erros.sort((a, b) => a.vence - b.vence || b.ts - a.ts);
  return { emRevisao: Math.max(emRevisao, hoje), hoje, dias, proxima: hoje ? hoje0 : proxima, conteudos, superadas, primeira: vencidas[0]?.id ?? null, erros };
}

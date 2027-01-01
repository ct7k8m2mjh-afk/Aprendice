import type { Letra, MateriaId } from '../dados/tipos';
import type { FiltroRegiao, RegiaoId } from '../logica/regiao';
import type { ProgressoGeral } from '../logica/revisaoGeral';
import type { ProgressoLivro } from '../logica/revisaoLivro';

/** Mesmo formato do protótipo (S.q[id].tent), para a migração não perder nada. */
export interface Tentativa {
  /** null: deixada em branco no simulado (conta como erro e entra na revisão espaçada; revisão de 19/11/2026, casca 20) */
  letra: Letra | null;
  ok: boolean;
  ts: number;
  seg: number;
  /** certeza marcada pelo aluno. Só em respostas antigas: a escolha saiu da tela (dono, 02/12/2026); o campo continua
   *  sendo lido sem erro (princípio 7), mas não é mais gravado nem pesa na revisão. */
  conf?: 'certeza' | 'acho' | 'chute' | null;
  dica?: number;
  /** de onde veio a resposta (novo; opcional): escada | treino | revisao | simulado */
  ctx?: string;
}

/** `rev`: marcada em "Revisar depois"; `revEm`: quando (só nas marcadas a partir de 01/2027; serve para a última vir primeiro) */
export interface EstadoQuestao { tent: Tentativa[]; rev?: boolean; revEm?: number }

export interface FlashRec { etapa: number; vence: number; hist: { ts: number; v: 'a' | 'q' | 'e'; c?: string }[] }

/** "Curtiu este cartão?": 1 sim, -1 não (sai das sessões), 0 o aluno trouxe de volta */
export interface Gosto { g: 1 | -1 | 0; tipo?: string; mod?: string; ts: number }

export interface SimuladoResultado { nome: string; acertos: number; total: number; seg: number; ts: number }

/** Revisão em slides (comandos 24 e 26): uma resposta de questão dentro do ciclo de 5 tempos. */
export interface RespRevisao { id: string; letra: Letra; ok: boolean; conf?: Tentativa['conf'] }
/** "lembrar sem olhar": a = lembrou, q = quase, e = não lembrou. Chave: "<conteúdo>#<slide>" ou "<conteúdo>#<slide>:<linha>" (fixe). */
export type Lembrou = 'a' | 'q' | 'e';

/** Uma sessão completa do ciclo de 5 tempos num conteúdo. */
export interface SessaoRevisao {
  ts: number;
  seg: number;
  /** 1. pergunta primeiro */
  pre: RespRevisao[];
  /** 2 e 3. ver acontecer (frase-chave, fórmula) e lembrar sem olhar (o slide fixe vira 3 lacunas) */
  lembrou: Record<string, Lembrou>;
  /** 4. aplicar em questão nova */
  apl: RespRevisao[];
}

/** Sessão em andamento (retomar de onde parou). fase: 0 pergunta · 1 ver · 2 lembrar · 3 aplicar · 4 voltar */
export interface AndamentoRevisao {
  ts0: number;
  seg: number;
  fase: 0 | 1 | 2 | 3 | 4;
  /** posição dentro da fase (questão ou slide) */
  i: number;
  /** questões escolhidas no começo (não mudam no meio da sessão) */
  idsPre: string[];
  idsApl: string[];
  pre: RespRevisao[];
  lembrou: Record<string, Lembrou>;
  apl: RespRevisao[];
}

/** Estado da revisão de um conteúdo. etapa/vence: quando o conteúdo volta (5. voltar no dia certo). */
export interface RevisaoConteudo { etapa: number; vence: number; hist: SessaoRevisao[]; and?: AndamentoRevisao | null }

export interface EstadoMateria {
  q: Record<string, EstadoQuestao>;
  ult: string | null;
  sims: SimuladoResultado[];
  flash: Record<string, FlashRec>;
  flg: Record<string, Gosto>;
  sessoes: { ts: number; seg: number }[];
  /** revisão em slides por conteúdo (sub). Opcional: estados antigos não têm; a migração v4 cria vazio. */
  revs?: Record<string, RevisaoConteudo>;
  /** revisão geral da matéria (comando 37): progresso por tópico (id do tópico em docs/revisao/<m>/geral.json; em fs os
   *  prefixos FK e SK separam Filosofia e Sociologia). Lido, marcado para rever e o momento da mudança. A migração v8
   *  cria vazio; estados antigos não têm. */
  geral?: ProgressoGeral;
  /** revisão em livro (13/12/2026; logica/revisaoLivro.ts): por tópico com lição, as paradas entendidas ou marcadas para
   *  voltar depois, onde o aluno parou e as respostas do Confira; e o último tópico aberto. Campo novo e OPCIONAL:
   *  estados antigos não têm, a versão do estado não muda e nada do que existia muda de formato. */
  livro?: ProgressoLivro;
}

export interface Perfil {
  nome: string;
  email: string;
  provasAlvo: string[];
  meta: number; // questões por semana
  criadoEm: number;
  /** data de cada prova-alvo, "AAAA-MM-DD" (v7, comando 24 fase 2): a agenda da revisão conta a partir da próxima */
  datasProva?: Record<string, string>;
  /** dias da semana em que o aluno estuda (`meta-dias-de-estudo`, aprovado em 01/01/2027). Opcional: sem ele, a semana inteira */
  dias?: DiasDeEstudo;
}
/** `d`: 0 = segunda ... 6 = domingo; `em`: quando o aluno escolheu (entre dois aparelhos, vale a escolha mais nova) */
export interface DiasDeEstudo { d: number[]; em: number }

/** Item de simulado. Questões do banco por matéria trazem m; questões de prova completa trazem p (id da prova),
 *  a (área segundo a própria prova) e m só quando a prova separa por matéria. Campos novos são opcionais: dados antigos seguem válidos. */
export interface ItemSimulado { m?: MateriaId; id: string; p?: string; a?: string }

export interface SimuladoAndamento {
  sid: string;
  titulo: string;
  modo: 'prova' | 'treino'; // prova: resultado no fim; treino: resolução após cada resposta
  itens: ItemSimulado[];
  resp: Record<string, { letra: Letra; seg: number; conf?: Tentativa['conf']; ts?: number; /** com "Resolução após cada resposta": o aluno confirmou e viu a correção */ vista?: true }>;
  marcadas: string[];
  i: number;
  limiteSeg: number | null;
  usadoSeg: number;
  iniciadoEm: number;
  pausado: boolean;
}

export interface SimuladoFeito {
  sid: string;
  titulo: string;
  modo: 'prova' | 'treino';
  ts: number;
  seg: number;
  acertos: number;
  total: number;
  porMateria: Partial<Record<MateriaId, { acertos: number; total: number }>>;
  /** resultado por área da prova (provas completas) */
  porArea?: Record<string, { acertos: number; total: number }>;
  /** `ts`: momento da resposta (prova inteira, desde 30/12/2026). Opcional: resultados antigos não têm, e vale a entrega */
  itens: { m?: MateriaId; id: string; letra: Letra | null; ok: boolean; p?: string; a?: string; ts?: number }[];
  /** prova inteira: as respostas já estão nas matérias, como tentativas (30/12/2026; logica/tentativasSimulado.ts). Sem
   *  ele, o resultado é de antes e o site as leva uma vez (estado/trazSimulados.ts) */
  naRevisao?: 1;
}

export interface SessaoTreino { it: { k: 'q' | 'f' | 'c'; id: string }[]; i: number; res: Record<string, 'a' | 'q' | 'e'>; t0: number }

/** Treino geral de TODAS as matérias (Início, comando 32): questões reais de prova sorteadas e misturadas.
 *  Cada item traz a matéria; a resposta conta na matéria da questão (materias[m].q[id], ctx 'misto').
 *  res: chave "<m>:<id>" -> a (acertou) | e (errou). */
export interface SessaoMisto { it: { m: MateriaId; id: string }[]; i: number; res: Record<string, 'a' | 'e'>; t0: number }

/** Sessão da tela Hoje ou do Escudo TRI (comando 24, fase 3): as questões do plano do dia, na ordem, de várias matérias.
 *  Mesmo formato do Treino geral (SessaoMisto) + de onde veio e o dia em que foi montada (no dia seguinte, refaz). */
export interface SessaoHoje extends SessaoMisto { tipo: 'hoje' | 'escudo'; dia: number }

/** Plano de estudos do Início (Aaron, 24/12/2026): o que o aluno escolheu estudar hoje. Vale só no dia em que foi
 *  montado (`dia` = início do dia, no fuso do aparelho); no dia seguinte começa vazio. `itens`: 'rev' (a revisão do dia)
 *  ou "<matéria>|<id do tema>", na ordem em que entraram, até 4; `feitas`: os que o aluno marcou como feitos. */
export interface MarcoPlano {
  /** quando o item entrou no plano (ms) */
  t: number;
  /** tamanho da sessão do item quando entrou: questões do tema (até 10) ou revisões do dia */
  n: number;
  /** o site já marcou este item como feito sozinho uma vez (se o aluno desmarcar, não marca de novo) */
  a?: 1;
}

export interface PlanoEstudos { dia: number; itens: string[]; feitas: string[]; marcos?: Record<string, MarcoPlano> }

export interface Preferencias {
  tema: 'claro' | 'escuro' | 'sistema'; menuFechado: boolean; ultimaMateria: MateriaId | null;
  /** questões por rodada do Treino geral de todas as matérias ("Personalizar"; padrão 15) */
  rodadaMisto?: number;
  /** região das minhas provas escolhida à mão (v6; null = automática, pelas provas-alvo). logica/regiao.ts */
  regioes?: RegiaoId[] | null;
  /** filtro de região onde o aluno pratica (v6): minha região (+ ENEM), todas, ou uma região só */
  filtroRegiao?: FiltroRegiao;
  /** minutos da sessão do dia na tela Hoje (15, 25 ou 40; padrão 25). Opcional: estados antigos não têm */
  minutosHoje?: number;
}

export interface Estado {
  /** 1: formato inicial; 2: Filosofia e Sociologia unidas em 'fs'; 3: questões de sites didáticos retiradas, histórico
   *  levado à questão de prova equivalente ou guardado no id antigo (migracao.ts, migraEstado); 4: revisão em slides por
   *  conteúdo (EstadoMateria.revs, comandos 24 e 26); 5: Treino geral de todas as matérias (treinoMisto, comando 32).
   *  6: região das provas (pref.regioes, pref.filtroRegiao; pedido do dono de 09/11/2026).
   *  7: agenda pela data da prova (perfil.datasProva, revisaoDesde; comando 24 fase 2).
   *  8: revisão geral da matéria (EstadoMateria.geral, comando 37). Estado novo nasce na 8. */
  versao: 2 | 3 | 4 | 5 | 6 | 7 | 8;
  perfil: Perfil | null;
  materias: Partial<Record<MateriaId, EstadoMateria>>;
  simulado: SimuladoAndamento | null;
  simuladosFeitos: SimuladoFeito[];
  treino: Partial<Record<MateriaId, SessaoTreino>>;
  /** Treino geral de todas as matérias em andamento (v5); null quando não há */
  treinoMisto: SessaoMisto | null;
  pref: Preferencias;
  migradoDe: string[];
  /** v7: momento em que a revisão passou para a regra nova (agenda pela data da prova, saída com 3 acertos espaçados).
   *  Tentativas anteriores seguem a regra antiga até esse momento (logica/revisao.ts, memoriaDe). 0 = estado novo. */
  revisaoDesde?: number;
  /** simulados começados e não entregues, além do aberto (`simulado`), salvos para continuar depois (pedido do dono,
   *  27/11/2026; logica/simuladosAndamento.ts). Opcional: estados antigos não têm, e nada muda para eles */
  simuladosPendentes?: SimuladoAndamento[];
  /** sessão da tela Hoje / Escudo TRI em andamento (fase 3). Opcional: estados antigos não têm, e nada se perde */
  sessaoHoje?: SessaoHoje | null;
  /** plano de estudos do dia, montado no Início (logica/planoEstudos.ts). Opcional: estados antigos não têm, e nada
   *  muda para eles; não é progresso (nenhuma resposta depende dele) */
  planoEstudos?: PlanoEstudos | null;
  /** perfil guardado ao sair da conta (revisão de 19/11/2026, casca 38): nome, provas-alvo, datas e meta voltam ao entrar
   *  de novo. Opcional: estados antigos não têm, e nada muda para eles */
  perfilSalvo?: Perfil | null;
  /** perfis guardados por conta (chave = e-mail em minúsculas; revisão de 20/11/2026, casca N5): só voltam para o mesmo
   *  e-mail. Substitui `perfilSalvo` (lido uma vez e movido para cá). Opcional: estados antigos não têm */
  perfisSalvos?: Record<string, Perfil>;
  /** contas de verdade (20/11/2026): id da conta na nuvem dona do progresso guardado neste aparelho. Sem ele, o progresso
   *  é anterior às contas e é juntado ao da primeira conta que entrar (princípio 7). Opcional: estados antigos não têm */
  conta?: string;
  /** modo de demonstração (só neste aparelho; revisão funcional de 02/12/2026): o progresso de quem sai fica guardado
   *  POR CONTA (chave = e-mail em minúsculas) e só volta para o mesmo e-mail; quem entra com outro e-mail começa do zero.
   *  Opcional: estados antigos não têm (o progresso deles fica com a conta que entrar, estado/conta.ts) */
  progressosSalvos?: Record<string, ProgressoConta>;
  /** modo de demonstração: resumo (SHA-256) da senha de cada conta deste aparelho, para recusar senha errada. Nunca a senha */
  senhasLocais?: Record<string, string>;
  /** momento da última mudança feita pelo aluno (desempate ao juntar com a nuvem: sessão em andamento e preferências de
   *  estudo ficam com o lado mais recente). Opcional: estados antigos não têm */
  mexidoEm?: number;
}

/** O que é de cada aluno no modo de demonstração (o resto, como tema e menu recolhido, é do aparelho). */
export type ProgressoConta = Pick<Estado, 'materias' | 'simulado' | 'simuladosFeitos' | 'treino' | 'treinoMisto' | 'simuladosPendentes' | 'sessaoHoje' | 'revisaoDesde' | 'planoEstudos'>;

export function estadoMateriaVazio(): EstadoMateria {
  return { q: {}, ult: null, sims: [], flash: {}, flg: {}, sessoes: [], revs: {}, geral: {} };
}

export function estadoVazio(): Estado {
  return {
    versao: 8,
    perfil: null,
    materias: {},
    simulado: null,
    simuladosFeitos: [],
    treino: {},
    treinoMisto: null,
    pref: { tema: 'claro', menuFechado: false, ultimaMateria: null, regioes: null, filtroRegiao: 'minha' },
    migradoDe: [],
    revisaoDesde: 0,
  };
}

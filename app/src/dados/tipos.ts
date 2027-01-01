// Tipos do conteúdo (gerado por scripts/converte.py a partir de app-atual/).

export type MateriaId =
  | 'bio' | 'qui' | 'mat' | 'por'
  | 'fis' | 'his' | 'geo' | 'ing' | 'fs';

/** Ids que existiram e foram unidos (comando 18 do dono): Filosofia e Sociologia viraram 'fs'. Só a migração e as rotas antigas usam. */
export type MateriaIdAntiga = 'fil' | 'soc';
export const MATERIA_UNIDA: Record<MateriaIdAntiga, MateriaId> = { fil: 'fs', soc: 'fs' };
/** Id atual de uma matéria (traduz os ids antigos de Filosofia e de Sociologia). */
export function materiaAtual(id: string | undefined | null): MateriaId | undefined {
  if (!id) return undefined;
  return (MATERIA_UNIDA as Record<string, MateriaId>)[id] || (id as MateriaId);
}

export type Letra = 'A' | 'B' | 'C' | 'D' | 'E';

export interface Questao {
  id: string;
  escola: string;
  ano: string;
  n: string;
  banca: string;
  fase: string;
  enun: string;
  alts: Partial<Record<Letra, string>>;
  gab: Letra;
  /** Origem do gabarito quando não é o oficial (princípio 2): 'resolucao' = resolução publicada (cursinho);
   *  'aprendice' = a banca não publicou gabarito; dois especialistas, às cegas, chegaram à mesma letra. */
  gabFonte?: 'resolucao' | 'aprendice';
  modulo: string;
  sub: string;
  dif: number;
  degrau: number;
  conceito: string;
  pista: string;
  url: string;
  origem: 'prova' | 'site';
  figura: boolean;
  /** motivo pelo qual a questão está fora do ar (ex.: sem link da fonte) */
  pendente?: string;
  /** matéria real fora das 9 do site (ex.: Artes, Educação Física; conteudo-fonte/outra-materia.json, decisão do dono de
   *  13/11/2026): a questão não aparece em nenhuma listagem por matéria, só no simulado da prova inteira */
  outraMateria?: string;
  /** anulada pelo Aprendice (motivo; conteudo-fonte/anuladas-aprendice.json, decisão do dono de 13/11/2026): vale como
   *  anulada pela banca, fora do site (vem com pendente) e fora do simulado da prova inteira */
  anuladaAprendice?: string;
  /** 1: o nome do conteúdo traz a alternativa certa e nenhuma outra; 2: o conceito; 3: os dois (scripts/entrega.py). Ver logica/escada.ts */
  ent?: 1 | 2 | 3;
  /** questão indisponível (conteudo-fonte/indisponiveis.json, decisão do dono de 19/11/2026: a banca do Aprendice acha o
   *  gabarito oficial errado, sem errata): aparece na lista do conteúdo com o print e o selo "Questão indisponível", sem
   *  responder, sem gabarito e sem correção; fora de treinos, simulados, revisão e contagens */
  indisponivel?: true;
  /** questão só de texto, transcrita da camada de texto da prova oficial (parágrafos como a banca organizou) */
  transcricao?: Transcricao;
  /** resolução embutida (questões de prova completa aprovadas pela banca) */
  res?: Resolucao;
  /** questão vinda de uma prova completa: print em conteudo/<print> e id da prova (provas/<prova>/) */
  print?: string;
  /** largura e altura do print em pixels, quando já se sabem (provas completas): a tela guarda o lugar da imagem */
  dim?: [number, number];
  /** onde está o número da questão no print (dono, 07/12/2026: número só nos simulados da prova inteira):
   *  `cw`/`ch` = corte do topo em fração da largura e da altura; `m` = caixa a cobrir [x0, y0, x1, y1] em fração; `f` = cor do fundo em volta do número (sem ela, branco) */
  np?: { cw?: number; ch?: number; m?: [number, number, number, number]; f?: string;
    /** traço que separava esta questão da seguinte, no pé do print: quanto cortar, em fração da largura (pw) e da altura (ph) */
    pw?: number; ph?: number;
    /** traço vertical entre as colunas da página, na beira do print: quanto cobrir à esquerda (e) e à direita (d), em fração da
     *  largura; [largura, começo, fim] quando o traço ocupa só parte da altura (o resto da beira pode ter a letra da alternativa) */
    e?: number | [number, number, number]; d?: number | [number, number, number];
    /** outras tampas brancas [x0, y0, x1, y1]: risco do pé da página e letras da coluna vizinha no meio de print montado de dois pedaços */
    x?: [number, number, number, number][] };
  prova?: string;
  /** texto e transcrição ficam em <m>/txt/<conteúdo>.json (carregados com a questão, para o banco ficar leve) */
  txt?: 1;
  /** questão de site retirada (comando 21): só guarda o lugar do histórico do aluno no desempenho; nunca é mostrada */
  retirada?: true;
  /** número impresso no caderno oficial, com o dia/caderno, em provas que renumeram o 2º caderno (ex.: "9 (2º dia)") */
  nq?: string;
  /** a questão já tem resolução comentada em res/<conteúdo>.json (marcado no build; treino geral de todas as matérias) */
  cr?: 1;
  /** região de prática da prova da questão (scripts/converte.py, marca_regioes): nac (ENEM), sp, se (RJ, MG, ES), sul, ne, no, co */
  rg?: 'nac' | 'sp' | 'se' | 'sul' | 'ne' | 'no' | 'co';
  /** estado (UF) da prova; o ENEM não tem */
  uf?: string;
  /** a mesma questão já aparece com este id (outro caderno da mesma prova, ou outra prova): as duas não entram na mesma lista (marca_repetidas) */
  rep?: string;
}

/** Questão elaborada pelo Aprendice (princípio 1): identificada como "Questão Aprendice" e sem fonte, crédito ou link de
 *  origem na tela, de onde quer que tenha saído o conteúdo (dono, 02/12/2026). Os dados de origem ficam guardados. */
export function ehQuestaoAprendice(q: Partial<Pick<Questao, 'origem' | 'escola'>>): boolean {
  return q.origem === 'site' || /^quest[aã]o aprendice$/i.test((q.escola || '').trim());
}

/** Número da questão para mostrar ao aluno: o do caderno oficial quando a prova renumera cadernos; senão o da prova. */
export function numeroQuestao(q: Pick<Questao, 'n' | 'nq'>): string { return q.nq || q.n; }

/** De onde vem o gabarito, como aparece ao aluno (princípio 2). */
export function origemGabarito(q: Pick<Questao, 'gabFonte'>): string {
  if (q.gabFonte === 'aprendice') return 'Gabarito do Aprendice: a banca não publicou gabarito oficial';
  if (q.gabFonte === 'resolucao') return 'Gabarito de resolução publicada';
  return 'Gabarito oficial';
}

/** Aviso que acompanha a questão com gabarito do Aprendice em toda parte: antes de responder, na correção e na aba Fonte
 *  (princípio 2; revisão de 19/11/2026). Nulo quando o gabarito é publicado ou a questão está indisponível. */
export function avisoGabarito(q: Pick<Questao, 'gabFonte' | 'indisponivel'>): string | null {
  return q.gabFonte === 'aprendice' && !q.indisponivel ? origemGabarito(q) : null;
}

/** Texto de uma questão de prova (arquivo txt/<conteúdo>.json). */
export interface TextoQuestao { enun: string; transcricao?: Transcricao }

/** Parágrafo transcrito: a = alinhamento (e esquerda, c centro, d direita); t com **negrito**, ~~itálico~~ e quebras \n. */
export interface Transcricao { enun: { a: 'e' | 'c' | 'd'; t: string }[]; alts: Partial<Record<Letra, string>> }

export interface Passo {
  faz: string; conta: string; porque: string; tipo?: string;
  /** de onde vem o trecho ("Texto I · versos 1 a 3"), etiqueta do cartão da prova (modelo de Português, dono, 02/12/2026) */
  onde?: string;
  /** palavras e contexto de que o aluno precisa, fora do raciocínio: [termo, explicação] (caixa azul com o "i") */
  notas?: [string, string][];
}

export interface Resolucao {
  antes?: { texto?: string; formulas?: string[]; simbolos?: [string, string][] };
  pista?: string;
  passos?: Passo[];
  resposta?: string;
  checagem?: string;
  erradas?: Partial<Record<Letra, string>>;
  armadilha?: string;
  alerta?: string;
  essencial?: { pede?: string; chave?: string; cuidado?: string };
  /** a conta como no caderno, linha por linha (animada no app) */
  quadro?: { linha: string; nota?: string; destaque?: string }[];
  /** outros jeitos de resolver */
  caminhos?: { nome: string; ideia: string }[];
  /** decisão da banca sobre visual/animação extra (roteiro para produção futura) */
  visual?: { cabe: boolean; porque?: string; tipo?: string; roteiro?: string };
}

export interface CartaoTeoria {
  sub: string;
  titulo: string;
  oque?: string;
  identificar?: string;
  exemplo?: string;
  caderno?: string[];
  cuidado?: string;
}

export interface Conteudo { id: string; nome: string }

export interface Modulo {
  id: string;
  nome: string;
  resumo: string;
  formulas: string[];
  erro: string;
  cartoes: CartaoTeoria[];
  subs: Conteudo[];
}

export interface Area { id: string; nome: string; mods: string[]; resumo?: string; topicos?: string[] }

export interface Flashcard {
  id: string;
  mod: string;
  sub: string;
  tipo?: string;
  frente: string;
  verso: string;
  essencial?: string[];
  aceita?: string[];
  /** respostas aparentadas que valem "Foi quase" (dono, 16/12/2026): função da mitocôndria, certa = produção de energia,
   *  "respiração celular" = quase. Conferidas com a mesma tolerância de grafia da resposta certa (logica/grafia.ts). */
  quase?: string[];
  erro_comum?: string;
  peso?: number;
  fonte?: string;
  img?: string;
  credito?: string;
}

export interface Completar {
  id: string;
  mod: string;
  sub: string;
  frase: string;
  resp: string;
  aceita?: string[];
  fonte?: string;
}

export interface Verbete { termo: string; formas: string[]; def: string; origem?: string; exemplo?: string; fonte?: string }

export interface Figura { t: string; u: string; subs: string[]; fonte: string; licenca: string }

export interface MateriaConteudo {
  id: MateriaId;
  modulos: Modulo[];
  areas: Area[];
  glossario: Record<string, string>;
  dic: Verbete[];
  flash: Flashcard[];
  flashImg: Flashcard[];
  essencial: { abc: string[]; completar: Completar[] };
  alias: Record<string, string>;
}

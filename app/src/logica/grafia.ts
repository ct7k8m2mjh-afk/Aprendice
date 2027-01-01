/**
 * Grafia da resposta curta do flashcard (decisão do dono, 16/12/2026): a resposta certa escrita sem acento, com acento
 * trocado, sem hífen ou com uma letra errada CONTA COMO CERTA; o site avisa em poucas palavras ("Faltou o acento.") e pinta
 * num tom da matéria, na palavra certa, o que o aluno errou. Puro (sem DOM): só compara a resposta com as formas do cartão.
 *
 * Tolerância (plano aprovado pelo dono):
 * - acento (falta, sobra, troca, ç/c) e hífen/espaço entre palavras: sempre aceitos; artigo e preposição omitidos ou
 *   trocados em resposta composta também ("pacto varsovia" por "Pacto de Varsóvia");
 * - erro de letra, contado sem acento e sem maiúscula, por palavra (Damerau-Levenshtein): palavra de 1 a 3 letras, nenhum;
 *   de 4 a 9, um; de 10 ou mais, dois. Confusão de som do português custa meio erro: s/z, s/ss, ç/ss/s, c/s antes de e/i,
 *   sc/xc soando como s, x/ch, sh/ch (nome estrangeiro), g/j antes de e/i, h inicial omitido ou acrescentado, letra
 *   dobrada (rr/r, ss/s, ll/l), l/u em fim de sílaba;
 * - sigla (forma certa toda maiúscula, até 5 letras), número, numeral por extenso e símbolo: só a forma exata (o acento
 *   do numeral, "três", continua livre). O valor do número é conferido em correcao.ts;
 * - erro de letra por palavra como acima; numa frase inteira (5 palavras de conteúdo ou mais), até um por palavra e até
 *   dois na frase (16/12/2026: antes, na frase, só acento, hífen e espaço);
 * - letra trocada pela tecla do lado (mesma fileira do teclado) custa 0,75: é o erro de digitação mais provável;
 * - singular e plural da mesma palavra casam sem aviso de letra (não em nome próprio nem em frase); o acento que faltou
 *   continua avisado, e a forma no mesmo número da digitada ganha da outra.
 * Travas (dão 'nao' mesmo dentro da tolerância; o resultado traz trava: true, e a correção dá "errado"):
 * (a) a palavra digitada (ou o singular dela) é outra palavra do vocabulário da matéria que não é forma aceita do cartão;
 * (b) a palavra digitada está tão perto ou mais perto de outra palavra do vocabulário do que da palavra certa;
 * (c) prefixo de sentido oposto (PARES e NEGACOES, prefixos.ts), também quando o resto da palavra só bate com tolerância
 *     ("hipertonica" por "hipotônico"), e também quando o aluno separa ou junta as palavras ("hiper-tônico");
 * (d) primeira letra diferente, salvo h inicial e as trocas de som c/s, s/z, x/ch, g/j (vale também na 2ª palavra de
 *     uma resposta juntada: "eritroblastosebetal" não é "Eritroblastose fetal");
 * (e) sufixo de nomenclatura trocado: -ato/-ito/-eto, -ano/-eno/-ino, -ol/-al/-il/-ona, -ase/-ose/-ise, -topo/-tono/-baro,
 *     -ico/-oso ("sulfito" não é "sulfato", "lactose" não é "lactase");
 * (f) fim da palavra que muda a palavra, na resposta de uma palavra só: "menina" não é "Meninos", "modo" não é "Moda"
 *     (fimMuda, palavrasIrmas.ts; 22/12/2026). A concordância da mesma palavra ("endotérmico") continua tolerada.
 * Por matéria (16/12/2026, revisão): em Português a flexão e o acento são o conteúdo ("haviam" por "havia", "àquele" por
 * "aquele", "por que" por "porque"): só vale faltar acento (na palavra de até 4 letras, fora de à, é, têm, pôr... quando
 * são o foco do cartão: "Sao vendidas" vale, "Eles tem" não; acentoPtOk), sem juntar/separar palavras e sem pular artigo. O
 * erro de letra nas duas últimas letras só vale quando é tropeço de digitação ("Metáfors", "Paradoxi", "Sujeit"), em
 * palavra de 5 letras ou mais; não vale quando a digitada tem cara de outra flexão ou de outra palavra ("haviam",
 * "proibido", "seje", "leitora", "margem"; flexaoNoFim) nem quando fica tão perto da outra forma que a pergunta mostra
 * quanto da certa ("havim", "proibid"; formaDaPergunta). Até 25/12/2026, qualquer letra errada no fim dava errado. Em Inglês, na palavra com cara de inglês, não há as trocas de som do
 * português; a palavra de até 4 letras tem de vir certa e a de 5 só aceita uma consoante trocada por outra ("Conic" por
 * "Comic"; quiet x quite, throw x threw continuam erradas); as respostas em português dos cartões de Inglês ("Margem",
 * "Algo muito fácil") seguem as regras do português.
 */
import { NEGACOES, PARES } from './prefixos';
import { fimMuda, irmasDe, PALAVRAS_COMUNS } from './palavrasIrmas';

/** 'espaco': o espaço entre duas palavras faltou (n = 1, sobre o espaço da certa) ou sobrou (n = 0, onde entrou) */
export type TipoMarca = 'acento' | 'faltou' | 'trocou' | 'sobrou' | 'hifen' | 'espaco';
/** Trecho [i, i + n) da palavra certa a marcar num tom da matéria. 'sobrou' (o aluno pôs letra a mais), o hífen e o espaço que
 *  sobraram têm n = 0: i é a posição, na certa, onde entrou o que sobrou. */
export interface MarcaGrafia { i: number; n: number; tipo: TipoMarca }
export interface Grafia {
  /** a forma do cartão que casou, escrita certo (é nela que as marcas se aplicam) */
  certa: string;
  /** o que o aluno escreveu (sem espaços nas pontas) */
  digitada: string;
  tipos: ('acento' | 'letra' | 'hifen' | 'espaco')[];
  marcas: MarcaGrafia[];
  /** aviso curto, sem emoji, no máximo duas ideias: "Faltou o acento.", "Faltou a cedilha.", "Faltou o acento e a cedilha.",
   *  "Faltou o acento. Erro de digitação." */
  aviso: string;
}
/** casa: 'exata' | 'grafia' | 'nao'; trava: não casou porque a palavra digitada é outro termo (travas a, b, c, e) */
export interface ResultadoGrafia { casa: 'exata' | 'grafia' | 'nao'; grafia?: Grafia; trava?: boolean }
/** materia: o id da matéria ('bio', 'por', 'ing'...); sem ela, vale a do vocabulário. foco: o essencial do cartão (em
 *  Português, a palavra curta em que o acento é a gramática só precisa vir acentuada quando é o foco do cartão; em toda
 *  matéria, o radical que o cartão dá como essencial, "endotérmic", é a própria palavra certa e não barra nas travas).
 *  pergunta: o texto da pergunta do cartão e as respostas aparentadas dele (campo quase). Em Português, a outra forma da
 *  palavra certa que aparece ali, como "Haviam" no cartão de "Havia", não passa por erro de digitação (formaDaPergunta) */
export interface OpcoesGrafia { materia?: string; foco?: string[]; pergunta?: string }

declare const MARCA_VOCAB: unique symbol;
/** Vocabulário da matéria (palavras das respostas dos cartões, do dicionário e as palavras-irmãs), usado nas travas (a) e
 *  (b). Opaco: só criaVocab o monta. */
export type Vocab = { readonly [MARCA_VOCAB]: true };

type Modo = 'geral' | 'pt' | 'en';
/** uma letra da palavra: o = original em minúscula (com acento), b = base (sem acento), p = posição na forma certa;
 *  sep = espaço ou hífen entre duas palavras que o aluno separou */
interface Le { o: string; b: string; p: number; sep?: ' ' | '-' }
interface VocabDentro {
  palavras: Set<string>;
  /** palavras e o singular delas */
  formas: Set<string>;
  /** as palavras como vieram (dos termos, dos exatos e as comuns), sem os singulares calculados */
  reais: Set<string>;
  /** índice por tamanho e primeira letra (e segunda, quando a primeira é h) */
  indice: Map<string, string[]>;
  /** palavra -> os verbetes do dicionário de que ela é forma (número do verbete) */
  familia: Map<string, number[]>;
  letras: Map<string, Le[]>;
  materia?: string;
}

/** sem acento e em minúsculas: a forma de comparar letras */
function semAcento(s: string): string { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
/** apóstrofo curvo vira reto, travessão e traço viram hífen (um caractere por outro: as posições não mudam) */
function tipografia(s: string): string { return s.replace(/[’‘`]/g, "'").replace(/[‐‑–—−]/g, '-'); }
/** igualdade "exata": ignora só maiúsculas, espaços a mais e a pontuação final */
function limpa(s: string): string { return tipografia(String(s || '').normalize('NFC')).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[\s.;:!?,]+$/, ''); }

/** artigos e preposições que podem faltar (ou sobrar, ou trocar) numa resposta composta; "com", "sem", "para" e "por"
 *  mudam o sentido e não entram */
const FUNCIONAIS = new Set('o a os as de do da dos das em no na nos nas num numa ao aos'.split(' '));
/** numerais por extenso valem como número: só a forma exata (a menos do acento) */
const NUMERAIS = new Set(('zero um uma dois duas tres quatro cinco seis sete oito nove dez onze doze treze catorze quatorze quinze '
  + 'dezesseis dezessete dezoito dezenove vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem cento duzentos '
  + 'duzentas trezentos trezentas mil milhao milhoes bilhao bilhoes meio meia metade dobro triplo').split(' '));
const PONTA = /^[.,;:!?()[\]{}"'“”«»…]+|[.,;:!?()[\]{}"'“”«»…]+$/g;
/** letras, com apóstrofo no meio ("don't", "d'água") */
const SO_LETRAS = /^\p{L}+(?:'\p{L}+)*$/u;

/** palavra da resposta ou da forma certa: txt como escrito, b sem acento, ini = posição na frase; sep = o que vem antes
 *  dela (espaço ou hífen) e sepPos = onde; func = artigo/preposição; exata = só vale igual (sigla, número, símbolo);
 *  propria = nome próprio no meio da forma certa ("Getúlio Vargas"): não tem singular e plural */
interface Tok { txt: string; b: string; ini: number; sep: '' | ' ' | '-'; sepPos: number; func: boolean; exata: boolean; propria?: boolean }

function tokens(s: string, ehAlvo: boolean): Tok[] {
  const pedacos: { txt: string; ini: number }[] = [];
  // separa por espaço e pelo hífen entre duas letras ("sódio-potássio"); o sinal de número ("-6", "+6") fica na palavra
  for (const m of s.matchAll(/\S+/g)) {
    let ini = m.index || 0;
    for (const parte of m[0].split(/(?<=\p{L})-(?=\p{L})/u)) {
      let txt = parte, k = ini;
      const cab = /^[.,;:!?()[\]{}"'“”«»…]+/.exec(txt);
      if (cab) { k += cab[0].length; txt = txt.slice(cab[0].length); }
      txt = txt.replace(PONTA, '');
      if (txt && !/^-+$/.test(txt)) pedacos.push({ txt, ini: k });
      ini += parte.length + 1;
    }
  }
  const out: Tok[] = [];
  pedacos.forEach((x, n) => {
    let sep: Tok['sep'] = '', sepPos = -1;
    if (out.length) {
      const ant = out[out.length - 1], fim = ant.ini + ant.txt.length, vao = s.slice(fim, x.ini);
      const e = vao.search(/\s/), h = vao.search(/-/);
      if (e >= 0) { sep = ' '; sepPos = fim + e; } else if (h >= 0) { sep = '-'; sepPos = fim + h; } else { sep = ' '; sepPos = fim; }
    }
    const b = semAcento(x.txt);
    let func = false, exata = false, propria = false;
    if (!SO_LETRAS.test(x.txt) || NUMERAIS.has(b)) exata = true;
    else if (ehAlvo && x.txt.length <= 5 && x.txt === x.txt.toUpperCase() && x.txt !== x.txt.toLowerCase()) {
      // sigla, ou letra maiúscula sozinha ("Ligada ao X", "Prófase I"); "A"/"O" abrindo a frase é artigo
      if (x.txt.length === 1 && n === 0 && pedacos.length > 1 && FUNCIONAIS.has(b)) func = true; else exata = true;
    } else if (FUNCIONAIS.has(b)) func = true;
    else if (ehAlvo && n > 0 && x.txt[0] !== x.txt[0].toLowerCase()) propria = true;
    out.push({ txt: x.txt, b, ini: x.ini, sep, sepPos, func, exata, propria });
  });
  return out;
}

function letras(t: Pick<Tok, 'txt' | 'ini'>): Le[] {
  const out: Le[] = [];
  for (let k = 0; k < t.txt.length; k++) { const ch = t.txt[k], o = ch.toLowerCase(); out.push({ o, b: semAcento(ch) || o, p: t.ini + k }); }
  return out;
}

/** erros de letra tolerados por palavra, pelo número de letras: 1–3: 0; 4–9: 1; 10+: 2 (palavra inglesa: até 5 letras, 0) */
function orcamento(b: string, ingles = false): number {
  const n = b.replace(/'/g, '').length;
  if (ingles) return n <= 5 ? 0 : n <= 9 ? 1 : 2;
  return n <= 3 ? 0 : n <= 9 ? 1 : 2;
}
/** erros de letra tolerados numa palavra; na frase (5 palavras de conteúdo ou mais), até um por palavra e até dois na
 *  frase toda (casaFrase): o nome longo escrito com uma letra trocada ("Declatação dos Direitos do Homem e do Cidadão")
 *  conta como certo, com aviso (conferência dos cartões de uma palavra, 16/12/2026) */
function limiteLetra(b: string, ingles: boolean, frase: boolean): number { return frase ? Math.min(1, orcamento(b, ingles)) : orcamento(b, ingles); }
/** Em Inglês, muitas respostas são em português ("Margem", "Justo", "Algo muito fácil"): as regras do inglês valem só na
 *  palavra com cara de inglês (w, y, k, th, sh, ck, oo, ee, gh, ph, ou terminada em consoante que o português não usa no
 *  fim), sem acento do português. As outras seguem as regras do português. */
function pareceIngles(txt: string): boolean {
  if (/[áâãàéêíóôõúç]/i.test(txt)) return false;
  const b = txt.toLowerCase();
  return /[wyk]/.test(b) || /(th|sh|ck|oo|ee|gh|ph)/.test(b) || /[bcdfgkpqtv]$/.test(b);
}

const vogal = (b?: string) => !!b && 'aeiou'.includes(b);
const eiDepois = (W: Le[], k: number) => { const x = W[k + 1]; return !!x && !x.sep && (x.b === 'e' || x.b === 'i'); };
const inicio = (W: Le[], k: number) => k === 0 || !!W[k - 1].sep;
const fimSilaba = (W: Le[], k: number) => k > 0 && vogal(W[k - 1].b) && (k + 1 >= W.length || !!W[k + 1].sep || !vogal(W[k + 1].b));
const dobrada = (W: Le[], k: number) => (W[k].b === 'r' || W[k].b === 's' || W[k].b === 'l') && (W[k - 1]?.b === W[k].b || W[k + 1]?.b === W[k].b);
/** c que soa como s: ç, ou c antes de e/i */
const cSibilante = (W: Le[], k: number) => W[k].o === 'ç' || (W[k].b === 'c' && eiDepois(W, k));
/** c mudo de sc/xc antes de e/i ("exceção", "nascer"): soa junto com o s/x de antes */
const cMudo = (W: Le[], k: number) => W[k].b === 'c' && eiDepois(W, k) && (W[k - 1]?.b === 's' || W[k - 1]?.b === 'x') && !W[k - 1]?.sep;
const apos = (l: Le) => l.b === "'";

/** teclas vizinhas na mesma fileira do teclado (ABNT2): a letra trocada pela do lado é o erro de digitação mais comum */
const FILEIRAS = ['qwertyuiop', 'asdfghjklç', 'zxcvbnm'];
function vizinhas(x: string, y: string): boolean {
  return FILEIRAS.some((f) => { const i = f.indexOf(x), j = f.indexOf(y); return i >= 0 && j >= 0 && Math.abs(i - j) === 1; });
}
/** custo da letra trocada pela tecla do lado (conferência dos cartões de uma palavra, 16/12/2026): menos que uma troca
 *  qualquer, para que a palavra certa ganhe de outra palavra do vocabulário só a uma letra de distância por outro caminho
 *  ("préfio" é "prédio" com o f ao lado do d, não "prefixo" sem o x; trava b) */
const VIZINHA = 0.75;

/** custo de trocar a letra A[i] (certa) pela R[j] (digitada); som = valem as trocas de som do português */
function custoTroca(A: Le[], i: number, R: Le[], j: number, som: boolean): number {
  const a = A[i], r = R[j];
  if (a.sep || r.sep) return a.sep && r.sep ? 0 : Infinity;
  const x = a.b, y = r.b;
  if (x === y) return 0;
  if (!som) return vizinhas(x, y) ? VIZINHA : 1;
  if ((x === 's' && y === 'z') || (x === 'z' && y === 's')) return 0.5;
  if ((y === 's' && cSibilante(A, i)) || (x === 's' && cSibilante(R, j))) return 0.5;
  if ((x === 'g' && y === 'j' && eiDepois(A, i)) || (x === 'j' && y === 'g' && eiDepois(R, j))) return 0.5;
  if ((x === 'l' && y === 'u' && fimSilaba(A, i)) || (x === 'u' && y === 'l' && fimSilaba(R, j))) return 0.5;
  // sh e ch soam igual em nome estrangeiro ("Marshall", "marchal")
  if (((x === 's' && y === 'c') || (x === 'c' && y === 's')) && A[i + 1]?.b === 'h' && R[j + 1]?.b === 'h') return 0.5;
  return vizinhas(x, y) ? VIZINHA : 1;
}
/** letra da certa que faltou na digitada */
function custoFalta(A: Le[], i: number, som: boolean): number {
  if (A[i].sep || apos(A[i])) return 0;
  if (som && ((A[i].b === 'h' && inicio(A, i)) || dobrada(A, i) || cMudo(A, i))) return 0.5;
  return 1;
}
/** letra a mais na digitada */
function custoSobra(R: Le[], j: number, som: boolean): number {
  if (R[j].sep || apos(R[j])) return 0;
  if (som && ((R[j].b === 'h' && inicio(R, j)) || dobrada(R, j) || cMudo(R, j))) return 0.5;
  return 1;
}
const semSep = (...x: (Le | undefined)[]) => x.every((l) => l && !l.sep);
/** duas letras vizinhas trocadas de lugar ("auxnia") */
function trocaVizinhas(A: Le[], i: number, R: Le[], j: number): boolean {
  return semSep(A[i], A[i + 1], R[j], R[j + 1]) && A[i].b === R[j + 1].b && A[i + 1].b === R[j].b && A[i].b !== A[i + 1].b;
}
/** uma letra da certa por duas da digitada: x/ch, ç/ss */
function umPorDois(A: Le[], i: number, R: Le[], j: number): boolean {
  if (!semSep(A[i], R[j], R[j + 1])) return false;
  return (A[i].b === 'x' && R[j].b === 'c' && R[j + 1].b === 'h') || (cSibilante(A, i) && R[j].b === 's' && R[j + 1].b === 's');
}
/** duas letras da certa por uma da digitada: ch/x, ss/ç */
function doisPorUm(A: Le[], i: number, R: Le[], j: number): boolean {
  if (!semSep(A[i], A[i + 1], R[j])) return false;
  return (A[i].b === 'c' && A[i + 1].b === 'h' && R[j].b === 'x') || (A[i].b === 's' && A[i + 1].b === 's' && cSibilante(R, j));
}

interface Op {
  t: 'acento' | 'trocou' | 'faltou' | 'sobrou' | 'sepFalta' | 'sepSobra'; p: number; n: number;
  /** trocou (uma letra por outra): a letra que o aluno digitou, sem acento */
  dig?: string;
  /** acento: o aluno não pôs acento (falta) ou pôs onde não tem (sobra); nos dois falsos, trocou o acento */
  falta?: boolean; sobra?: boolean; sep?: ' ' | '-'; ch?: string;
  /** acento: a marca é a cedilha (ç), que não é acento: o aviso diz "Faltou a cedilha." (coordenação, 21/12/2026) */
  cedilha?: boolean;
}
interface Comp { custo: number; ops: Op[] }

/** Damerau-Levenshtein com os pesos do português, até o limite (null se passar); devolve o que mudou, nas posições da certa. */
function alinha(A: Le[], R: Le[], lim: number, som: boolean): Comp | null {
  const n = A.length, m = R.length, L = m + 1;
  const D = new Float64Array((n + 1) * L).fill(Infinity), V = new Uint8Array((n + 1) * L);
  D[0] = 0;
  let minAnt = 0;
  for (let i = 0; i <= n; i++) {
    let minLinha = i === 0 ? 0 : Infinity;
    for (let j = 0; j <= m; j++) {
      if (i === 0 && j === 0) continue;
      const k = i * L + j;
      let melhor = Infinity, via = 0;
      const tenta = (c: number, v: number) => { if (c < melhor) { melhor = c; via = v; } };
      if (i > 0 && j > 0) tenta(D[k - L - 1] + custoTroca(A, i - 1, R, j - 1, som), 1);
      if (i > 0) tenta(D[k - L] + custoFalta(A, i - 1, som), 2);
      if (j > 0) tenta(D[k - 1] + custoSobra(R, j - 1, som), 3);
      if (i > 1 && j > 1 && trocaVizinhas(A, i - 2, R, j - 2)) tenta(D[k - 2 * L - 2] + 1, 4);
      if (som && i > 0 && j > 1 && umPorDois(A, i - 1, R, j - 2)) tenta(D[k - L - 2] + 0.5, 5);
      if (som && i > 1 && j > 0 && doisPorUm(A, i - 2, R, j - 1)) tenta(D[k - 2 * L - 1] + 0.5, 6);
      D[k] = melhor; V[k] = via;
      if (melhor < minLinha) minLinha = melhor;
    }
    if (i > 0 && minLinha > lim && minAnt > lim) return null; // daqui em diante só piora
    minAnt = minLinha;
  }
  const custo = D[n * L + m];
  if (!(custo <= lim)) return null;
  const ops: Op[] = [];
  const pos = (ii: number) => (ii < n ? A[ii].p : n ? A[n - 1].p + 1 : 0);
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const v = V[i * L + j];
    if (v === 1) {
      const a = A[i - 1], r = R[j - 1];
      if (!a.sep && !r.sep) {
        if (a.b !== r.b) ops.push({ t: 'trocou', p: a.p, n: 1, dig: r.b });
        else if (a.o !== r.o) ops.push({ t: 'acento', p: a.p, n: 1, falta: a.o !== a.b && r.o === r.b, sobra: a.o === a.b && r.o !== r.b, cedilha: a.o === 'ç' || r.o === 'ç' });
      }
      i--; j--;
    } else if (v === 2) { const a = A[i - 1]; ops.push(a.sep ? { t: 'sepFalta', p: a.p, n: 1, sep: a.sep } : { t: 'faltou', p: a.p, n: 1, ch: a.b }); i--; }
    else if (v === 3) { const r = R[j - 1]; ops.push(r.sep ? { t: 'sepSobra', p: pos(i), n: 0, sep: r.sep } : { t: 'sobrou', p: pos(i), n: 0, ch: r.b }); j--; }
    else if (v === 4) { ops.push({ t: 'trocou', p: A[i - 2].p, n: 2 }); i -= 2; j -= 2; }
    else if (v === 5) { ops.push({ t: 'trocou', p: A[i - 1].p, n: 1 }); i--; j -= 2; }
    else if (v === 6) { ops.push({ t: 'trocou', p: A[i - 2].p, n: 2 }); i -= 2; j--; }
    else break;
  }
  return { custo, ops: ops.reverse() };
}

const letrasDe = (b: string) => letras({ txt: b, ini: 0 });
function custoBase(a: string, r: string, lim: number, som: boolean): number | null { const c = alinha(letrasDe(a), letrasDe(r), lim, som); return c ? c.custo : null; }

/** trava (d): a primeira letra só pode mudar pelo h inicial ou por troca de som (c/s, s/z, x/ch, g/j) */
function primeiraOk(a: string, r: string, som: boolean): boolean {
  const x = a[0], y = r[0], ei = (c?: string) => c === 'e' || c === 'i';
  if (x === y) return true;
  if (!som) return false;
  if ((x === 'h' && a[1] === y) || (y === 'h' && r[1] === x)) return true;
  if ((x === 's' && y === 'z') || (x === 'z' && y === 's')) return true;
  if ((x === 'c' && y === 's' && ei(a[1])) || (x === 's' && y === 'c' && ei(r[1]))) return true;
  if ((x === 'g' && y === 'j' && ei(a[1])) || (x === 'j' && y === 'g' && ei(r[1]))) return true;
  return (x === 'x' && r.startsWith('ch')) || (a.startsWith('ch') && y === 'x');
}
/** primeiras letras a procurar no vocabulário para uma palavra que começa com y (as que primeiraOk aceita) */
function iniciaisVizinhas(r: string, som: boolean): string[] {
  const y = r[0], out = [y];
  if (!som) return out;
  if (y === 'h' && r[1]) out.push(r[1]);
  const eq: Record<string, string[]> = { s: ['z', 'c'], z: ['s'], c: ['s', 'x'], g: ['j'], j: ['g'], x: ['c'] };
  return out.concat(eq[y] || []);
}

/** trava (c): a digitada tem o prefixo de sentido oposto ao da certa, mesmo que o resto da palavra só bata com tolerância
 *  ("hipertonica" por "hipotônico"); ou pôs/tirou um prefixo de negação e, sem ele, fica mais perto da certa */
function prefixoOposto(a: string, r: string, custo: number, som: boolean): boolean {
  for (const [p, q] of PARES) {
    for (const [x, y] of [[p, q], [q, p]]) {
      if (!r.startsWith(x) || !a.startsWith(y)) continue;
      const rr = r.slice(x.length), ra = a.slice(y.length);
      if (rr === ra || custoBase(ra, rr, orcamento(ra), som) !== null) return true;
    }
  }
  for (const x of NEGACOES) {
    if (r.length > x.length + 2 && r.startsWith(x)) { const c = custoBase(a, r.slice(x.length), custo, som); if (c !== null && c < custo) return true; }
    if (a.length > x.length + 2 && a.startsWith(x)) { const c = custoBase(a.slice(x.length), r, custo, som); if (c !== null && c < custo) return true; }
  }
  return false;
}

/** trava (e): sufixos de nomenclatura que mudam o composto ou o conceito (sulfato x sulfito, metanol x metanal, alcano x
 *  alceno, lactase x lactose, isótopo x isótono, sulfúrico x sulfuroso) */
const FAMILIAS: string[][] = [['ato', 'ito', 'eto'], ['ano', 'eno', 'ino'], ['ol', 'al', 'il', 'ona'], ['ase', 'ose', 'ise'], ['topo', 'tono', 'baro'], ['ico', 'oso']];
export function sufixoTrocado(a: string, r: string): boolean {
  const [x0, y0] = a.endsWith('s') && r.endsWith('s') ? [a.slice(0, -1), r.slice(0, -1)] : [a, r];
  for (const f of FAMILIAS) {
    const sa = f.find((s) => x0.endsWith(s)), sr = f.find((s) => y0.endsWith(s));
    if (!sa || !sr || sa === sr) continue;
    const ra = x0.slice(0, -sa.length), rr = y0.slice(0, -sr.length);
    if (ra.length >= 2 && ra === rr) return true;
  }
  return false;
}

/** singular provável de uma palavra (sem acento): a própria, sem -s, sem -es, e -ns/-is/-ões/-ães de volta a -m/-l/-ão */
function singulares(w: string): string[] {
  const out = [w];
  if (w.length > 3 && w.endsWith('s')) {
    out.push(w.slice(0, -1));
    if (w.endsWith('es') && w.length > 4) out.push(w.slice(0, -2));
    if (w.endsWith('ns')) out.push(w.slice(0, -2) + 'm');
    if (w.endsWith('is')) out.push(w.slice(0, -2) + 'l');
    if (w.endsWith('oes') || w.endsWith('aes')) out.push(w.slice(0, -3) + 'ao');
  }
  return out;
}
/** o que sobra de um plural em -es sem as duas últimas letras e não é palavra nenhuma ("reagent", de "reagentes"): palavra
 *  do português não termina assim. Sem isso, "reagent limitante" dava errado em "Reagente limitante" (01/01/2027) */
function restoDePlural(plural: string, s: string): boolean { return plural.length - s.length === 2 && /[bcdfgkpqtv]$/.test(s); }

/** plural "especial" da mesma palavra: íon/íons é -s; rim/rins, sal/sais, fenol/fenóis, ião/iões */
function pluralEspecial(x: string, y: string): boolean {
  return (x.endsWith('m') && y === x.slice(0, -1) + 'ns') || (x.endsWith('l') && y === x.slice(0, -1) + 'is')
    || (x.endsWith('ao') && ['oes', 'aes', 'aos'].some((s) => y === x.slice(0, -2) + s));
}
/** gênero e número da mesma palavra ("hipotônico" e "hipotônica", "auxina" e "auxinas"): não é outro termo */
function flexao(a: string, v: string): boolean {
  const sa = singulares(a), sv = singulares(v);
  if (sa.some((x) => sv.includes(x)) || pluralEspecial(a, v) || pluralEspecial(v, a)) return true;
  return sa.some((x) => sv.some((y) => x.length === y.length && x.length >= 4 && x.slice(0, -1) === y.slice(0, -1) && 'aoe'.includes(x.slice(-1)) && 'aoe'.includes(y.slice(-1))));
}
/** a mesma palavra a menos de gênero e número (sem acento), para a correção de ideias (correcao.ts) */
export function mesmaPalavra(x: string, y: string): boolean { const a = semAcento(x), b = semAcento(y); return a === b || flexao(a, b); }
/** duas palavras diferentes do vocabulário (outros termos, não gênero/número uma da outra): a correção de ideias não as
 *  junta por "erro de digitação" (citosina x citocina, lipase x ligase, ratificar x retificar) */
export function outrosTermos(vocab: Vocab | undefined, x: string, y: string): boolean {
  const vb = vocab as unknown as VocabDentro | undefined;
  if (!vb) return false;
  const a = semAcento(x), b = semAcento(y);
  return a !== b && vb.formas.has(a) && vb.formas.has(b) && !flexao(a, b);
}
/** a palavra (sem acento) é do vocabulário da matéria */
export function noVocab(vocab: Vocab | undefined, x: string): boolean {
  const vb = vocab as unknown as VocabDentro | undefined;
  return !!vb && singulares(semAcento(x)).some((s) => vb.formas.has(s));
}

/** travas (a) e (b): a digitada (ou o singular dela) é outra palavra do vocabulário, ou está tão perto (ou mais) de outra
 *  palavra dele quanto da certa. Gênero e número da própria palavra certa não contam (fora de Português). */
function travaVocab(vb: VocabDentro, a: string, r: string, R: Le[], custo: number, ctx: Ctx, som: boolean): boolean {
  // a mesma palavra: a certa, uma forma aceita do cartão, a flexão dela e o radical que o próprio cartão dá como
  // essencial quando é a certa sem a última letra ("endotérmic", de "Endotérmica"; "tropical", essencial de
  // "Tropicalismo", é outra palavra e continua barrando). Na trava (b), de estar perto, também outra forma do mesmo verbete do
  // dicionário: "isotopia" não barra "isotopoa", erro de digitação de "Isótopos". Na trava (a) não: quem digita a
  // outra forma inteira ("irônica" por "Ironia") escreveu outra palavra
  const fa = vb.familia.get(a);
  const mesma = (v: string) => v === a || ctx.aceitas.has(v) || (ctx.modo !== 'pt' && flexao(a, v))
    || (!!ctx.foco && v.length >= 4 && v.length === a.length - 1 && a.startsWith(v) && ctx.foco.has(v));
  const parente = (v: string) => !!fa && !!vb.familia.get(v)?.some((n) => fa.includes(n));
  // a digitada é outra palavra: ela mesma, ou o singular dela quando esse singular é uma palavra de verdade. O resto que
  // sobra ao tirar o -s da digitada ("divergent", de "divergents") só bate com o resto de outra forma ("divergentes"
  // sem o -es): não é palavra nenhuma e não barra (25/12/2026; antes, "torqus" por "Torque" dava errado)
  for (const s of singulares(r)) if (vb.formas.has(s) && (s === r || vb.reais.has(s)) && !mesma(s)) return true;
  const folga = Math.ceil(custo * 2), vistas = new Set<string>();
  for (const ini of iniciaisVizinhas(r, som)) {
    for (let t = r.length - folga; t <= r.length + folga; t++) {
      for (const v of vb.indice.get(t + '|' + ini) || []) {
        if (vistas.has(v)) continue;
        vistas.add(v);
        // palavra com a primeira letra diferente não conta como "perto" (a própria tolerância a recusaria, trava d)
        if (mesma(v) || parente(v) || !primeiraOk(v, r, som)) continue;
        let lv = vb.letras.get(v);
        if (!lv) { lv = letrasDe(v); vb.letras.set(v, lv); }
        if (alinha(lv, R, custo, som)) return true;
      }
    }
  }
  return false;
}

/** varias: a forma certa tem duas palavras ou mais ("São vendidas", "Nós vamos"); sozinha: tem uma palavra de conteúdo só; foco: palavras do essencial do cartão */
interface Ctx { vocab?: VocabDentro; aceitas: Set<string>; modo: Modo; travou: boolean; varias?: boolean; sozinha?: boolean; foco?: Set<string>; pergunta?: string[] }

/** Português: palavras curtas que, sem o acento, são outra palavra e em que o acento é a gramática (crase, verbo, a forma
 *  tônica): "a" por "à", "tem" por "têm", "e" por "é", "por" por "pôr" */
const ACENTO_GRAMATICAL = new Set('à às ás é têm vêm pôr pôde quê dá dás dê dês dó lá sé'.split(' '));
/** Português: só vale faltar acento; acento que sobra ou troca é outra palavra ("àquele", "concluíra", "porquê"). Na
 *  palavra de até 4 letras (conferência dos cartões de uma palavra, 16/12/2026), faltar o acento também vale ("Sao
 *  vendidas", "Nos vamos", "nao"), com aviso, salvo nas palavras em que o acento é a gramática quando são a resposta
 *  inteira, o foco do cartão (o essencial) ou quando o cartão não diz o foco: "tem" por "Eles têm" (foco "têm") e "a" por
 *  "à" continuam errados; "e proibida" por "é proibida" (foco "proibida") vale, com aviso */
function acentoPtOk(a: Tok, c: Comp, ctx: Ctx): boolean {
  const w = a.txt.toLowerCase();
  const curtaOk = !ACENTO_GRAMATICAL.has(w) || (!!ctx.varias && !!ctx.foco && !ctx.foco.has(w));
  return c.ops.every((op) => op.t !== 'acento' || (!!op.falta && (a.b.length >= 5 || curtaOk)));
}
/** a letra errada (trocada, faltando ou sobrando) está numa das duas últimas letras da palavra */
function mexeNoFim(a: Tok, c: Comp): boolean {
  const fim = a.ini + a.txt.length;
  return c.ops.some((op) => (op.t === 'trocou' || op.t === 'faltou' || op.t === 'sobrou') && op.p + Math.max(op.n, 1) > fim - 2);
}
/** terminações de gênero, número e pessoa que começam por vogal */
const FIM_FLEXAO = new Set(['a', 'e', 'o', 'as', 'es', 'os', 'am', 'em']);
const FIM_DE_VERBO = /(sse|ssem|ria|riam|ra|ram|rao|va|vam|ia|iam|ou|ei|eu|iu|am|em|mos|ndo|ar|er|ir|ido|ida|ado|ada|ste|stes|rei|rem|res)$/;
const VOGAL = /[aeiou]/;
/** quantas letras trocadas, faltando, sobrando ou trocadas de lugar com a vizinha separam x de y */
function distancia(x: string, y: string): number {
  let ant2: number[] = [], ant = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const lin = [i];
    for (let j = 1; j <= y.length; j++) {
      lin[j] = Math.min(ant[j] + 1, lin[j - 1] + 1, ant[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) lin[j] = Math.min(lin[j], ant2[j - 2] + 1);
    }
    ant2 = ant; ant = lin;
  }
  return ant[y.length];
}
/** Português, erro no fim da palavra: a digitada tem cara de flexão ou de outra palavra de verdade (outro gênero, número,
 *  pessoa, modo ou tempo: "haviam", "proibido", "seje", "margem", "aluga", "leitora", "leitos", "assistiu", "concluiria")?
 *  Aí é erro de conteúdo, como sempre foi. O tropeço que não forma palavra do português ("metafors", "paradoxi",
 *  "sujeit", "eufemismoo") é erro de digitação e vale, com aviso (regra do dono de 16/12/2026: "com a palavra escrita
 *  errada conta como certa, e o site avisa"; antes de 25/12/2026, qualquer letra errada nas duas últimas travava).
 *  Só vale um tropeço (uma letra trocada, faltando, sobrando ou fora de lugar): dois erros no fim da palavra comprida
 *  formam outra palavra da família ("restrita" por "Restritiva", "possesso" por "Possessivo", "personificado").
 *  Depois compara o que sobra de cada uma depois do começo igual (x na certa, y na digitada):
 *  - x e y são terminações de flexão diferentes (a, e, o, as, es, os, am, em); a troca é entre e e i ("assiste" e
 *    "assisti"); a certa acaba em i e a digitada troca por a, e, o ("assisti" e "assisto"); plural em -is por -l;
 *  - a digitada só acrescenta s, m ou r, ou a, e, o depois de consoante ("leitor" e "leitora"), ou põe -ão no lugar
 *    de -o (aumentativo);
 *  - a digitada só perde a consoante final ("haviam" e "havia", "leitor" e "leito"), o -o de -ão ("conversa" por
 *    "conversão") ou o i/u do ditongo final ("chego" por "chegou", "chegue" por "cheguei");
 *  - a digitada acaba em vogal + s, m ou r (ou em -is, -ns) e a certa não acaba assim ("leitos", "causar", "margem"),
 *    ou acaba em m e a certa em -ns ("margenm");
 *  - a digitada acaba numa terminação de verbo que a certa não tem ("assistiu", "deixei", "sujeitou", "assistia",
 *    "concluiria" por "concluísse"). */
export function flexaoNoFim(certa: string, dig: string): boolean {
  let k = 0;
  while (k < certa.length && k < dig.length && certa[k] === dig[k]) k++;
  const x = certa.slice(k), y = dig.slice(k);
  if (!x && !y) return false;
  if (distancia(certa, dig) > 1) return true;
  if (FIM_FLEXAO.has(x) && FIM_FLEXAO.has(y)) return true;
  if ((x === 'e' && y === 'i') || (x === 'i' && 'aeo'.includes(y) && y.length === 1) || (x === 'es' && y === 'is') || (x === 'is' && y === 'es')) return true;
  if ((x === 'is' && y === 'l') || (x === 'l' && y === 'is') || (x === 'o' && y === 'ao')) return true;
  if (!x) return 'smr'.includes(y) || ('aeo'.includes(y) && !VOGAL.test(certa.slice(-1))) || verboNoFim(certa, dig);
  if (!y) return !VOGAL.test(x) || (x === 'o' && certa.endsWith('ao')) || ('iu'.includes(x) && VOGAL.test(certa.slice(-2, -1)));
  if ((/[aeo][smr]$/.test(dig) || /(is|ns)$/.test(dig)) && dig.slice(-2) !== certa.slice(-2)) return true;
  if (dig.endsWith('m') && certa.endsWith('ns')) return true;
  return verboNoFim(certa, dig);
}
/** a digitada acaba numa terminação de verbo que a certa não tem */
function verboNoFim(certa: string, dig: string): boolean {
  const vc = certa.match(FIM_DE_VERBO), vd = dig.match(FIM_DE_VERBO);
  return dig.length >= 5 && !!vd && (!vc || vc[0] !== vd[0]);
}

/** Português, erro no fim da palavra: a pergunta do cartão (ou o campo quase) mostra outra forma da palavra certa
 *  ("Haviam" no cartão de "Havia", "proibido" no de "Proibida", "Aluga-se" no de "Alugam-se") e a digitada está tão
 *  perto dessa forma quanto da certa ("havim", "havima", "proibid", "alugax-se")? Não dá para saber qual das duas o
 *  aluno quis: fica como era, não vale. Cartão novo em que a flexão é o conteúdo: pôr a outra forma na pergunta ou no
 *  quase. */
function formaDaPergunta(certa: string, dig: string, ctx: Ctx): boolean {
  if (!ctx.pergunta) return false;
  const d = distancia(dig, certa);
  return ctx.pergunta.some((w) => {
    if (w === certa || ctx.aceitas.has(w) || Math.abs(w.length - certa.length) > 2) return false;
    let k = 0;
    while (k < w.length && k < certa.length && w[k] === certa[k]) k++;
    return k >= Math.max(3, Math.min(w.length, certa.length) - 2) && distancia(dig, w) <= d;
  });
}

/** pedaço de uma palavra digitada (para juntar/separar) */
function pedaco(r: Tok, s: number, e: number): Tok {
  const txt = r.txt.slice(s, e);
  return { txt, b: semAcento(txt), ini: r.ini + s, sep: '', sepPos: -1, func: false, exata: !SO_LETRAS.test(txt) };
}
/** "Atlas", "Ônibus", "Lápis" não são plural; "Telômeros", "Halogênios", "Ésteres" são */
const pareceplural = (b: string) => b.length >= 6 && /[aeo]s$/.test(b);

/** compara uma palavra da certa com uma da digitada; null = não casa (fora da tolerância ou numa trava).
 *  frase: a forma certa é uma frase (5 palavras de conteúdo ou mais): aí até uma letra por palavra, sem plural. */
function comparaPalavra(a: Tok, r: Tok, ctx: Ctx, frase: boolean): Comp | null {
  if (ctx.sozinha && a.b !== r.b && singulares(a.b).some((x) => singulares(r.b).some((y) => fimMuda(x, y)))) { ctx.travou = true; return null; } // (f)
  const base = comparaUma(a, r, ctx, frase);
  if ((base && base.custo === 0) || frase || ctx.modo === 'pt' || a.propria || a.exata || r.exata) return base;
  // singular e plural ("Auxina" e "auxinas", "Telômeros" e "telomero", "Íon" e "íons"): casa, e o -s não é erro de grafia;
  // o acento que faltou continua avisado ("depressao" por "depressões", "cidadao" por "cidadãos"). Custa um nada a mais
  // (PLURAL), para que a forma do cartão no mesmo número da digitada ganhe: "Depressao" casa com "Depressão" (Faltou o
  // acento), não com a forma aceita "depressões" sem aviso (conferência dos cartões de uma palavra, 16/12/2026)
  // ("mais" não é o plural de "mal": palavra comum do português não entra aqui, 22/12/2026)
  if (!PALAVRAS_COMUNS.includes(r.b) && (pluralEspecial(a.b, r.b) || pluralEspecial(r.b, a.b))) return { custo: PLURAL, ops: acentoNoPlural(a, r) };
  let melhor = base;
  const tenta = (c: Comp | null) => { if (c && (!melhor || c.custo + PLURAL < melhor.custo)) melhor = { custo: c.custo + PLURAL, ops: c.ops }; };
  if (r.b.endsWith('s') && !a.b.endsWith('s')) {
    tenta(comparaUma(a, pedaco(r, 0, r.txt.length - 1), ctx, frase));
    if (r.b.endsWith('es')) tenta(comparaUma(a, pedaco(r, 0, r.txt.length - 2), ctx, frase));
  }
  if (pareceplural(a.b) && !r.b.endsWith('s')) {
    tenta(comparaUma({ ...a, txt: a.txt.slice(0, -1), b: a.b.slice(0, -1) }, r, ctx, frase));
    if (a.b.endsWith('es')) tenta(comparaUma({ ...a, txt: a.txt.slice(0, -2), b: a.b.slice(0, -2) }, r, ctx, frase));
  }
  return melhor;
}

/** o que o plural custa a mais que a forma no mesmo número (só desempata) */
const PLURAL = 0.01;
/** o acento no singular/plural especial (íon/íons, rim/rins, ião/iões): o da parte comum, letra a letra, e o da
 *  terminação quando a certa tem acento nela e a digitada não tem nenhum ("depressao" por "depressões") */
function acentoNoPlural(a: Tok, r: Tok): Op[] {
  const A = letras(a), R = letras(r), ops: Op[] = [];
  let k = 0;
  for (; k < A.length && k < R.length && A[k].b === R[k].b; k++) {
    if (A[k].o !== R[k].o) ops.push({ t: 'acento', p: A[k].p, n: 1, falta: A[k].o !== A[k].b && R[k].o === R[k].b, sobra: A[k].o === A[k].b && R[k].o !== R[k].b, cedilha: A[k].o === 'ç' || R[k].o === 'ç' });
  }
  const ac = A.slice(k).find((x) => x.o !== x.b);
  if (ac && R.slice(k).every((x) => x.o === x.b)) ops.push({ t: 'acento', p: ac.p, n: 1, falta: true, sobra: false, cedilha: ac.o === 'ç' });
  return ops;
}

function comparaUma(a: Tok, r: Tok, ctx: Ctx, frase: boolean): Comp | null {
  const ingles = ctx.modo === 'en' && pareceIngles(a.txt), som = !ingles;
  const A = letras(a), R = letras(r);
  if (a.b === r.b) { // só acento ou maiúscula: as marcas de acento
    const c = alinha(A, R, 0, som);
    return c && (ctx.modo !== 'pt' || acentoPtOk(a, c, ctx)) ? c : null;
  }
  if (a.exata || r.exata) return null;
  // palavra inglesa de 5 letras: só uma consoante trocada por outra ("Conic" por "Comic"); vogal trocada, letra a mais, a
  // menos ou fora de lugar é outra palavra (threw x throw, quite x quiet, loose x lose)
  const ing5 = ingles && a.b.replace(/'/g, '').length === 5 && r.b.length === a.b.length;
  const lim = ing5 ? 1 : limiteLetra(a.b, ingles, frase);
  if (!lim || Math.abs(a.b.length - r.b.length) > 2 * lim) return null;
  if (!primeiraOk(a.b, r.b, som)) return null; // (d)
  const c = alinha(A, R, lim, som);
  if (!c) return null;
  if (ing5 && !consoanteTrocada(a.b, r.b, c)) return null;
  // Português, erro nas duas últimas letras: na palavra de até 4 letras ("Seja", "Sua"), se forma uma flexão ou outra
  // palavra de verdade, ou se fica tão perto da outra forma que a pergunta mostra, não casa (como sempre); se é só um
  // tropeço, passa a valer, mas quando uma trava o barra o resultado fica como era antes de 25/12/2026 (não casa, sem
  // "outro termo": o cartão segue para a correção de sempre, que dá "Foi quase" na resposta composta)
  const fimPt = ctx.modo === 'pt' && mexeNoFim(a, c);
  if (ctx.modo === 'pt' && (!acentoPtOk(a, c, ctx) || (fimPt && (a.b.length < 5 || flexaoNoFim(a.b, r.b) || formaDaPergunta(a.b, r.b, ctx))))) return null;
  if (prefixoOposto(a.b, r.b, c.custo, som) || (!ingles && sufixoTrocado(a.b, r.b))) { if (!fimPt) ctx.travou = true; return null; } // (c) e (e)
  if (ctx.vocab && travaVocab(ctx.vocab, a.b, r.b, R, c.custo, ctx, som)) { if (!fimPt) ctx.travou = true; return null; } // (a) e (b)
  return c;
}

/** uma só letra trocada, consoante por consoante, no mesmo lugar */
function consoanteTrocada(a: string, r: string, c: Comp): boolean {
  if (c.ops.length !== 1 || c.ops[0].t !== 'trocou' || c.ops[0].n !== 1) return false;
  const k = [...a].findIndex((x, i) => x !== r[i]);
  return k >= 0 && !vogal(a[k]) && !vogal(r[k]) && a[k] !== 'y' && r[k] !== 'y';
}

/** duas palavras da certa juntadas numa só pelo aluno ("sodiopotassio", "habeascorpus"): procura onde partir a digitada
 *  para que cada pedaço case com uma palavra, com as mesmas travas de uma palavra sozinha */
function juntou(a1: Tok, a2: Tok, r: Tok, ctx: Ctx, frase: boolean): Comp | null {
  let melhor: Comp | null = null;
  for (let k = 1; k < r.txt.length; k++) {
    if (Math.abs(k - a1.txt.length) > 2) continue;
    const c1 = comparaPalavra(a1, pedaco(r, 0, k), ctx, frase);
    if (!c1) continue;
    const c2 = comparaPalavra(a2, pedaco(r, k, r.txt.length), ctx, frase);
    if (!c2) continue;
    const custo = c1.custo + c2.custo;
    if (!melhor || custo < melhor.custo) melhor = { custo, ops: [...c1.ops, { t: 'sepFalta', p: a2.sepPos, n: 1, sep: a2.sep === '-' ? '-' : ' ' }, ...c2.ops] };
  }
  return melhor;
}
const sepLe = (t: Tok, p: number): Le => ({ o: t.sep || ' ', b: t.sep || ' ', p, sep: t.sep === '-' ? '-' : ' ' });
/** uma palavra da certa separada em duas pelo aluno ("eutro fizacao", "hiper-tônico"): a palavra junta passa pelas travas,
 *  e as letras, com o separador no meio, dão onde ele caiu na certa */
function separou(a: Tok, r1: Tok, r2: Tok, ctx: Ctx, frase: boolean): Comp | null {
  const junto: Tok = { txt: r1.txt + r2.txt, b: r1.b + r2.b, ini: 0, sep: '', sepPos: -1, func: false, exata: false };
  if (!comparaPalavra(a, junto, ctx, frase)) return null;
  const ingles = ctx.modo === 'en' && pareceIngles(a.txt), lim = a.b === junto.b ? 0 : limiteLetra(a.b, ingles, frase);
  const som = !ingles;
  return alinha(letras(a), [...letras(r1), sepLe(r2, -1), ...letras(r2)], lim, som);
}

interface Casamento { custo: number; marcas: MarcaGrafia[]; tipos: Grafia['tipos']; aviso: string }

/** alinha as palavras da certa (A) com as da digitada (R): casa uma a uma, pula artigo/preposição, junta ou separa duas */
function casaFrase(A: Tok[], R: Tok[], ctx: Ctx): Casamento | null {
  const n = A.length, m = R.length;
  const contA = A.filter((t) => !t.func).length, contR = R.filter((t) => !t.func).length;
  if (!contR || Math.abs(contA - contR) > 2) return null;
  const frase = contA >= 5, pt = ctx.modo === 'pt';
  ctx.varias = n >= 2;
  ctx.sozinha = contA === 1;
  const pulaA = !pt && contA > 0;
  interface Passo { custo: number; pulos: number; de: number; via: number; comp?: Comp }
  const T: (Passo | undefined)[] = new Array((n + 1) * (m + 1));
  const at = (i: number, j: number) => i * (m + 1) + j;
  const memo = new Map<number, Comp | null>();
  const compara = (i: number, j: number) => { const k = at(i, j); if (!memo.has(k)) memo.set(k, comparaPalavra(A[i], R[j], ctx, frase)); return memo.get(k)!; };
  const melhora = (k: number, custo: number, pulos: number, de: number, via: number, comp?: Comp) => {
    const x = T[k];
    if (!x || custo < x.custo || (custo === x.custo && pulos < x.pulos)) T[k] = { custo, pulos, de, via, comp };
  };
  T[0] = { custo: 0, pulos: 0, de: -1, via: 0 };
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      const cur = T[at(i, j)];
      if (!cur) continue;
      const k0 = at(i, j);
      if (i < n && j < m) { const c = compara(i, j); if (c) melhora(at(i + 1, j + 1), cur.custo + c.custo, cur.pulos, k0, 1, c); }
      if (i < n && A[i].func && pulaA) melhora(at(i + 1, j), cur.custo, cur.pulos + 1, k0, 2);
      if (j < m && R[j].func && !pt) melhora(at(i, j + 1), cur.custo, cur.pulos + 1, k0, 3);
      if (pt) continue; // em Português, "por que" não é "porque"
      // duas palavras da certa numa só da digitada
      if (i + 1 < n && j < m && !A[i].exata && !A[i + 1].exata && !R[j].exata) {
        const c = juntou(A[i], A[i + 1], R[j], ctx, frase);
        if (c) melhora(at(i + 2, j + 1), cur.custo + c.custo, cur.pulos + 1, k0, 4, c);
      }
      // uma palavra da certa em duas da digitada
      if (i < n && j + 1 < m && !A[i].exata && !R[j].exata && !R[j + 1].exata) {
        const c = separou(A[i], R[j], R[j + 1], ctx, frase);
        if (c) melhora(at(i + 1, j + 2), cur.custo + c.custo, cur.pulos + 1, k0, 5, c);
      }
    }
  }
  const fim = T[at(n, m)];
  if (!fim || (frase && fim.custo > 2)) return null;
  // caminho, do começo ao fim
  const caminho: Passo[] = [];
  for (let k = at(n, m); k > 0;) { const p = T[k]!; caminho.push(p); k = p.de; }
  caminho.reverse();
  const ops: Op[] = [];
  let antCasou = false;
  for (const p of caminho) {
    const de = p.de, i0 = Math.floor(de / (m + 1)), j0 = de % (m + 1);
    const casou = p.via === 1 || p.via === 4 || p.via === 5;
    if (casou && antCasou) {
      // hífen entre duas palavras que casaram: "sodio potassio" por "sódio-potássio" (faltou) e o contrário (sobrou)
      const sa = A[i0].sep, sr = R[j0].sep;
      if (sa === '-' && sr !== '-') ops.push({ t: 'sepFalta', p: A[i0].sepPos, n: 1, sep: '-' });
      else if (sa === ' ' && sr === '-') ops.push({ t: 'sepSobra', p: A[i0].sepPos, n: 0, sep: '-' });
    }
    if (p.comp) ops.push(...p.comp.ops);
    antCasou = casou;
  }
  return { custo: fim.custo, ...resumo(ops) };
}

/** marcas, tipos e aviso a partir do que mudou */
function resumo(ops: Op[]): Omit<Casamento, 'custo'> {
  const marcas: MarcaGrafia[] = [];
  // uma marca por lugar: o que sobrou no mesmo ponto (letra, espaço, hífen) vira uma marca só, a da letra se houver
  const PRIORIDADE: Record<TipoMarca, number> = { sobrou: 0, hifen: 1, espaco: 2, acento: 3, faltou: 3, trocou: 3 };
  const poe = (m: MarcaGrafia) => {
    const k = marcas.findIndex((x) => x.i === m.i && (x.tipo === m.tipo || (x.n === 0 && m.n === 0)));
    if (k < 0) marcas.push(m); else if (PRIORIDADE[m.tipo] < PRIORIDADE[marcas[k].tipo]) marcas[k] = m;
  };
  let acFalta = 0, acSobra = 0, acTroca = 0, cedFalta = 0, cedSobra = 0, letra = 0, faltou = 0, apostrofo = 0;
  let hifenFalta = false, hifenSobra = false, espacoFalta = false, espacoSobra = false;
  for (const op of ops) {
    if (op.t === 'acento') {
      poe({ i: op.p, n: 1, tipo: 'acento' });
      if (op.cedilha) { if (op.falta) cedFalta++; else cedSobra++; }
      else if (op.falta) acFalta++; else if (op.sobra) acSobra++; else acTroca++;
    }
    else if (op.t === 'trocou') { poe({ i: op.p, n: op.n, tipo: 'trocou' }); letra++; }
    else if (op.t === 'faltou') { poe({ i: op.p, n: 1, tipo: 'faltou' }); if (op.ch === "'") apostrofo++; else { letra++; faltou++; } }
    else if (op.t === 'sobrou') { poe({ i: op.p, n: 0, tipo: 'sobrou' }); if (op.ch === "'") apostrofo++; else letra++; }
    else if (op.sep === '-') {
      poe({ i: op.p, n: op.t === 'sepFalta' ? 1 : 0, tipo: 'hifen' });
      if (op.t === 'sepFalta') hifenFalta = true; else hifenSobra = true;
    } else {
      poe({ i: op.p, n: op.t === 'sepFalta' ? 1 : 0, tipo: 'espaco' });
      if (op.t === 'sepFalta') espacoFalta = true; else espacoSobra = true;
    }
  }
  marcas.sort((x, y) => x.i - y.i || y.n - x.n);
  const tipos: Grafia['tipos'] = [];
  const ideias: string[] = [];
  if (acFalta || acSobra || acTroca || cedFalta || cedSobra) {
    // a cedilha não é acento: "Faltou a cedilha." ("Espaco" por "Espaço"); faltando os dois, uma frase só ("Faltou o
    // acento e a cedilha.", "Acao" por "Ação"); a marca na palavra certa é a mesma (tipo acento)
    tipos.push('acento');
    const soFalta = !acSobra && !acTroca && !cedSobra;
    const ac = acTroca || (acFalta && acSobra) ? 'Acento trocado.' : acSobra ? 'Não tem acento.' : acFalta > 1 ? 'Faltaram os acentos.' : acFalta ? 'Faltou o acento.' : '';
    const ced = cedSobra ? 'Não tem cedilha.' : cedFalta > 1 ? 'Faltaram as cedilhas.' : cedFalta ? 'Faltou a cedilha.' : '';
    if (soFalta && acFalta && cedFalta) ideias.push(`${acFalta > 1 ? 'Faltaram os acentos' : 'Faltou o acento'} e ${cedFalta > 1 ? 'as cedilhas' : 'a cedilha'}.`);
    else ideias.push([ac, ced].filter(Boolean).join(' '));
  }
  if (letra || apostrofo) {
    tipos.push('letra');
    ideias.push(!letra ? 'Faltou o apóstrofo.' : letra === 1 && faltou === 1 && !apostrofo ? 'Faltou uma letra.' : 'Erro de digitação.');
  }
  if (hifenFalta || hifenSobra) { tipos.push('hifen'); ideias.push(hifenFalta ? 'Faltou o hífen.' : 'Não tem hífen.'); }
  if (espacoFalta || espacoSobra) { tipos.push('espaco'); ideias.push(espacoFalta ? 'Faltou o espaço.' : 'Sobrou um espaço.'); }
  // no máximo duas ideias; com três ou mais, "Erro de digitação." cobre letra, hífen e espaço (todas as marcas ficam ditas)
  const aviso = ideias.length <= 2 ? ideias.join(' ') : (tipos[0] === 'acento' ? ideias[0] + ' ' : '') + 'Erro de digitação.';
  return { marcas, tipos, aviso };
}

/** Formas que são só a versão sem acento de outra saem da lista: a primeira (o verso) vale como a escrita certa, e entre as
 *  demais fica a mais acentuada. Assim "halogenios" na lista do cartão não esconde o aviso "Faltou o acento.". */
function semVariantes(alvos: string[]): string[] {
  const out: string[] = [], onde = new Map<string, number>();
  const acentos = (s: string) => s.normalize('NFD').length - s.length;
  alvos.forEach((a) => {
    const ch = semAcento(limpa(a)), x = onde.get(ch);
    if (x === undefined) { onde.set(ch, out.length); out.push(a); return; }
    if (x !== 0 && acentos(a) > acentos(out[x])) out[x] = a;
  });
  return out;
}

/** Monta o vocabulário de uma matéria a partir de termos soltos (respostas dos cartões, formas aceitas, verbetes). Com a
 *  matéria, entram também as palavras-irmãs dela (palavrasIrmas.ts) e ela passa a valer nas regras da grafia.
 *  soExatos: termos que só barram quando digitados iguais (trava a), não por estarem perto (trava b): as palavras dos
 *  cartões antigos, de frase, que também são palavras comuns ("forma" não pode barrar "florma", erro de "floema").
 *  verbetes: as formas de cada verbete do dicionário (o termo e as formas equivalentes dele). As formas de uma palavra só
 *  do mesmo verbete são a mesma palavra nas travas: "isotopia" não barra "isotopoa", erro de digitação de "Isótopos"
 *  (25/12/2026). Elas também precisam estar em termos para entrar no vocabulário. */
export function criaVocab(termos: string[], materia?: string, soExatos: string[] = [], verbetes: string[][] = []): Vocab {
  const palavras = new Set<string>(), formas = new Set<string>(), reais = new Set<string>(), indice = new Map<string, string[]>();
  const familia = new Map<string, number[]>();
  const poe = (k: string, w: string) => { const l = indice.get(k); if (l) l.push(w); else indice.set(k, [w]); };
  const palavrasDe = (t: string) => tipografia(String(t || '').normalize('NFC')).split(/[^\p{L}']+/u)
    .map((w) => semAcento(w).replace(/^'+|'+$/g, '')).filter((b) => b.length >= 3 && !FUNCIONAIS.has(b));
  // palavra comum ("entre", "tipo") que só aparece no meio de um nome de várias palavras ("contato entre reagentes") também só
  // barra quando digitada igual (01/01/2027): com ela por perto, "estre" por "éster" e "tmpo" por "tempo" davam errado
  const todos = [...termos, ...irmasDe(materia)], comuns = new Set(PALAVRAS_COMUNS);
  todos.forEach((t) => { const ws = palavrasDe(t); if (ws.length === 1) comuns.delete(ws[0]); });
  for (const t of todos) {
    for (const b of palavrasDe(t)) {
      if (palavras.has(b)) continue;
      if (comuns.has(b)) { formas.add(b); reais.add(b); continue; }
      palavras.add(b);
      formas.add(b);
      reais.add(b);
      if (b.length >= 5) singulares(b).filter((s) => !restoDePlural(b, s)).forEach((s) => formas.add(s));
      poe(b.length + '|' + b[0], b);
      if (b[0] === 'h' && b[1]) poe(b.length + '|' + b[1], b);
    }
  }
  soExatos.forEach((t) => palavrasDe(t).forEach((b) => { formas.add(b); reais.add(b); if (b.length >= 5) singulares(b).filter((s) => !restoDePlural(b, s)).forEach((s) => formas.add(s)); }));
  // as palavras comuns do português só barram quando digitadas iguais (trava a): não entram no índice da trava b, senão
  // "estre" (erro de digitação de "éster") ficaria tão perto de "este" quanto da certa
  if (materia) PALAVRAS_COMUNS.forEach((w) => { if (!palavras.has(w)) formas.add(w); reais.add(w); });
  verbetes.forEach((fs, n) => fs.forEach((f) => {
    const ws = palavrasDe(f);
    if (ws.length !== 1) return; // só a forma de uma palavra: num nome composto, as palavras não são formas umas das outras
    const l = familia.get(ws[0]);
    if (!l) familia.set(ws[0], [n]); else if (!l.includes(n)) l.push(n);
  }));
  const v: VocabDentro = { palavras, formas, reais, indice, familia, letras: new Map(), materia };
  return v as unknown as Vocab;
}

/** a matéria que o vocabulário guardou (criaVocab com matéria) */
export function materiaDoVocab(vocab?: Vocab): string | undefined { return (vocab as unknown as VocabDentro | undefined)?.materia; }

/**
 * Compara a resposta com as formas aceitas (a primeira é a forma certa principal, o verso do cartão).
 * 'exata': igual a uma forma, a menos de maiúsculas, espaços a mais e pontuação final.
 * 'grafia': casa com uma forma dentro da tolerância; grafia.certa é essa forma escrita certo, com as marcas e o aviso
 *   (sem tipos quando só faltou ou sobrou artigo, preposição ou pontuação: aí não há o que avisar).
 * 'nao': não casa; trava: true quando o que impediu foi uma trava (a palavra digitada é outro termo).
 */
export function comparaGrafia(resp: string, alvos: string[], vocab?: Vocab, opcoes?: OpcoesGrafia): ResultadoGrafia {
  const vb = vocab as unknown as VocabDentro | undefined;
  const materia = opcoes?.materia ?? vb?.materia;
  const modo: Modo = materia === 'por' ? 'pt' : materia === 'ing' ? 'en' : 'geral';
  const digitada = String(resp || '').normalize('NFC').trim();
  const lista = semVariantes(alvos.map((a) => String(a || '').normalize('NFC').trim()).filter(Boolean));
  if (!digitada || !lista.length) return { casa: 'nao' };
  const l = limpa(digitada);
  if (lista.some((a) => limpa(a) === l)) return { casa: 'exata' };
  // grafia acentuada que o cartão declara como certa ("Édito de Milão" ao lado de "Edito de Milão", "agogé" ao lado de
  // "Agogê", "lógos" ao lado de "Logos"; coordenação, 16/12/2026): é exata, sem aviso. Continuam com o aviso a variante
  // sem acento da lista e a grafia antiga, de acento abolido pelo Acordo Ortográfico (éi/ói: "corvéia"; trema)
  if (alvos.some((a) => {
    const x = String(a || '').normalize('NFC').trim();
    return x.normalize('NFD').length !== x.length && !/[éó][iu]|ü/i.test(x) && limpa(x) === l;
  })) return { casa: 'exata' };
  const aceitas = new Set<string>();
  alvos.forEach((a) => tokens(tipografia(String(a || '').normalize('NFC')), false).forEach((t) => singulares(t.b).forEach((s) => aceitas.add(s))));
  const foco = opcoes?.foco ? new Set(opcoes.foco.flatMap((x) => String(x || '').normalize('NFC').toLowerCase().split(/[^\p{L}]+/u)).filter(Boolean).flatMap((w) => [w, semAcento(w)])) : undefined;
  const pergunta = modo === 'pt' && opcoes?.pergunta ? tokens(tipografia(opcoes.pergunta.normalize('NFC')), false).map((t) => t.b).filter((w) => w.length >= 3) : undefined;
  const ctx: Ctx = { vocab: vb, aceitas, modo, travou: false, foco, pergunta };
  const R = tokens(tipografia(digitada), false);
  if (!R.length) return { casa: 'nao' };
  // a melhor forma: a de menos erro de letra, depois a de menos hífen/espaço trocado ("nao-disjuncao" casa com a forma
  // aceita "não-disjunção", não com "Não disjunção"); no empate, a resposta certa do cartão (a primeira, o verso: é com
  // ela que o aluno compara, e "corveias" é o plural de "Corveia", não a grafia antiga "corvéias"); depois, a forma no
  // mesmo número da digitada (custo PLURAL) e a de menos marcas (conferência dos cartões de uma palavra, 16/12/2026)
  const letra = (x: number) => Math.floor(x * 4 + 1e-6) / 4;
  const seps = (c: Casamento) => c.marcas.filter((x) => x.tipo === 'hifen' || x.tipo === 'espaco').length;
  let melhor: (Casamento & { certa: string; k: number }) | null = null;
  for (let k = 0; k < lista.length; k++) {
    const certa = lista[k], c = casaFrase(tokens(tipografia(certa), true), R, ctx);
    if (!c) continue;
    const ganha = !melhor || letra(c.custo) < letra(melhor.custo) || (letra(c.custo) === letra(melhor.custo) && (
      seps(c) !== seps(melhor) ? seps(c) < seps(melhor)
        : (k === 0) !== (melhor.k === 0) ? k === 0
          : c.custo < melhor.custo || (c.custo === melhor.custo && c.marcas.length < melhor.marcas.length)));
    if (ganha) melhor = { ...c, certa, k };
  }
  if (!melhor) return ctx.travou ? { casa: 'nao', trava: true } : { casa: 'nao' };
  return { casa: 'grafia', grafia: { certa: melhor.certa, digitada, tipos: melhor.tipos, marcas: melhor.marcas, aviso: melhor.aviso } };
}

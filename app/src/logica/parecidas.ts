/**
 * Palavra escrita errada na busca (30/12/2026: um erro de letra zerava a busca do topo e a do livro de Matemática;
 * "fotosintese", "pitagoraz", "bascara"). Regras puras, usadas por logica/busca.ts e logica/revisaoLivro.ts:
 * - a tolerância só entra na palavra que não existe em lugar nenhum do que se busca: palavra certa nunca vira outra
 *   ("mitose" não é "meiose"), e o resultado exato é sempre o primeiro;
 * - 1 letra em palavra de 5 a 7 letras e 2 em palavra maior; menos de 5, nenhuma. Letra trocada, faltando, sobrando ou fora
 *   de lugar conta uma. O que soa igual em português não conta (z/s/ss, c/s e g/j antes de e e i, c/k/q, ch/x, h mudo, n por m
 *   antes de p e b, letra dobrada): "porcentajem", "revolução franceza", "bascara", "unicanp". Com duas letras de erro, a
 *   primeira tem de ser a mesma;
 * - palavra escrita certo que a busca não tem ("suíça", "japão", "cisterna") não é erro de grafia: quem chama diz quais são
 *   (dados/palavrasDeVerdade.ts), e ela só vale por outra forma da mesma palavra (mesmaPalavra: "filósofa" acha "Filosofia").
 *   As palavrinhas ("sobre", "outra", "contra") nunca são a palavra certa de um erro: "cobre" não é "sobre";
 * - quem escreveu uma palavra de verdade que é irmã de outra ("imersão" e "emersão"; logica/palavrasIrmas.ts) ou de sentido
 *   contrário ("hipertônico" e "hipotônico"; logica/prefixos.ts) não errou a grafia: aí não há correção.
 */
import { fimMuda, irmasDe, MATERIAS_COM_IRMAS, PALAVRAS_COMUNS } from './palavrasIrmas';
import { NEGACOES, PARES, antonimos } from './prefixos';

/** quantas letras de erro a palavra digitada aceita */
export function tolerancia(letras: number): number { return letras < 5 ? 0 : letras < 8 ? 1 : 2; }

/** A palavra (minúscula, sem acento) escrita como soa: é nela que a distância é medida. */
export function somDe(w: string): string {
  return w.replace(/ph/g, 'f').replace(/[cs]h/g, 'x').replace(/(?<![ln])h/g, '')
    .replace(/sc(?=[ei])/g, 's').replace(/c(?=[ei])/g, 's').replace(/qu(?=[ei])|[cq]/g, 'k')
    .replace(/g(?=[ei])/g, 'j').replace(/gu(?=[ei])/g, 'g')
    .replace(/z/g, 's').replace(/y/g, 'i').replace(/w/g, 'v')
    .replace(/n(?=[pb])/g, 'm')
    .replace(/([a-z])\1+/g, '$1');
}

/** linhas da conta de letrasDeDiferenca, reaproveitadas (são milhares de palavras por tecla) */
const LARG = 48;
let l0 = new Uint8Array(LARG), l1 = new Uint8Array(LARG), l2 = new Uint8Array(LARG);
/** Letras de diferença entre `q` e `w`: da palavra inteira e só do começo de `w` (quem ainda está digitando). Para de contar
 *  quando já passou de `max` (devolve max + 1). */
export function letrasDeDiferenca(q: string, w: string, max = 9): { inteira: number; comeco: number } {
  // o que passa do tamanho de `q` mais o erro não muda a resposta: já é diferença demais
  const m = Math.min(w.length, q.length + max + 1, LARG - 1), longe = max + 1;
  for (let j = 0; j <= m; j++) l1[j] = j;
  for (let i = 1; i <= q.length; i++) {
    l2[0] = i;
    let menor = i;
    const c = q.charCodeAt(i - 1);
    for (let j = 1; j <= m; j++) {
      const d = w.charCodeAt(j - 1);
      let v = l1[j - 1] + (c === d ? 0 : 1);
      if (l1[j] + 1 < v) v = l1[j] + 1;
      if (l2[j - 1] + 1 < v) v = l2[j - 1] + 1;
      // duas letras vizinhas trocadas de lugar contam uma
      if (i > 1 && j > 1 && c === w.charCodeAt(j - 2) && q.charCodeAt(i - 2) === d && l0[j - 2] + 1 < v) v = l0[j - 2] + 1;
      l2[j] = v;
      if (v < menor) menor = v;
    }
    if (menor > max) return { inteira: longe, comeco: longe };
    const t = l0; l0 = l1; l1 = l2; l2 = t;
  }
  let comeco = longe;
  for (let j = 0; j <= m; j++) if (l1[j] < comeco) comeco = l1[j];
  return { inteira: Math.min(l1[m] + (w.length - m), longe), comeco };
}

/** palavras de verdade que têm uma irmã parecida: quem escreve uma delas não errou a outra */
let conhecidas: Set<string> | null = null;
function temIrma(w: string): boolean {
  if (!conhecidas) {
    const sem = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    conhecidas = new Set([...PALAVRAS_COMUNS, ...MATERIAS_COM_IRMAS.flatMap((m) => irmasDe(m)).flatMap((l) => sem(l).split(/\s+/))]);
  }
  return conhecidas.has(w);
}

/** as duas só mudam no prefixo que troca o sentido ("hiper" e "hipo", "apolar" e "polar") ou são contrárias da lista */
function sentidoContrario(a: string, b: string): boolean {
  if (antonimos(a, b)) return true;
  if (PARES.some(([x, y]) => (a.startsWith(x) && b.startsWith(y) && !b.startsWith(x)) || (a.startsWith(y) && b.startsWith(x) && !a.startsWith(x)))) return true;
  return NEGACOES.some((n) => a === n + b || b === n + a);
}

/** O que sobra de uma palavra sem o fim que muda com o gênero ou com a derivação ("biólogo", "biológico", "biologia" → "biolog"). */
const radicais = (w: string) => [/[aeio]$/, /i[ao]$/, /ic[ao]$/].map((r) => w.replace(r, ''));
/** As duas são formas da mesma palavra: soam igual, ou só mudam no fim que não troca o sentido ("químico" e "química"; "porto" e
 *  "porta" não). É o que uma palavra escrita certo ainda pode achar. */
export function mesmaPalavra(a: string, b: string): boolean {
  if (somDe(a) === somDe(b)) return true;
  const rb = radicais(b);
  return !fimMuda(a, b) && radicais(a).some((r) => r.length >= 5 && rb.includes(r));
}

/** Pode `palavra` (a digitada) ser um erro de grafia de `certa`? Quem busca responde com o que sabe das palavras de verdade
 *  (dados/palavrasDeVerdade.ts). */
export type Tolera = (palavra: string, certa: string) => boolean;

/** Palavrinhas que aparecem nos títulos e nas perguntas: ninguém as procura, e uma palavra parecida com elas é outra. */
const PALAVRINHAS = new Set([...PALAVRAS_COMUNS, ...('estes estas esses essas aqueles aquelas outros outras mesmos mesmas todos todas poucos poucas muitos muitas '
  + 'quanto quanta quantos quantas nossos nossas vosso vossa vossos vossas contra desde durante enquanto embora porem todavia portanto perante '
  + 'mediante alguem ninguem algum alguma alguns algumas nenhum nenhuma talvez jamais onde aonde dentro fora acima abaixo').split(' ')]);

/** As palavras do que se busca, em ordem; `alvos` = as que podem ser a certa de uma escrita errada, com o som. */
export interface Vocabulario { ord: string[]; alvos: { w: string; som: string }[]; achadas: Map<string, Parecida[]> }
export interface Parecida { w: string; /** letras de diferença; 0,5 a mais quando só o começo da palavra bate */ custo: number }

export function montaVocabulario(palavras: Iterable<string>): Vocabulario {
  const ord = [...new Set(palavras)].filter(Boolean).sort();
  return { ord, alvos: ord.filter((w) => w.length >= 4 && /^[a-z]+$/.test(w) && !PALAVRINHAS.has(w)).map((w) => ({ w, som: somDe(w) })), achadas: new Map() };
}

/** alguma palavra é `p` ou começa com `p`? */
export function existeNoVocabulario(v: Pick<Vocabulario, 'ord'>, p: string): boolean {
  let a = 0, b = v.ord.length;
  while (a < b) { const k = (a + b) >> 1; if (v.ord[k] < p) a = k + 1; else b = k; }
  return a < v.ord.length && v.ord[a].startsWith(p);
}

/** As palavras que a digitada pode ser, da mais perto à mais longe; vazia quando não há tolerância para ela. Quem chama só
 *  pergunta por palavra que não existe (existeNoVocabulario). `letras`: tamanho do que foi digitado. */
export function parecidas(v: Vocabulario, p: string, letras = p.length): Parecida[] {
  const max = tolerancia(letras);
  if (!max || !/^[a-z]+$/.test(p) || temIrma(p)) return [];
  const ja = v.achadas.get(p);
  if (ja) return ja;
  const q = somDe(p), maxSom = Math.min(max, tolerancia(q.length)), out: Parecida[] = [];
  for (const { w, som: s } of v.alvos) {
    if (w.length < p.length - 3) continue;
    // letra por letra ou pelo som, o que der menos
    const d = letrasDeDiferenca(q, s, maxSom), e = p === q && w === s ? d : letrasDeDiferenca(p, w, max);
    const inteira = Math.min(e.inteira <= max ? e.inteira : 9, d.inteira <= maxSom ? d.inteira : 9);
    // começo de palavra: só o que soa igual; numa palavra comprida, também com uma letra de erro
    const custo = inteira < 9 ? inteira : q.length >= 5 && d.comeco <= (max > 1 ? 1 : 0) ? d.comeco + 0.5 : -1;
    // duas letras de erro e ainda outra letra no começo: é outra palavra ("nometria" não é "geometria")
    if (custo < 0 || (custo >= 2 && q[0] !== s[0]) || sentidoContrario(p, w)) continue;
    out.push({ w, custo });
  }
  out.sort((a, b) => a.custo - b.custo || a.w.length - b.w.length);
  if (v.achadas.size > 400) v.achadas.clear();
  v.achadas.set(p, out);
  return out;
}

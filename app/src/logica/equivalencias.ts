/**
 * O mesmo dito de outro jeito, na frase para completar dos slides (usado por notaFrase.ts, 01/01/2027).
 * A resposta do slide, a pista e o que o aluno escreveu passam pela mesma troca antes da conta: "4 vezes maior" e "quadruplica",
 * "56 por cento" e "56%", "oxigênio" e "O₂", "aumentam" e "sobem" viram a mesma coisa. Só entra aqui o que vale em qualquer frase: palavra
 * que só é sinônima numa matéria ou num contexto (terra e solo, força e peso) fica de fora.
 */
import { SEM_ACENTO } from './cicloRevisao';

const NUMEROS: [string, string][] = [['dois|duas', '2'], ['tres', '3'], ['quatro', '4'], ['cinco', '5'], ['seis', '6'], ['sete', '7'], ['oito', '8'], ['nove', '9'],
  ['dez', '10'], ['onze', '11'], ['doze', '12'], ['treze', '13'], ['vinte', '20'], ['trinta', '30'], ['cinquenta', '50'], ['cem', '100'], ['zero|nul[oa]s?', '0']];
/** fim de verbo: "aumenta", "aumentam", "aumentou", "aumentar", "aumentando" */
const V = '(?:a|e|am|em|ou|eu|iu|ar|er|ir|ando|endo|indo|aram|eram|iram)';
/** expressão (sem acento) e a forma única dela */
const IGUAIS: [string, string][] = [
  // conta e medida
  ['(?:fica(?:m|r)?\\s+)?(?:quadruplic|4 vezes mai)(?:a|am|ar|ou|or|ores)', '4 vezes maior'], ['(?:fica(?:m|r)?\\s+)?(?:triplic|3 vezes mai)(?:a|am|ar|ou|or|ores)', '3 vezes maior'],
  ['(?:fica(?:m|r)?\\s+)?(?:dobr|duplic|2 vezes mai)(?:a|am|ar|ou|or|ores)|(?:o\\s+)?dobro', '2 vezes maior'], ['dividid[oa]s?\\s+p(?:or|el[oa])', '/'], ['por cento', '%'],
  ['(?:pelo|ao)\\s+menos|no\\s+minimo', 'minimo'], ['no\\s+maximo', 'maximo'],
  // símbolo e nome
  ['o2', 'oxigenio'], ['co2|gas\\s+carbonico|dioxido\\s+de\\s+carbono', 'carbonico'], ['h2o', 'agua'], ['n2', 'nitrogenio'], ['h2', 'hidrogenio'],
  ['adn|acido\\s+desoxirribonucle[ci]{1,2}o', 'dna'], ['arn|acido\\s+ribonucle[ci]{1,2}o', 'rna'], ['e\\.?u\\.?a\\.?|estados\\s+unidos(?:\\s+da\\s+america)?', 'eua'],
  ['a\\.\\s?c\\.?|antes\\s+de\\s+cristo', 'ac'], ['d\\.\\s?c\\.?|depois\\s+de\\s+cristo', 'dc'],
  // verbo e substantivo de todo dia
  [`(?:aument|elev|cresc)${V}|sobem?|subi(?:r|u|ram|ndo)|aumento|elevacao|crescimento`, 'sobe'],
  [`(?:diminu|decresc)(?:i|em|${V})|reduz(?:em|ir|iu|iram|indo)?|desc${V}|cai|caem|cair?am|caiu|cair|diminuicao|reducao|queda`, 'cai'],
  [`(?:utiliz|empreg)${V}`, 'usa'], [`inici${V}`, 'comeca'], [`termin${V}`, 'acaba'], [`consom${V}|consum(?:ir|iu|iram)`, 'gasta'], [`(?:provoc|ger)${V}`, 'causa'],
  ['somente|apenas|unicamente', 'so'], ['veloz(?:es)?', 'rapido'], ['proxim[oa]s?', 'perto'], ['distantes?', 'longe'], ['distint[oa]s?', 'diferente'],
  ['ocidente', 'oeste'], ['oriente', 'leste'], ['sentido\\s+unico|(?:um|1)\\s+(?:so\\s+)?sentido(?:\\s+so)?|unidireciona(?:l|is)', 'unidirecional'],
  ['vegeta(?:l|is)', 'planta'], ['enterrad([oa]s?)', 'soterrad$1'], ['tributos?', 'imposto'], ['monarcas?', 'rei'], ['escrav[oa]s?|cativ[oa]s?', 'escravizado'], ['indi[oa]s?', 'indigena'],
  ['(?:da\\s+)?atmosfer(?:a|ica)', 'do ar'], ['forcas\\s+armadas', 'exercito'], ['lugar(?:es)?', 'local'], ['operari[oa]s?', 'trabalhador'],
  [`busc${V}`, 'procura'], [`receb${V}`, 'ganha'], [`divid${V}|dividid[oa]s?`, 'separa'], [`comprov${V}`, 'prova'], [`fiscaliz${V}`, 'vigia'], [`compreend${V}`, 'entende'], [`ajud${V}`, 'favorece'],
  [`deduz(?:a|am|em|ir|iu)?`, 'descobre'], [`descubr${V}|descobr${V}`, 'descobre'], [`retir${V}`, 'tira'], [`transform${V}-?(?:se)?(?:\\s+em)?|vir${V}|torn${V}-?(?:se)?`, 'vira'], [`castig${V}`, 'pune'], 
  ['significados?', 'sentido'], ['radica(?:l|is)', 'raiz'], ['povao', 'povo'], ['lixo', 'residuos solidos'], ['carros?|automove(?:l|is)', 'automobilistica'],
  ['diferenca\\s+de\\s+potencial|ddp|tensao\\s+eletrica', 'tensao'], ['trajetorias?', 'caminho'], ['ingles(?:es|as|a)?', 'inglaterra'], ['alema(?:o|es)?', 'alemanha'],
  ['energia\\s+eletrica', 'eletricidade'], ['autor(?:es)?|escritor(?:es)?|quem\\s+escreve', 'autor'], ['finalidades?', 'objetivo'], ['just[oa]s?|equitativ[oa]s?', 'justo'], ['pessoas?|individuos?', 'pessoa'],
  // o nome em inglês da figura de linguagem
  ['metaphors?', 'metafora'], ['irony', 'ironia'], ['hyperboles?', 'hiperbole'], ['simile', 'comparacao'], ['metonymy', 'metonimia'],
];
/** a unidade depois do número: "0,1 segundo" e "0,1 s" */
const UNIDADES: [RegExp, string][] = ([['segundos?', 's'], ['metros?', 'm'], ['quilometros?', 'km'], ['quilos?|quilogramas?', 'kg'], ['horas?', 'h'], ['minutos?', 'min'], ['graus?', '°'], ['gramas?', 'g'], ['litros?', 'l']] as const)
  .map(([de, para]) => [new RegExp(`(?<=\\d\\s?)\\s*(?:${de})(?![\\p{L}])`, 'gu'), ` ${para}`]);
const TROCAS = [...NUMEROS, ...IGUAIS].map(([de, para]) => [new RegExp(`(?<![\\p{L}\\p{N}-])(?:${de})(?![\\p{L}\\p{N}])`, 'gu'), para] as const);
/** prefixo que se escreve junto ou com hífen: "anti-varguista" e "antivarguista" */
const PREFIXO = /(?<![\p{L}])(anti|pre|pos|neo|sub|super|inter|auto|micro|macro|ultra|semi|contra|hiper|hipo|multi|pro|extra|intra|nao)-(?=\p{L})/gu;

/** o texto na forma única: sem acento, em minúsculas, número em algarismo, símbolo e sinônimo trocados */
export function padrao(x: string): string {
  let t = x.toLowerCase().replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080)).replace(/²/g, '2').replace(/³/g, '3').replace(/(\p{L})\d?[⁺+](?![\p{L}\d/])/gu, '$1').replace(/⁺/g, '+').replace(/⁻/g, '-').replace(/[‐‑–—]/g, '-')
    // o "é" fica com acento: sem ele vira o "e" que separa os itens de uma lista
    .split(/(?<![\p{L}])(é)(?![\p{L}])/u).map((p) => (p === 'é' ? p : SEM_ACENTO(p))).join('')
    .replace(/(\p{L}{2})['’‘`](?=\p{L})|(\p{L})['’‘`](?=\p{L}{2})/gu, '$1$2').replace(PREFIXO, '$1').replace(/(\p{L}{2})-(?=\p{L}{2})/gu, '$1 ').replace(/(^|[\s+(])-(?=\p{L}{2})/gu, '$1');
  for (const [de, para] of TROCAS) t = t.replace(de, para);
  for (const [de, para] of UNIDADES) t = t.replace(de, para);
  // a barra da conta é uma coisa à parte ("GM/R²"); entre duas palavras ela vale "ou" ("was/were")
  return t.replace(/(\p{L}{3})\/(?=\p{L}{3})/gu, '$1 ou ').replace(/([\p{L}\d]{2}|\d)\/(?=\p{L}\d)/gu, '$1 / ');
}

const LIGA = new Set('e de da do das dos o a os as para por em no na'.split(' '));
/** a sigla e o nome por extenso: o nome que está num dos textos vira a sigla que está no outro ("ZEEs", "Zonas Econômicas Especiais").
 *  Só de três letras para cima, e as letras são as iniciais das palavras, na ordem */
export function comSigla(texto: string, outro: string): string {
  const siglas = new Set((SEM_ACENTO(outro.toLowerCase()).match(/[a-z]{3,7}/g) ?? []).map((s) => (s.length > 3 ? s.replace(/s$/, '') : s)));
  const p = [...texto.matchAll(/[\p{L}]+/gu)].filter((m) => !LIGA.has(m[0].toLowerCase()));
  const base = (i: number) => SEM_ACENTO(p[i][0].toLowerCase());
  for (let i = 0; i < p.length; i++) for (let n = Math.min(6, p.length - i); n >= 3; n--) {
    const ini = Array.from({ length: n }, (_, k) => base(i + k)[0]).join('');
    const de = p[i].index!, ate = p[i + n - 1].index! + p[i + n - 1][0].length;
    if (siglas.has(ini) && !/[,;:.()]/.test(texto.slice(de, ate))) return texto.slice(0, de) + ini + texto.slice(ate);
  }
  return texto;
}

/** palavras que dizem o contrário uma da outra, já na forma única */
const CONTRARIOS = ('sobe cai|mais menos|maior menor|antes depois|muito pouco|emite absorve|dentro fora|positivo negativo|quente frio|alto baixo|ganha perde|perto longe|rico pobre'
  + '|aberto fechado|abre fecha|direita esquerda|acelera desacelera|acelera freia|igual diferente|mesmo diferente|atrai repele|primeiro ultimo|rapido lento|forte fraco|norte sul|leste oeste'
  + '|interno externo|causa consequencia|sim nao|tudo nada|aproxima afasta|seco umido|contrai dilata|contrai expande|importa exporta|verdadeiro falso|publico privado|urbano rural'
  + '|formal informal|ativo passivo|presente passado|comeca acaba|entra sai|acima abaixo|maximo minimo|favor contra|aceita recusa|une separa|grande pequeno|longo curto|claro escuro|vida morte')
  .split('|').map((x) => x.split(' '));
const raiz = (w: string) => w.replace(/(?:[oae]s?|[ae]m|[ae]r|ou|eu)$/, '');
/** "emitem" é o contrário de "absorve" */
export function contrarias(a: string, b: string): boolean {
  const x = raiz(a), y = raiz(b);
  return CONTRARIOS.some(([p, q]) => (raiz(p) === x && raiz(q) === y) || (raiz(q) === x && raiz(p) === y));
}

const FIM_VERBO = /(?:a|e|[ae]m|[aei]r|[aei]ram|ou|eu|iu|[aei]ndo)$/;
/** a mesma palavra em outro tempo ou pessoa: "procure" e "procurar", "pede" e "pedem", "acelerou" e "acelera" */
export const mesmoVerbo = (a: string, b: string) => a.length > 3 && b.length > 3 && FIM_VERBO.test(a) && FIM_VERBO.test(b)
  && a.replace(FIM_VERBO, '').length > 2 && a.replace(FIM_VERBO, '') === b.replace(FIM_VERBO, '');

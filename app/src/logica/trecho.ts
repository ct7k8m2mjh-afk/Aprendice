import type { Questao } from '../dados/tipos';

/** Tamanho máximo do trecho do enunciado no bloco "Revise seus erros" da matéria. */
export const MAX_TRECHO = 220;

/* Parágrafo que não serve de trecho: instrução, cabeçalho, número da questão, rótulo de texto, crédito ou link. O
   parágrafo inteiro fica fora; o trecho nunca é editado por dentro (princípio 1: questão de prova não se altera). */
const NAO_SERVE = [
  /\bquest(ão|ões|ao|oes)\s*(de\s+|nº\s*|n\.?\s*)?\d/i,
  /\bquestions?\s*\d/i,
  /\b(esta|desta|nesta|próximas?|proximas?|seguintes?) quest(ão|ões|ao|oes)\b/i,
  /\bpara (responder|resolver) (a|à|às|as|esta|essa) (seguinte |próxima |proxima )?quest/i,
  /\bquestions? (that )?follow/i,
  /\banswer (the )?(\w+ )?questions?/i,
  /^(leia|considere|observe|analise|examine|atenção|instru[çc][ãa]o|responda|read|consider|look at|answer)\b/i,
  /^(textos?|texts?|excertos?|trechos?|fragmentos?|documentos?)\s*\(?([ivx]+|\d+)\)?(\s|$)/i,
  /^(textos?|trechos?|excertos?|fragmentos?)\s+(de|do|da|dos|das)\b.*:$/i,
  // instrução de leitura no meio do parágrafo, e comando que só remete a um texto que não está no trecho
  /(^|[.!?]\s)(leia|read)\b/i,
  /^(com base|a partir|de acordo com|considerando|segundo)\b[^.]*\b(texto|trecho|fragmento|excerto|text|poema|tirinha|charge)\b[^.]*:$/i,
  // referência bibliográfica (ABNT): sobrenome em caixa alta no começo, página, edição, "In:" ou citação entre parênteses
  /^\(?[A-ZÀ-Ý][A-ZÀ-Ý'’\- ]{2,}[,.]\s/u,
  /\bp\.\s*\d|\bIn\s*:|\d\.?\s*ed\.|\bapud\b/,
  /\((?:[A-ZÀ-Ý][\p{L}]+, [A-ZÀ-Ý][\p{L}]+\.|[A-ZÀ-Ý]{3,}, )/u,
  /^\(?(fonte|source)\b/i,
  /https?:|www\.|acesso em|dispon[ií]vel em|\bfonte\s*:|\(?adaptado de|\bsource\s*:/i,
  /^[A-ZÀ-Ý\s–-]+(QUESTÕES|QUESTOES)/,
  // item solto de lista ("( ) A queda…", "I. Em…"): não é o começo do enunciado
  /^(\(\s*\)|[IVX]{1,4}\s*[.)–-]\s)/,
  // acento quebrado vindo do PDF ("ros´ario", "n˜ao"): a folha não repete o defeito do texto
  /[´˜ˆ¸`]\p{L}|\p{L}[´˜ˆ¸`]/u,
];

/** O começo do enunciado de uma questão de prova, para o bloco "Revise seus erros". Só sai de questão com transcrição
 *  (a que o site já mostra escrita): questão com figura aparece só como print e nunca é transcrita (princípio 1), e aí
 *  devolve null. Pega o primeiro parágrafo que é texto da questão por inteiro, sem mexer nele (só tira as marcas de
 *  negrito e itálico e junta as quebras de linha); corta em fim de palavra com reticências. Sem parágrafo que sirva entre
 *  os três primeiros, null (a folha mostra só o conteúdo). O número da questão nunca aparece (decisão d03). */
export function trechoDaQuestao(q: Pick<Questao, 'transcricao'>): string | null {
  const tr = q.transcricao;
  if (!tr || !tr.enun?.length) return null;
  const pars = tr.enun
    .map((p) => p.t.replace(/\*\*|~~/g, '').replace(/(?<!_)__(?=[^\s_])([^_]+?)(?<=[^\s_])__(?!_)/g, '$1').replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, 3);
  const t = pars.find((p) =>
    /^[\p{Lu}“"«(\[]/u.test(p) && // começa como frase (não é resto de outra, nem número)
    p.replace(/[^\p{L}]/gu, '').length >= 30 && // tem texto de verdade, não só um título
    /\p{Ll}/u.test(p) && // não é título em caixa alta
    !NAO_SERVE.some((r) => r.test(p)));
  if (!t) return null;
  if (t.length <= MAX_TRECHO) return t;
  const corte = t.slice(0, MAX_TRECHO);
  const fim = corte.lastIndexOf(' ');
  return (fim > MAX_TRECHO * 0.6 ? corte.slice(0, fim) : corte).replace(/[\s,;:.–-]+$/, '') + '…';
}

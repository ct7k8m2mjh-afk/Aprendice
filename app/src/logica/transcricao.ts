import type { Transcricao } from '../dados/tipos';

/**
 * Transcrição de questão só de texto (princípio 1: "organizada como a banca organizou"; revisão de 19/11/2026, itens 4 e 5).
 * O texto dos dados não muda; muda a forma de exibir:
 * - quebra de linha que é só o fim da linha do PDF, no meio da frase, vira espaço (o parágrafo corre na largura do cartão);
 *   verso e quebra de propósito ficam. Em Português (poemas) nada se junta;
 * - a transcrição que fala de "termo sublinhado/grifado" sem a marcação no texto ("__palavra__") perderia o que a banca
 *   destacou: aí a questão abre no print fiel, e o texto fica a um toque.
 */
const limpa = (s: string) => s.replace(/\*\*|~~|__/g, '');
const FIM_SOLTO = /[a-zà-ÿ0-9,]$/;     // a linha acaba no meio da frase
const COMECO_MINUSCULO = /^[a-zà-ÿ]/;   // e a seguinte continua com minúscula

/** Um parágrafo da transcrição com as quebras do PDF desfeitas (as de propósito ficam). */
export function juntaQuebrasDoPdf(t: string, materia?: string): string {
  if (!t.includes('\n') || materia === 'por') return t;
  const ls = t.split('\n');
  const L = ls.map((x) => limpa(x).trim().length);
  // afirmativa numerada ("IV. A fermentação…", "a) …") e comando da questão ("Atente para o que se afirma…") nunca são verso
  const semMarca = limpa(t);
  const enunciado = /^\s*(?:[IVX]{1,5}\s?[.)–-]|\d{1,2}[.)]|[a-e]\))\s/.test(semMarca)
    || (!/\*\*|~~/.test(t) && /\b(assinale|afirma-se|se afirma|é correto|está correto|está correta|indique|marque|considere)\b/i.test(semMarca));
  // estrofe: muitas linhas curtas seguidas
  const ord = [...L].sort((a, b) => a - b);
  if (!enunciado && ls.length >= 4 && ord[ord.length >> 1] < 45) return t;
  const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const corpo = L.slice(0, -1), m = media(corpo), dp = Math.sqrt(media(corpo.map((x) => (x - m) ** 2)));
  // prosa: o parágrafo já corre em linhas compridas e sobraram quebras soltas, ou é todo de linhas do mesmo tamanho (justificado)
  const candidata = (i: number) => L[i] >= (enunciado ? 25 : 40) && FIM_SOLTO.test(limpa(ls[i]).trimEnd()) && COMECO_MINUSCULO.test(limpa(ls[i + 1]).trimStart());
  const todas = ls.slice(0, -1).every((_, i) => candidata(i));
  const prosa = Math.max(...L) >= 110 || (m >= 45 && dp / m < 0.2 && todas) || (enunciado && L.slice(0, -1).every((x) => x >= 25));
  if (!prosa) return t;
  // dentro de negrito ou itálico que atravessa a quebra (verso citado), não junta
  let neg = false, ita = false, out = '';
  for (let i = 0; i < ls.length; i++) {
    out += ls[i];
    for (const mk of ls[i].match(/\*\*|~~/g) || []) { if (mk === '**') neg = !neg; else ita = !ita; }
    if (i < ls.length - 1) out += candidata(i) && !neg && !ita ? ' ' : '\n';
  }
  return out;
}

/** A transcrição cita o que a banca sublinhou ou grifou, mas o texto não traz a marcação: só o print mostra. */
export function perdeDestaque(tr: Transcricao | undefined): boolean {
  if (!tr) return false;
  const tudo = [...tr.enun.map((p) => p.t), ...Object.values(tr.alts || {})].join('\n');
  return /\b(sublinhad|grifad|underlined\b)/i.test(tudo) && !/__[^_\n][^_\n]*__/.test(tudo);
}

/**
 * Prosa e versos no mesmo parágrafo (revisão de 20/11/2026, N13): o bloco de versos em negrito ou itálico que começa e
 * termina em linha própria ("…Chico Buarque.\n**Procurando bem\n…\nSó a bailarina que não tem**\nNeste trecho…") vira
 * um bloco separado, como na prova. O texto não muda: só é repartido nas quebras em volta do bloco. Destaque que cabe numa
 * linha só ("Tem cabelo duro\n**Sarará crioulo**") não parte a estrofe (22/12/2026).
 */
export function blocosDoParagrafo(t: string): string[] {
  if (!t.includes('\n') || !/\*\*|~~/.test(t)) return [t];
  const ls = t.split('\n');
  const out: string[] = [];
  let atual: string[] = [], neg = false, ita = false;
  for (let i = 0; i < ls.length; i++) {
    const l = ls[i], antes = neg || ita;
    for (const mk of l.match(/\*\*|~~/g) || []) { if (mk === '**') neg = !neg; else ita = !ita; }
    // só abre bloco a marca que segue na linha de baixo: verso com uma palavra (ou a linha toda) em destaque fica na estrofe dele
    const abre = !antes && (neg || ita) && /^\s*(\*\*|~~)/.test(l);
    if (abre && atual.length) { out.push(atual.join('\n')); atual = []; }
    atual.push(l);
    // o bloco marcado (de várias linhas) fecha no fim desta linha: o que vem depois é outro bloco
    const fecha = antes && !neg && !ita && /(\*\*|~~)\s*$/.test(l);
    if (fecha && i < ls.length - 1) { out.push(atual.join('\n')); atual = []; }
  }
  if (atual.length) out.push(atual.join('\n'));
  return out.filter((x) => x.trim());
}

/** Palavra de comando: quem lê precisa dela para responder ("assinale a INCORRETA", "which of the following…"). */
const COMANDO = /\b(assinal\w+|marque|marcar|indique|aponte|identifique|escolha|responda|complet\w+|preench\w+|consider\w+|analise|julgue|associe|relacione|numere|incorret\w+|exceto|alternativas?|choose|mark|select|complete[sd]?|fill|statements?|incorrect|except|which|according to)\b/i;

/**
 * A pergunta da questão, quando ela é o último parágrafo do texto da prova (30/12/2026). Em texto comprido, no computador, ela aparece
 * no painel, logo acima das alternativas, para o aluno não ter de rolar o texto até o fim para saber o que se pede. Nada é reescrito:
 * o parágrafo só muda de lugar na tela.
 * Na dúvida fica tudo no texto (nulo): quando o último parágrafo é a fonte, um item de lista (I, II, III…), "Dados:", um trecho citado ou
 * uma frase fechada sem comando, quando é comprido demais, e quando o comando está num dos três parágrafos de cima ("Marque a alternativa
 * INCORRETA" seguido da frase a completar): a pergunta nunca aparece pela metade.
 */
export function perguntaNoFim(tr: Transcricao | undefined): string | null {
  const r = perguntaETrecho(tr);
  return r && !r.trecho ? r.pergunta : null;
}

/** O mesmo, com o caso em que a pergunta fala do trecho citado no parágrafo de cima ("Em relação à oração que o sucede, o trecho
 *  sublinhado expressa…", P5f1d0cf): sozinha no painel ela não se entende, então o trecho vai junto com ela. */
export function perguntaETrecho(tr: Transcricao | undefined): { pergunta: string; trecho?: Transcricao['enun'] } | null {
  // a pergunta fala do sublinhado que o texto perdeu: a questão abre na imagem da prova, e no painel ela não se entenderia
  if (!tr || tr.enun.length < 2 || perdeDestaque(tr)) return null;
  const u = tr.enun[tr.enun.length - 1], t = limpa(u.t).trim();
  if (u.a !== 'e' || !t || t.length > 420) return null;
  if (/^(?:[IVX]{1,5}(?:\s?[.)–—-]|\s+[A-ZÀ-Ú“"])|\d{1,2}\s?[.)–-]|[a-z]\)|\(\s*[VF]?\s*\)|[•–—-]\s)/.test(t)) return null; // item de uma lista
  if (/^\(|https?:|dispon[ií]vel em|available (?:in|at|from)|acess(?:o|ado) em|adaptad[oa]/i.test(t) || /^(?:dados?|considere|use|adote|note e adote)\b[^?]*:?\s*$/i.test(t) && !COMANDO.test(t.replace(/^considere\b/i, ''))) return null; // fonte do texto e dados da conta
  if (/^dados?\s*:/i.test(t)) return null;
  // "Essa passagem inicia…" fala do parágrafo de cima: longe dele não se entende
  const daPassagem = /^(?:(?:sobre|com base|a partir|a respeito|segundo|conforme|quanto a|em rela[cç][aã]o a|de acordo com|considerando|ao ler|ap[oó]s ler|por meio)\s+)?(?:[nd]?ess[ea]s?|[nd]?est[ea]s?|[nd]iss?t?o|isso|isto)\s+(?:segmento|trecho|passagem|fala|fragmento|excerto|frase|per[ií]odo|ora[cç][aã]o|versos?|estrofe|par[aá]grafo|cita[cç][aã]o|afirma[cç][aã]o|declara[cç][aã]o|enunciado|coment[aá]rio)/i.test(t);
  // o mesmo no meio da pergunta ("a oração sublinhada nesse trecho", Pf5fd9d0), quando o parágrafo de cima é o próprio trecho citado
  const acima = tr.enun[tr.enun.length - 2].t.trim(), citado = limpa(acima).trim();
  // linha da fonte (o título em negrito ou itálico nela não é trecho citado nem palavra marcada)
  const ehFonte = /^\(|^[\p{Lu}’'-]{3,}[\p{Lu}’' .;-]*,/u.test(citado) || /https?:|dispon[ií]vel em|adaptad[oa]|fragmento|grifos? noss|\bp\.\s?\d|\d{1,2}\/\d{1,2}\/\d{2,4}/i.test(citado);
  const ehCitacao = !ehFonte && citado.length <= 400 && (/^(?:[“"‘«]|\.{3}|…)/.test(citado) || /[“"][^”"]{8,}[”"][.,;)]?$/.test(citado) || /^~~[^~]+~~[.]?$/.test(acima));
  const doTrecho = ehCitacao && /(?:^|[^\p{L}])(?:[nd]?ess[ea]s?|[nd]?est[ea]s?)\s+(?:segmentos?|trechos?|passage(?:m|ns)|falas?|fragmentos?|excertos?|frases?|per[ií]odos?|ora[cç](?:[aã]o|[oõ]es)|versos?|estrofes?|cita[cç][aã]o|afirma[cç][aã]o|declara[cç][aã]o|enunciado|coment[aá]rio)(?!\p{L})/iu.test(t);
  // "os termos sublinhados referem-se a": a marca está no parágrafo de cima, curto, e não na pergunta nem nas alternativas (Pb717f68c)
  const MARCA = /\*\*[^*]+\*\*|(?<!_)__[^_\s][^_]*__/, falaDaMarca = /\b(?:sublinhad|destacad|grifad|realçad|negritad)[oa]s?\b|\bem (?:destaque|negrito)\b|\bunderlined\b|\bin bold\b/i;
  const naPergunta = MARCA.test(u.t.replace(/\*\*[\p{Lu}\s]+\*\*/gu, '')); // "**CORRETO**" é ênfase do comando, não a palavra de que se fala
  const daPalavra = !ehFonte && citado.length <= 400 && (ehCitacao || MARCA.test(acima)) && falaDaMarca.test(t) && !naPergunta && !Object.values(tr.alts || {}).some((x) => MARCA.test(x));
  if (daPassagem && !ehCitacao) return null;
  const aberta = !/[.!”"’»]\s*$/.test(t) || /(?:\.{3}|…)[”"’»]?\s*$/.test(t);                        // frase a completar, ou que termina em ":" ou "?"
  if (!aberta && !COMANDO.test(t) && !/\b(?:qual|quais|correta?s?|verdadeir[ao]s?|fals[ao]s?)\b/i.test(t)) return null;
  // a abertura "Leia o texto para responder às questões 1 a 5" não é comando desta questão
  const antes = tr.enun.slice(0, -1).slice(-3).map((p) => limpa(p.t)).filter((x) => !/^\s*(?:leia|observe|read|considere|analise)\b.{0,80}\b(?:quest|question)/i.test(x));
  const comandoAntes = (x: string) => /\b(?:assinale|marque|indique|aponte|escolha|responda|complete|preencha|julgue|associe|numere|incorret\w+|exceto|alternativa|choose|mark the|select|fill in|incorrect)\b/i.test(x);
  if (antes.some(comandoAntes)) return null;
  // "Mark the only correct alternative." sozinho não diz nada: se a pergunta de verdade é o parágrafo de cima, os dois ficam no texto
  const curto = t.length < 75 && /^(?:assinale|marque|indique|escolha|mark|choose|select)\b/i.test(t);
  if (curto && /(?:\?|:)\s*$|\b(?:which|what|qual|quais)\b/i.test(antes[antes.length - 1] || '')) return null;
  if (!daPassagem && !doTrecho && !daPalavra) return { pergunta: u.t };
  // dois trechos citados, um embaixo do outro ("os termos sublinhados referem-se, respectivamente, a"): vão os dois
  let de = tr.enun.length - 2;
  while (de > 1 && /^(?:[•–—-]\s*)?[“"‘«]/.test(limpa(tr.enun[de - 1].t).trim()) && tr.enun[de - 1].t.length <= 400) de--;
  // a frase que apresenta o trecho ("O primeiro período do texto diz o seguinte:") vai com ele; comprida, segura tudo no texto
  const apresenta = de > 0 && /:\s*$|\babaixo\b|\ba seguir\b/i.test(limpa(tr.enun[de - 1].t).trim());
  if (apresenta && (tr.enun[de - 1].t.length > 220 || de === 1)) return null;
  if (apresenta) de--;
  const trecho = tr.enun.slice(de, -1), marcas = trecho.reduce((n, p) => n + (p.t.match(new RegExp(MARCA.source, 'g')) || []).length, 0);
  // fala de mais de um, e em cima só há um: o outro está longe, no texto. Na dúvida, tudo fica no texto
  if (/\b(?:trechos|termos|palavras|express[oõ]es|segmentos|frases|estrofes|ora[cç][oõ]es|respectivamente|respectiv[oa]s)\b/i.test(t) && trecho.length < 2 && marcas < 2) return null;
  return trecho.reduce((n, p) => n + p.t.length, 0) > 600 ? null : { pergunta: u.t, trecho };
}

/** Há negrito no meio do texto, e não só texto todo em negrito: a tela tira o peso do resto para a palavra destacada pela
 *  prova aparecer ("a palavra destacada é", P784699b; 01/01/2027). */
export function negritoNoMeio(textos: string[]): boolean {
  // dentro de "**" = pedaços de ordem ímpar
  const tem = (dentro: number) => textos.some((t) => t.split('**').some((p, i) => i % 2 === dentro && /[\p{L}\p{N}]/u.test(p)));
  return tem(1) && tem(0);
}

/** O texto sem as marcas de negrito, itálico e sublinhado (para o leitor de tela). Linha de lacuna ("_____") fica. */
export function semMarcas(t: string): string {
  return t.replace(/\*\*|~~|(?<!_)__(?=[^_\s])|(?<=[^_\s])__(?!_)/g, '');
}

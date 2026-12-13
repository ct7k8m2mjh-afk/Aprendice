import type { Questao } from '../dados/tipos';

/** Tamanho máximo do trecho do enunciado no bloco "Revise seus erros" da matéria. */
export const MAX_TRECHO = 220;

/* parágrafos que não são o enunciado: número da questão, cabeçalho da prova, instrução de leitura, crédito do texto
   (a frase que cita a questão dentro de um parágrafo sai pela FRASE_INSTRUCAO, sem levar o resto do parágrafo) */
const PULA = [
  /^quest(ão|ões|ao|oes)\b/i,
  /^\d+\s*[).]/,
  /^[A-ZÀ-Ý\s–-]+(QUESTÕES|QUESTOES)/,
  /^textos? (para|base|[ivx\d]+\b)/i,
  /^(leia|considere|observe|analise|examine)\b.{0,80}\b(texto|trecho|poema|fragmento|excerto|tirinha|charge|tira|letra|imagem|gr[áa]fico|mapa|tabela|can[çc][ãa]o|versos?)\b/i,
  /^para responder/i,
  /^atenção/i,
  /^responda/i,
  /^(disponível em|fonte\b|adaptado de)/i,
  /^\(?(https?:|www\.|acesso em|adaptado|dispon[ií]vel)/i,
  /refer[êe]ncia para a(s)? pr[óo]xima(s)? quest/i,
  // número da questão sozinho no parágrafo ("14", "(14)", "14 -")
  /^\(?\d{1,3}\)?\s*[).:\-–]?$/,
  // instruções em inglês
  /^(read|instructions?)\b/i,
];

const LEIA = /^(instru[çc][ãa]o:\s*)?(leia|observe|analise|examine|read)\b[^.:]*[.:]\s*|^instru[çc][ãa]o:\s*/i;
/* frase de instrução que fala da questão ("…é referência para a próxima questão.", "…para responder a esta questão.") */
const FRASE_INSTRUCAO = /\bquest(ão|ões|ao|oes)\s*(de\s+|nº\s*)?\d|\bquestions?\s*\d|para (responder|a resolu)|refer[êe]ncia para|\b(esta|desta|nesta|pr[óo]ximas?|seguintes?) quest|\bquestions? that follow|answer (the )?(\w+ )?questions?|a seguir.*\bquest(ão|ões)/i;
/* título curto em caixa alta sozinho no parágrafo ("TEXTO I DOUTOR MÁGICO"): não é o enunciado */
const SO_TITULO = /^[^a-zà-ÿ]{1,60}$/;

/** O começo do enunciado de uma questão de prova, em texto corrido, para o bloco "Revise seus erros". Só sai de questão
 *  com transcrição (a que o site já mostra escrita): questão com figura aparece só como print e nunca é transcrita
 *  (princípio 1), e aí devolve null. O número da questão nunca aparece (só no simulado, decisão d03). */
export function trechoDaQuestao(q: Pick<Questao, 'transcricao'>): string | null {
  const tr = q.transcricao;
  if (!tr || !tr.enun?.length) return null;
  const limpos = tr.enun
    .map((p) => p.t.replace(/\*\*|~~|__/g, '').replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim())
    // parágrafo longo que começa pelo número da questão ("1) Em comparação…"): só o número sai
    .map((p) => (p.length >= 200 ? p.replace(/^\d+\s*[).]\s*/, '') : p))
    // número ou resto de numeração no começo ("14 Durante…", "/2027.1) Assinale…"), sem apagar datas ("9 de maio")
    .map((p) => p.replace(/^[^\p{L}“"(\[]*\d[^\p{L}“"(\[]*(?=[\p{Lu}“"(])/u, ''))
    // instrução de leitura no começo do parágrafo ("Leia o texto a seguir. A hemofilia…"): sai a frase da instrução
    .map((p) => p.replace(LEIA, ''))
    .filter((p) => p && !(p.length < 200 && PULA.some((r) => r.test(p))))
    // frase que cita a questão pelo número: sai a frase inteira (tirar só "questão 12" deixaria buraco: "responder à .")
    .map((p) => p.split(/(?<=[.!?:])\s+/).filter((f) => !FRASE_INSTRUCAO.test(f)).join(' ').trim().replace(LEIA, ''))
    .filter((p) => p && !SO_TITULO.test(p));
  if (!limpos.length) return null;
  let t = limpos[0];
  if (t.replace(/[^\p{L}]/gu, '').length < 20 && limpos[1]) t += (/[.!?:…]$/.test(t) ? ' ' : '. ') + limpos[1];
  if (t.length <= MAX_TRECHO) return t;
  const corte = t.slice(0, MAX_TRECHO);
  const fim = corte.lastIndexOf(' ');
  return (fim > MAX_TRECHO * 0.6 ? corte.slice(0, fim) : corte).replace(/[\s,;:.–-]+$/, '') + '…';
}

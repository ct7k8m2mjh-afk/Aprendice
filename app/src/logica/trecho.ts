import type { Questao } from '../dados/tipos';

/** Tamanho máximo do trecho do enunciado no bloco "Revise seus erros" da matéria. */
export const MAX_TRECHO = 220;

/* parágrafos que não são o enunciado: número da questão, cabeçalho da prova, instrução de leitura, crédito do texto */
const PULA = [
  /^quest(ão|ões|ao|oes)\b/i,
  /^\d+\s*[).]/,
  /^[A-ZÀ-Ý\s–-]+(QUESTÕES|QUESTOES)/,
  /^textos? (para|base|[ivx\d]+\b)/i,
  /^(leia|considere|observe|analise) (o|a|os|as) (texto|trecho|poema|fragmento|excerto|tirinha|charge|tira|letra)/i,
  /^para responder/i,
  /^atenção/i,
  /a seguir.*(questão|questões)/i,
  /quest(ão|ões)\s+(de\s+|nº\s*)?\d/i,
  /^responda/i,
  /^(disponível em|fonte\b|adaptado de)/i,
];

const LEIA = /^(leia|observe|analise|examine)\b[^.:]*[.:]\s*/i;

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
    // instrução de leitura no começo do parágrafo ("Leia o texto a seguir. A hemofilia…"): sai a frase da instrução
    .map((p) => p.replace(LEIA, ''))
    .filter((p) => p && !(p.length < 200 && PULA.some((r) => r.test(p))))
    .map((p) => p.replace(/\bquest(ão|ões)\s*\d+(\s*(e|a)\s*\d+)?/gi, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (!limpos.length) return null;
  let t = limpos[0];
  if (t.replace(/[^\p{L}]/gu, '').length < 20 && limpos[1]) t += ' ' + limpos[1];
  if (t.length <= MAX_TRECHO) return t;
  const corte = t.slice(0, MAX_TRECHO);
  const fim = corte.lastIndexOf(' ');
  return (fim > MAX_TRECHO * 0.6 ? corte.slice(0, fim) : corte).replace(/[\s,;:.–-]+$/, '') + '…';
}

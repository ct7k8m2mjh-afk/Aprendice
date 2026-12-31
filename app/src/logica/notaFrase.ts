/**
 * A nota sugerida na frase para completar dos slides da revisão (Lembrei, Quase, Não lembrei).
 *
 * Até 31/12/2026 a conta era a proporção das palavras da resposta que o aluno escreveu. "RNA" recebia "Não lembrei" (1 palavra em 6) e
 * "menos parecido" recebia "Lembrei" no lugar de "mais parecido" (só uma palavra trocada). Medido em 1.824 respostas corrigidas por
 * professores independentes (docs/revisao-site/atelie/entrega-6/): os testes de notaFrase.test.ts seguram o resultado.
 */
import type { Lembrou } from '../estado/tipos';
import { SEM_ACENTO, termos } from './cicloRevisao';
import { comparaGrafia, mesmaPalavra } from './grafia';

/** Confere o que o aluno escreveu na lacuna. Vale o núcleo da resposta, que é o que a pista pede: "RNA" responde "RNA, pelos poros; o DNA
 *  fica dentro". Lembrei: o núcleo está inteiro, sem palavra trocada. Quase: veio uma parte. Não lembrei: nada do núcleo.
 *  É sugestão: quem decide é o aluno (botões Lembrei / Quase / Não lembrei). */
export function confereLacuna(falta: string, escrito: string, pista = ''): Lembrou {
  // "busca, não posse": quem escreve "busca" lembrou, o contraste do fim não conta contra ele; e quem escreve "posse, não busca" não disse "busca"
  // e quem repete a pista antes de responder não perde nada
  const simples = (x: string) => SEM_ACENTO(x.toLowerCase()), comeco = pista.replace(/[\s:;,=]+$/, '');
  const texto = comeco && simples(escrito).startsWith(simples(comeco)) && /^[\s:;,=]/.test(escrito.slice(comeco.length)) ? escrito.slice(comeco.length).replace(/^[\s:;,=]+/, '') : escrito;
  const certo = semContraste(falta), todas = termos(certo), dito = termos(semContraste(texto));
  if (!todas.length || !dito.length) return 'e';
  if (dito.join(' ') === todas.join(' ')) return 'a';
  const dentro = (w: string, l: string[]) => l.some((k) => mesma(w, k));
  const parte = (l: string[], x: string[]) => l.filter((w) => dentro(w, x)).length / l.length;
  const cheias = termos(nucleo(certo)).filter((w) => !APOIO.has(w)), nuc = cheias.length ? cheias : todas;
  // palavra que não está na resposta nem na pista é sinônimo ou troca ("muita síntese de DNA" para "muita síntese de proteína"): o site não garante
  const proprias = dito.filter((w) => !APOIO.has(w) && (dentro(w, nuc) || !dentro(w, termos(pista)))), estranha = proprias.some((w) => !dentro(w, todas));
  // o "não" muda tudo: "é formado por células" não lembra "não é formado por células". Vale a primeira afirmação
  // ("vem de outra, não do nada" não nega nada), e o "não" que já está na pista pode ser repetido
  const contrario = nega(primeira(certo)) ? !nega(texto) : nega(primeira(texto)) && !nega(pista) && !nega(certo);
  const p = parte(todas, dito), n = parte(nuc, termos(semContraste(frase1(texto))));
  if (!contrario && !estranha && n >= 0.6 && dentro(proprias[0] ?? nuc[0], nuc) && !trocado(frase1(certo), termos(frase1(texto)))
    && (frases(texto).length < 2 || !trocado(certo, dito))) return 'a';
  return p >= 0.3 || n >= 0.5 || (n > 0 && !estranha) ? 'q' : 'e';
}
/** singular e plural são a mesma palavra: células e célula, reações e reação, vegetais e vegetal, íons e íon, flores e flor */
const singular = (w: string) => (w.length < 4 ? w : w.length > 4 && /(?:[oa]es|[ae]is)$/.test(w) ? w.replace(/[oa]es$/, 'ao').replace(/([ae])is$/, '$1l')
  : w.replace(/([rz])es?$/, '$1').replace(/(?:ns?|m)$/, 'n').replace(/s$/, ''));
/** a mesma palavra, com a tolerância do flashcard: "fosfolipideo" vale fosfolipídio, "hipertônico" não vale hipotônico (grafia.ts) */
const NEGA = /^(?:nao|sem|nem|nunca|jamais|nenhuma?)$/;
const mesma = (a: string, b: string) => a === b || (NEGA.test(a) && NEGA.test(b)) || singular(a) === singular(b) || mesmaPalavra(a, b) || (a.length > 4 && b.length > 4 && comparaGrafia(a, [b]).casa !== 'nao');
/** palavras que sozinhas não respondem nada: "fase G0" se lembra com "G0", "formados por microtúbulos" com "microtúbulos" */
const APOIO = new Set(termos('fase formado formada formados formadas feito feita tem ter há faz fazem fica ficam ser está estão pode podem vira viram vem vai vão dá deixa sobre seu sua seus suas esse essa este esta isso ele ela eles elas também já são cada todo toda todos todas pelo pela pelos pelas pra pro mas ou como quando onde'));
const nega = (x: string) => termos(x).some((w) => NEGA.test(w));
const semContraste = (x: string) => x.replace(/,\s+não\s[^,;:.]*(?=\.?$)/i, '');
const frases = (x: string) => x.split(/[;:.(](?!\d)/).filter((c) => c.trim());
const frase1 = (x: string) => frases(x)[0] ?? '';
const primeira = (x: string) => x.split(/[;:,.](?!\d)/).find((c) => c.trim()) ?? '';
/** o que a pista pede: a primeira afirmação, sem o complemento ("com parte polar", "pelos poros", "formados por meiose"). A lista fica inteira. */
const nucleo = (x: string) => {
  const c = frase1(x).replace(/,\s+(?:com|sem|como|pel[oa]s?|por|para|que|quando|onde|porque|pois|mas|nem|nunca|fora|antes|depois|dentro|inclusive|sobretudo|principalmente|e não)\s.*$/i, '');
  const partes = c.split(/,\s+/);
  return partes.length === 2 && !/\s(?:e|ou|mais)\s/.test(partes[1]) ? partes[0] : c;
};
/** as mesmas palavras em outra ordem dizem outra coisa: "comunica, gap prende" para "prende, gap comunica". Os itens de uma lista podem trocar de lugar. */
const trocado = (certo: string, dito: string[]) => certo.split(/[;:,.](?!\d)|\se\s/).some((item) => {
  let i = -1;
  return termos(item).some((w) => !APOIO.has(w) && dito.some((d) => mesma(d, w)) && (i = dito.findIndex((d, k) => k > i && mesma(d, w))) < 0);
});

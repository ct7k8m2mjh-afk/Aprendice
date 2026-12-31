/**
 * A nota sugerida na frase para completar dos slides da revisão (Lembrei, Quase, Não lembrei).
 *
 * Até 31/12/2026 a conta era a proporção das palavras da resposta que o aluno escreveu. "RNA" recebia "Não lembrei" (1 palavra em 6) e
 * "pouca síntese de proteína" recebia "Lembrei" no lugar de "muita" (só uma palavra trocada). Medido em respostas corrigidas por
 * professores independentes (docs/revisao-site/atelie/entrega-6/): os testes de notaFrase.test.ts seguram o resultado.
 */
import type { TemaRevisao } from '../dados/revisao';
import type { Lembrou } from '../estado/tipos';
import { SEM_ACENTO, termos } from './cicloRevisao';
import { comparaGrafia, mesmaPalavra } from './grafia';
import { irmasDe, MATERIAS_COM_IRMAS } from './palavrasIrmas';

/** Confere o que o aluno escreveu na lacuna. Vale o núcleo da resposta, que é o que a pista pede: "RNA" responde "RNA, pelos poros; o DNA
 *  fica dentro". Lembrei: o núcleo está lá, sem palavra estranha, trocada ou negada. Quase: veio uma parte, ou há palavra que o site não
 *  reconhece. Não lembrei: quase nada da resposta. É sugestão: quem decide é o aluno (botões Lembrei / Quase / Não lembrei).
 *  `vizinhas`: as palavras do tema (palavrasDoTema), que nunca valem como erro de digitação umas das outras. */
export function confereLacuna(falta: string, escrito: string, pista = '', vizinhas?: ReadonlySet<string>): Lembrou {
  const mesma = (a: string, b: string) => a === b || (NEGA.test(a) && NEGA.test(b)) || singular(a) === singular(b) || mesmaPalavra(a, b)
    || (a.length > 4 && b.length > 4 && !((vizinhas?.has(a) || IRMAS.has(a)) && !flexao(a, b)) && comparaGrafia(a, [b]).casa !== 'nao');
  const dentro = (w: string, l: string[]) => l.some((k) => mesma(w, k));
  const parte = (l: string[], x: string[]) => l.filter((w) => dentro(w, x)).length / l.length;
  // quem repete a pista antes de responder, ou começa com "R:", não perde nada
  const inteira = limpa(falta), dica = limpa(pista).replace(/[\s:;,=]+$/, ''), dito0 = limpa(escrito).replace(/^\s*(?:(?:r|resp|resposta)\s*[:.)]|(?:eu\s+)?acho que\s)\s*/i, '');
  const texto = dica && simples(dito0).startsWith(simples(dica)) && /^[\s:;,=]/.test(dito0.slice(dica.length)) ? dito0.slice(dica.length).replace(/^[\s:;,=]+/, '') : dito0;
  // "busca, não posse": quem escreve "busca" lembrou, o contraste do fim não conta contra ele; e quem escreve "posse, não busca" não disse "busca"
  const certo = semContraste(inteira), todas = termos(certo), dito = termos(semContraste(texto));
  if (!todas.length || !dito.length) return 'e';
  if (dito.join(' ') === todas.join(' ')) return 'a';
  const nucleo = nucleoDe(certo), cheias = cheia(termos(nucleo)), nuc = cheias.length ? cheias : todas;
  const frase = termos(semContraste(frase1(texto))), p = parte(todas, dito), n = parte(nuc, frase);
  // palavra que não está na resposta (ou que aparece mais vezes do que nela) nem na pista é sinônimo ou troca: "muita síntese de DNA" para
  // "muita síntese de proteína". O site não garante
  const sobra = [...todas, ...termos(dica)];
  const estranha = cheia(dito).some((w) => { const i = sobra.findIndex((k) => mesma(w, k)); if (i >= 0) sobra.splice(i, 1); return i < 0; });
  // o "não" muda tudo: "é formado por células" não lembra "não é formado por células", nem "com inflamação" lembra "sem inflamação".
  // O "não" que já está na pista pode ser repetido
  const lado = [...negadas(termos(inteira)), ...negadas(termos(dica + ' ' + inteira))];
  const contra = (l: string[]) => negadas(l).some((x) => { const iguais = lado.filter((k) => mesma(x.w, k.w)); return iguais.length > 0 && iguais.every((k) => k.nao !== x.nao); });
  // no contraste do aluno ("hipotônico, não hipertônico") só conta o que nega a própria afirmação
  const afirma = frases(texto).length > 1 ? todas : termos(frase1(certo));
  const contrario = contra(dito) || negadas(termos(texto)).some((x) => x.nao && dentro(x.w, afirma) && !lado.some((k) => k.nao && mesma(k.w, x.w)));
  // o núcleo inteiro; ou mais da metade dele, só com palavras dele e com os itens da lista (numa lista de quatro ou mais, pode faltar um)
  const itens = nucleo.split(/,\s|\s(?:e|ou|\+)\s/).map((i) => cheia(termos(i))).filter((i) => i.length);
  const basta = n === 1 || (n >= 0.6 && cheia(dito).every((w) => dentro(w, nuc)) && itens.filter((i) => !dentro(i[0], frase) && parte(i, frase) < 0.5).length <= itens.length / 4);
  // as mesmas palavras em outra ordem dizem outra coisa: "comunica, gap prende" para "prende, gap comunica". Os itens de uma lista podem trocar de lugar
  const trocada = (x: string, l: string[]) => x.split(/[;:,.](?!\d)|\se\s/).some((item) => {
    let i = -1;
    return cheia(termos(item)).some((w) => dentro(w, l) && (i = l.findIndex((d, k) => k > i && mesma(d, w))) < 0);
  });
  // e cada afirmação do aluno tem de ser uma só do slide: "Tractatus, uso; Investigações, forma lógica" mistura as duas
  const blocos = (x: string) => x.split(/[;.](?!\d)/).map((c) => cheia(termos(c))).filter((c) => c.length);
  const misturada = blocos(texto).length > 1 && blocos(semContraste(texto)).some((b) => { const l = b.filter((w) => dentro(w, todas)); return !blocos(certo).some((c) => l.every((w) => dentro(w, c))); });
  const comeca = cheia(dito).find((w) => dentro(w, nuc) || !dentro(w, termos(dica)));
  if (basta && !contrario && !estranha && (!comeca || dentro(comeca, nuc)) && !trocada(frase1(certo), termos(frase1(texto)))
    && (frases(texto).length < 2 || (!misturada && !trocada(certo, dito)))) return 'a';
  return p >= 0.3 || n >= 0.5 || (n > 0 && !estranha) ? 'q' : 'e';
}

/** as palavras dos slides do tema: "menoridade" é outra palavra, não "maioridade" com erro de digitação */
export function palavrasDoTema(tema: Pick<TemaRevisao, 'slides'>): Set<string> {
  return new Set(Object.values(tema.slides).flat().flatMap((s) => termos([s.titulo, s.texto, s.destaque].filter(Boolean).join(' '))).filter((w) => w.length > 4));
}
const IRMAS = new Set(termos(['', ...MATERIAS_COM_IRMAS].flatMap((m) => irmasDe(m)).join(' ')
  + ' maioridade menoridade sudeste sudoeste nordeste noroeste nucleotídeo nucleosídeo hidrofílico hidrofóbico informação inflamação qualidade quantidade'));
const NEGA = /^(?:nao|sem|nem|nunca|jamais|nenhuma?)$/;
/** palavras que sozinhas não respondem nada: "fase G0" se lembra com "G0", "formados por microtúbulos" com "microtúbulos" */
const APOIO = new Set(termos('fase formado formada formados formadas feito feita tem ter há faz fazem fica ficam ser está estão pode podem vira viram vem vai vão dá deixa sobre seu sua seus suas esse essa este esta isso ele ela eles elas também já são cada todo toda todos todas pelo pela pelos pelas pra pro mas ou como quando onde x'));
const cheia = (l: string[]) => l.filter((w) => !APOIO.has(w));
const simples = (x: string) => SEM_ACENTO(x.toLowerCase());
/** singular e plural são a mesma palavra: células e célula, reações e reação, vegetais e vegetal, íons e íon, flores e flor */
const singular = (w: string) => (w.length < 4 ? w : w.length > 4 && /(?:[oa]es|[ae]is)$/.test(w) ? w.replace(/[oa]es$/, 'ao').replace(/([ae])is$/, '$1l')
  : w.replace(/([rz])es?$/, '$1').replace(/(?:ns?|m)$/, 'n').replace(/s$/, ''));
/** só o fim muda: "universalizar" e "universalize" */
const flexao = (a: string, b: string) => a.slice(0, Math.min(a.length, b.length) - 2) === b.slice(0, Math.min(a.length, b.length) - 2);
/** número e fórmula viram palavras inteiras: 0,25 não é 25, 10⁸ não é 10⁹, "E=h·f" é "E = h · f" */
const limpa = (x: string) => x.replace(/[⁰¹⁴-⁹]/g, (c) => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).replace(/⁻/g, '-').replace(/\^/g, '')
  .replace(/(\d)[. ](?=\d{3}(?!\d))/g, '$1').replace(/(\d)[.,](?=\d)/g, '$1d').replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1 ')
  .replace(/([=+−])/g, ' $1 ').replace(/([a-z0-9α-ω])-(?=\d)/gi, '$1 - ').replace(/(^|[^\p{L}])(\p{L})\.(?=\p{L}(?!\p{L}))/gu, '$1$2 ');
/** cada palavra e se ela vem negada ("não é formado por células": células, negada) */
const negadas = (l: string[]) => cheia(l).map((w, i, x) => ({ w, nao: i > 0 && NEGA.test(x[i - 1]) })).filter((x) => !NEGA.test(x.w));
const semContraste = (x: string) => x.replace(/,\s+n[ãa]o\s[^,;:.]*(?=[.\s]*$)/i, '');
const frases = (x: string) => x.split(/[;:.(](?!\d)/).filter((c) => c.trim());
const frase1 = (x: string) => frases(x)[0] ?? '';
/** o que a pista pede: a primeira afirmação, sem o complemento ("com parte polar", "pelos poros", "formados por meiose"). A lista fica
 *  inteira quando se reconhece: três itens ou mais, ou dois ligados por "e" ou "ou" */
const nucleoDe = (x: string) => {
  const c = frase1(x).replace(/,\s+(?:com|sem|como|pel[oa]s?|por|para|que|quando|onde|porque|pois|mas|nem|nunca|fora|antes|depois|dentro|inclusive|sobretudo|principalmente|e n[ãa]o)\s.*$/i, '');
  const partes = c.split(/,\s+/);
  return partes.length === 2 && !/\s(?:e|ou|mais)\s/.test(partes[1]) ? partes[0] : c;
};

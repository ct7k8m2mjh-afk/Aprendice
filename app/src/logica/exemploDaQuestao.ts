/**
 * O "Exemplo" do cartão de teoria pode ser a própria questão aberta ao lado, já resolvida ("mesmo que nos custem amigos… (Unesp 2024):
 * concessão"). Antes da resposta ele fica fora da aba Teoria, como a linha do caderno ou o "Cuidado" que cite a questão; depois de responder, volta (31/12/2026, varredura "resposta antes da hora").
 */
import type { Questao } from '../dados/tipos';

const palavras = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/-\s*\n\s*/g, '').split(/[^a-z0-9]+/).filter(Boolean);

/** true quando o exemplo cita a prova da questão ("Santa Casa 2020") ou um trecho entre aspas que está no texto dela: 5 palavras seguidas, ou o
 *  trecho inteiro quando é menor */
export function exemploDaQuestao(exemplo: string | undefined, q: Pick<Questao, 'enun' | 'alts' | 'escola' | 'ano'>): boolean {
  if (!exemplo) return false;
  // "Santa Casa (FCMSCSP)" e "Albert Einstein" no banco são "Santa Casa" e "Einstein" nos cartões
  const escola = (q.escola || '').replace(/\(.*?\)/g, '').replace(/^Albert /, '');
  if (escola && q.ano && ` ${palavras(exemplo).join(' ')} `.includes(` ${palavras(`${escola} ${q.ano}`).join(' ')} `)) return true;
  const texto = ` ${palavras(`${q.enun} ${Object.values(q.alts || {}).join(' ')}`).join(' ')} `;
  for (const m of exemplo.replace(/\*\*/g, '').matchAll(/[“"]([^”"]+)[”"]/g)) for (const parte of m[1].split(/\.\.\.|…|\[|\]/)) {
    const p = palavras(parte);
    // trecho longo: basta um pedaço de 5 palavras, porque o cartão às vezes corta ou emenda a frase
    const n = Math.min(5, p.length);
    if (n < 2 || (n === 2 && p.join('').length < 14)) continue;
    for (let i = 0; i + n <= p.length; i++) if (texto.includes(` ${p.slice(i, i + n).join(' ')} `)) return true;
  }
  return false;
}

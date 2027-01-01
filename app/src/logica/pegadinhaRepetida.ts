import type { Letra, Resolucao } from '../dados/tipos';

/**
 * Quando o aluno marca justamente a letra da pegadinha, "Por que eu errei" e "A pegadinha" contam o mesmo erro com outras palavras
 * (mat/P87f7fedd marcando E: "troca o sinal de b na fórmula de Bhaskara…" duas vezes). Nesse caso o aluno lê uma vez só, no bloco
 * "Por que eu errei", com o aviso de que caiu na pegadinha (30/12/2026).
 *
 * Só junta quando nada se perde: mais de oito em cada dez palavras de peso do texto que sai estão no que fica, e faltam no máximo duas.
 * E só quando a pegadinha cita a letra marcada, e nenhuma outra errada: decidir pela semelhança juntava erros diferentes. Na dúvida, os
 * dois blocos continuam: melhor repetir do que esconder a regra ou a origem do erro.
 */
const VAZIAS = new Set(('a o as os um uma uns umas de do da dos das em no na nos nas por para com sem que se e ou como mas nao ao aos pela pelo pelas '
  + 'pelos mais menos ser foi era sao esta estao isso esse essa este quem so ja ha tambem entre seu sua seus suas ele ela eles elas the of '
  + 'alternativa questao texto').split(' '));
export const palavras = (s: string) => new Set(s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
  .filter((w) => w && !VAZIAS.has(w) && (w.length > 2 || /^\d+$/.test(w))).map((w) => w.slice(0, 6)));
// "alternativa E", "Marcar a E", "marca C (II e III)", "(D)"; não confunde com o artigo "a", com conta ("E = mc²") nem com arranjo ("A(3,2)")
const PALAVRA = '[Ll]etras?|[Aa]lternativas?|[Oo]p[cç](?:ão|ões)|[Mm]arc(?:ar|am?|ando|aria|ou)|[Mm]arque|[Ee]scolh(?:er|e|em|endo|eu)|[Aa]ceit(?:ar|a|ando)|[Ll]evam?|[Dd]á|[Pp]ara|[Nn]a|[Dd]a|[Aa]|à|[Ee]m|ou|e|,';
const CITA = new RegExp(`(?<![\\p{L}])(?:${PALAVRA})\\s+(?:(?:a|à|na|em)\\s+)?([A-E])(?![\\p{L}\\d(])(?!\\s*[=<>+×·−\\-/²³₀-₉]|['’])|\\(([A-E])\\)`, 'gu');

/** Quanto do texto que sai está no que fica (0 a 1) e quantas palavras de peso faltam. */
export function cobertura(sai: Set<string>, fica: Set<string>): { parte: number; faltam: number } {
  let faltam = 0;
  sai.forEach((x) => { if (!fica.has(x)) faltam++; });
  return { parte: sai.size ? 1 - faltam / sai.size : 0, faltam };
}

const frases = (s: string) => s.trim().split(/[.!?;](?:\s+|$)/).filter(Boolean).length;

/** A troca não esconde um número que só ele traz ("vale o cinético, 0,02"), nem a regra que abre a pegadinha ("Os blocos também trocam de
 *  lugar entre si: …"; a que só conta o erro começa pelo verbo: "Parar no lado…"). */
const numeros = (s: string) => s.match(/\d+(?:,\d+)?/g) || [];
const podeSair = (sai: string, fica: string, ehPeg: boolean) => { const n = new Set(numeros(fica)); return numeros(sai).every((x) => n.has(x)) && (!ehPeg || /^\p{Lu}\p{Ll}*[aeio]r(?!\p{L})/u.test(sai)); };

/** Letras erradas que o texto da pegadinha cita ("alternativa E", "Marcar a E", "(D)"). */
export function letrasCitadas(t: string, gab?: string): string[] {
  const s = new Set<string>();
  for (const m of t.matchAll(CITA)) { const l = m[1] || m[2]; if (l !== gab) s.add(l); }
  return [...s];
}

/** O texto único a mostrar quando a pegadinha é o próprio erro do aluno; nulo quando os dois blocos ficam. */
export function erroEPegadinha(r: Pick<Resolucao, 'erradas' | 'armadilha'> | null | undefined, gab: string | undefined, marcada: Letra | null): string | null {
  const erro = marcada && marcada !== gab ? r?.erradas?.[marcada] : null, peg = r?.armadilha;
  if (!erro || !peg) return null;
  const P = palavras(peg), E = palavras(erro), citadas = letrasCitadas(peg, gab);
  if (citadas.length !== 1 || citadas[0] !== marcada) return null;
  // sai o texto que o outro já conta; se os dois servem, fica o mais comprido, a não ser que o outro tenha mais frases (a frase a mais é
  // explicação) e nada se perca com a troca
  const saiPeg = cobertura(P, E), saiErro = cobertura(E, P), ok = (c: { parte: number; faltam: number }) => c.parte > 0.8 && c.faltam <= 2;
  if (!ok(saiPeg) && !ok(saiErro)) return null;
  let fica = ok(saiPeg) && ok(saiErro) ? (peg.length > erro.length ? peg : erro) : ok(saiPeg) ? erro : peg;
  const outro = fica === peg ? erro : peg;
  if (ok(saiPeg) && ok(saiErro) && frases(outro) > frases(fica) && podeSair(fica, outro, fica === peg)) fica = outro;
  // frase a mais no texto que sairia ("É só meia onda.") é uma explicação que se perderia: as palavras dela não têm peso na conta de cima
  return frases(fica) < frases(fica === peg ? erro : peg) ? null : fica;
}

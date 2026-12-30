import type { Letra, Resolucao } from '../dados/tipos';

/**
 * Quando o aluno marca justamente a letra da pegadinha, "Por que eu errei" e "A pegadinha" contam o mesmo erro com outras palavras
 * (mat/P87f7fedd marcando E: "troca o sinal de b na fórmula de Bhaskara…" duas vezes). Nesse caso o aluno lê uma vez só, no bloco
 * "Por que eu errei", com o aviso de que caiu na pegadinha (30/12/2026).
 *
 * Só junta quando nada se perde: mais de oito em cada dez palavras de peso do texto que sai estão no que fica, e faltam no máximo duas.
 * E só quando a pegadinha é mesmo daquela letra: ou ela cita a letra marcada, e nenhuma outra, ou não cita letra nenhuma e a marcada é a
 * alternativa mais parecida com ela. Na dúvida, os dois blocos continuam: melhor repetir do que esconder a regra ou a origem do erro.
 */
const VAZIAS = new Set(('a o as os um uma uns umas de do da dos das em no na nos nas por para com sem que se e ou como mas nao ao aos pela pelo pelas '
  + 'pelos mais menos ser foi era sao esta estao isso esse essa este quem so ja ha tambem entre seu sua seus suas ele ela eles elas the of '
  + 'alternativa questao texto').split(' '));
const palavras = (s: string) => new Set(s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
  .filter((w) => w && !VAZIAS.has(w) && (w.length > 2 || /^\d+$/.test(w))).map((w) => w.slice(0, 6)));
// "alternativa E", "Marcar a E", "marca C (II e III)", "(D)"; não confunde com o artigo "a", com conta ("E = mc²") nem com arranjo ("A(3,2)")
const PALAVRA = '[Ll]etras?|[Aa]lternativas?|[Oo]p[cç](?:ão|ões)|[Mm]arc(?:ar|am?|ando|aria|ou)|[Mm]arque|[Ee]scolh(?:er|e|em|endo|eu)|[Aa]ceit(?:ar|a|ando)|[Ll]evam?|[Dd]á|[Pp]ara|[Nn]a|[Dd]a|[Aa]|à|[Ee]m|ou|e|,';
const CITA = new RegExp(`(?<![\\p{L}])(?:${PALAVRA})\\s+(?:(?:a|à|na|em)\\s+)?([A-E])(?![\\p{L}\\d(])(?!\\s*[=<>+×·−\\-/²³₀-₉]|['’])|\\(([A-E])\\)`, 'gu');
/** Letra de A a E solta no texto, em qualquer lugar: pode ser outra alternativa. */
const SOLTA = /(?<![\p{L}\d_])([A-E])(?![\p{L}\d_])/gu;

/** Quanto do texto que sai está no que fica (0 a 1) e quantas palavras de peso faltam. */
function cobertura(sai: Set<string>, fica: Set<string>): { parte: number; faltam: number } {
  let faltam = 0;
  sai.forEach((x) => { if (!fica.has(x)) faltam++; });
  return { parte: sai.size ? 1 - faltam / sai.size : 0, faltam };
}
const parecido = (a: Set<string>, b: Set<string>) => Math.max(cobertura(a, b).parte, cobertura(b, a).parte);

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
  if (citadas.length ? citadas.length > 1 || citadas[0] !== marcada : [...peg.matchAll(SOLTA)].some((m) => m[1] !== 'A' && m[1] !== gab && m[1] !== marcada)) return null;
  if (!citadas.length && Object.entries(r!.erradas || {}).some(([l, t]) => t && l !== gab && l !== marcada && parecido(P, palavras(t)) >= parecido(P, E))) return null;
  // sai o texto que o outro já conta; se os dois servem, fica o mais comprido
  const saiPeg = cobertura(P, E), saiErro = cobertura(E, P), ok = (c: { parte: number; faltam: number }) => c.parte > 0.8 && c.faltam <= 2;
  if (!ok(saiPeg) && !ok(saiErro)) return null;
  if (ok(saiPeg) && ok(saiErro)) return peg.length > erro.length ? peg : erro;
  return ok(saiPeg) ? erro : peg;
}

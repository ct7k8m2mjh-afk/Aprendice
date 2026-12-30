import type { Letra, Resolucao } from '../dados/tipos';

/**
 * Quando o aluno marca justamente a letra da pegadinha, "Por que eu errei" e "A pegadinha" contam o mesmo erro com outras palavras
 * (mat/P87f7fedd marcando E: "troca o sinal de b na fórmula de Bhaskara…" duas vezes). Nesse caso o aluno lê uma vez só, no bloco
 * "Por que eu errei", com o aviso de que caiu na pegadinha; fica o texto mais completo dos dois (30/12/2026).
 *
 * É o mesmo erro quando:
 * - a pegadinha cita a letra marcada, e nenhuma outra errada, e metade das palavras de peso do texto menor está no maior; ou
 * - a pegadinha não cita letra, a marcada é a mais parecida com ela, e seis em cada dez palavras de peso coincidem.
 * Na dúvida, os dois continuam: melhor repetir do que esconder a pegadinha.
 */
const VAZIAS = new Set(('a o as os um uma uns umas de do da dos das em no na nos nas por para com sem que se e ou como mas nao ao aos pela pelo pelas '
  + 'pelos mais menos ser foi era sao esta estao isso esse essa este quem so ja ha tambem entre seu sua seus suas ele ela eles elas the of '
  + 'alternativa questao texto').split(' '));
const palavras = (s: string) => new Set(s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
  .filter((w) => w && !VAZIAS.has(w) && (w.length > 2 || /^\d+$/.test(w))).map((w) => w.slice(0, 6)));
const CITA = /(?<!\p{L})(?:letras?|alternativas?|op[cç](?:ão|ões)|marca[rm]?|marque|marcou|levam? (?:à|ao?|para)|dá (?:a|na)|na|a|à|em|ou|e)\s+([A-E])(?![\p{L}\d])(?!\s*[=<>+×·−\-/²³₀-₉(]|['’])|\(([A-E])\)/giu;

function comuns(a: Set<string>, b: Set<string>) { let n = 0; a.forEach((x) => { if (b.has(x)) n++; }); return n; }
const parecido = (a: Set<string>, b: Set<string>) => comuns(a, b) / Math.max(1, Math.min(a.size, b.size));

/** Letras erradas que o texto da pegadinha cita ("alternativa E", "marcar B", "(D)"). */
export function letrasCitadas(t: string, gab?: string): string[] {
  const s = new Set<string>();
  for (const m of t.matchAll(CITA)) { const l = m[1] || m[2]; if (l === l.toUpperCase() && l !== gab) s.add(l); }
  return [...s];
}

/** O texto único a mostrar quando a pegadinha é o próprio erro do aluno; nulo quando os dois blocos dizem coisas diferentes. */
export function erroEPegadinha(r: Pick<Resolucao, 'erradas' | 'armadilha'> | null | undefined, gab: string | undefined, marcada: Letra | null): string | null {
  const erro = marcada && marcada !== gab ? r?.erradas?.[marcada] : null, peg = r?.armadilha;
  if (!erro || !peg) return null;
  const P = palavras(peg), E = palavras(erro), igual = parecido(P, E), citadas = letrasCitadas(peg, gab);
  const mesma = citadas.length
    ? citadas.length === 1 && citadas[0] === marcada && igual >= 0.5 && comuns(P, E) >= 3
    : igual >= 0.6 && comuns(P, E) >= 4 && Object.entries(r!.erradas || {}).every(([l, t]) => !t || l === gab || l === marcada || parecido(P, palavras(t)) <= igual);
  return mesma ? (peg.length > erro.length ? peg : erro) : null;
}

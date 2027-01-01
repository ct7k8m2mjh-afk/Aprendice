import type { SessaoTreino } from '../estado/tipos';

/**
 * Composição de uma rodada do Treino geral de uma matéria: 6 questões reais de prova, 5 flashcards e 4 frases para
 * completar (15 itens). Matéria que ainda não tem flashcards ou frases aprovados (Física, Geografia, História, Inglês,
 * Filosofia e Sociologia) completa a rodada com mais questões reais, até o que houver.
 */
export const RODADA = { q: 6, f: 5, c: 4 } as const;

export function composicaoRodada(nQuestoes: number, nFlash: number, nFrases: number): { q: number; f: number; c: number } {
  const f = Math.min(RODADA.f, Math.max(0, nFlash));
  const c = Math.min(RODADA.c, Math.max(0, nFrases));
  const q = Math.min(Math.max(0, nQuestoes), RODADA.q + (RODADA.f - f) + (RODADA.c - c));
  return { q, f, c };
}

/** Texto da capa do Treino geral: diz só o que a matéria tem (nada de prometer flashcards ou frases que não existem). */
export function descreveTreino(nQuestoes: number, nFrases: number, nFlash: number): string {
  const partes = [nQuestoes > 0 && 'questões reais de prova', nFrases > 0 && 'frases para completar', nFlash > 0 && 'flashcards'].filter(Boolean) as string[];
  if (!partes.length) return '';
  if (partes.length === 1) return `${partes[0][0].toUpperCase()}${partes[0].slice(1)} dos temas que mais caem, em ordem sorteada a cada rodada.`;
  const lista = partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1];
  return `${lista[0].toUpperCase()}${lista.slice(1)} dos temas que mais caem, em ordem sorteada.`;
}

/**
 * Rodada salva com flashcard ou frase que saiu do baralho (cartão trocado ganha id novo, 22/12/2026): tira os que ainda
 * não foram respondidos, para a tela não abrir vazia. O que o aluno já respondeu continua na conta da rodada. Sem nada
 * para tirar, devolve a mesma rodada.
 */
export function semItensQueSairam(s: SessaoTreino, existe: (id: string) => boolean): SessaoTreino {
  const it = s.it.filter((x, k) => k < s.i || x.k === 'q' || existe(x.id));
  return it.length === s.it.length ? s : { ...s, it };
}

/** Um item da rodada visto pelo que pergunta e pelo que responde (flashcard: frente e verso; frase: a frase e a palavra que falta). */
export interface PecaRodada { texto: string; resp: string }

const palavras = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean).map((x) => (x.length > 4 ? x.replace(/s$/, '') : x)).join(' ');

/**
 * Um item entrega a resposta do outro: os dois têm a mesma resposta (a correção do primeiro mostra a do segundo) ou o enunciado de um
 * traz a resposta do outro. Número e resposta de até 3 letras não contam: coincidem à toa.
 */
export function seRespondem(a: PecaRodada, b: PecaRodada): boolean {
  const ra = palavras(a.resp), rb = palavras(b.resp), vale = (r: string) => r.length > 3 && !/^[\d ]+$/.test(r), dentro = (r: string, t: string) => ` ${palavras(t)} `.includes(` ${r} `);
  return (vale(ra) && (ra === rb || dentro(ra, b.texto))) || (vale(rb) && dentro(rb, a.texto));
}

/** O nome do tema, no pé da sessão de flashcards, diz uma resposta aceita de um dos cartões dela ("Impulso e quantidade de movimento")? */
export function temaDaResposta(tema: string, cartoes: { verso: string; aceita?: string[] }[]): boolean {
  const t = ` ${palavras(tema)} `;
  return cartoes.some((c) => [c.verso, ...(c.aceita || [])].map(palavras).some((r) => r.length > 2 && t.includes(` ${r} `)));
}

/** Os `n` primeiros da fila que não entregam nem recebem a resposta de quem já está na rodada; faltando, completa com os pulados. */
export function semPares<T>(fila: T[], n: number, peca: (x: T) => PecaRodada, ja: PecaRodada[] = []): T[] {
  const fica: T[] = [], pulados: T[] = [], na = [...ja];
  for (const x of fila) { if (fica.length === n) break; const p = peca(x); if (na.some((o) => seRespondem(o, p))) pulados.push(x); else { fica.push(x); na.push(p); } }
  return [...fica, ...pulados].slice(0, n);
}

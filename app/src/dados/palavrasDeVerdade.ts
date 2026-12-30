/**
 * Palavras escritas certo que a busca pode não ter ("suíça", "japão", "cisterna"). Quem digita uma delas não errou a grafia, e a
 * tolerância (logica/parecidas.ts) não a troca por outra (30/12/2026: "japão" trazia "Literatura contemporânea", por "capão").
 * Duas fontes: a lista palavrasDeVerdade.json, com as palavras das provas e do conteúdo (gerada por
 * scripts/palavras-de-verdade.ts; baixada só quando uma busca abre), e as respostas dos flashcards e das frases, lidas do
 * conteúdo que já está na tela, para um cartão novo valer sem gerar a lista de novo.
 */
import { useEffect, useState } from 'react';
import type { MateriaConteudo } from './tipos';
import { raiz } from '../logica/busca';
import { norm } from '../logica/correcao';
import { existeNoVocabulario, mesmaPalavra, type Tolera } from '../logica/parecidas';

/** palavras em ordem (raiz, sem acento), para achar também o começo de uma delas: quem ainda digita "cistern" não errou */
export type ListaPalavras = { ord: string[] };
export function listaDe(palavras: Iterable<string>): ListaPalavras { return { ord: [...new Set([...palavras].map(raiz))].sort() }; }

let lista: Promise<ListaPalavras> | null = null;
export function carregaPalavras(): Promise<ListaPalavras> {
  if (!lista) {
    lista = import('./palavrasDeVerdade.json').then((x) => ({ ord: Object.values(x.default as Record<string, string>).flatMap((l) => l.split(' ')).sort() }));
    lista.catch(() => { lista = null; });
  }
  return lista;
}

/** A lista, baixada só com `ativo` (a tela em que se digita algo na busca); null enquanto não chega, ou se não chegar: a busca
 *  segue sem ela. */
export function usePalavras(ativo = true): ListaPalavras | null {
  const [x, setX] = useState<ListaPalavras | null>(null);
  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    carregaPalavras().then((l) => { if (vivo) setX(l); }, () => {});
    return () => { vivo = false; };
  }, [ativo]);
  return x;
}

/** As palavras das respostas dos flashcards e das frases para completar. */
export function palavrasDasRespostas(conteudos: readonly MateriaConteudo[]): ListaPalavras {
  const t = conteudos.flatMap((c) => [...c.flash.flatMap((f) => [f.verso, ...(f.aceita || [])]), ...c.essencial.completar.flatMap((f) => [f.resp, ...(f.aceita || [])])]);
  return listaDe(norm(t.join(' ')).split(' ').filter((w) => w.length > 3));
}

/** A palavra existe, inteira ou como começo de outra, em alguma das listas? */
export function palavraDeVerdade(listas: readonly (ListaPalavras | null)[], palavra: string): boolean {
  const p = raiz(palavra);
  return listas.some((l) => !!l && existeNoVocabulario(l, p));
}

/** A regra das buscas: palavra de verdade só vale por outra forma dela mesma ("filósofa" acha "Filosofia"). */
export function toleraErro(listas: readonly (ListaPalavras | null)[]): Tolera {
  return (p, certa) => !palavraDeVerdade(listas, p) || mesmaPalavra(raiz(p), raiz(certa));
}

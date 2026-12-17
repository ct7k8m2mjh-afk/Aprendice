/** Confere flashcards no corretor do site (fábrica, 16/12/2026): verso e cada `aceita` dão "certo"; cada `quase` dá
 *  "quase"; nenhuma resposta repetida na matéria. Uso: npx vite-node scripts/confere_flash.ts <arquivo.json>
 *  O arquivo é {<matéria>: [cartões]} (o dic de cada matéria, se houver, vai em {<m>_dic: [...]}). */
import fs from 'node:fs';
import { criaCorretor, norm } from '../src/logica/correcao';
import type { Flashcard } from '../src/dados/tipos';

const arq = process.argv[2];
const d = JSON.parse(fs.readFileSync(arq, 'utf8')) as Record<string, Flashcard[]>;
const out: Record<string, string[]> = {};
for (const m of Object.keys(d).filter((k) => !k.endsWith('_dic'))) {
  const cartoes = d[m];
  const corr = criaCorretor(cartoes, (d[m + '_dic'] as unknown as { termo: string; formas: string[] }[]) || [], m);
  const prob: string[] = [];
  const versos = new Map<string, string>();
  for (const c of cartoes) {
    const v = (r: string) => corr(c, r).veredito;
    for (const r of [c.verso, ...(c.aceita || [])]) { const x = v(r); if (x !== 'certo') prob.push(`${c.id}: aceita "${r}" dá ${x}`); }
    for (const r of c.quase || []) { const x = v(r); if (x !== 'quase') prob.push(`${c.id}: quase "${r}" dá ${x}`); }
    const k = norm(c.verso);
    if (versos.has(k)) prob.push(`${c.id}: mesma resposta que ${versos.get(k)} ("${c.verso}")`);
    versos.set(k, c.id);
  }
  for (const c of cartoes) for (const q of c.quase || []) { const o = versos.get(norm(q)); if (o && o !== c.id) prob.push(`${c.id}: quase "${q}" é a resposta de ${o}`); }
  out[m] = prob;
}
console.log(JSON.stringify(out, null, 1));

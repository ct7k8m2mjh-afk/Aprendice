/** Respostas certas e erradas (lentes/respostas.json) no corretor do site, com os 615 cartões.
 *  Uso, da pasta app da cópia feita por prova.sh: npx vite-node <este arquivo> <tudo.json> <respostas.json> */
import fs from 'node:fs';
// @ts-expect-error caminho resolvido na cópia
import { criaCorretor } from '/src/logica/correcao';
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), r = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const t: Record<string, Record<string, number>> = { certas: {}, erradas: {} };
for (const m of Object.keys(d).filter((k) => !k.endsWith('_dic'))) {
  const corr = criaCorretor(d[m], d[m + '_dic'] ?? [], m);
  for (const c of d[m]) if (r[c.id]) for (const k of ['certas', 'erradas']) for (const x of r[c.id][k]) {
    const v = corr(c, x).veredito; t[k][v] = (t[k][v] ?? 0) + 1;
    if (v !== (k === 'certas' ? 'certo' : 'errado')) console.log(c.id, c.verso, '|', k, '|', x, '→', v);
  }
}
console.log(JSON.stringify(t));

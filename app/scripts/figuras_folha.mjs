/**
 * Põe na folha (docs/revisao/mat/folhas/<ID>.json) o desenho feito em figuras/<ID>.mjs (a 2.ª página dupla: <ID>-2.mjs).
 *   node app/scripts/figuras_folha.mjs <ID> ...   (sem ID: todas; com --confere, só diz qual JSON está diferente do desenho)
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const D = join(dirname(fileURLToPath(import.meta.url)), '../../docs/revisao/mat/folhas');
const confere = process.argv.includes('--confere'), args = process.argv.slice(2).filter((x) => x !== '--confere');
const ids = args.length ? args : readdirSync(D).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
for (const id of ids) {
  const arq = join(D, id + '.json'), d = JSON.parse(readFileSync(arq, 'utf8'));
  const antes = JSON.stringify(d);
  for (let i = 0; i < d.folhas.length; i++) {
    const f = join(D, 'figuras', id + (i ? '-' + (i + 1) : '') + '.mjs');
    if (!existsSync(f)) { if (d.folhas[i].fig?.tipo === 'svg' || !d.folhas[i].fig) { console.log(`${id}: falta ${f}`); process.exitCode = 1; } continue; }
    const m = await import(pathToFileURL(f).href);
    d.folhas[i].fig = { tipo: 'svg', ...(m.viva ? { viva: m.viva } : {}), desc: m.desc, svgs: m.alturas.map((alt) => ({ alt, svg: m.desenho(alt) })) };
  }
  if (confere) { if (JSON.stringify(d) !== antes) { console.log(`${id}: o JSON não está de acordo com o desenho (rode figuras_folha.mjs ${id})`); process.exitCode = 1; } continue; }
  writeFileSync(arq, JSON.stringify(d, null, 1) + '\n');
  console.log(`${id}: figura no lugar`);
}

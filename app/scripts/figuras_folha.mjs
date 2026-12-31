/**
 * Põe na folha (docs/revisao/mat/folhas/<ID>.json) o desenho feito em figuras/<ID>.mjs (a 2.ª página dupla: <ID>-2.mjs).
 *   node app/scripts/figuras_folha.mjs <ID> ...   (sem ID: todas; com --confere, só diz qual JSON está diferente do desenho)
 * Figura que se mexe (`export const cena`): grava também o nome e as frases, e copia o arquivo, com os que ele
 * importa, para app/src/ui/revisao-livro/folha/vivas/ (é de lá que a página toca; folha.test.ts confere que são iguais).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url)), D = join(AQUI, '../../docs/revisao/mat/folhas'), VIVAS = join(AQUI, '../src/ui/revisao-livro/folha/vivas');
const confere = process.argv.includes('--confere'), args = process.argv.slice(2).filter((x) => x !== '--confere');
const ids = args.length ? args : readdirSync(D).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
/** o arquivo e tudo o que ele importa da mesma pasta */
const comOsDele = (f, o = new Set()) => { if (!o.has(f)) { o.add(f); for (const m of readFileSync(f, 'utf8').matchAll(/from '\.\/([^']+)'/g)) comOsDele(join(dirname(f), m[1]), o); } return o; };
/** só escreve quando muda: o site aberto em desenvolvimento não recarrega à toa */
const copia = (de, para) => { const t = readFileSync(de, 'utf8'); if (!existsSync(para) || readFileSync(para, 'utf8') !== t) writeFileSync(para, t); };
for (const id of ids) {
  const arq = join(D, id + '.json'), d = JSON.parse(readFileSync(arq, 'utf8'));
  const antes = JSON.stringify(d);
  for (let i = 0; i < d.folhas.length; i++) {
    const f = join(D, 'figuras', id + (i ? '-' + (i + 1) : '') + '.mjs');
    if (!existsSync(f)) { if (d.folhas[i].fig?.tipo === 'svg' || !d.folhas[i].fig) { console.log(`${id}: falta ${f}`); process.exitCode = 1; } continue; }
    const m = await import(pathToFileURL(f).href);
    if (m.cena && m.cena !== basename(f, '.mjs')) { console.log(`${id}: a cena de ${basename(f)} tem de se chamar "${basename(f, '.mjs')}"`); process.exitCode = 1; continue; }
    d.folhas[i].fig = { tipo: 'svg', ...(m.cena ? { cena: m.cena, falas: m.linha.M.map((x) => x.fala), ...(m.nota ? { nota: true } : {}), ...(m.camaleao ? { camaleao: true } : {}) } : {}), desc: m.desc, svgs: m.alturas.map((alt) => ({ alt, svg: m.desenho(alt) })) };
    if (!confere && m.cena) { mkdirSync(VIVAS, { recursive: true }); for (const x of comOsDele(f)) copia(x, join(VIVAS, basename(x))); }
  }
  if (confere) { if (JSON.stringify(d) !== antes) { console.log(`${id}: o JSON não está de acordo com o desenho (rode figuras_folha.mjs ${id})`); process.exitCode = 1; } continue; }
  writeFileSync(arq, JSON.stringify(d, null, 1) + '\n');
  console.log(`${id}: figura no lugar`);
}

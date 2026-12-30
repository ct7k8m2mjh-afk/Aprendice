/** o relógio de uma cena, por escrito: node linha.mjs M11.1-2 */
import { resolve } from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const D = fileURLToPath(new URL('../../docs/revisao/mat/folhas/figuras/', import.meta.url)), C = await import(pathToFileURL(resolve(D, process.argv[2] + '.mjs')).href), L = C.linha;
console.log(`${process.argv[2]}: ${L.dur} s, ${L.M.length} momentos`);
for (const m of L.M) console.log(`${m.ini.toFixed(2)} a ${m.fim.toFixed(2)} (${m.dur.toFixed(2)} s, espera ${m.espera}) ${m.fala.length} letras "${m.partes.map((p) => (p.com ? `[${p.a.toFixed(2)}: ${p.t}]` : p.t)).join('')}"\n   ${m.trilhas.map((x) => `${x.nome} ${x.de}→${x.para} de ${x.a} a ${x.b}${x.luz ? ' (luz)' : x.reto ? ' (constante)' : ''}`).join(' · ')}`);

/**
 * Confere o "Ver em texto" (logica/textoDoPrint.ts) em TODAS as questões do banco: o texto limpo só pode perder o número da
 * questão, a numeração das linhas, a marca d'água e a quebra de linha. Rodar sempre que a regra mudar, depois do converte.py:
 *
 *     npx vite-node scripts/confere-ver-em-texto.ts            (resumo e os casos a olhar)
 *     npx vite-node scripts/confere-ver-em-texto.ts -- --tudo  (também as numerações de linha tiradas, uma a uma)
 *
 * Fica fora dos testes do site de propósito: o conteúdo muda todo dia, e teste usa exemplo congelado (numeroPrint.test.ts).
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { semNumeroDaQuestao, textoDoPrint } from '../src/logica/textoDoPrint';

const tudo = process.argv.includes('--tudo');
const L = 'a-zà-öø-ÿ', conta: Record<string, number> = {}, lista: string[] = [];
const soma = (k: string, linha?: string) => { conta[k] = (conta[k] || 0) + 1; if (linha) lista.push(`${k} | ${linha}`); };
type Q = { id: string; n?: string; enun?: string; escola?: string; ano?: string; transcricao?: unknown };
const textos: { m: string; q: Q; e: string }[] = [];
for (const m of ['bio', 'qui', 'mat', 'por', 'fis', 'his', 'geo', 'ing', 'fs']) {
  const base = `public/conteudo/${m}`, T: Record<string, { enun?: string }> = {};
  if (existsSync(`${base}/txt`)) for (const f of readdirSync(`${base}/txt`)) Object.assign(T, JSON.parse(readFileSync(`${base}/txt/${f}`, 'utf8')));
  for (const q of JSON.parse(readFileSync(`${base}/banco.json`, 'utf8')) as Q[]) { const e = T[q.id]?.enun || q.enun; if (e) textos.push({ m, q, e }); }
}
// palavras que o próprio banco escreve com hífen no meio da linha
const comHifen = new Map<string, number>(), inteira = new Map<string, number>();
for (const { e } of textos) {
  const t = e.toLowerCase().replace(/\S*(?:https?:|www\.|\/)\S*/g, ' ');
  for (const w of t.match(new RegExp(`[${L}]+(?:-[${L}]+)+`, 'g')) || []) { const p = w.split('-'); for (let i = 1; i < p.length; i++) comHifen.set(p[i - 1] + '-' + p[i], (comHifen.get(p[i - 1] + '-' + p[i]) || 0) + 1); }
  for (const w of t.match(new RegExp(`(?<![-${L}])[${L}]+(?![-${L}])`, 'g')) || []) inteira.set(w, (inteira.get(w) || 0) + 1);
}
const nums = (t: string) => t.match(/\d+/g) || [];
// sobras do caderno que saem de propósito (semSobrasDaPagina, 31/12/2026): AA, R A S C U N H O, "V"/"VI" antes de "Questão 46" e as
// pernas das letras da linha cortada no pé; os números que saem com elas ("{67}", "10 / 27") e o número solto no pé da questão
// (UERJ, Fatec, página da PUC Minas e da UEL) aparecem na conta das numerações
const semSobras = (t: string, m: string) => {
  const r = t.replace(/ ?\n ?/g, '\n').replace(/^(?:AA|R A S C U N H O)$/gm, '').replace(/^VI? (?=Questão \d{1,3}$)/gm, '').trim();
  return /^(mat|fis|qui)$/.test(m) ? r : r.replace(/\n[jpqçgy ,\n]{3,}$/, '');
};
const MARCA = /^.*?([A-Z]{3,}\s?\d{4})(?:\s?\1){2,}.*$/gm;
for (const { m, q, e } of textos) {
  const novo = textoDoPrint(e, { numero: q.n, materia: m }), sim = textoDoPrint(e, { numero: q.n, materia: m, comNumero: true });
  const id = `${m}/${q.id} ${q.escola} ${q.ano} nº ${q.n}`, cru = semSobras(e.replace(/[ \t\u00a0]+/g, ' ').replace(MARCA, ''), m);
  // 1. letras: nenhuma some nem muda (fora a palavra "questão" do cabeçalho)
  const so = (t: string) => t.toLowerCase().replace(new RegExp(`[^${L}]`, 'g'), '');
  if (so(cru) !== so(sim)) soma('LETRA mudou', id);
  // 2. o que a regra do número da questão tirou, pedaço por pedaço
  const antes = cru.replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim(), depois = semNumeroDaQuestao(antes, Number(String(q.n ?? '').match(/\d+/)?.[0]) || 0);
  for (let i = 0, j = 0, n = 0; i < antes.length && n < 6; n++) {
    while (i < antes.length && antes[i] === depois[j]) { i++; j++; }
    if (i >= antes.length) break;
    let k = i + 1; while (k < antes.length && (j >= depois.length || !antes.startsWith(depois.slice(j, j + 40), k))) k++;
    // recua até o começo da linha: o pedaço tirado começa nela
    const ini = antes.lastIndexOf('\n', i) + 1, tirou = antes.slice(ini, k).trim(), onde = `${id}: …${antes.slice(Math.max(0, ini - 40), ini).replace(/\n/g, ' / ')}[${tirou.replace(/\n/g, ' / ')}]${antes.slice(k, k + 40).replace(/\n/g, ' / ')}…`;
    if (/^(?:quest(?:[ãa]o|ion)\s*(?:n[º°o]\.?)?\s*\d{1,3}|\d{1,3}ª quest[ãa]o)\s*[.:)–-]?(?:\s*[Qq][Uu]?)?$/i.test(tirou)) soma('"questão n" tirado');
    else if (!/^\d{1,3}\s*[.):–-]?$/.test(tirou)) soma('OUTRA COISA tirada', onde);
    else if (ini === 0) soma('número no começo tirado', +tirou.replace(/\D/g, '') === +(String(q.n).match(/\d+/)?.[0] ?? -1) ? undefined : `${onde}`);
    else soma('NÚMERO tirado do meio', onde);
    i = k;
  }
  // o resto da limpeza não tira número nenhum, fora a numeração das linhas
  const resta = nums(sim).slice(), linhas: string[] = [];
  for (const x of nums(cru)) { const i = resta.indexOf(x); if (i >= 0) resta.splice(i, 1); else linhas.push(x); }
  if (linhas.length) soma('numeração de linha tirada', tudo || !linhas.slice(2).every((x, i) => +x - +linhas[i + 1] === +linhas[2] - +linhas[1]) ? `${id}: ${linhas.join(' ')}` : undefined);
  // 3. instrução pela metade
  if (/(?:quest(?:ão|ões)|questions?)(?:\s+(?:de\s+)?\d+\s+(?:e|a|and|to))?\s*(?:\n|$)/im.test(novo.slice(0, 600)) && !/(?:quest(?:ão|ões)|questions?)(?:\s+(?:de\s+)?\d+\s+(?:e|a|and|to))?\s*\n\s*\d/im.test(novo.slice(0, 600)) && /(?:e|a|and|to|quest(?:ão|ões))\s*\n\s*\d{1,3}[.\s]/i.test(cru.slice(0, 600))) soma('instrução pela metade', id);
  // 4. palavra com hífen que ficou colada
  if (m !== 'ing') for (const x of cru.replace(/ ?\n ?/g, '\n').matchAll(new RegExp(`([${L}]+)-\\n([${L}]+)`, 'gi'))) {
    const a = x[1].toLowerCase(), b = x[2], par = a + '-' + b, c = comHifen.get(par) || 0;
    if (!novo.includes(x[1] + b) || novo.includes(x[1] + '-\n' + b)) { soma('hífen que ficou como na prova'); continue; }
    soma('palavra partida que voltou a ser uma');
    if (c && c >= (inteira.get(a + b) || 0)) soma('HÍFEN de verdade colado', `${id}: ${par} (${c} vezes no banco)`);
  }
}
console.log(lista.sort().join('\n'));
console.log(`\n${textos.length} textos`, conta);

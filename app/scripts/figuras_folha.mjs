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
/** a conta escrita em pedaços ("2" e, menor e mais alto, o expoente "3") vira um texto só: assim o expoente fica junto da base em qualquer letra */
function junta(svg) {
  const T = /<text\b([^>]*)>((?:(?!<\/text>).)*)<\/text>/g, at = (a, n) => a.match(new RegExp('(?:^|\\s)' + n + '="([^"]*)"'))?.[1];
  const L = [...svg.matchAll(T)].map((m) => { const a = m[1], c = at(a, 'class') || '', cheio = /\bt-m\b/.test(c) ? 21 : 18; return { m, a, c, x: +at(a, 'x'), y: +at(a, 'y'), px: +(at(a, 'style')?.match(/^font-size:([\d.]+)px$/)?.[1] || cheio), cheio, solto: !at(a, 'style') || /^font-size:[\d.]+px$/.test(at(a, 'style')), ini: at(a, 'text-anchor') === 'start', n: m[2].replace(/<[^>]+>/g, '').length }; });
  const G = []; let g = [];
  const fecha = () => { if (g.length > 1) G.push(g); g = []; };
  for (const k of L) {
    const p = g.at(-1), menor = k.px < k.cheio * 0.76, cola = p && p.m.index + p.m[0].length === k.m.index && k.ini && k.solto && k.c === g[0].c && k.x > p.x && k.x - p.x < p.n * p.px * 0.72 + 8;
    if (cola && ((menor && Math.abs(k.y - g[0].y) <= 12 && k.y !== g[0].y) || (!menor && k.y === g[0].y && p.px < p.cheio * 0.76))) { g.push(k); continue; }
    fecha(); if (k.ini && k.solto && !menor) g = [k];
  }
  fecha();
  for (const q of G.reverse()) {
    const a = q[0], z = q.at(-1), meio = (a.x + z.x + z.n * z.px * 0.55) / 2; let y = a.y, t = a.m[2], p = a;
    for (const k of q.slice(1)) { const dy = k.y - y, vao = k.px === k.cheio && k.x - p.x - p.n * p.px * 0.62 > 3 ? ' ' : ''; y = k.y; p = k; t += vao + `<tspan dy="${+dy.toFixed(1)}"${k.px < k.cheio ? ` style="font-size:${+(k.px / k.cheio).toFixed(2)}em"` : ''}>${k.m[2]}</tspan>`; }
    svg = svg.slice(0, a.m.index) + `<text${a.a.replace(/(^|\s)x="[^"]*"/, `$1x="${+meio.toFixed(1)}"`).replace('text-anchor="start"', 'text-anchor="middle"')}>${t}</text>` + svg.slice(z.m.index + z.m[0].length);
  }
  // conta com raiz desenhada: os pedaços ao lado dela guardam o tamanho em que foram medidos
  const E = [...svg.matchAll(/<text\b[^>]*>(?:(?!<\/text>).)*<\/text>|<[a-z]+\b[^>]*\/>|<[^>]+>/g)].map((m) => ({ i: m.index, s: m[0], y: +at(m[0], 'y') })), marca = new Set();
  E.forEach((e, k) => { const r = e.s.match(/ d="M[\d.]+ ([\d.]+)l[\d.]+ -[\d.]+ ?(?:l?[\d.]+ [\d.]+l?) ?[\d.]+ -[\d.]+[Hh]/); if (!r) return; for (const d of [-1, 1]) for (let q = k + d; E[q]?.s.startsWith('<text') && Math.abs(E[q].y - r[1] - 6) < 18; q += d) marca.add(q); });
  for (const q of [...marca].sort((a, b) => b - a)) { const { i, s: t } = E[q]; svg = svg.slice(0, i) + t.replace(/class="([^"]*)"/, 'class="$1 t-raiz"') + svg.slice(i + t.length); }
  return svg;
}
for (const id of ids) {
  const arq = join(D, id + '.json'), d = JSON.parse(readFileSync(arq, 'utf8'));
  const antes = JSON.stringify(d);
  for (let i = 0; i < d.folhas.length; i++) {
    const f = join(D, 'figuras', id + (i ? '-' + (i + 1) : '') + '.mjs');
    if (!existsSync(f)) { if (d.folhas[i].fig?.tipo === 'svg' || !d.folhas[i].fig) { console.log(`${id}: falta ${f}`); process.exitCode = 1; } continue; }
    const m = await import(pathToFileURL(f).href);
    if (m.cena && m.cena !== basename(f, '.mjs')) { console.log(`${id}: a cena de ${basename(f)} tem de se chamar "${basename(f, '.mjs')}"`); process.exitCode = 1; continue; }
    d.folhas[i].fig = { tipo: 'svg', ...(m.cena ? { cena: m.cena, falas: m.linha.M.map((x) => x.fala), ...(m.nota ? { nota: true } : {}), ...(m.camaleao ? { camaleao: true } : {}) } : {}), desc: m.desc, svgs: m.alturas.map((alt) => ({ alt, svg: m.cena ? m.desenho(alt) : junta(m.desenho(alt)) })) };
    if (!confere && m.cena) { mkdirSync(VIVAS, { recursive: true }); for (const x of comOsDele(f)) copia(x, join(VIVAS, basename(x))); }
  }
  if (confere) { if (JSON.stringify(d) !== antes) { console.log(`${id}: o JSON não está de acordo com o desenho (rode figuras_folha.mjs ${id})`); process.exitCode = 1; } continue; }
  writeFileSync(arq, JSON.stringify(d, null, 1) + '\n');
  console.log(`${id}: figura no lugar`);
}

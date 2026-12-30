/**
 * Prova dos testes do cubo: estraga a cena de propósito, uma coisa por vez (só na memória, o arquivo não muda), e vê se algum
 * teste acusa.   node sabota-cubo.mjs
 */
import { spawn } from 'node:child_process';
const APP = new URL('../../app', import.meta.url).pathname, AQUI = new URL('.', import.meta.url).pathname.slice(0, -1), F = 'M11.1-2.mjs';
const S = [
  ['dobradiça do lado errado', F, '[0, 0, 0], Y, -T)', '[0, 0, 0], Y, T)'],
  ['a tampa não acompanha o último lado', F, 'dir(g([[0, 0, a], [a, 0, a], [a, a, a], [0, a, a]], [a, 0, a], Y, U))', 'g([[0, 0, a], [a, 0, a], [a, a, a], [0, a, a]], [a, 0, a], Y, U + V)'],
  ['uma face um pouco menor', F, '[[0, 0, 0], [0, a, 0], [a, a, 0], [a, 0, 0]],', '[[0, 0, 0], [0, a, 0], [a, a, 0], [a, 0, 0]].map((p) => p.map((x) => x * 0.99)),'],
  ['área errada escrita no desenho', F, "de(i, N.face + ' cm²'", "de(i, (N.face + 1) + ' cm²'"],
  ['conta errada no fim', F, "N.total + ' cm²'", "(N.total - 9) + ' cm²'"],
  ['resultado na frase antes do desenho', F, "'Cada face tem {aresta} · {aresta}', { com: 'nove', t: ' = {face} cm².' }", "'Cada face tem {aresta} · {aresta} = {face} cm².'"],
  ['a peça acesa não é a da frase', F, 'E.aUltimo, E.aTampa]', 'E.aTampa, E.aUltimo]'],
  ['a câmera sobe com o lado ainda caindo', F, "move: { ultimo: { ate: 90, em: 0.8 } }", "move: { ultimo: { ate: 90, em: 0.8 }, el: { ate: 40, em: 0.8 } }"],
  ['o cubo muda de tamanho no meio', F, 's = escala(H), C =', 's = escala(H) * (1 - 0.1 * (E.lados / 90)), C ='],
  ['o desenho desce em cima da frase', F, 'oy = H - PE -', 'oy = H + 14 -'],
  ['nome da tampa no perfil', F, 'lim((E.tampa - 77) / 11)', 'lim((E.tampa - 30) / 11)'],
  ['lado e base com o nome trocado', F, "['base', 'lateral', 'lateral', 'lateral', 'lateral', 'tampa']", "['lateral', 'lateral', 'lateral', 'base', 'lateral', 'tampa']"],
  ['medida em cima da aresta', F, "Math.abs(n[1]) * 8 + 8;", "Math.abs(n[1]) * 8 - 4;"],
  ['figura pronta diferente do último quadro', F, 'E = linha.fim) => {', 'E = { ...linha.fim, a3: 0 }) => {'],
  ['linha escondida trocada por visível', 'solido.mjs', '> 1e-5 && dentro', '< -1e-5 && dentro'],
  ['faces pintadas na ordem errada', 'solido.mjs', 'if (zi < zj) antes[j].add(i); else antes[i].add(j);', 'if (zi > zj) antes[j].add(i); else antes[i].add(j);'],
  ['frase atrasada', 'tempo.mjs', 'return { k, fala: m.fala,', 'return { k, fala: L.M[Math.max(0, k - (s < 0.3 ? 1 : 0))].fala,'],
  ['a base conta como lado', F, 'CONTA = [3, 2, 4, 1, 5, 0]', 'CONTA = [3, 2, 4, 0, 5, 1]'],
  ['base antes da tampa', F, 'CONTA = [3, 2, 4, 1, 5, 0]', 'CONTA = [3, 2, 4, 1, 0, 5]'],
  ['frase diz duas, caem três', F, "'Abaixe três laterais.'", "'Abaixe duas laterais.'"],
  ['o a = 3 cm de baixo fora do meio', F, 'Math.min((e[0] + g[0]) / 2,', 'Math.min(e[0] * 0.75 + g[0] * 0.25,'],
  ['o 3 do lado fora do meio', F, '(e[1] + f[1]) / 2 + 7', '(e[1] + f[1]) / 2 + 17'],
  ['medida de baixo fora do meio da aresta', F, "(O[0] + v[0]) / 2 + n[0]", "(O[0] + v[0]) / 2 + 12 + n[0]"],
  ['o a² pintado de azul', F, "'a²', {}, E.regra)", "'a²', { c: 'sen' }, E.regra)"],
  ['área sem unidade na frase', F, "= {face} cm².' }", "= {face}.' }"],
  ['a primeira face medida não é a dos dois 3', F, 'AREA = [3, 2, 0, 1, 4, 5]', 'AREA = [0, 2, 3, 1, 4, 5]'],
  ['cena longa demais', F, "lados: { ate: 90, em: 0.6 }", "lados: { ate: 90, em: 3.2 }"],
  // as correções do aluno cego (29/12): cada uma desfeita tem de ser acusada
  ['a frase diz "tampa e base" com a base apagada', F, "{ com: 'cTampa', t: ' tampa' }, { com: 'cBase', t: ' e base.' }", "{ com: 'cTampa', t: ' tampa e base.' }"],
  ['a frase diz "e base" antes da base', F, "cBase: { ate: 1, em: 0.25, depois: 'cTampa', apos: 0.3, reto: true }", "cBase: { ate: 1, em: 0.6, depois: 'cTampa', apos: 0.3 }"],
  ['a frase diz "4 lados" com três acesos', F, "depois: 'conta4', apos: -0.2, reto: true }", "depois: 'conta4', apos: -0.6, reto: true }"],
  ['a luz da base entra atrasada', F, 'k < 5 ? E.cTampa : E.cBase', 'k < 5 ? E.cTampa : lim(E.cBase * 2 - 1)'],
  ['o segundo + 1 entra com a tampa', F, "'+ ' + N.uma, {}, E.cBase * v)", "'+ ' + N.uma, {}, E.cTampa * v)"],
  ['a primeira aresta sem o nome a', F, "`a = ${N.aresta} cm`, { c: 'm'", "`${N.aresta} cm`, { c: 'm'"],
  ['a figura pronta sem o a = 3', F, '`a = ${N.aresta}${cm', '`${N.aresta}${cm'],
  ['o 3 não entra no lugar do a (volta o 9)', F, "N.aresta + '²', {}", "String(N.face), {}"],
  ['o 3 cai fora do lugar do a', F, 'm(71.6, y2 - 10', 'm(84, y2 - 10'],
  ['o resultado antes da passagem com o 3', F, "total: { ate: 1, em: 0.25, depois: 'seis9'", "total: { ate: 1, em: 0.25, depois: 'regra'"],
  ['a regra some quando o 3 entra', F, "'a²', {}, E.regra)", "'a²', {}, E.regra * (1 - E.tres))"],
  ['o lado azul no lugar errado', F, "seg(e[0], e[1], g[0], g[1], 'f-arco')", "seg(e[0], f[1], g[0], f[1], 'f-arco')"],
  ['a cruz perto da frase como antes', F, 'PE = 19, CABECA = 3', 'PE = 7, CABECA = 7'],
  ['a cruz 3 px mais perto da frase', F, 'PE = 19, CABECA = 3', 'PE = 16, CABECA = 3'],
  ['a cruz sai por cima enquanto a câmera sobe', F, "az: { ate: 0, em: 0.95, giro: true }", "az: { ate: 0, em: 1.5, giro: true }"],
  ['a luz passa depressa como antes', F, "nove: [{ ate: 1, em: 0.25, reto: true, conta: 1 }", "nove: [{ ate: 1, em: 0.25, reto: true }"],
  // o fecho de 29/12 (segundo aluno cego e conferente do tempo)
  ['a conta pula o 6 · 9', F, "m(99.9, y2, `= ${N.faces} · ${N.face}`, {}, E.seis9)", "''"],
  ['a passagem do meio errada (6 · 3 = 18)', F, "`= ${N.faces} · ${N.face}`", "`= ${N.faces} · ${N.aresta}`"],
  ['o 54 colado no 6 · 9', F, "seis9: { ate: 1, em: 0.25, depois: 'tres', reto: true, conta: true }", "seis9: { ate: 1, em: 0.25, depois: 'tres', reto: true }"],
  ['as seis faces não acendem com o 9 da conta', F, " + E.aSeis));", "));"],
  ['"As 6" dito antes de as seis faces terem o 9', F, "{ com: 'seis9', t: ': {faces} · {face}' }", "{ com: 'regra', t: ': {faces} · {face}' }"],
  ['"lados" de novo para as faces que deitam', F, "'Abaixe três laterais.'", "'Abaixe três lados.'"],
  ['o 9 cm² falta em uma face', F, 'for (let i = 0; i < 6; i++) o += de(i, N.face', 'for (let i = 0; i < 5; i++) o += de(i, N.face'],
];
const uma = ([nome, arq, de, para]) => new Promise((ok) => {
  let o = ''; const p = spawn('npx', ['vitest', 'run', '--config', AQUI + '/sabota.config.mjs', '--reporter=basic', 'src/testes/cenasLivro.test.ts', 'src/testes/cena-cubo.test.ts'], { cwd: APP, env: { ...process.env, CENA: 'M11.1-2', SABOTA: JSON.stringify([arq, de, para]) } });
  p.stdout.on('data', (x) => (o += x)); p.stderr.on('data', (x) => (o += x));
  p.on('close', () => { const f = [...new Set([...o.matchAll(/ FAIL {2}(.+)/g)].map((m) => m[1].split(' > ').slice(1).join(' > ').slice(0, 95) || 'a cena nem abre'))], achou = !/NAO-ACHEI/.test(o); console.log(`${!achou ? 'NÃO ACHEI O TRECHO' : f.length ? 'pegou ' : 'PASSOU'} ${nome}${f.length ? ` -> ${f.length}: ${f.slice(0, 2).join(' | ')}` : ''}`); ok(achou && f.length > 0); });
});
const [de0, ate0] = process.argv.slice(2).map(Number); if (ate0) S.splice(0, S.length, ...S.slice(de0, ate0));
const r = [], N = 5; for (let i = 0; i < S.length; i += N) r.push(...await Promise.all(S.slice(i, i + N).map(uma)));
console.log(`${r.filter(Boolean).length} de ${S.length}`); process.exit(r.every(Boolean) ? 0 : 1);

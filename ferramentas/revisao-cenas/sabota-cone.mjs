/** Prova dos testes do cone (M11.3-2): estraga uma coisa por vez, só na memória, e vê se algum teste acusa.
 *  node sabota-cone.mjs [1 a 45: só estas, por número]  (cada grupo de 4 leva cerca de 1 minuto) */
import { spawn } from 'node:child_process';
const V = new URL('.', import.meta.url).pathname.slice(0, -1), APP = new URL('../../app', import.meta.url).pathname, A = 'M11.3-2.mjs';
const S = [
  ['a lateral estica (o ângulo varrido não acompanha a abertura)', A, 'm = PI * R / (G * Math.sin(al))', 'm = PI * mix(1, R / G, abre)'],
  ['linha escondida ao contrário', A, 't < S.ate;\n}', 't > S.ate;\n}'],
  ['o lado de dentro pintado por cima do de fora', A, '- Math.sin(S.al) * dot(S.a, CAM.d) > 0', '- Math.sin(S.al) * dot(S.a, CAM.d) < 0'],
  ['a borda tapada riscada cheia', A, "ve ? 'f-cos' : 'f-pj'", "'f-cos'"],
  ['a lateral nasce fora do cone', A, "return [x + D[0] - X, y]; }", "return [x + D[0] - X + 6, y]; }"],
  ['o ponto da base anda mais devagar que o da borda', A, 'b = -2 * PI * E.corre', 'b = -2 * PI * E.corre ** 1.4'],
  ['câmera e lateral andando juntas', A, "abre: { ate: 1, em: 1.8, depois: 'corte', apos: 0.35,", "abre: { ate: 1, em: 1.8, depois: 'corte', apos: -0.9,"],
  ['conta errada', A, 'soma: R ** 2 + HC ** 2', 'soma: R ** 2 + HC ** 2 + 1'],
  ['resultado na frase antes do desenho', A, "{ com: 'c5', t: ' g = {geratriz}.' }", "{ com: 'c1', t: ' g = {geratriz}.' }"],
  ['nome embaixo da lateral que passa', A, "livre = 1 - E.aPele * (1 - lim((E.sai - 0.8) / 0.2))", "livre = 1"],
  ['figura pronta diferente do último quadro', A, "E = linha.fim, semLateral = false) => {", "E = { ...linha.fim, borda: 0 }, semLateral = false) => {"],
  ['giro que acelera e freia', A, "ang: { ate: 360, em: 1.8, reto: true, giro: true }", "ang: { ate: 360, em: 1.8, giro: true }"],
  // o que mudou depois do aluno cego
  ['"corte" dito antes do corte', A, "{ com: 'corte', t: ' corte atrás' }", "{ com: 'sai', t: ' corte atrás' }"],
  ['"abra" dito junto com o corte', A, "{ com: 'abre', t: ' e abra.' }", "{ com: 'corte', t: ' e abra.' }"],
  ['a lateral se abre sem deixar ver o corte', A, "depois: 'corte', apos: 0.35, reto", "depois: 'corte', apos: 0.05, reto"],
  ['a abertura corrida', A, "abre: { ate: 1, em: 1.8,", "abre: { ate: 1, em: 0.5,"],
  ['o corte desce em vez de subir', A, 'b = PL(naCasca(L, G * (1 - E.corte), L.de))', 'b = PL(naCasca(L, G * (0.5 - E.corte / 2), L.de))'],
  ['emenda à vista na lateral fechada', A, 'if (!corte && C.length', 'if (false && C.length'],
  ['as medidas somem cedo, com o cone ainda andando', A, "lim((E.sai - 0.8) / 0.2)", "lim((E.sai - 0.2) / 0.2)"],
  ['"πrg" na frase antes da conta', A, "{ com: 'area', t: ' a área lateral é πrg.' }", "{ com: 'corta', t: ' a área lateral é πrg.' }"],
  ['"borda vezes g, sobre 2" antes de a base virar a borda', A, "{ com: 'troca', t: ' {dois}πr.' }", "{ com: 'junta', t: ' {dois}πr.' }"],
  ['πrg aparece com a base ainda escrita', A, "area: { ate: 1, em: 0.4, depois: 'corta', conta: true }", "area: { ate: 1, em: 0.4 }"],
  ['fração com o 2 fora do lugar', A, 'mao(bx, by + 13,', 'mao(bx + 60, by + 13,'],
  ['conta encostada no cone', A, 'const by = Math.max(53,', 'const by = 26 + Math.max(53,'],
  ['o 216° volta, sem frase que explique', A, '`borda ${N.dois}πr`', '`borda ${N.dois}πr 216°`'],
  ['r = 3 de volta para cima do raio', A, 'texto(xr, Y + Math.min(19, (1.2 + vao) / 2 + 5.7)', 'texto(xr, Y - 5'],
  ['r = 3 muda de lugar quando o cone encolhe', A, "const xr = X + 0.265 * r,", "const xr = X + 0.265 * r + 20 * (1 - E.sai),"],
  ['o setor não acende com "Juntas"', A, "E.todas * 0.6)", "0)"],
  // o fecho de 29/12
  ['o corte de volta na frente (a peça vira de cabeça para baixo ao abrir)', A, 'const c = sai * PI / 2, w = -abre * PI / 2', 'const c = -sai * PI / 2, w = abre * PI / 2'],
  ['o corte escondido atrás da parede', A, "VIDRO = 0.7", "VIDRO = 0.1"],
  ['o azul das beiras muda de uma vez', A, 'vidro: mix(VIDRO, 1, surge)', 'vidro: VIDRO'],
  ['as medidas voltam uma a uma', A, "E.medidas * livre);\n  o += some(texto(X - 8", "E.medidas * Math.max(1 - E.aPele, lim((E.sai - 0.4) / 0.22)));\n  o += some(texto(X - 8"],
  ['Pitágoras pula o 9 + 16', A, "['= ', `${N.quadrados[0]}`, ' + ', `${N.quadrados[1]}`]", "['= ', '']"],
  ['a raiz sem o sinal', A, 'some(raiz(ig + 20, cy + 60, 27), E.c4)', "''"],
  ['a barra da raiz curta', A, 'cy + 60, 27)', 'cy + 60, 12)'],
  ['"é a volta da base" antes de os pontos andarem', A, "borda: { ate: 1, em: 0.3, depois: 'corre', conta: 1.2 }", "borda: { ate: 1, em: 0.3, conta: 1.2 }"],
  ['a volta da base só pela metade', A, 'lasca, volta: E.pontos }', 'lasca }'],
  ['o ponto some atrás', A, 'mix(1, 0.7, tras)', 'mix(1, 0.2, tras)'],
  ['"quase um triângulo" sem fatia acesa', A, "['Cada fatia', { com: 'uma', t: ' é quase um triângulo.' }]", "['Cada fatia é quase um triângulo.', { com: 'uma', t: '' }]"],
  ['a fatia acesa não é a do meio', A, 'f1 = raioDe((FATIAS - 1) / 2), f2 = raioDe((FATIAS + 1) / 2)', 'f1 = raioDe((FATIAS + 1) / 2), f2 = raioDe((FATIAS + 3) / 2)'],
  ['fatias grossas demais para serem triângulos', A, 'FATIAS = 13', 'FATIAS = 5'],
  ['a base muda de lugar quando vira 2πr', A, 'conta(x0 + 0.5, by - 17,', 'conta(x0 + 9, by - 17,'],
  ['a conta antes do cone fechar: "forma um cone" cedo', A, "depois: 'ang', apos: -0.15", "depois: 'ang', apos: -1.2"],
  ['a frase volta a mandar tirar com o cone andando', A, "sai: { ate: 1, em: 0.8 }, corte", "sai: { ate: 1, em: 0.8, apos: 0.8 }, corte"],
];
const uma = ([nome, ...x]) => new Promise((ok) => { let o = ''; const p = spawn('npx', ['vitest', 'run', '--config', V + '/sabota.config.mjs', '--reporter=basic', 'src/testes/cenasLivro.test.ts', 'src/testes/cena-cone.test.ts'], { cwd: APP, env: { ...process.env, CENA: 'M11.3-2', SABOTA: JSON.stringify(x) } }); for (const s of [p.stdout, p.stderr]) s.on('data', (y) => (o += y));
  p.on('close', () => { const f = [...new Set([...o.matchAll(/ FAIL {2}(.+)/g)].map((m) => m[1].split(' > ').slice(1).join(' > ').slice(0, 100) || 'a cena nem abre'))], achou = !/NAO-ACHEI/.test(o); console.log(`${!achou ? 'NÃO ACHEI O TRECHO' : f.length ? 'pegou ' : 'PASSOU'} ${nome}${f.length ? ' -> ' + f.slice(0, 2).join(' | ') : ''}`); ok(achou && f.length > 0); }); });
const so = process.argv.slice(2).map(Number), L = so.length ? S.filter((_, i) => so.includes(i + 1)) : S;
const r = []; for (let i = 0; i < L.length; i += 4) r.push(...await Promise.all(L.slice(i, i + 4).map(uma)));
console.log(`${r.filter(Boolean).length} de ${L.length}`); process.exit(r.every(Boolean) ? 0 : 1);

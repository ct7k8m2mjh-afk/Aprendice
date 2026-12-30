/**
 * Prova dos testes da parábola: estraga a cena de propósito, uma coisa por vez (só na memória; nenhum arquivo muda), e vê se algum
 * teste acusa. Uso: node sabota-parabola.mjs [1..4]   (só aquele quarto; para dividir o tempo ou rodar ao mesmo tempo)
 */
import { spawn } from 'node:child_process'; import { dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url)), APP = AQUI + '/../wt/pr/app', C = 'M05.2.mjs';
const T = [
  ['a função escrita não é a que se desenha', C, "x * x - B * x + C;", "x * x - B * x + C + 0.2;"],
  ['o lápis acelera no meio do caminho', C, 'return 3 - l + 2 * l * p;', 'return 3 - l + 2 * l * p * p;'],
  ['o lápis passa antes de o ponto estar no lugar', C, 'em: 2.16, apos: 0.54', 'em: 2.16, apos: 0.4'],
  ['o número do eixo 6 px fora do lugar', C, 'N.raizes.indexOf(x) === 0 ? -0.9', 'N.raizes.indexOf(x) === 0 ? -6'],
  ['a barra passa por cima do número', C, 'const haste = (x, h, grossa, numero) => {', 'const haste = (x, h, grossa, numero) => { numero = false;'],
  ['a passagem velha continua com o x novo', C, 'some: [0, 0.12]', 'some: [0, 0.35]'],
  ['a passagem nova entra antes de o x trocar', C, 'quadrado: [0.42, 0.58]', 'quadrado: [0.1, 0.24]'],
  ['raiz ao lado do 2 em vez do 1', C, "X(N.raizes[0]) + 14, y0 - 9", "X(N.raizes[0] + 1) + 14, y0 - 9"],
  ['c = 5 escrito na altura 4', C, 'Y(C) + 7, `c =', 'Y(C - 1) + 7, `c ='],
  ['a frase diz que o y sobe até o 3', C, 'o y cai.', 'o y sobe.'],
  ['a frase diz que depois ele cai', C, 'ele sobe igual.', 'ele cai igual.'],
  ['a caixinha do x fora do centro', C, 'janela(x + TX, L1 + 1, 13, 20)', 'janela(x, L1 + 1, 15, 20)'],
  ['a caixinha do número fora do centro', C, 'TN = 2.9', 'TN = 0'],
  ['a conta passa depressa demais', C, 'VEZ = [0, 2.28, 2.28, 1.62]', 'VEZ = [0, 1.9, 1.9, 1.62]'],
  ['a barra cresce antes de a conta dar o resultado', C, 'altura: [1.16, 1.56]', 'altura: [0.98, 1.56]'],
  ['três contas correm no momento das barras iguais', C, "luz: { janela: 1, aDepois: 1, lista: 1 }", "luz: { janela: 1, escrita: 1, aDepois: 1, lista: 1 }"],
  ['um dos três x da conta não troca', C, 'rola(s3 - 6.3, String)', "esc(s3 - 6.3, '0', 1)"],
  ['a gêmea do outro lado não acende', C, 'x < 3 ? forte(6 - x)', 'x < 0 ? forte(6 - x)'],
  ['azul na construção', C, "'f-A', mix(1.9", "'f-P', mix(1.9"],
  ['as raízes não se encontram no meio', C, 'X(mix(N.raizes[1], N.xv, E.meio)), y0', 'X(mix(N.raizes[1], N.xv + 0.5, E.meio)), y0'],
  ['resultado na frase antes do desenho', C, "fala: ['Troque o x por {zero}.', { com: 'barra', t: ' O y dá {y0}.' }]", "fala: 'Troque o x por {zero}. O y dá {y0}.'"],
  ['o vértice aparece de uma vez', C, "mix(PO, 9, E.vertice)), E.vertice)", "mix(PO, 9, E.vertice)), E.vertice > 0.5 ? 1 : 0)"],
  ['"cai" entra quando a queda começa', C, "{ com: 'cai', t: ' o y cai.' }", "{ com: 'x', t: ' o y cai.' }"],
  ['"sobe igual" entra quando a subida começa', C, "{ com: 'sobe', t: ' ele sobe igual.' }", "{ com: 'x', t: ' ele sobe igual.' }"],
  ['"cai" entra antes de o 3 acabar', C, "cai: { ate: 1, em: 0.4, depois: 'x', reto: true }", "cai: { ate: 1, em: 0.4, apos: 5.7, reto: true }"],
  ['"o y dá 5" entra antes de a conta dar 5', C, "barra: { ate: 1, em: 0.5, depois: 'passa' }", "barra: { ate: 1, em: 0.5, depois: 'voa' }"],
  ['a passagem com o produto errado', C, 'map((x) => B * x)', 'map((x) => B * x + (x === 2 ? 1 : 0))'],
  ['a passagem com o quadrado errado (3² = 6)', C, 'map((x) => x * x)', 'map((x) => (x === 3 ? 6 : x * x))'],
  ['a passagem pula: o resultado chega com os termos', C, 'conta: [0.95, 1.08]', 'conta: [0.72, 0.88]'],
  ['o = da passagem entra com um termo só', C, "{ a: 'start', c: 'semh' }), fase(s, ...COM.soma)) + some(mao(T.igual", "{ a: 'start', c: 'semh' }), fase(s, ...COM.quadrado)) + some(mao(T.igual"],
  ['o 12 fora de baixo do 6 · 2', C, 'prod: 375', 'prod: 367'],
  ['a passagem fora da pauta', C, 'L3: L1 + 60', 'L3: L1 + 54'],
  ['4, 5 e 6 correm', C, 'GEMEA = 0.88', 'GEMEA = 0.6'],
  ['a barra do 5 sai antes de o 4 ser visto', C, 'altura: [0.48, 0.8], valor', 'altura: [0.02, 0.78], valor'],
  ['as barras da queda não acendem juntas', C, 'x <= 3 ? fase(E.cai', 'x < 0 ? fase(E.cai'],
  ['as barras da subida não acendem juntas', C, 'fase(E.sobe, d', 'fase(0 * E.sobe, d'],
  ['a frase troca os x de lugar', C, "['Agora {antes}:'", "['Agora {depois}:'"],
  ['"altura" volta à frase', C, "'Onde y é {zero}:'", "'Altura {zero}:'"],
  ['o desenho desce até a frase', C, '+ 32, `vértice', '+ 48, `vértice'],
  // o fecho de 29/12
  ['a conta do 5 errada (25 − 35)', C, 'produtos: XS.map((x) => B * x)', 'produtos: XS.map((x) => B * x + (x === 5 ? 5 : 0))'],
  ['o 4, o 5 e o 6 sem conta', C, 'if (E.lista > 0) nomes', 'if (E.lista > 9) nomes'],
  ['a conta do 4 some quando chega a do 5', C, 'y0 - L1 > 100 ? 3 : 2', 'y0 - L1 > 100 ? 1 : 1'],
  ['de 4 a 6, a barra antes da conta', C, 'altura: [0.48, 0.8], valor', 'altura: [0.2, 0.5], valor'],
  ['"é a parábola" quando o lápis começa', C, "{ com: 'aX', t: ' é a **parábola**.' }", "{ com: 'lapis', t: ' é a **parábola**.' }"],
  ['o meio das raízes sem conta', C, "E.soma) + some(mao(fx + 36", "0) + some(mao(fx + 36"],
  ['a conta do meio errada', C, 'num(N.raizes[1]), { a: ', 'num(N.raizes[1] + 1), { a: '],
  ['o eixo sai antes de a conta dar 3', C, "eixo: { ate: 1, em: 0.35, depois: 'tres', apos: 0.2 }", "eixo: { ate: 1, em: 0.35, depois: 'meio' }"],
  ['os dois lados somem assim que se encontram', C, "'f-sen'), 1 - E.eixo)", "'f-sen'), 1 - Math.max(E.eixo, E.soma))"],
  ['a barra do 2 cresce junto com o resultado', C, 'altura: [1.16, 1.56]', 'altura: [1.06, 1.56]'],
  ['a fração do meio na mesma linha', C, 'mao(fx, b + 13, N.dois', 'mao(fx + 34, b - 17, N.dois'],
  ['a figura pronta não é o último quadro', C, 'desenho = (H, E = linha.fim) =>', 'desenho = (H, E = { ...linha.fim, raizes: 0 }) =>'],
];
const S = process.argv[2] ? T.filter((_, i) => i % 4 === process.argv[2] - 1) : T;
const uma = ([nome, arq, de, para]) => new Promise((ok) => {
  let o = ''; const p = spawn('npx', ['vitest', 'run', '--config', AQUI + '/sabota.config.mjs', '--reporter=basic', 'src/testes/cenasLivro.test.ts', 'src/testes/cena-parabola.test.ts'], { cwd: APP, env: { ...process.env, CENA: 'M05.2', SABOTA: JSON.stringify([arq, de, para]) } });
  p.stdout.on('data', (x) => (o += x)); p.stderr.on('data', (x) => (o += x));
  p.on('close', () => { const f = [...new Set([...o.matchAll(/ FAIL {2}(.+)/g)].map((m) => m[1].split(' > ').slice(1).join(' > ').slice(0, 110) || 'a cena nem abre'))], achou = !/NAO-ACHEI/.test(o); console.log(`${!achou ? 'NÃO ACHEI O TRECHO' : f.length ? 'pegou ' : 'PASSOU'} ${nome}${f.length ? ` (${f.length}) -> ` + f.slice(0, 2).join(' | ') : ''}`); ok(achou && f.length > 0); });
});
const r = []; for (let i = 0; i < S.length; i += 5) r.push(...await Promise.all(S.slice(i, i + 5).map(uma)));
console.log(`${r.filter(Boolean).length} de ${S.length}`); process.exit(r.every(Boolean) ? 0 : 1);

/**
 * Prova dos testes: estraga a cena de propósito, uma coisa por vez (só na memória, o arquivo não muda), e vê se algum teste acusa.
 *   node sabota.cjs <nome da cena> <lista.json>      lista: [["o que foi estragado", "arquivo.mjs", "trecho certo", "trecho estragado"], …]
 */
const { spawn } = require('child_process'), fs = require('fs'), APP = require('path').join(__dirname, '../../app');
const [, , cena, lista] = process.argv, S = JSON.parse(fs.readFileSync(lista, 'utf8')), testes = ['src/testes/cenasLivro.test.ts'];
if (fs.existsSync(`${APP}/src/testes/cena-${cena}.test.ts`)) testes.push(`src/testes/cena-${cena}.test.ts`);
const uma = ([nome, arq, de, para]) => new Promise((ok) => { let o = ''; const p = spawn('npx', ['vitest', 'run', '--config', __dirname + '/sabota.config.mjs', '--reporter=basic', ...testes], { cwd: APP, env: { ...process.env, CENA: cena, SABOTA: JSON.stringify([arq, de, para]) } }); p.stdout.on('data', (x) => (o += x)); p.stderr.on('data', (x) => (o += x));
  p.on('close', () => { const f = [...new Set([...o.matchAll(/ FAIL {2}(.+)/g)].map((m) => m[1].split(' > ').slice(1).join(' > ').slice(0, 90) || 'a cena nem abre'))]; const achou = !/NAO-ACHEI/.test(o); console.log(`${!achou ? 'NÃO ACHEI O TRECHO' : f.length ? 'pegou ' : 'PASSOU'} ${nome}${f.length ? ' -> ' + f.slice(0, 2).join(' | ') : ''}`); ok(achou && f.length > 0); }); });
(async () => { const r = []; for (let i = 0; i < S.length; i += 4) r.push(...await Promise.all(S.slice(i, i + 4).map(uma))); console.log(`${r.filter(Boolean).length} de ${S.length}`); process.exit(r.every(Boolean) ? 0 : 1); })();

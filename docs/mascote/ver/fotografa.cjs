/* Fotografa um gesto do camaleão, quadro a quadro, com o motor de verdade (laboratorio/mascote.js) e um relógio parado:
   a mesma ordem dá sempre a mesma tira. Precisa só do Playwright com o Chromium. Nada é enviado para fora.

   node docs/mascote/ver/fotografa.cjs lista                       os nomes dos gestos e das expressões
   node docs/mascote/ver/fotografa.cjs oi                          grava oi.jpg na pasta em que você está
   node docs/mascote/ver/fotografa.cjs oi /tmp/oi.jpg --quadros 6 --expressao alegre --cor "#4078C0" --faixa "#2A5594" --perto
     --quadros 6 a 8 (o padrão é 8)   --perto = só a cabeça e o braço   --expressao = o rosto de base   --cor = a pele
     --faixa = as listras, junto com --cor (sem ela o motor inventa: no azul saem roxas) */
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../../..');
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.webm': 'video/webm', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const WEBGL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

/** serve a pasta do projeto só para este programa, numa porta livre */
const servidor = () => new Promise(ok => {
  const s = http.createServer((q, r) => {
    const f = path.join(RAIZ, path.normalize(decodeURIComponent(q.url.split('?')[0])));
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => ok(s));
});

/** abre o palco com o relógio parado. `largura` = a largura dele no palco, em px; `palco` = [largura, altura] */
async function abre({ largura = 640, palco = [760, 470], chao = 420, meio = 350 } = {}) {
  const { chromium } = require('playwright');
  const s = await servidor(), b = await chromium.launch({ args: WEBGL }), site = `http://127.0.0.1:${s.address().port}`;
  const p = await b.newPage({ viewport: { width: palco[0], height: palco[1] } });
  const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.addInitScript(() => { let n = 7; window.semente = () => { n = 7; }; Math.random = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; });   // o acaso do motor fica igual toda vez
  await p.clock.install({ time: 1000 });
  await p.goto(site + '/docs/mascote/ver/palco.html');
  await p.waitForFunction('window.pronto', null, { timeout: 60000 }).catch(() => { throw new Error('o palco não abriu: ' + erros.join(' | ')); });
  if (await p.evaluate(() => !!m.semGl)) throw new Error('este navegador não tem WebGL: a foto sairia sem o motor');
  await p.evaluate(([l, w, h, x, y]) => {
    Object.assign(document.getElementById('palco').style, { width: w + 'px', height: h + 'px' });
    m.defineNitidez(1); m.tamanho(l); m.poe(x, y); m.descansa(); m.video.parado.currentTime = 0;   // o laço de respirar para: só o gesto se mexe
  }, [largura, ...palco, meio, chao]);
  await p.waitForTimeout(500);
  await p.clock.pauseAt(await p.evaluate(() => Math.ceil((Date.now() + 1000) / 1600) * 1600));   // sempre no mesmo ponto do quadro da tela (16 ms)
  await p.clock.runFor(1500);                                   // as molas assentam
  return { p, b, s, site, anda: ms => p.clock.runFor(ms), fecha: async () => { await b.close(); s.close(); } };
}

/** os quadros do gesto: [{ ms, foto }], um no meio de cada pedaço da duração */
async function quadros(c, nome, { n = 8, corte } = {}) {
  const dura = await c.p.evaluate(g => { m.gesto(g).catch(() => {}); return GESTOS[g].dura; }, nome), saida = [];
  for (let i = 0, t = 0; i < n; i++) {
    const ms = Math.round(dura * (i + 0.5) / n); await c.anda(ms - t); t = ms;
    saida.push({ ms, foto: (await c.p.screenshot({ type: 'png', clip: corte })).toString('base64') });
  }
  await c.anda(dura + 1200); await c.p.evaluate(() => { m.paraGesto(); m.olhaFrente(); }); await c.anda(900);
  return { dura, quadros: saida };
}

const INTEIRO = { x: 60, y: 84, width: 580, height: 366 }, PERTO = { x: 372, y: 84, width: 268, height: 300 };
module.exports = { abre, quadros, servidor, WEBGL, RAIZ, INTEIRO, PERTO };

if (require.main === module) (async () => {
  const a = process.argv.slice(2), op = k => { const i = a.indexOf('--' + k); return i < 0 ? null : a.splice(i, 2)[1]; };
  const n = +(op('quadros') || 8), cor = op('cor'), faixa = op('faixa'), expressao = op('expressao'), iPerto = a.indexOf('--perto'), perto = iPerto >= 0 && !!a.splice(iPerto, 1);
  const [nome, arquivo = nome + '.jpg'] = a, c = await abre();
  try {
    const nomes = await c.p.evaluate(() => ({ gestos: Object.keys(GESTOS), expressoes: Object.keys(EXPRESSOES) }));
    if (!nomes.gestos.includes(nome)) { console.log(`gestos (${nomes.gestos.length}): ${nomes.gestos.join(', ')}\nexpressões (${nomes.expressoes.length}): ${nomes.expressoes.join(', ')}`); if (nome && nome !== 'lista') process.exitCode = 1; return; }
    await c.p.evaluate(([e, k, f]) => { if (e) m.expressao(e); if (k) m.visual({ cor: k, tons: f && { faixa: f } }, { onda: 'direto', ms: 0 }); }, [expressao, cor, faixa]); await c.anda(900);
    const r = await quadros(c, nome, { n, corte: perto ? PERTO : INTEIRO }), f = await c.b.newPage({ viewport: { width: 1800, height: 100 } });
    await f.setContent(`<body style="margin:0;padding:28px;background:#F6F1E4;color:#17181C;font:600 30px system-ui,sans-serif;width:1744px"><b style="font-size:42px">${nome}</b> &nbsp;${r.dura} ms
      <div style="display:grid;grid-template-columns:repeat(${Math.ceil(n / 2)},1fr);gap:14px;margin-top:18px">${r.quadros.map(q => `<div style="background:#FCFAF5;border-radius:14px;text-align:center;padding-bottom:8px"><img src="data:image/png;base64,${q.foto}" style="width:100%;display:block;border-radius:14px 14px 0 0">${q.ms} ms</div>`).join('')}</div>`);
    await f.screenshot({ path: arquivo, type: /png$/.test(arquivo) ? 'png' : 'jpeg', ...(/png$/.test(arquivo) ? {} : { quality: 86 }), fullPage: true });
    console.log(`${nome}: ${r.dura} ms, ${n} quadros em ${path.resolve(arquivo)}`);
  } finally { await c.fecha(); }
})().catch(e => { console.error(e.message); process.exit(1); });

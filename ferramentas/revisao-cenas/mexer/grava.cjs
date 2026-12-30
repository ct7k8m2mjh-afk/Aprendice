// abre as três cenas no site de desenvolvimento e guarda o que cada página pede (JSON, letras e imagens)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const DOCS = require('path').join(__dirname, '../../../docs/revisao/mat');
const EST = JSON.parse(JSON.parse(fs.readFileSync(require('path').join(__dirname, '../aluno-exemplo.json')))['aprendice.v1']);
(async () => { const b = await chromium.launch(), J = {}, H = {}; 
  for (const r of (process.argv[2] ? process.argv.slice(2) : ['M11.1?p=2', 'M05.2?p=1', 'M11.3?p=2'])) { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage();
    await p.addInitScript((s) => localStorage.setItem('aprendice.v1', s), JSON.stringify(EST));
    p.on('response', async (x) => { const u = new URL(x.url()); if (u.protocol === 'data:') return; try { const t = x.headers()['content-type'] || ''; const m = /\/conteudo\/(.*)$/.exec(u.pathname);
      if (m && x.ok()) { let body = await x.body(); if (/json/.test(t)) J[decodeURIComponent(m[1])] = body.toString('utf8'); else H['conteudo/' + m[1]] = body.length; }
      else if (/image|font|woff/.test(t + u.pathname)) { const y = await x.body(); H[crypto.createHash('md5').update(y).digest('hex')] = u.pathname; } } catch {} });
    await p.goto(`http://127.0.0.1:4885/#/m/mat/geral/${r}`); await p.waitForSelector('.fo-bt-ir', { timeout: 60000 }); await p.waitForTimeout(1500);
    await p.locator('.lv-bt-tema').click(); await p.waitForTimeout(800); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(800); await c.close(); }
  await b.close(); fs.writeFileSync('J.json', JSON.stringify(J)); fs.writeFileSync('H.json', JSON.stringify(H, null, 1));
  for (const [k, v] of Object.entries(J)) console.log(k, v.length); console.log(H); })();

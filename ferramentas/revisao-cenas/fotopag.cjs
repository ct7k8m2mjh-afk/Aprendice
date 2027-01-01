// uso: node fotopag.cjs PASTA LARGxALT claro|escuro ID?p=N [...]
const { chromium } = require('playwright'), fs = require('fs');
const e = JSON.parse(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'aluno-exemplo.json')))['aprendice.v1']);
const [, , pasta, tam, tema, ...rotas] = process.argv, [w, h] = tam.split('x').map(Number); fs.mkdirSync(pasta, { recursive: true });
(async () => { const b = await chromium.launch(); await Promise.all(rotas.map(async (r) => { const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), p = await c.newPage();
  await p.addInitScript((s) => localStorage.setItem('aprendice.v1', s), JSON.stringify(e)); await p.goto(`http://127.0.0.1:${process.env.P || 4885}/#/m/mat/geral/${r}`); await p.waitForSelector('.fo-bt-ir', { timeout: 30000 }); await p.waitForFunction(() => !document.querySelector('.abertura')); await p.waitForTimeout(700);
  if (tema === 'escuro') { await p.locator('.lv-bt-tema').click(); await p.waitForTimeout(700); }
  await p.screenshot({ path: `${pasta}/${r.replace(/\W+/g, '-')}-${w}-${tema}.png` }); await c.close(); })); await b.close(); })();

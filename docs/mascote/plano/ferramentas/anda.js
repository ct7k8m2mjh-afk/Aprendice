// Percorre rotas do site publicado como aluno já cadastrado e guarda foto, texto e links. Uso: node anda.js <light|dark> rota=nome ...
const { chromium } = require('playwright');
const fs = require('fs');
const tema = process.argv[2] || 'light';
const pares = process.argv.slice(3).map(a => { const i = a.lastIndexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });
const semente = JSON.parse(fs.readFileSync('ls0.json', 'utf8'));
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY }, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: tema, deviceScaleFactor: 1 });
  await ctx.addInitScript(s => { try { for (const k in s) if (!localStorage.getItem(k)) localStorage.setItem(k, s[k]); } catch (e) {} }, semente);
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERRO', String(e).slice(0, 200)));
  for (const [rota, nome] of pares) {
    await p.goto('https://aprendice.vercel.app/#' + rota, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(4500);
    const txt = await p.evaluate(() => document.body.innerText.replace(/\n{2,}/g, '\n'));
    const links = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))]);
    const botoes = await p.evaluate(() => [...document.querySelectorAll('button')].map(x => (x.getAttribute('aria-label') || x.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 50)).filter(Boolean));
    fs.writeFileSync('telas/' + nome + '.txt', 'URL ' + p.url() + '\n\nTEXTO\n' + txt + '\n\nLINKS\n' + links.join('\n') + '\n\nBOTOES\n' + botoes.join(' | '));
    await p.screenshot({ path: 'telas/' + nome + (tema === 'dark' ? '_e' : '') + '.png' });
    console.log('==', nome, p.url().replace('https://aprendice.vercel.app/', ''), '| texto', txt.length, '| links', links.length, '| botoes', botoes.length);
  }
  await b.close();
})().catch(e => { console.error('FALHOU', String(e).slice(0, 400)); process.exit(1); });

// rodada 30: fotos da parada dos simulados, do balão, do aluno novo e das boas-vindas
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const [L, A] of [[1440, 900], [1280, 800]]) {
    for (const aluno of ['ativo', 'novo']) {
      const p = await b.newPage({ viewport: { width: L, height: A }, deviceScaleFactor: 1 });
      p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 300)));
      p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 200)); });
      await p.goto('http://127.0.0.1:8991/inicio/pro30.html?jeito=a&aluno=' + aluno); await p.waitForTimeout(2500);
      if (aluno === 'novo') { await p.screenshot({ path: `f/b-${L}-novo-inicio.png` }); console.log(L, 'botões nas boas-vindas:', await p.evaluate(() => [...document.querySelectorAll('.bv17-bt, .pe17-bt')].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()))); }
      await p.evaluate(() => window.vai14('estatisticas')); await p.waitForSelector('.es29-cena'); await p.waitForTimeout(2600);
      for (const i of (aluno === 'novo' ? [1, 2, 3] : [3])) { await p.evaluate((k) => window.__es29.vaiPara(k), i); await p.waitForTimeout(4600); await p.locator('.es29').screenshot({ path: `f/b-${L}-${aluno}-${i}.png` }); }
      if (aluno === 'ativo') {
        console.log(L, 'nomes das bandeiras:', await p.evaluate(() => [...document.querySelectorAll('.bf30 .c')].map((x) => [x.textContent, x.scrollWidth > x.clientWidth ? 'CORTADO' : 'inteiro'])));
        console.log(L, 'canteiros:', await p.evaluate(() => [...document.querySelectorAll('.pc30')].map((x) => [x.className.split(' ')[1], x.offsetLeft, x.offsetTop, x.offsetWidth, x.offsetHeight, x.scrollHeight > x.clientHeight + 1 ? 'TRANSBORDA' : 'ok'])));
        await p.evaluate(() => window.__es29.vaiPara(1)); await p.waitForTimeout(4300);
        await p.locator('.tt29[data-mat="geo"]').click(); await p.waitForTimeout(500); await p.locator('.es29').screenshot({ path: `f/b-${L}-balao.png` });
      }
      await p.close();
    }
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

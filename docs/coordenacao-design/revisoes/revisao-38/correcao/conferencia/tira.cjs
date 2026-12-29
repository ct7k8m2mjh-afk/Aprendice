const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8999/index.html', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  const vis = () => p.evaluate(() => { const a = document.querySelector('.tira-aviso'); return getComputedStyle(a).display + ' "' + a.innerText.replace(/\s+/g, ' ') + '"'; });
  console.log('ao abrir:', await vis()); await p.locator('#aj-r25 .tira-btn').scrollIntoViewIfNeeded(); await p.locator('#aj-r25 .tira-btn').click(); await p.waitForTimeout(500); console.log('depois de tirar:', await vis());
  await p.locator('.tira-aviso button').click(); await p.waitForTimeout(500); console.log('depois de desfazer:', await vis(), '| seção de volta:', await p.locator('#aj-r25').isVisible()); await b.close(); })();

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1560 }, deviceScaleFactor: 1 });
  await p.goto('http://127.0.0.1:8993/inicio-pro33.html'); await p.waitForTimeout(5000);
  await p.screenshot({ path: 'f/f4-quadro.png' });
  await b.close();
})();

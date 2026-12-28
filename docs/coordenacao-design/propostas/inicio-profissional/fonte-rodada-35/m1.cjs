// rodada 35: as miniaturas do antes (folha) e do depois (folha com o camaleão)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  for (const [nome, url] of [['antes', 'inicio/pro33.html?jeito=a&aluno=ativo&cont33=b'], ['depois', 'inicio/pro35.html?jeito=a&aluno=ativo&cont33=d']]) {
    await p.goto('http://127.0.0.1:8995/' + url); await p.waitForTimeout(2800);
    const r = await p.evaluate(() => { const c = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return { cr: c.right, ct: c.top, cb: c.bottom }; });
    await p.screenshot({ path: `f/mini-${nome}.png`, clip: { x: r.cr - 432, y: r.ct - 26, width: 440, height: r.cb - r.ct + 48 } });
  }
  await b.close();
})();

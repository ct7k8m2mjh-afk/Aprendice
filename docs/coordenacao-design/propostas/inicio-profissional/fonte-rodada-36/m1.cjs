// rodada 36: as miniaturas dos exemplos (a ponta direita do cartão)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8996/inicio/pro36.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2800);
  for (let i = 0; i < 6; i++) {
    await p.evaluate((i) => window.mostraOnde36(i), i); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const c = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return { cl: c.left, cr: c.right, ct: c.top, cb: c.bottom }; });
    await p.screenshot({ path: `f/mini-${i}.png`, clip: { x: r.cl - 8, y: r.ct - 26, width: r.cr - r.cl + 16, height: r.cb - r.ct + 48 } });
  }
  await b.close();
})();

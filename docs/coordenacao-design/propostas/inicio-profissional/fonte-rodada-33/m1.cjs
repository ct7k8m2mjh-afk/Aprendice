// rodada 33: as miniaturas (recortes da tela de verdade) para a vitrine do quadro
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8993/inicio/pro33.html?jeito=a&aluno=ativo'); await p.waitForTimeout(3000);
  for (const v of ['b', 'c1', 'c2', 'c3']) {
    await p.evaluate((x) => window.mudaCont33(x), v); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const c = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return { cr: c.right, ct: c.top, cb: c.bottom }; });
    await p.screenshot({ path: `f/cont-${v}.png`, clip: { x: r.cr - 432, y: r.ct - 26, width: 440, height: r.cb - r.ct + 48 } });
  }
  for (const v of ['c', 'a', 'o']) {
    await p.evaluate((x) => window.mudaIns33(x), v); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const i = document.querySelector('.in2-ingresso').getBoundingClientRect(); return { ir: i.right, it: i.top, ib: i.bottom }; });
    await p.screenshot({ path: `f/ins-${v}.png`, clip: { x: r.ir - 452, y: r.it - 8, width: 460, height: r.ib - r.it + 20 } });
  }
  await b.close();
})();

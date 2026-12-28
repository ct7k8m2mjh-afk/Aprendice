// rodada 31: as miniaturas das formas (recortes da tela de verdade), para a vitrine do quadro
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8991/inicio/pro31.html?jeito=a&aluno=ativo'); await p.waitForTimeout(3000);
  for (const v of ['a', 'b', 'c']) {
    await p.evaluate((x) => { window.mudaCont31(x); window.mudaIns31(x); }, v); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const i = document.querySelector('.in2-ingresso').getBoundingClientRect(), c = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return { ir: i.right, it: i.top, ib: i.bottom, cr: c.right, ct: c.top, cb: c.bottom }; });
    await p.screenshot({ path: `f/cont-${v}.png`, clip: { x: r.cr - 462, y: (r.ct + r.cb) / 2 - 75, width: 470, height: 150 } });
    await p.screenshot({ path: `f/ins-${v}.png`, clip: { x: r.ir - 668, y: (r.it + r.ib) / 2 - 156, width: 676, height: 312 } });
  }
  await b.close();
})();

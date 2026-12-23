// Prints de perto das correções da revisão: a emenda, as três frases verdes, a meta (mouse por cima com uma tecla escolhida) e a Preparação.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const W of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 2 });
    await p.goto('http://127.0.0.1:8951/inicio/pro19.html?jeito=a'); await p.waitForTimeout(2000);
    const corta = async (sel, nome, m = 12) => { const r = await p.$eval(sel, (x) => { const q = x.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, w: q.width, h: q.height }; }); await p.screenshot({ path: 'r/z-' + nome + '-' + W + '.png', fullPage: true, clip: { x: Math.max(0, r.x - m), y: Math.max(0, r.y - m), width: r.w + 2 * m, height: r.h + 2 * m } }); };
    const j = await p.$eval('.in2-ing-b', (x) => { const q = x.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, h: q.height }; });
    await p.screenshot({ path: 'r/z-emenda-' + W + '.png', fullPage: true, clip: { x: j.x - 50, y: j.y - 10, width: 110, height: j.h + 20 } });
    for (const v of [1, 2, 3]) { await p.evaluate((n) => window.mudaVerde19(n), v); await p.waitForTimeout(120); await corta('.in2-ing-b', 'verde' + v, 4); }
    await p.evaluate(() => window.mudaVerde19(1));
    await corta('.m15', 'meta-escolha');
    await p.locator('.mt17-op[data-n="100"]').click(); await p.waitForTimeout(300);
    await p.locator('.mt17-muda').click(); await p.waitForTimeout(300);
    await p.locator('.mt17-op[data-n="150"]').hover(); await p.waitForTimeout(250);
    await corta('.m15', 'meta-duas');
    await p.mouse.move(5, 5);
    await corta('.p15', 'prep');
    await p.locator('.sp17-lista button[data-prova="ENEM"]').click(); await p.waitForTimeout(900);
    const k = await p.$eval('.in2-ing-b', (x) => { const q = x.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, h: q.height }; });
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
    console.log(W, 'com prova', JSON.stringify(k));
    await p.close();
  }
  await b.close();
})();

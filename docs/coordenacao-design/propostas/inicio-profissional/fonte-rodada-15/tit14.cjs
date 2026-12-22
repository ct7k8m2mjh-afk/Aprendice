// recortes dos títulos de uma página, para comparar o jeito do título. uso: node tit14.cjs <pagina> <largura> <prefixo>
const { chromium } = require('playwright');
const PAG = process.argv[2] || 'inicio/pro14.html?jeito=a&tit=marca', L = +(process.argv[3] || 1440), PRE = process.argv[4] || 't14';
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio15/r/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8951/' + PAG); await p.waitForTimeout(1500);
  const alt = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alt; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(300); }
  await p.waitForTimeout(1500);
  const tits = await p.$$eval('.in2 :is(h2, h3).tt, .in2 .mp-tit, .in2 .grande-tit', (xs) => xs.filter((x) => x.getBoundingClientRect().width > 0).map((x, i) => { x.dataset.tn = i; const r = x.getBoundingClientRect(), s = getComputedStyle(x); return { i, txt: x.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), fonte: s.fontSize + ' ' + s.fontWeight }; }));
  console.log(JSON.stringify(tits));
  for (const t of tits) {
    const e = p.locator(`[data-tn="${t.i}"]`); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(250);
    const r = await e.boundingBox(); if (!r) continue;
    await p.screenshot({ path: `${R}${PRE}-${L}-${t.i}.png`, clip: { x: Math.max(0, r.x - 40), y: Math.max(0, r.y - 30), width: Math.min(L - Math.max(0, r.x - 40), r.width + 260), height: r.height + 70 } });
  }
  await b.close();
})();

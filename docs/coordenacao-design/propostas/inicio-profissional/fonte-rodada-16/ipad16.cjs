// como o Aaron vê no iPad: a seção nova do artefato, no começo e no fim da tela, com toque
const { chromium } = require('playwright');
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio16/r/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 1 });
  await p.goto('http://127.0.0.1:8951/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3500);
  const dep = p.frameLocator('#op16-quadro').frameLocator('#depois');
  for (const im of [1, 3, 5, 7]) { const mais = dep.locator('.bp-mais9 button'); if (await mais.count()) { await mais.tap(); await p.waitForTimeout(300); } await dep.locator('.s9-m').nth(im).tap(); await p.waitForTimeout(350); const t = dep.locator('.s9-t').first(); if (await t.count()) { await t.tap(); await p.waitForTimeout(500); } }
  await p.waitForTimeout(1500);
  const sec = p.locator('#inicio-r16');
  const r = await sec.boundingBox();
  // a seção inteira, do título às respostas
  await p.screenshot({ path: R + 'ipad-secao.png', fullPage: true, clip: { x: 0, y: Math.max(0, r.y - 10), width: 1180, height: Math.min(r.height + 20, 2600) } });
  // o fim da tela de dentro, como fica na tela do iPad
  const fim = await p.evaluate(() => { const q = document.getElementById('op16-quadro'), f = q.contentDocument.getElementById('depois'); return q.getBoundingClientRect().top + scrollY + f.parentElement.getBoundingClientRect().bottom; });
  await p.evaluate((y) => scrollTo(0, y - innerHeight + 60), fim); await p.waitForTimeout(4000);
  await p.screenshot({ path: R + 'ipad-fim.png' });
  await b.close();
})();

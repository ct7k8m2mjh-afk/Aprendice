// recortes em 2x de cada bloco, para olhar de perto. uso: node rec15.cjs <largura> [solta] [prova]
const { chromium } = require('playwright');
const L = +(process.argv[2] || 1440), SOLTA = process.argv[3] === 'solta', PROVA = process.argv[4] || '';
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio15/r/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: L, height: Math.round(L * 900 / 1440) }, deviceScaleFactor: 2 });
  const erros = []; p.on('console', (m) => m.type() === 'error' && erros.push(m.text())); p.on('pageerror', (e) => erros.push('ERRO ' + e.message));
  await p.goto('http://127.0.0.1:8951/inicio/pro15.html' + (SOLTA ? '?pista15=solta' : '')); await p.waitForTimeout(1200);
  const escolhe = async (im) => { const mais = await p.$('.bp-mais9 button'); if (mais) { await mais.click(); await p.waitForTimeout(300); } await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(300); const t = p.locator('.s9-t').first(); if (await t.count()) { await t.click(); await p.waitForTimeout(400); } };
  await escolhe(1); await escolhe(3); await escolhe(5);
  if (PROVA) await p.evaluate((n) => window.provaPista14(n), PROVA);
  await p.mouse.move(5, 5);
  const alt = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alt; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(350); }
  await p.waitForTimeout(7000);
  const suf = `${L}${SOLTA ? '-solta' : ''}${PROVA ? '-' + PROVA.replace(/\W+/g, '') : ''}`;
  for (const [nome, sel] of [['plano', '.op-sec.bp'], ['linha1', '.r15-l1'], ['linha2', '.r15-l2']]) {
    const e = p.locator(sel).first(); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    const r = await e.boundingBox(); await p.screenshot({ path: `${R}rec-${nome}-${suf}.png`, clip: { x: r.x - 16, y: r.y - 12, width: r.width + 32, height: r.height + 28 } });
  }
  console.log('erros', erros.slice(0, 5)); await b.close();
})();

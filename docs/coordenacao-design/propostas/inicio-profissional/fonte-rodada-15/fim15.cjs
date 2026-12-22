// Prints finais da rodada 15: a seção do artefato (como o Aaron vê) e a tela inteira em 1440 e 1280, com o plano montado
const { chromium } = require('playwright');
const R = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio15/r/';
(async () => {
  const b = await chromium.launch();
  // 1. a seção no artefato, numa janela de 1500
  let p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  await p.goto('http://127.0.0.1:8951/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3500);
  const s = p.locator('#inicio-r15'); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  await s.screenshot({ path: R + 'fim-artefato.png' });
  await p.close();
  // 2. a tela, nas duas larguras
  for (const L of [1440, 1280]) {
    p = await b.newPage({ viewport: { width: L, height: Math.round(L * 900 / 1440) } });
    await p.goto('http://127.0.0.1:8951/inicio/pro15.html', { waitUntil: 'load' }); await p.waitForTimeout(1200);
    for (const im of [4, 6, 2, 8]) {
      const mais = await p.$('.bp-mais9 button'); if (mais) { await mais.click(); await p.waitForTimeout(300); }
      await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(300);
      const t = p.locator('.s9-t').nth(1); if (await t.count()) { await t.click(); await p.waitForTimeout(400); }
    }
    await p.mouse.move(4, 4);
    const alt = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < alt; y += 450) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(350); }
    await p.waitForTimeout(6500);
    await p.evaluate(() => window.__bp.pausar(true));
    // a prévia dos flashcards parada num quadro inteiro (não no meio da troca)
    await p.addStyleTag({ content: '.fp-cartao, .fp-cartao > * { animation-play-state: paused !important; animation-delay: -1s !important; }' });
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
    await p.screenshot({ path: `${R}fim-${L}.png`, fullPage: true });
    await p.close();
  }
  await b.close();
})();

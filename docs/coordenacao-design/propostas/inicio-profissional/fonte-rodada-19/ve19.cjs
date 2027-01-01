const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const W of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 2 });
    const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    await p.goto('http://127.0.0.1:8951/inicio/pro19.html?jeito=a'); await p.waitForTimeout(2200);
    const corta = async (sel, nome, m = 14) => { const r = await p.$eval(sel, (x) => { const q = x.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, w: q.width, h: q.height }; }); await p.screenshot({ path: 'r/' + nome + '-' + W + '.png', fullPage: true, clip: { x: Math.max(0, r.x - m), y: Math.max(0, r.y - m), width: r.w + 2 * m, height: r.h + 2 * m } }); };
    const med = () => p.evaluate(() => Object.fromEntries(['.in2-pasta', '.nv-cont', '.bp', '.fl15', '.m15', '.pv', '.p15'].map((s) => { const n = document.querySelector(s); const r = n.getBoundingClientRect(); return [s, [Math.round(r.width), Math.round(r.height)]]; }).concat([['sw', document.documentElement.scrollWidth], ['sh', document.documentElement.scrollHeight]])));
    console.log(W, 'novo', JSON.stringify(await med()));
    await p.screenshot({ path: 'r/tela-novo-' + W + '.png', fullPage: true });
    // emenda de perto
    const j = await p.$eval('.in2-ing-b', (x) => { const q = x.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, h: q.height }; });
    await p.screenshot({ path: 'r/emenda-' + W + '.png', fullPage: true, clip: { x: j.x - 60, y: j.y - 12, width: 130, height: j.h + 24 } });
    await corta('.bp', 'montar');
    // tecla com o mouse por cima
    await p.locator('.mt17-op[data-n="100"]').hover(); await p.waitForTimeout(250); await corta('.m15', 'meta-passa');
    await p.locator('#mt19-campo').fill('75'); await p.waitForTimeout(150); await corta('.m15', 'meta-digitando');
    await p.keyboard.press('Enter'); await p.waitForTimeout(500); await corta('.m15', 'meta-75');
    console.log(W, 'meta', JSON.stringify(await p.evaluate(() => window.__aluno17.estado())), 'foco', await p.evaluate(() => document.activeElement.className));
    await p.locator('.mt17-muda').click(); await p.waitForTimeout(300); await corta('.m15', 'meta-mudando');
    console.log(W, 'mudando', JSON.stringify(await med()));
    await p.locator('.mt17-cancela').click(); await p.waitForTimeout(300);
    await corta('.r15-l2', 'linha2');
    await p.locator('.sp17-lista button[data-prova="ENEM"]').click(); await p.waitForTimeout(800);
    for (const im of [3, 9]) { const mais = p.locator('.bp-mais9 button'); if (await mais.count()) { await mais.click(); await p.waitForTimeout(300); } await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(350); await p.locator('.s9-t').first().click(); await p.waitForTimeout(700); }
    await p.waitForTimeout(900);
    console.log(W, 'montado', JSON.stringify(await med()));
    await corta('.bp', 'montado');
    await p.screenshot({ path: 'r/tela-montado-' + W + '.png', fullPage: true });
    console.log(W, 'erros', erros.length, erros.slice(0, 3).join(' | ').slice(0, 300));
    await p.close();
  }
  await b.close();
})();

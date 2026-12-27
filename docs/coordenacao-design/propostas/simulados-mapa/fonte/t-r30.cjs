// rodada 30, Simulados: títulos e ingresso aberto, nas duas larguras; antes (r25) e depois (r30)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) for (const v of ['r30', 'r25']) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(v + ' ' + String(e.stack || e).slice(0, 300)));
    p.on('console', (m) => { if (m.type() === 'error') erros.push(v + ' ' + m.text().slice(0, 200)); });
    await p.goto(`http://127.0.0.1:8992/simulados-mapa-${v}.html?inteira=1`); await p.waitForFunction(() => document.documentElement.dataset.pronto); await p.waitForTimeout(700);
    await p.screenshot({ path: `f/s-${L}-${v}-tela.png`, fullPage: true });
    await p.locator('#b2 [data-m="por"]').click(); await p.waitForTimeout(400);
    await p.locator('.l2').screenshot({ path: `f/s-${L}-${v}-l2.png` });
    for (const k of [0, 1, 2]) { await p.locator('.r-bi').nth(k).click(); await p.waitForTimeout(600); await p.mouse.move(5, 5); await p.waitForTimeout(350);
      const c = await p.locator('#b4').boundingBox(); await p.screenshot({ path: `f/s-${L}-${v}-bi${k}.png`, clip: { x: Math.max(0, c.x - 20), y: c.y - 10, width: Math.min(L, c.width + 40), height: 330 } }); }
    if (v === 'r30') console.log(L, JSON.stringify(await p.evaluate(() => { const q = (s) => document.querySelector(s); const cs = (e, ps) => getComputedStyle(e, ps);
      return { marca: ['#t1', '#t2', '#t3', '#t4'].map((s) => { const e = q(s + ' .t2'); return e ? cs(e, '::before').content : 'sem t2'; }), corT2: cs(q('#t2 .t2')).color,
        aberto: (() => { const e = q('.r-bi[aria-checked="true"]'), s = cs(e); return { borda: s.borderTopColor, sombra: s.boxShadow.slice(0, 60), tr: s.transform.slice(0, 40) }; })(),
        rolagem: document.documentElement.scrollWidth - innerWidth, tits: ['#t1', '#t2', '#t3', '#t4'].map((s) => q(s).textContent) }; })));
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

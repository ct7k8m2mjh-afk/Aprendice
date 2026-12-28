// fotos das três formas e do carimbo, nas duas larguras
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => erros.push(String(e).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text().slice(0, 200)));
    await p.goto('http://127.0.0.1:8992/inicio/pro32.html?jeito=a&aluno=ativo&cont32=a&ins32=g'); await p.waitForTimeout(2800);
    const y0 = await p.evaluate(() => document.querySelector('.in2-pasta').getBoundingClientRect().top + scrollY - 50);
    for (const v of ['a', 'b', 'c']) {
      await p.evaluate((v) => window.mudaCont32(v), v); await p.waitForTimeout(350);
      const r = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left, q.top + scrollY, q.width, q.height, document.documentElement.scrollWidth - document.documentElement.clientWidth]; });
      await p.screenshot({ path: `f/f1-${L}-${v}.png`, fullPage: true, clip: { x: r[0] - 12, y: r[1] - 34, width: r[2] + 24, height: r[3] + 64 } });
      await p.hover('.c32-vai', { force: true }); await p.waitForTimeout(800);
      await p.screenshot({ path: `f/f1-${L}-${v}-h.png`, fullPage: true, clip: { x: r[0] - 12, y: r[1] - 34, width: r[2] + 24, height: r[3] + 64 } });
      await p.mouse.move(4, 4); console.log(L, v, 'sobra lateral', r[4], 'cartão', Math.round(r[2]) + 'x' + Math.round(r[3]));
    }
    const t = await p.evaluate(() => { const q = document.querySelector('.in2-pasta').getBoundingClientRect(); return [q.left, q.top + scrollY, q.width, q.height]; });
    await p.screenshot({ path: `f/f1-${L}-ing.png`, fullPage: true, clip: { x: t[0] - 8, y: t[1] - 50, width: t[2] + 16, height: t[3] + 60 } });
    console.log(L, 'ingresso', Math.round(t[3]));
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

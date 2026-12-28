// rodada 36: fotos dos exemplos e do caminho "estudar e voltar", em 1440 e 1280
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 300)));
    p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) erros.push('console: ' + m.text().slice(0, 160)); });
    await p.goto('http://127.0.0.1:8996/inicio/pro36.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2600);
    const c = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; });
    for (let i = 0; i < 6; i++) {
      await p.evaluate((i) => window.mostraOnde36(i), i); await p.waitForTimeout(450);
      const d = await p.evaluate(() => { const f = document.querySelector('.nv-cont-faixa'); return [Math.round(f.getBoundingClientRect().height), document.querySelector('.nv-cont-linha').textContent, document.querySelector('.nv-cont-onde').textContent, document.querySelector('.c33-cab').textContent, document.querySelector('.c33-vai').getAttribute('aria-label'), document.documentElement.scrollWidth - document.documentElement.clientWidth]; });
      console.log(L, i, JSON.stringify(d));
      await p.screenshot({ path: `f/f1-${L}-ex${i}.png`, clip: { x: c[0] - 10, y: c[1] - 36, width: c[2] + 20, height: c[3] + 56 } });
    }
    if (L === 1440) { await p.evaluate(() => window.mostraOnde36(1)); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('.nv-cont .c33-vai').click()); await p.waitForTimeout(500); await p.evaluate(() => { document.querySelector('.sim36-bt').click(); document.querySelector('.sim36-bt').click(); }); await p.waitForTimeout(300); await p.screenshot({ path: 'f/f1-destino.png' }); }
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

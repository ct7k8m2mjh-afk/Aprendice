// rodada 37: as duas miniaturas do quadro (o bloco "Monte seu plano de estudos" antes e depois), em 1440
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [nome, pag] of [['antes', 'pro36'], ['depois', 'pro37']]) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await p.goto(`http://127.0.0.1:8997/inicio/${pag}.html?jeito=a&aluno=ativo`); await p.waitForTimeout(2800);
    const r = await p.evaluate(() => { const q = document.querySelector('.op .bp').getBoundingClientRect(); return [q.left, q.top + scrollY, q.width, q.height]; });
    await p.screenshot({ path: `f/mini-${nome}.png`, fullPage: true, clip: { x: r[0] - 24, y: r[1] - 22, width: r[2] + 48, height: r[3] + 44 } });
    await p.close();
  }
  await b.close();
})();

// rodada 33: fotos do cartão nas quatro formas (parado e com o mouse) e do canhoto nas duas formas de link, em 1440 e 1280
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(L + ': ' + String(e).slice(0, 200)));
    p.on('console', (m) => { if (m.type() === 'error') erros.push(L + ' console: ' + m.text().slice(0, 160)); });
    await p.goto('http://127.0.0.1:8993/inicio/pro33.html?jeito=a&aluno=ativo&cont33=b&ins33=c'); await p.waitForTimeout(2400);
    for (const v of ['b', 'c1', 'c2', 'c3']) {
      await p.evaluate((v) => window.mudaCont33(v), v); await p.mouse.move(5, 5); await p.waitForTimeout(500);
      const c = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(), t = document.querySelector('.nv-cont-txt'); let fim = 0; for (const e of t.querySelectorAll('h2, .pz-mat, .nv-cont-tema, .nv-cont-onde')) { const g = document.createRange(); g.selectNodeContents(e); for (const r of g.getClientRects()) fim = Math.max(fim, r.right); } return [q.left, q.top, q.width, q.height, Math.round(fim - q.left), document.documentElement.scrollWidth - document.documentElement.clientWidth]; });
      console.log(L, v, 'cartão', Math.round(c[2]), 'x', Math.round(c[3]), 'texto acaba em', c[4], 'rolagem lateral', c[5]);
      await p.screenshot({ path: `f/f1-${L}-${v}.png`, clip: { x: c[0] - 10, y: c[1] - 60, width: c[2] + 20, height: c[3] + 100 } });
      await p.mouse.move(c[0] + 300, c[1] + 60); await p.waitForTimeout(1100);
      await p.screenshot({ path: `f/f1-${L}-${v}-h.png`, clip: { x: c[0] - 10, y: c[1] - 60, width: c[2] + 20, height: c[3] + 100 } });
    }
    for (const i of ['c', 'a']) {
      await p.evaluate((i) => window.mudaIns33(i), i); await p.mouse.move(5, 5); await p.waitForTimeout(400);
      const q = await p.evaluate(() => { const r = document.querySelector('.in2-pasta').getBoundingClientRect(); return [r.right - 420, r.top - 10, 440, r.height + 30]; });
      await p.screenshot({ path: `f/f1-${L}-ins-${i}.png`, clip: { x: q[0], y: q[1], width: q[2], height: q[3] } });
    }
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

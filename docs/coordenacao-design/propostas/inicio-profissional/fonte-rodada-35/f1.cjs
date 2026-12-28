// rodada 35: a folha com o camaleão atrás, parado e com o mouse em cima, em 1440 e 1280 (fotos e medidas)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1440, 1280]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
    p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 160)); });
    await p.goto('http://127.0.0.1:8995/inicio/pro35.html?jeito=a&aluno=ativo'); await p.waitForTimeout(2600);
    const d = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), f = r('.nv-cont-faixa'), i = r('.c33-atras img'), pa = r('.c33-papel'), t = r('.nv-cont-txt'), im = document.querySelector('.c33-atras img');
      return { modo: document.documentElement.dataset.cont33, cartao: [Math.round(f.left), Math.round(f.top), Math.round(f.width), Math.round(f.height)], img: [Math.round(i.left - f.left), Math.round(i.top - f.top), Math.round(i.width), Math.round(i.height)], papelEsq: Math.round(pa.left - f.left), txt: Math.round(t.width), ok: im.complete && im.naturalWidth, sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    console.log(L, JSON.stringify(d));
    const c = d.cartao;
    await p.screenshot({ path: `f/f1-${L}.png`, clip: { x: c[0] - 10, y: c[1] - 40, width: c[2] + 20, height: c[3] + 70 } });
    { const pp = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 4 }); await pp.goto('http://127.0.0.1:8995/inicio/pro35.html?jeito=a&aluno=ativo'); await pp.waitForTimeout(2600); await pp.screenshot({ path: `f/f1-${L}-z.png`, clip: { x: c[0] + c[2] - 330, y: c[1] - 26, width: 300, height: c[3] + 40 } }); await pp.mouse.move(c[0] + 300, c[1] + 60); await pp.waitForTimeout(800); await pp.screenshot({ path: `f/f1-${L}-zm.png`, clip: { x: c[0] + c[2] - 330, y: c[1] - 26, width: 300, height: c[3] + 40 } }); await pp.close(); }
    await p.mouse.move(c[0] + 300, c[1] + 60); await p.waitForTimeout(700);
    await p.screenshot({ path: `f/f1-${L}-mouse.png`, clip: { x: c[0] + c[2] - 480, y: c[1] - 40, width: 490, height: c[3] + 70 } });
    await p.mouse.move(5, 5); await p.waitForTimeout(500);
    if (L === 1280) { await p.evaluate(() => { document.querySelector('.nv-cont').className = 'nv-cont m-mat'; document.querySelector('.pz-mat').textContent = 'Matemática'; document.querySelector('.nv-cont-tema').textContent = 'áreas de figuras simples, unidades e escala'; window.mudaCont33('d'); }); await p.waitForTimeout(300);
      const h = await p.evaluate(() => Math.round(document.querySelector('.nv-cont-faixa').getBoundingClientRect().height)); console.log('1280 tema de 43 letras: cartão', h);
      await p.screenshot({ path: `f/f1-${L}-tema.png`, clip: { x: c[0] - 10, y: c[1] - 40, width: c[2] + 20, height: c[3] + 70 } }); }
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

// depois da revisão: tema de tamanho real no 1280 (o cartão cresce?), o pulinho (quadros) e o corte do "de perto"
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const L of [1280, 1440]) {
    const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
    await p.goto('http://127.0.0.1:8993/inicio/pro33.html?jeito=a&aluno=ativo&cont33=b&ins33=c'); await p.waitForTimeout(2300);
    for (const v of ['b', 'c1', 'c2', 'c3']) {
      await p.evaluate((v) => { document.querySelector('.nv-cont').className = 'nv-cont m-bio'; document.querySelector('.pz-mat').textContent = 'Biologia'; document.querySelector('.nv-cont-tema').textContent = 'Genética: 1ª lei de Mendel'; window.mudaCont33(v); }, v); await p.mouse.move(5, 5); await p.waitForTimeout(400);
      const base = await p.evaluate(() => { const f = document.querySelector('.nv-cont-faixa').getBoundingClientRect(), t = document.querySelector('.nv-cont-txt').getBoundingClientRect(); return [Math.round(f.height), Math.round(t.width)]; });
      const c = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; });
      await p.screenshot({ path: `f/g1-${L}-${v}.png`, clip: { x: c[0] - 10, y: c[1] - 40, width: c[2] + 20, height: c[3] + 70 } });
      // o pulinho: a crista no ponto mais alto
      await p.mouse.move(c[0] + 300, c[1] + 60); await p.waitForTimeout(180);
      await p.screenshot({ path: `f/g1-${L}-${v}-pulo.png`, clip: { x: c[0] + c[2] - 480, y: c[1] - 40, width: 490, height: c[3] + 70 } });
      await p.mouse.move(5, 5); await p.waitForTimeout(500);
      const real = await p.evaluate((v) => { document.querySelector('.nv-cont').className = 'nv-cont m-mat'; document.querySelector('.pz-mat').textContent = 'Matemática'; document.querySelector('.nv-cont-tema').textContent = 'áreas de figuras simples, unidades e escala'; window.mudaCont33(v); const f = document.querySelector('.nv-cont-faixa').getBoundingClientRect(), t = document.querySelector('.nv-cont-txt').getBoundingClientRect(); return [Math.round(f.height), Math.round(t.width)]; }, v);
      console.log(L, v, 'cartão e coluna do texto: amostra', JSON.stringify(base), 'tema de 43 letras', JSON.stringify(real));
      await p.waitForTimeout(250);
      const c2 = await p.evaluate(() => { const q = document.querySelector('.nv-cont-faixa').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; });
      if (L === 1280) await p.screenshot({ path: `f/g1-${L}-${v}-tema.png`, clip: { x: c2[0] - 10, y: c2[1] - 40, width: c2[2] + 20, height: c2[3] + 70 } });
    }
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

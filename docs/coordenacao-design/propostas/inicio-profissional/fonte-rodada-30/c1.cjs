// depois da revisão: soltar a pista em qualquer ponto deixa sempre um canteiro de pé; medidas dos canteiros; boas-vindas; frase da tela de destino
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const [L, H] of [[1280, 800], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width: L, height: H }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 300)));
    await p.goto('http://127.0.0.1:8991/inicio/pro30.html?jeito=a&aluno=ativo&abre29=estatisticas'); await p.waitForTimeout(4500);
    const cx = await p.locator('.es29-cena').boundingBox(); const ruins = [];
    // arrasta devagar de 60 em 60 px e solta parado: confere o que fica de pé depois de assentar
    let total = 0;
    for (let n = 0; n < 34; n++) {
      await p.mouse.move(cx.x + cx.width * .6, cx.y + cx.height * .8); await p.mouse.down();
      for (let i = 1; i <= 6; i++) { await p.mouse.move(cx.x + cx.width * .6 - i * 10, cx.y + cx.height * .8); await p.waitForTimeout(30); }
      await p.waitForTimeout(160); await p.mouse.up(); await p.waitForTimeout(1500);
      const e = await p.evaluate(() => { const s = window.__es29.estado(); return { cam: Math.round(s.cam), vista: s.vista, dePe: document.querySelectorAll('.pc30.on').length }; });
      total++; if (!e.dePe) ruins.push(e);
    }
    console.log(L, 'soltas:', total, 'sem canteiro de pé:', JSON.stringify(ruins));
    await p.evaluate(() => window.__es29.vaiPara(2)); await p.waitForTimeout(4500);
    const m = await p.evaluate(() => { const c = document.querySelector('.es29-cena').getBoundingClientRect(), r = document.querySelector('.er30').getBoundingClientRect(); return { esq: Math.round(r.left - c.left), dir: Math.round(c.right - r.right) }; });
    console.log(L, 'Onde você erra, folga esquerda e direita:', JSON.stringify(m));
    await p.locator('.es29').screenshot({ path: `f/c-${L}-erra.png` });
    await p.evaluate(() => window.__es29.vaiPara(1)); await p.waitForTimeout(4500);
    const t = await p.evaluate(() => { const c = document.querySelector('.mt30').getBoundingClientRect(); const fundos = [...document.querySelectorAll('.mt30 .tt29 b')].map((x) => x.getBoundingClientRect().bottom); const topos = [...document.querySelectorAll('.mt30 .tt29 img')].map((x) => x.getBoundingClientRect().top); const h = document.querySelector('.mt30 > h2').getBoundingClientRect();
      return { respiroEmbaixo: Math.round(c.bottom - Math.max(...fundos)), placaAteObjeto: Math.round(Math.min(...topos) - h.bottom), sobra: [...document.querySelectorAll('.pc30')].map((x) => x.scrollHeight - x.clientHeight) }; });
    console.log(L, 'matérias:', JSON.stringify(t));
    await p.locator('.es29').screenshot({ path: `f/c-${L}-mat.png` });
    await p.evaluate(() => window.__es29.vaiPara(3)); await p.waitForTimeout(5000);
    await p.locator('.es29').screenshot({ path: `f/c-${L}-sim.png` });
    console.log(L, 'nomes das bandeiras:', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.bf30')].map((x) => [x.querySelector('.c').scrollWidth <= x.querySelector('.c').clientWidth, x.getAttribute('aria-label')]))));
    await p.locator('.bf30.melhor').click(); await p.waitForTimeout(1200);
    console.log(L, 'tela de destino:', await p.locator('.t28-de').innerText());
    await p.goto('http://127.0.0.1:8991/inicio/pro30.html?jeito=a&aluno=novo'); await p.waitForTimeout(2500);
    const bv = await p.evaluate(() => { const x = document.querySelector('.bv17-p'), r = document.createRange(); r.selectNodeContents(x); return { linhas: new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size, largura: Math.round(x.getBoundingClientRect().width), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    console.log(L, 'boas-vindas:', JSON.stringify(bv));
    await p.locator('.nv-cont').screenshot({ path: `f/c-${L}-bv.png` });
    await p.close();
  }
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

// sem WebGL: a pista abre com o camaleão 2D e os canteiros de pé
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu', '--disable-webgl', '--disable-webgl2', '--disable-software-rasterizer'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const erros = [];
  p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 300)));
  await p.goto('http://127.0.0.1:8991/inicio/pro30.html?jeito=a&aluno=ativo&abre29=estatisticas'); await p.waitForTimeout(5000);
  for (const i of [1, 2, 3]) { await p.evaluate((n) => window.__es29.vaiPara(n), i); await p.waitForTimeout(4200);
    const e = await p.evaluate(() => { const s = window.__es29.estado(); return { motor: s.motor, parada: s.parada, correndo: s.correndo, dePe: [...document.querySelectorAll('.pc30.on')].map((x) => x.className.match(/\b(pq|mt|er|sm|cg)30/)[0]) }; });
    console.log(JSON.stringify(e)); }
  await p.screenshot({ path: 'f/w1-semgl.png' });
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

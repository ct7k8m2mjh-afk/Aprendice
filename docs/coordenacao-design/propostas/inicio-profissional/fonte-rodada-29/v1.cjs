// primeira olhada na tela de estatísticas: cada parada, em 1440 (largura do conteúdo dentro do quadro)
const { chromium } = require('playwright');
const L = +(process.argv[2] || 1440), SAI = process.argv[3] || 'f';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: L, height: 900 }, deviceScaleFactor: 1 });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
  p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 400)));
  await p.goto('http://127.0.0.1:8991/inicio/pro29.html?jeito=a&aluno=ativo&abre29=estatisticas');
  await p.waitForSelector('.es29-cena', { timeout: 15000 });
  await p.waitForTimeout(3500);
  console.log('estado', JSON.stringify(await p.evaluate(() => window.__es29.estado())));
  for (let i = 0; i < 5; i++) {
    await p.evaluate((k) => window.__es29.vaiPara(k), i);
    await p.waitForTimeout(i ? 5200 : 800);
    const e = await p.evaluate(() => { const s = window.__es29.estado(); return { parada: s.parada, cam: Math.round(s.cam), x: Math.round(s.x), y: Math.round(s.y), correndo: s.correndo, motor: s.motor, ms: Math.round(s.ms), escala: s.escala }; });
    console.log(i, JSON.stringify(e));
    await p.locator('.es29').screenshot({ path: `${SAI}/es-${L}-${i}.png` });
  }
  console.log('ERROS', JSON.stringify(erros));
  await b.close();
})();

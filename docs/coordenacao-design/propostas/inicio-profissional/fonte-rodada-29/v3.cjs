// rodada 29: 1280, bandeiras, tema escuro (só legível), sem WebGL (camaleão 2D) e movimento reduzido
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8991/inicio/pro29.html?jeito=a&aluno=ativo&abre29=estatisticas';
(async () => {
  const erros = [];
  const nova = async (b, o) => { const p = await b.newPage(Object.assign({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }, o || {}));
    p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); }); p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 400)));
    await p.goto(URL); await p.waitForSelector('.es29-cena'); await p.waitForTimeout(3500); return p; };
  let b = await chromium.launch();
  let p = await nova(b);
  console.log('1280 cab', JSON.stringify(await p.evaluate(() => { const c = document.querySelector('.es29-cab').getBoundingClientRect(), n = document.querySelector('.es29-rota').getBoundingClientRect(), h = document.querySelector('.es29-h').getBoundingClientRect(); return { alturaCab: Math.round(c.height), mesmaLinha: Math.abs(n.top + n.height / 2 - (h.top + h.height / 2)) < 12, sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, baixo: Math.round(document.querySelector('.es29-cena').getBoundingClientRect().bottom) }; })));
  await p.evaluate(() => window.__es29.vaiPara(2)); await p.waitForTimeout(5200);
  await p.locator('.bd29 button').nth(1).hover(); await p.waitForTimeout(400);
  await p.locator('.es29').screenshot({ path: 'f/v3-1280-sim.png' });
  // tema escuro: só precisa dar para ler
  const noite = p.getByRole('button', { name: /Noite/ });
  if (await noite.count()) { await noite.first().click(); await p.waitForTimeout(600); await p.evaluate(() => window.__es29.vaiPara(0)); await p.waitForTimeout(5200); await p.locator('.es29').screenshot({ path: 'f/v3-1280-escuro.png' }); }
  await p.close(); await b.close();
  // sem WebGL: o camaleão desenhado
  b = await chromium.launch({ args: ['--disable-gpu', '--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] });
  p = await nova(b);
  console.log('sem webgl', JSON.stringify(await p.evaluate(() => ({ motor: window.__es29.estado().motor, sprite: !!document.querySelector('.es29-sprite') }))));
  await p.evaluate(() => window.__es29.vaiPara(1)); await p.waitForTimeout(1200);
  await p.locator('.es29').screenshot({ path: 'f/v3-2d-correndo.png' });
  await p.waitForTimeout(4200);
  console.log('2d chegou', JSON.stringify(await p.evaluate(() => { const s = window.__es29.estado(); return [s.parada, s.correndo, document.querySelector('.es29-sprite').dataset.q]; })));
  await p.locator('.es29').screenshot({ path: 'f/v3-2d.png' });
  await p.locator('.es29-volta').click(); await p.waitForTimeout(1200);
  console.log('2d volta', await p.evaluate(() => window.__rota14()) === '');
  await p.close(); await b.close();
  // movimento reduzido: nada corre, tudo aparece
  b = await chromium.launch();
  p = await nova(b, { reducedMotion: 'reduce' });
  await p.evaluate(() => window.__es29.vaiPara(3)); await p.waitForTimeout(500);
  console.log('calmo', JSON.stringify(await p.evaluate(() => { const s = window.__es29.estado(); return { parada: s.parada, cam: Math.round(s.cam), alvo: Math.round(s.camAlvo), correndo: s.correndo, visiveis: document.querySelectorAll('[data-rv].on').length, total: document.querySelectorAll('[data-rv]').length }; })));
  await p.locator('.es29').screenshot({ path: 'f/v3-calmo.png' });
  await p.close(); await b.close();
  console.log('ERROS', JSON.stringify(erros));
})();

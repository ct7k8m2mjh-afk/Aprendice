// rodada 30: a página do artefato de Simulados com a seção nova no alto
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }); const erros = [];
  p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 300)));
  await p.goto('http://127.0.0.1:8992/index.html'); await p.waitForTimeout(5000);
  console.log(JSON.stringify(await p.evaluate(() => ({ secoes: [...document.querySelectorAll('section[id]')].map((x) => x.id).slice(0, 3), barra: document.querySelector('.barra').textContent.slice(0, 80), alto: document.querySelector('#r30-quadro').offsetHeight, sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth }))));
  await p.locator('#r30-mostra button[data-m="ingressos"]').click(); await p.waitForTimeout(1800);
  await p.screenshot({ path: 'f/i2-ingressos.png' });
  await p.locator('#r30-vista button[data-v="lado"]').click(); await p.waitForTimeout(3500);
  await p.locator('#r30-mostra button[data-m="titulos"]').click(); await p.waitForTimeout(1800);
  await p.screenshot({ path: 'f/i2-lado.png' });
  console.log('antes carregou:', await p.evaluate(() => { try { return !!document.querySelector('#r30-quadro-a').contentDocument.querySelector('#b4'); } catch (e) { return String(e); } }));
  await p.locator('input[name=r30][value="Aprovo"]').check(); await p.waitForTimeout(600);
  console.log('resumo:', await p.locator('#r-r30').innerText(), '| estado:', await p.locator('#r30-estado').innerText());
  await p.locator('#r30-larg button[data-w="1280"]').click(); await p.waitForTimeout(900);
  console.log('1280 sobra:', await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
  console.log('ERROS', JSON.stringify(erros)); await b.close();
})();

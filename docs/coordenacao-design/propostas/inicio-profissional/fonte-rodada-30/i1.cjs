// rodada 30: a página do artefato com a seção nova no alto (o banco não existe aqui; a resposta fica só no navegador)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 200)); });
  p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 300)));
  await p.goto('http://127.0.0.1:8991/index.html'); await p.waitForTimeout(6000);
  const d = await p.evaluate(() => { const s = document.querySelector('#inicio-r30'), q = document.querySelector('#op30-quadro'); const secoes = [...document.querySelectorAll('section[id]')].map((x) => x.id).slice(0, 4);
    return { primeira: secoes, altura: q.offsetHeight, resumo: document.querySelector('.escolha-resumo').textContent.slice(0, 90), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, topo: Math.round(s.getBoundingClientRect().top + scrollY) }; });
  console.log(JSON.stringify(d));
  await p.locator('#inicio-r30').scrollIntoViewIfNeeded();
  const quantosQuadros = await p.evaluate(() => [...document.querySelectorAll('iframe')].filter((f) => { try { return f.contentDocument && f.contentDocument.body && f.contentDocument.body.children.length > 0 && !/about:blank/.test(f.contentWindow.location.href); } catch (e) { return false; } }).map((f) => f.id));
  console.log('quadros carregados no começo:', JSON.stringify(quantosQuadros));
  await p.locator('input[name=ies30][value="Aprovo"]').check(); await p.waitForTimeout(500);
  console.log('resumo', await p.locator('#r-iop30').innerText());
  // abrir a pista pelo atalho: a página vai ao alto do quadro e o quadro encolhe
  const q = p.frameLocator('#op30-quadro');
  await q.locator('#abre-est').click(); await p.waitForTimeout(3500);
  const e = await p.evaluate(() => { const f = document.querySelector('#op30-quadro'); return { alturaQuadro: f.offsetHeight, topoNaJanela: Math.round(f.getBoundingClientRect().top) }; });
  console.log('com a pista aberta', JSON.stringify(e));
  await p.screenshot({ path: 'f/i1-pista.png' });
  await q.locator('#vista button[data-v="lado"]').click(); await p.waitForTimeout(5000);
  await q.locator('#abre-est').click(); await p.waitForTimeout(4500);
  const fr = p.frames().filter((x) => /inicio\/pro(29|30)\.html/.test(x.url()));
  for (const f of fr) console.log('lado a lado:', f.url().match(/pro\d+/)[0], await f.evaluate(() => ({ rota: window.__rota14 && window.__rota14(), canteiros: document.querySelectorAll('.pc30.on').length, placas: document.querySelectorAll('.pl29.on').length })));
  await p.screenshot({ path: 'f/i1-lado.png' });
  console.log('ERROS', JSON.stringify(erros.filter((x) => !/artifact|db|Failed to load resource|claude/i.test(x))), 'todos', erros.length);
  await b.close();
})();

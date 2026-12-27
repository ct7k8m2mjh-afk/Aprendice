// rodada 29: a página do artefato com a seção nova no alto (o banco não existe aqui; a resposta fica só no navegador)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 200)); });
  p.on('pageerror', (e) => erros.push('uncaught: ' + String(e.stack || e).slice(0, 300)));
  await p.goto('http://127.0.0.1:8991/index.html'); await p.waitForTimeout(6000);
  const d = await p.evaluate(() => { const s = document.querySelector('#inicio-r29'), q = document.querySelector('#op29-quadro'); const secoes = [...document.querySelectorAll('section[id]')].map((x) => x.id).slice(0, 4);
    return { primeira: secoes, altura: q.offsetHeight, resumo: document.querySelector('.escolha-resumo').textContent.slice(0, 90), sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, topo: Math.round(s.getBoundingClientRect().top + scrollY) }; });
  console.log(JSON.stringify(d));
  await p.locator('#inicio-r29').scrollIntoViewIfNeeded();
  // escolher um visual do link de inscrição embaixo troca a tela de cima
  await p.locator('input[name=iin29][value="Botão"]').check(); await p.waitForTimeout(900);
  const dentro = p.frames().find((x) => /inicio\/pro29/.test(x.url()));
  console.log('ins na tela de cima', await dentro.evaluate(() => document.documentElement.dataset.ins29), '| resumo', await p.locator('#r-iop29').innerText(), '| estado', await p.locator('#op29-estado').innerText());
  await p.locator('input[name=ies29][value="Aprovo"]').check(); await p.waitForTimeout(500);
  console.log('resumo', await p.locator('#r-iop29').innerText());
  // abrir a pista pelo atalho: a página vai ao alto do quadro e o quadro encolhe
  const q = p.frameLocator('#op29-quadro');
  await q.locator('#abre-est').click(); await p.waitForTimeout(3500);
  const e = await p.evaluate(() => { const f = document.querySelector('#op29-quadro'); return { alturaQuadro: f.offsetHeight, topoNaJanela: Math.round(f.getBoundingClientRect().top) }; });
  console.log('com a pista aberta', JSON.stringify(e));
  await p.screenshot({ path: 'f/i1-pista.png' });
  console.log('ERROS', JSON.stringify(erros.filter((x) => !/artifact|db|Failed to load resource|claude/i.test(x))), 'todos', erros.length);
  await b.close();
})();

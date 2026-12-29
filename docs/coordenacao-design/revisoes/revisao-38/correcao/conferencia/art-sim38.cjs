const { chromium } = require('playwright');
const MOCK = () => {
  const le = () => { try { return JSON.parse(localStorage.getItem('__fake') || '{}'); } catch (e) { return {}; } };
  const db = { doc: (p) => ({ set: async (v) => { const t = le(); t[p] = JSON.parse(JSON.stringify(v)); localStorage.setItem('__fake', JSON.stringify(t)); }, get: async () => { const t = le(); return { exists: p in t, data: () => t[p] }; } }) };
  window.claude = { use: () => Promise.resolve(db) };
};
(async () => {
  const b = await chromium.launch();
  for (const w of [1440, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 1440 ? 900 : 800 } }); await ctx.addInitScript(MOCK); const p = await ctx.newPage(); const erros = [];
    p.on('pageerror', (e) => erros.push('pageerror: ' + String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); });
    await p.goto('http://127.0.0.1:8999/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3500);
    const src = (id) => p.evaluate((i) => { const f = document.getElementById(i); try { return f.contentWindow.location.pathname + ' ' + f.contentDocument.title; } catch (e) { return 'sem acesso'; } }, id);
    console.log(`== ${w}: depois = ${await src('r38-quadro')} | antes = ${await src('r38-quadro-a')} | r30 = ${await src('r30-quadro')}`);
    console.log('resumo:', (await p.locator('.barra > div').first().innerText()).slice(0, 120));
    await p.screenshot({ path: `fotos/sim38-${w}-topo.png` });
    await p.locator('#r38-vista button[data-v="lado"]').click(); await p.waitForTimeout(3000);
    console.log('lado a lado: antes =', await src('r38-quadro-a'), '| alturas', await p.evaluate(() => [document.getElementById('r38-antes-caixa').offsetHeight, document.getElementById('r38-depois-caixa').offsetHeight]));
    await p.screenshot({ path: `fotos/sim38-${w}-lado.png` });
    await p.locator('#r38-vista button[data-v="depois"]').click(); await p.locator('#r38-larg button[data-w="1280"]').click(); await p.waitForTimeout(500);
    await p.locator('#r38-mostra button[data-m="ingressos"]').click(); await p.waitForTimeout(1200); console.log('mostrar ingressos: scrollY', await p.evaluate(() => Math.round(scrollY)));
    await p.locator('#r38-aluno button[data-a="novo"]').click(); await p.waitForTimeout(400); console.log('aluno novo na tela de dentro:', await p.evaluate(() => document.getElementById('r38-quadro').contentWindow.__mapa21.estado().aluno));
    // dentro da tela: busca PUC-SP
    const f = p.frameLocator('#r38-quadro'); await p.locator('#r38-mostra button[data-m="busca"]').click(); await p.waitForTimeout(900); await f.locator('#q').fill('pucsp'); await p.waitForTimeout(300); await f.locator('#q').press('Enter'); await p.waitForTimeout(1500);
    console.log('busca pucsp dentro do quadro →', await p.evaluate(() => document.getElementById('r38-quadro').contentWindow.__mapa21.estado().prova));
    // resposta
    await p.locator('#r38-obs').scrollIntoViewIfNeeded(); await p.locator('input[name=r38]').nth(1).check(); await p.waitForTimeout(700); const av1 = await p.locator('#r38-estado').innerText();
    await p.locator('#r38-obs').click(); await p.keyboard.type('teste'); await p.waitForTimeout(1400);
    console.log('resposta: aviso vazio =', av1, '| gravado =', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('__fake') || '{}')['respostas/simulados-ajustes-38'])), '| topo:', await p.locator('#r-r38').innerText(), '/', await p.locator('#estado-salvo').innerText());
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(2000); console.log('recarregado: ', await p.evaluate(() => (document.querySelector('input[name=r38]:checked') || {}).value), await p.locator('#r38-obs').inputValue(), '| botão tirar:', await p.locator('#aj-r38 .tira-btn').count());
    console.log('rolagem lateral:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), '| erros:', erros.length, erros.slice(0, 4)); await ctx.close();
  }
  await b.close();
})();

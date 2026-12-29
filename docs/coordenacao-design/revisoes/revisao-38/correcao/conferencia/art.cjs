// conferência independente das duas páginas de artefato corrigidas (banco de mentira guardado no localStorage)
const { chromium } = require('playwright');
const MOCK = () => {
  const le = () => { try { return JSON.parse(localStorage.getItem('__fake') || '{}'); } catch (e) { return {}; } };
  const db = { doc: (p) => ({ set: async (v) => { const t = le(); t[p] = JSON.parse(JSON.stringify(v)); localStorage.setItem('__fake', JSON.stringify(t)); }, get: async () => { const t = le(); return { exists: p in t, data: () => t[p] }; } }) };
  window.claude = { use: () => Promise.resolve(db) };
};
(async () => {
  const b = await chromium.launch();
  for (const [nome, url, pre, doc] of [['inicio', 'http://127.0.0.1:8998/index.html', 'op37', 'prototipos/inicio-op2-37'], ['simulados', 'http://127.0.0.1:8999/index.html', 'r30', 'respostas/simulados-ajustes-30']]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.addInitScript(MOCK); const p = await ctx.newPage(); const erros = [];
    p.on('pageerror', (e) => erros.push('pageerror: ' + String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); });
    await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(4000);
    const fake = () => p.evaluate((d) => (JSON.parse(localStorage.getItem('__fake') || '{}'))[d] || null, doc);
    const vivos = () => p.evaluate(() => [...document.querySelectorAll('iframe')].filter((f) => { try { return f.contentWindow.location.href !== 'about:blank'; } catch (e) { return true; } }).length + ' de ' + document.querySelectorAll('iframe').length);
    console.log(`\n== ${nome}: quadros vivos ao abrir ${await vivos()}`);
    const obs = p.locator('#' + pre + '-obs'); await obs.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    const nomeRadio = nome === 'inicio' ? 'ico37' : 'r30';
    // 1. Recuso sem porquê não grava
    await p.locator(`input[name=${nomeRadio}]`).last().check(); await p.waitForTimeout(900);
    console.log('1. Recuso vazio → gravado:', JSON.stringify(await fake()), '| aviso:', await p.locator('#' + pre + '-estado').innerText());
    // 2. escrever o porquê grava sozinho
    await obs.click(); await p.keyboard.type('trocar o botão de lugar'); await p.waitForTimeout(1500);
    console.log('2. depois de digitar →', JSON.stringify(await fake()), '| aviso:', await p.locator('#' + pre + '-estado').innerText());
    // 3. trocar para Aprovo mantém o texto
    await p.locator(`input[name=${nomeRadio}]`).first().check(); await p.waitForTimeout(900);
    console.log('3. Aprovo →', JSON.stringify(await fake()));
    // 4. recarregar repõe
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(2500);
    console.log('4. depois de recarregar → marcado:', await p.evaluate((n) => (document.querySelector(`input[name=${n}]:checked`) || {}).value, nomeRadio), '| caixa:', await obs.inputValue(), '| aviso:', await p.locator('#' + pre + '-estado').innerText());
    // 5. rolar tudo e voltar
    const alt = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < alt; y += 1800) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(350); }
    console.log('5. no fim da página: quadros vivos', await vivos()); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(3000);
    console.log('   de volta ao topo: quadros vivos', await vivos(), '| rolagem lateral:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
    await p.screenshot({ path: `fotos/art-${nome}-topo.png` });
    console.log('   erros:', erros.length, erros.slice(0, 5)); await ctx.close();
  }
  await b.close();
})();
